/*
  OrchidLights
  livefeed.cpp

  Copyright (c) 2026 Alex Alvarez

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

      http://www.apache.org/licenses/LICENSE-2.0.txt

  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.
*/

#include <QAbstractHttpServer>
#include <QHttpServerResponder>
#include <QHttpServerRequest>
#include <QHttpServerResponse>
#include <QHttpServer>
#include <QJsonDocument>
#include <QJsonObject>
#include <QJsonArray>
#include <QHostAddress>
#include <QWebSocket>

#include <QFileInfo>

#include "livefeed.h"
#include "musicclock.h"
#include "autopilot.h"
#include "autorules.h"

#include <QtMath>

#include "widgetactions.h"
#include "simpledesksource.h"
#include "enginehost.h"
#include "apiauth.h"
#include "jsonview.h"
#include "levelsource.h"

#include "functionparent.h"
#include "video.h"
#include <QDateTime>
#include "inputoutputmap.h"
#include "mastertimer.h"
#include "chaseraction.h"
#include "chaser.h"
#include "function.h"
#include "doc.h"

namespace
{
    void sendJson(QWebSocket *socket, const QJsonObject &object)
    {
        socket->sendTextMessage(QString::fromUtf8(QJsonDocument(object).toJson(QJsonDocument::Compact)));
    }
}

LiveFeed::LiveFeed(EngineHost *engine, const ApiAuth *auth, QObject *parent)
    : QObject(parent)
    , m_engine(engine)
    , m_auth(auth)
{
    Q_ASSERT(engine != nullptr);
    Q_ASSERT(auth != nullptr);

    Doc *doc = m_engine->doc();

    /* Queued on purpose: this signal originates in the universe threads and
       must not run engine-side code on them. */
    connect(doc->inputOutputMap(), &InputOutputMap::universeWritten,
            this, &LiveFeed::onUniverseWritten, Qt::QueuedConnection);

    /* The beat, from the music clock: the engine's own, whichever source is
       generating it. The timer's signal only fires for its own metronome, so
       a metronome drawn from it stopped blinking the moment the beat came
       from anywhere else. */
    connect(m_engine->clock(), &MusicClock::beat, this, &LiveFeed::onBeat);

    /* The autopilot: armed, what each layer plays, and where the music is.
       The pilot, the clock and the rules all announce on the same bar line,
       so their signals are folded into one message per turn of the loop. */
    m_autoTimer.setSingleShot(true);
    m_autoTimer.setInterval(0);
    connect(&m_autoTimer, &QTimer::timeout, this, &LiveFeed::sendAuto);
    connect(m_engine->pilot(), &AutoPilot::changed, &m_autoTimer, qOverload<>(&QTimer::start));
    connect(m_engine->clock(), &MusicClock::changed, &m_autoTimer, qOverload<>(&QTimer::start));

    /* The rules themselves are a document, not state: told apart so a screen
       re-reads them only when they changed, not once a bar. */
    connect(m_engine->autoRules(), &AutoRules::changed, this, [this] {
        QJsonObject message;
        message["type"] = "autorules";
        const QString payload =
            QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));
        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
    });

    /* A dial the autopilot set moves on every screen, like one a finger set. */
    connect(m_engine->pilot(), &AutoPilot::dialSet, this, [this](quint32 id, int ms) {
        QJsonObject update;
        update["type"] = "speeddial";
        update["id"] = qint64(id);
        update["value"] = ms;
        const QString payload =
            QString::fromUtf8(QJsonDocument(update).toJson(QJsonDocument::Compact));
        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
    });
    /* The mask changed: every open page re-reads what it may offer. */
    connect(m_engine, &EngineHost::accessChanged, this, [this] {
        QJsonObject message;
        message["type"] = "access";
        const QString payload =
            QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));
        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
    });
    connect(doc->masterTimer(), &MasterTimer::functionListChanged,
            this, &LiveFeed::onFunctionListChanged, Qt::QueuedConnection);

    /* Flashing is not running: the timer's list does not change when a scene
       is laid over the rig, so nothing above would say so. A held flash gets
       away with it -- the finger that holds it can see it -- but an Override
       latched from one phone has to light on the other, and the engine is
       the one that knows. Every function that exists now, and every one that
       arrives later, whichever way it arrives. */
    const auto watchFlashing = [this](Function *function) {
        /* Overloaded with the getter of the same name. */
        connect(function, qOverload<quint32, bool>(&Function::flashing),
                this, &LiveFeed::onFunctionListChanged);
    };
    for (Function *function : doc->functions())
        watchFlashing(function);
    connect(doc, &Doc::functionAdded, this, [doc, watchFlashing](quint32 id) {
        Function *function = doc->function(id);
        if (function != nullptr)
            watchFlashing(function);
    });

    /* Edits. Doc::modified fires on every mutation without exception, so it is
       the guarantee that nothing is missed; the rest only narrow it down, so a
       browser showing the console does not re-read the fixture library because
       someone renamed a universe. */
    connect(doc, &Doc::modified, this, &LiveFeed::onProjectModified);

    connect(doc, &Doc::fixtureAdded, this, &LiveFeed::onFixturesChanged);
    connect(doc, &Doc::fixtureRemoved, this, &LiveFeed::onFixturesChanged);
    connect(doc, &Doc::fixtureChanged, this, &LiveFeed::onFixturesChanged);

    connect(doc, &Doc::functionAdded, this, &LiveFeed::onFunctionsChanged);
    connect(doc, &Doc::functionRemoved, this, &LiveFeed::onFunctionsChanged);
    connect(doc, &Doc::functionChanged, this, &LiveFeed::onFunctionsChanged);
    connect(doc, &Doc::functionNameChanged, this, &LiveFeed::onFunctionsChanged);

    connect(doc, &Doc::fixtureGroupAdded, this, &LiveFeed::onGroupsChanged);
    connect(doc, &Doc::fixtureGroupRemoved, this, &LiveFeed::onGroupsChanged);
    connect(doc, &Doc::fixtureGroupChanged, this, &LiveFeed::onGroupsChanged);

    connect(m_engine, &EngineHost::consoleChanged, this, &LiveFeed::onConsoleChanged);
    connect(m_engine, &EngineHost::projectReplaced, this, &LiveFeed::onProjectReplaced);

    /* A frame's page turn reaches every screen: two phones paging one frame
       must agree, and a page turned by MIDI must turn everywhere. */
    connect(m_engine, &EngineHost::framePageChanged, this,
            [this](quint32 widgetId, int page) {
        QJsonObject message;
        message["type"] = "framepage";
        message["id"] = qint64(widgetId);
        message["page"] = page;
        const QString payload =
            QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));
        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
    });

    /* The dump counter rides BOTH desks' signals: what either desk holds is
       what the dump would capture, and the button in the bar wears this
       number. Missing one of the two is a button that refuses with a value
       in hand. */
    const auto broadcastDump = [this]() {
        QJsonObject message;
        message["type"] = "dump";
        message["count"] = m_engine->dumpableValues().count();
        message["bare"] = m_engine->bareHeldCount();
        const QString payload =
            QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));
        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
    };
    connect(m_engine, &EngineHost::deskChanged, this,
            [broadcastDump](quint32) { broadcastDump(); });
    connect(m_engine, &EngineHost::liveChanged, this, broadcastDump);

    /* The Simple Desk's holdings, so two clients editing raw channels see
       each other's grips. The VALUES already travel in the frames; this
       message carries which channels are HELD, which the frames cannot say. */
    connect(m_engine, &EngineHost::deskChanged, this, [this](quint32 universe) {
        QJsonObject message;
        message["type"] = "simpledesk";
        message["universe"] = qint64(universe + 1);
        const QHash<quint32, uchar> held = m_engine->desk()->held(universe);
        QJsonObject channels;
        for (auto it = held.constBegin(); it != held.constEnd(); ++it)
            channels.insert(QString::number(it.key() + 1), int(it.value()));
        message["held"] = channels;
        const QString payload =
            QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));
        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
    });

    /* The Grand Master, pushed on every change: two phones and a desktop all
       show the big fader, and one of them moving it must move the others. */
    connect(m_engine, &EngineHost::grandMasterChanged, this, [this]() {
        const EngineHost::GrandMasterState state = m_engine->grandMaster();
        QJsonObject message;
        message["type"] = "grandmaster";
        message["value"] = state.value;
        message["channelMode"] = state.channelMode;
        message["valueMode"] = state.valueMode;
        message["visible"] = state.visible;
        const QString payload =
            QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));
        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
    });

    /* Blackout, pushed rather than polled. The button that engages it lives on
       every screen, so every screen has to see it flip -- an operator watching
       a phone that still says "en vivo" while the desk is dark reads that as
       the phone being broken, not as a stale cache. */
    connect(doc->inputOutputMap(), &InputOutputMap::blackoutChanged, this,
            [this](bool on) {
        QJsonObject message;
        message["type"] = "blackout";
        message["on"] = on;
        const QString payload =
            QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));

        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
    });

    /* External controls, passed straight through rather than coalesced into the
       flush.
     *
     * Binding a widget to a fader means watching for the next thing the
       operator touches, and a control that has already moved on by the time the
       message arrives is the wrong one. These are a handful of bytes and only
       arrive when somebody is turning something. */
    connect(m_engine, &EngineHost::inputSeen, this,
            [this](quint32 universe, quint32 channel, uchar value) {
        QJsonObject message;
        message["type"] = "input";
        message["universe"] = qint64(universe);
        message["channel"] = qint64(channel);
        message["value"] = int(value);

        const QString payload =
            QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));

        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
    });

    connect(&m_flushTimer, &QTimer::timeout, this, &LiveFeed::flush);
    setStreamRate(25);
}

void LiveFeed::setStreamRate(int hz)
{
    if (hz < 1)
        hz = 1;
    if (hz > 100)
        hz = 100;

    m_flushTimer.start(1000 / hz);
}

void LiveFeed::attach(QHttpServer *server)
{
    /* Qt only upgrades a path that has a route, and only if that route writes
       nothing back. Both halves are easy to get wrong:

       qabstracthttpserver.cpp:88 gates the upgrade on

           q->handleRequest(*request, socket) && q->isSignalConnected(signal)

       so with no route at all handleRequest() is false and the connection dies
       with "WebSocket received but no slots connected" -- a message that blames
       the signal, which is connected fine.

       Add an ordinary route and handleRequest() returns true, but it has
       already run the handler and written its response; Qt then hands the same
       socket to the WebSocket server, the client reads the HTTP reply first and
       gives up. The way out is the responder form of route(): with a void
       handler taking QHttpServerResponder&&, responseImpl() never calls
       sendResponse(), so a handler that writes nothing leaves the socket
       untouched for the handshake. */
    server->route("/ws", [](const QHttpServerRequest &request,
                            QHttpServerResponder &&responder) {
        if (request.value(QByteArrayLiteral("upgrade")).toLower()
            == QByteArrayLiteral("websocket"))
        {
            /* Deliberately silent. */
            return;
        }

        QJsonObject body;
        body["error"] = QStringLiteral("This endpoint speaks WebSocket, not HTTP.");
        body["hint"] = QStringLiteral("Connect with ws:// and send "
                                      "{\"type\":\"auth\",\"token\":\"...\"} if asked.");

        responder.write(QJsonDocument(body),
                        QHttpServerResponder::StatusCode::UpgradeRequired);
    });

    connect(server, &QAbstractHttpServer::newWebSocketConnection,
            this, &LiveFeed::onNewConnection);
}

void LiveFeed::onNewConnection()
{
    QAbstractHttpServer *server = qobject_cast<QAbstractHttpServer *>(sender());
    if (server == nullptr)
        return;

    while (server->hasPendingWebSocketConnections())
    {
        /* Ownership moves to us; the socket is deleted on disconnect. */
        QWebSocket *socket = server->nextPendingWebSocketConnection().release();
        if (socket == nullptr)
            continue;

        socket->setParent(this);

        Client client;
        /* With no token demanded, a socket is usable the moment it opens. */
        client.authenticated = (m_auth->isRequired() == false);
        client.id = m_nextClientId++;
        client.connectedAt = QDateTime::currentMSecsSinceEpoch();
        m_clients.insert(socket, client);
        m_remoteDirty = true;

        connect(socket, &QWebSocket::textMessageReceived, this, &LiveFeed::onTextMessage);
        connect(socket, &QWebSocket::disconnected, this, &LiveFeed::onDisconnected);

        sendHello(socket);

        if (client.authenticated)
            sendFunctions(socket);
    }
}

void LiveFeed::sendHello(QWebSocket *socket)
{
    QJsonObject hello;
    hello["type"] = "hello";
    hello["apiVersion"] = 1;
    hello["authRequired"] = m_auth->isRequired();
    hello["note"] = m_auth->isRequired()
                        ? QStringLiteral("Send {\"type\":\"auth\",\"token\":\"...\"} first.")
                        : QStringLiteral("Ready.");
    sendJson(socket, hello);
}

void LiveFeed::sendFunctions(QWebSocket *socket)
{
    QJsonObject message;
    message["type"] = "functions";
    message["functions"] = JsonView::functions(m_engine->doc());
    sendJson(socket, message);
}

void LiveFeed::rejectSocket(QWebSocket *socket, const QString &reason)
{
    QJsonObject error;
    error["type"] = "error";
    error["error"] = reason;
    sendJson(socket, error);

    socket->close(QWebSocketProtocol::CloseCodePolicyViolated, reason);
}

void LiveFeed::onTextMessage(const QString &message)
{
    QWebSocket *socket = qobject_cast<QWebSocket *>(sender());
    if (socket == nullptr)
        return;

    auto it = m_clients.find(socket);
    if (it == m_clients.end())
        return;

    QJsonParseError parseError;
    const QJsonDocument document = QJsonDocument::fromJson(message.toUtf8(), &parseError);
    if (parseError.error != QJsonParseError::NoError || document.isObject() == false)
    {
        rejectSocket(socket, QStringLiteral("Expected a JSON object"));
        return;
    }

    handleMessage(socket, it.value(), document.object());
}

void LiveFeed::handleMessage(QWebSocket *socket, Client &client, const QJsonObject &message)
{
    const QString type = message.value("type").toString();

    if (client.authenticated == false)
    {
        /* Nothing but the token is accepted until the token arrives. A socket
           that opens and starts issuing commands is not a client we know. */
        if (type != QStringLiteral("auth"))
        {
            rejectSocket(socket, QStringLiteral("Authenticate first"));
            return;
        }

        const ApiAuth::Caller caller =
            m_auth->identifyKey(message.value("token").toString().toUtf8());
        if (caller.role == ApiAuth::Role::Open)
        {
            rejectSocket(socket, QStringLiteral("Bad token"));
            return;
        }

        client.authenticated = true;
        client.role = caller.role;
        client.device = caller.device;
        /* An operator's device is held to the mask like any untrusted
           socket; the master and a design device are not. */
        client.trusted = caller.role != ApiAuth::Role::Operate;
        m_remoteDirty = true;

        QJsonObject ok;
        ok["type"] = "authenticated";
        ok["role"] = ApiAuth::roleName(caller.role);
        sendJson(socket, ok);

        sendFunctions(socket);
        return;
    }

    /* An already-open client may still present the token -- the shell does,
       so a masked desk keeps answering ITS controls. */
    if (type == QStringLiteral("auth"))
    {
        const ApiAuth::Caller caller =
            m_auth->identifyKey(message.value("token").toString().toUtf8());
        if (caller.role != ApiAuth::Role::Open)
        {
            client.role = caller.role;
            client.device = caller.device;
            client.trusted = caller.role != ApiAuth::Role::Operate;
            m_remoteDirty = true;
        }
        QJsonObject ok;
        ok["type"] = "authenticated";
        ok["trusted"] = client.trusted;
        ok["role"] = ApiAuth::roleName(client.role);
        sendJson(socket, ok);
        return;
    }

    /* The kiosk mask: with VC control closed, everything that MOVES light is
       refused for untrusted sockets. Subscribing and watching stay open --
       the mask hides levers, not eyes. */
    if (client.trusted == false
        && (m_engine->accessMask() & EngineHost::AccessVcControl) == 0
        && type != QStringLiteral("subscribe") && type != QStringLiteral("unsubscribe"))
    {
        QJsonObject error;
        error["type"] = "error";
        error["error"] = QStringLiteral("The access mask of this desk closes the controls");
        sendJson(socket, error);
        return;
    }

    if (type == QStringLiteral("subscribe") || type == QStringLiteral("unsubscribe"))
    {
        const bool add = (type == QStringLiteral("subscribe"));

        for (const QJsonValue &value : message.value("universes").toArray())
        {
            /* 1-based on the wire, as everywhere else in the API. */
            const int wireId = value.toInt();
            if (wireId < 1)
                continue;

            const quint32 id = quint32(wireId - 1);
            if (add)
                client.universes.insert(id);
            else
                client.universes.remove(id);
        }

        QJsonObject ack;
        ack["type"] = "subscribed";
        QJsonArray list;
        for (quint32 id : client.universes)
            list.append(int(id) + 1);
        ack["universes"] = list;
        sendJson(socket, ack);

        /* And what the universe is holding right now.
         *
         * Frames are only sent when a universe is written, so a client that
         * joins during a static look -- which is most of a show -- would sit
         * looking at nothing until somebody moved something. */
        if (add)
        {
            const QList<Universe *> universes = m_engine->doc()->inputOutputMap()->universes();

            for (quint32 id : client.universes)
            {
                if (int(id) >= universes.count())
                    continue;

                const QByteArray *values = universes.at(int(id))->postGMValues();
                if (values != nullptr)
                    socket->sendBinaryMessage(framePayload(id, *values));
            }
        }
        return;
    }

    if (type == QStringLiteral("slider"))
    {
        const quint32 id = quint32(message.value("id").toInt(-1));
        const int raw = message.value("value").toInt(-1);

        if (raw < 0 || raw > 255
            || WidgetActions::setSliderLevel(m_engine, id, uchar(raw)) == false)
        {
            QJsonObject error;
            error["type"] = "error";
            error["error"] = QStringLiteral("No such slider, or value out of range");
            sendJson(socket, error);
            return;
        }

        /* Echoed to the other clients only: the one that moved it is already
           showing the new position, and bouncing it back makes a dragged
           fader stutter. */
        QJsonObject update;
        update["type"] = "slider";
        update["id"] = qint64(id);
        update["value"] = raw;
        const QString payload =
            QString::fromUtf8(QJsonDocument(update).toJson(QJsonDocument::Compact));

        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated && it.key() != socket)
                it.key()->sendTextMessage(payload);
        }
        return;
    }

    /* A channels group moves like a fader, but its id is the document's, not
       the console's. Kept as a message of its own so a client never has to know
       which id space a number belongs to -- and so that a group id and a widget
       id that happen to both be 3 cannot be confused for one another. */
    if (type == QStringLiteral("channelgroup"))
    {
        const int rawId = message.value("id").toInt(-1);
        const int raw = message.value("value").toInt(-1);
        const quint32 sliderId = LevelSource::channelGroupSlider(quint32(rawId));

        if (rawId < 0 || raw < 0 || raw > 255
            || m_engine->levels()->knows(sliderId) == false)
        {
            QJsonObject error;
            error["type"] = "error";
            error["error"] = QStringLiteral("No such channels group, or value out of range");
            sendJson(socket, error);
            return;
        }

        m_engine->levels()->setValue(sliderId, uchar(raw));

        QJsonObject update;
        update["type"] = "channelgroup";
        update["id"] = rawId;
        update["value"] = raw;
        const QString payload =
            QString::fromUtf8(QJsonDocument(update).toJson(QJsonDocument::Compact));

        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated && it.key() != socket)
                it.key()->sendTextMessage(payload);
        }
        return;
    }

    if (type == QStringLiteral("xypad"))
    {
        const quint32 id = quint32(message.value("id").toInt(-1));
        const double x = message.value("x").toDouble(-1);
        const double y = message.value("y").toDouble(-1);

        if (x < 0 || x > 1 || y < 0 || y > 1 || m_engine->levels()->knowsPad(id) == false)
        {
            QJsonObject error;
            error["type"] = "error";
            error["error"] = QStringLiteral("No such XY pad, or a position outside 0..1");
            sendJson(socket, error);
            return;
        }

        m_engine->levels()->setPosition(id, x, y);

        /* Echoed to the other clients only, for the same reason a fader is:
           the one that moved it is already showing the new position, and
           bouncing it back makes a drag stutter. */
        QJsonObject update;
        update["type"] = "xypad";
        update["id"] = qint64(id);
        update["x"] = x;
        update["y"] = y;
        const QString payload =
            QString::fromUtf8(QJsonDocument(update).toJson(QJsonDocument::Compact));

        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated && it.key() != socket)
                it.key()->sendTextMessage(payload);
        }
        return;
    }

    if (type == QStringLiteral("audiotriggers"))
    {
        const quint32 widgetId = quint32(message.value("id").toInt(-1));
        const bool enabled = message.value("enabled").toBool();

        if (m_engine->audio()->setEnabled(widgetId, enabled) == false)
        {
            QJsonObject reply;
            reply["type"] = "error";
            reply["error"] = QStringLiteral("No audio triggers widget with id %1").arg(widgetId);
            sendJson(socket, reply);
            return;
        }

        /* Whether it came up is worth saying: on a machine with no input the
           switch would otherwise look on while nothing listens. */
        QJsonObject update;
        update["type"] = "audiotriggers";
        update["id"] = qint64(widgetId);
        update["enabled"] = m_engine->audio()->isEnabled(widgetId);
        update["capturing"] = m_engine->audio()->isCapturing();
        if (m_engine->audio()->unavailableReason().isEmpty() == false)
            update["unavailable"] = m_engine->audio()->unavailableReason();

        const QString payload =
            QString::fromUtf8(QJsonDocument(update).toJson(QJsonDocument::Compact));

        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
        return;
    }

    if (type == QStringLiteral("matrix"))
    {
        /* Addressed by widget, not by function: the preset belongs to the
           widget, and which matrix it drives is the widget's business. */
        const quint32 widgetId = quint32(message.value("id").toInt(-1));
        const int presetId = message.value("preset").toInt(-1);

        QString error;
        if (m_engine->applyMatrixPreset(widgetId, presetId, error) == false)
        {
            QJsonObject reply;
            reply["type"] = "error";
            reply["error"] = error;
            sendJson(socket, reply);
            return;
        }

        /* Echoed to everyone including the sender: unlike a fader, a preset is
           a discrete change and there is no drag to stutter. */
        QJsonObject update;
        update["type"] = "matrix";
        update["id"] = qint64(widgetId);
        update["preset"] = presetId;
        const QString payload =
            QString::fromUtf8(QJsonDocument(update).toJson(QJsonDocument::Compact));

        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
        return;
    }

    if (type == QStringLiteral("cuelist"))
    {
        /* A cue list is a chaser plus transport. The action goes to the chaser
           the widget names, so the interface never has to know that. */
        Doc *doc = m_engine->doc();
        Function *function = doc->function(quint32(message.value("chaser").toInt(-1)));

        if (function == nullptr || function->type() != Function::ChaserType)
        {
            QJsonObject error;
            error["type"] = "error";
            error["error"] = QStringLiteral("No such chaser");
            sendJson(socket, error);
            return;
        }

        Chaser *chaser = qobject_cast<Chaser *>(function);
        const QString action = message.value("action").toString();

        if (action == QStringLiteral("sidefader"))
        {
            /* The cue list's side fader. Steps maps the fader onto the step
               list; Crossfade blends the current cue with the next --
               arithmetic ported from qmlui/vccuelist.cpp. */
            const QString mode = message.value("mode").toString();
            const int value = message.value("value").toInt(-1);
            if (value < 0 || value > 255 || chaser->stopped())
                return;

            if (mode == QStringLiteral("Steps"))
            {
                const int level = 255 - value;
                int newStep = level;
                if (chaser->stepsCount() < 256)
                {
                    float stepSize = 256 / float(chaser->stepsCount());
                    stepSize = qFloor((stepSize * 100000.0) + 0.5) / 100000.0;
                    if (level >= 256.0 - stepSize)
                        newStep = chaser->stepsCount() - 1;
                    else
                        newStep = qFloor(qreal(level) / qreal(stepSize));
                }
                if (newStep == chaser->currentStepIndex())
                    return;
                /* Every field: ChaserAction is a bare struct, and a step
                   switched with an unset intensity is a step at whatever the
                   stack held -- the first probe read it as a blackout. */
                ChaserAction stepTo;
                stepTo.m_action = ChaserSetStepIndex;
                stepTo.m_stepIndex = newStep;
                stepTo.m_masterIntensity = 1.0;
                stepTo.m_stepIntensity = 1.0;
                stepTo.m_fadeMode = Chaser::FromFunction;
                chaser->setAction(stepTo);
            }
            else if (mode == QStringLiteral("Crossfade"))
            {
                /* The reference's arithmetic: mid-travel blends the two cues
                   (BlendedCrossfade STARTS the far one if need be), and the
                   ends settle on plain Blended. */
                const int current = chaser->currentStepIndex();
                const int next = (current + 1) % qMax(1, chaser->stepsCount());
                const Chaser::FadeControlMode fade = (value != 0 && value != 255)
                    ? Chaser::BlendedCrossfade
                    : Chaser::Blended;
                chaser->adjustStepIntensity(qreal(value) / 255.0, current, fade);
                chaser->adjustStepIntensity(qreal(255 - value) / 255.0, next, fade);
            }
            return;
        }

        if (action == QStringLiteral("play"))
        {
            if (chaser->isRunning() == false)
                chaser->start(doc->masterTimer(), FunctionParent::master());
        }
        else if (action == QStringLiteral("stop"))
        {
            if (chaser->isRunning())
                chaser->stop(FunctionParent::master());
        }
        else if (action == QStringLiteral("next") || action == QStringLiteral("previous")
                 || action == QStringLiteral("step"))
        {
            /* Transport on a stopped cue list starts it first, which is what
               pressing Next on a desk does. Otherwise the first press appears
               to do nothing and the operator presses it again. */
            if (chaser->isRunning() == false)
                chaser->start(doc->masterTimer(), FunctionParent::master());

            ChaserAction command;
            command.m_masterIntensity = 1.0;
            command.m_stepIntensity = 1.0;
            command.m_fadeMode = Chaser::FromFunction;
            command.m_stepIndex = message.value("index").toInt(-1);

            if (action == QStringLiteral("next"))
                command.m_action = ChaserNextStep;
            else if (action == QStringLiteral("previous"))
                command.m_action = ChaserPreviousStep;
            else
                command.m_action = ChaserSetStepIndex;

            chaser->setAction(command);
        }
        else
        {
            QJsonObject error;
            error["type"] = "error";
            error["error"] = QStringLiteral("Action must be play, stop, next, previous or step");
            sendJson(socket, error);
            return;
        }

        return;
    }

    if (type == QStringLiteral("framepage"))
    {
        const quint32 id = quint32(message.value("id").toInt(-1));
        const int page = message.value("page").toInt(-1);
        if (m_engine->setFramePage(id, page) == false)
        {
            QJsonObject error;
            error["type"] = "error";
            error["error"] = QStringLiteral("No such multipage frame, or page out of range");
            sendJson(socket, error);
        }
        /* No echo needed: the engine signal broadcasts to everyone,
           the turner included. */
        return;
    }

    if (type == QStringLiteral("speeddial"))
    {
        const quint32 id = quint32(message.value("id").toInt(-1));
        const int ms = message.value("value").toInt(-1);

        if (ms < 0 || m_engine->setSpeedDial(id, ms) == false)
        {
            QJsonObject error;
            error["type"] = "error";
            error["error"] = QStringLiteral("No such speed dial, or value out of range");
            sendJson(socket, error);
            return;
        }

        QJsonObject update;
        update["type"] = "speeddial";
        update["id"] = qint64(id);
        update["value"] = ms;
        const QString payload =
            QString::fromUtf8(QJsonDocument(update).toJson(QJsonDocument::Compact));

        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated && it.key() != socket)
                it.key()->sendTextMessage(payload);
        }
        return;
    }

    if (type == QStringLiteral("function"))
    {
        Doc *doc = m_engine->doc();
        Function *function = doc->function(quint32(message.value("id").toInt(-1)));
        if (function == nullptr)
        {
            QJsonObject error;
            error["type"] = "error";
            error["error"] = QStringLiteral("No such function");
            sendJson(socket, error);
            return;
        }

        /* Shared with the input router on purpose: a tap here and a MIDI
           press there must be the same act, solo frames included -- see
           WidgetActions. */
        const QString action = message.value("action").toString();

        /* Somebody's hand on the show: the autopilot leaves that layer alone
           for a while. */
        if (action != QStringLiteral("unflash"))
            m_engine->pilot()->noteManual(function->id());

        if (action == QStringLiteral("start"))
        {
            /* "at" seeks: a show started at 42000 opens on second 42, which is
               how a timeline cursor becomes a transport (the reference passes
               the cursor to Function::start the same way). */
            WidgetActions::startFunction(m_engine, function->id(),
                                         quint32(qMax(0, message.value("at").toInt(0))));
        }
        else if (action == QStringLiteral("stop"))
            WidgetActions::stopFunction(m_engine, function->id());
        else if (action == QStringLiteral("pause"))
            function->setPause(true);
        else if (action == QStringLiteral("resume"))
            function->setPause(false);
        else if (action == QStringLiteral("flash"))
            WidgetActions::flashFunction(m_engine, function->id(),
                                         message.value("override").toBool(false),
                                         message.value("forceLTP").toBool(false));
        else if (action == QStringLiteral("unflash"))
            WidgetActions::unflashFunction(m_engine, function->id());
        else if (action == QStringLiteral("override"))
            WidgetActions::overrideFunction(m_engine, function->id());
        else if (action == QStringLiteral("release"))
            WidgetActions::releaseFunction(m_engine, function->id());

        /* No reply: the state change arrives as a functions broadcast once the
           engine has actually made it, on its next tick. */
        return;
    }

    QJsonObject error;
    error["type"] = "error";
    error["error"] = QStringLiteral("Unknown message type: ") + type;
    sendJson(socket, error);
}

void LiveFeed::sendAuto()
{
    QJsonObject message;
    message["type"] = "auto";
    message["state"] = m_engine->pilot()->stateJson();
    message["clock"] = m_engine->clock()->toJson();

    const QString payload =
        QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));

    for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
    {
        if (it.value().authenticated)
            it.key()->sendTextMessage(payload);
    }
}

void LiveFeed::onBeat()
{
    QJsonObject message;
    message["type"] = "beat";
    message["bpm"] = m_engine->doc()->masterTimer()->bpmNumber();
    /* Where in the bar, so a screen can count along instead of only blink. */
    message["beat"] = m_engine->clock()->beatInBar();
    message["bar"] = m_engine->clock()->barInPhrase();

    const QString payload =
        QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));

    for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
    {
        if (it.value().authenticated)
            it.key()->sendTextMessage(payload);
    }
}

void LiveFeed::onDisconnected()
{
    QWebSocket *socket = qobject_cast<QWebSocket *>(sender());
    if (socket == nullptr)
        return;

    m_clients.remove(socket);
    m_remoteDirty = true;
    socket->deleteLater();
}

QJsonArray LiveFeed::clientsJson() const
{
    QJsonArray clients;

    for (auto it = m_clients.constBegin(); it != m_clients.constEnd(); ++it)
    {
        const QWebSocket *socket = it.key();
        const Client &client = it.value();

        /* A browser on this machine arrives as an IPv4-mapped IPv6 address;
           shown raw it reads as a stranger. */
        QHostAddress address = socket->peerAddress();
        bool isV4 = false;
        const quint32 v4 = address.toIPv4Address(&isV4);
        if (isV4)
            address = QHostAddress(v4);

        QJsonObject entry;
        entry["id"] = qint64(client.id);
        entry["address"] = address.toString();
        entry["connectedAt"] = QDateTime::fromMSecsSinceEpoch(client.connectedAt)
                                   .toString(Qt::ISODate);
        entry["authenticated"] = client.authenticated;
        entry["trusted"] = client.trusted;
        entry["role"] = ApiAuth::roleName(client.role);
        if (client.device != 0)
        {
            entry["deviceId"] = qint64(client.device);
            for (const ApiAuth::Device &device : m_auth->devices())
            {
                if (device.id == client.device)
                    entry["device"] = device.name;
            }
        }
        entry["universes"] = client.universes.count();
        clients.append(entry);
    }

    return clients;
}

bool LiveFeed::closeClient(quint32 id)
{
    for (auto it = m_clients.constBegin(); it != m_clients.constEnd(); ++it)
    {
        if (it.value().id != id)
            continue;

        /* A normal close, with the reason on it: the phone's console says
           what happened instead of showing a dead desk. onDisconnected does
           the bookkeeping when the close completes. */
        it.key()->close(QWebSocketProtocol::CloseCodeNormal,
                        QStringLiteral("Desconectado por el operador"));
        return true;
    }

    return false;
}

int LiveFeed::closeDevice(quint32 deviceId)
{
    if (deviceId == 0)
        return 0;

    /* Collected first: a close may report the disconnect before it returns,
       and that removes the socket from the map being walked. */
    QList<QWebSocket *> sockets;
    for (auto it = m_clients.constBegin(); it != m_clients.constEnd(); ++it)
    {
        if (it.value().device == deviceId)
            sockets.append(it.key());
    }

    for (QWebSocket *socket : sockets)
    {
        socket->close(QWebSocketProtocol::CloseCodePolicyViolated,
                      QStringLiteral("La llave de este dispositivo ha cambiado"));
    }
    return sockets.count();
}

int LiveFeed::connectionsOf(quint32 deviceId) const
{
    int count = 0;
    for (auto it = m_clients.constBegin(); it != m_clients.constEnd(); ++it)
    {
        if (deviceId != 0 && it.value().device == deviceId)
            count++;
    }
    return count;
}

QByteArray LiveFeed::framePayload(quint32 universeId, const QByteArray &values)
{
    /* Two bytes of 1-based universe id, little endian, then the channel
       values. Binary because 512 bytes per universe as a JSON array of numbers
       is roughly ten times the payload for the same information. */
    QByteArray packet;
    packet.reserve(2 + values.size());

    const quint16 wireId = quint16(universeId + 1);
    packet.append(char(wireId & 0xFF));
    packet.append(char((wireId >> 8) & 0xFF));
    packet.append(values);

    return packet;
}

void LiveFeed::onUniverseWritten(quint32 index, const QByteArray &data)
{
    /* Overwriting is the coalescing: nobody needs the frame before last. */
    m_pending.insert(index, data);
}

void LiveFeed::onFunctionListChanged()
{
    m_functionsDirty = true;
}

void LiveFeed::onProjectModified(bool modified)
{
    /* For the coalesced `changed` flush, only the rising edge matters:
       resetModified() fires on save and load, and neither makes client data
       stale. */
    if (modified)
        m_projectDirty = true;

    /* The dirty FLAG itself travels on both edges, immediately. Every screen
       shows "sin guardar", and a phone whose banner still says so after the
       desktop saved reads as a desk that lost its edits. */
    QJsonObject message;
    message["type"] = "project";
    message["dirty"] = modified;
    message["name"] = QFileInfo(m_engine->projectPath()).fileName();
    const QString payload =
        QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));
    for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
    {
        if (it.value().authenticated)
            it.key()->sendTextMessage(payload);
    }
}

void LiveFeed::onFixturesChanged()
{
    m_changed.insert(QStringLiteral("fixtures"));
    m_projectDirty = true;
}

void LiveFeed::onFunctionsChanged()
{
    m_changed.insert(QStringLiteral("functions"));
    m_projectDirty = true;

    /* The function list carries names and timings, so an edit has to reach the
       clients as state, not only as an invitation to ask again. */
    m_functionsDirty = true;
}

void LiveFeed::onGroupsChanged()
{
    m_changed.insert(QStringLiteral("groups"));
    m_projectDirty = true;
}

void LiveFeed::onConsoleChanged()
{
    m_changed.insert(QStringLiteral("vc"));
    m_projectDirty = true;
}

void LiveFeed::onProjectReplaced()
{
    /* Everything is stale, including the parts nothing else reports. Cleared
       rather than added to, so the message says exactly that. */
    m_changed.clear();
    m_projectDirty = true;
}

void LiveFeed::flush()
{
    if (m_clients.isEmpty())
    {
        m_pending.clear();
        m_functionsDirty = false;
        m_chaserSteps.clear();
        m_runningShows.clear();
        m_playingVideos.clear();
        m_changed.clear();
        m_projectDirty = false;
        m_remoteDirty = false;
        return;
    }

    /* A chaser that has moved on is news, and nothing else reports it. */
    for (Function *function : m_engine->doc()->functions())
    {
        if (function->type() != Function::ChaserType)
            continue;

        const Chaser *chaser = qobject_cast<const Chaser *>(function);
        const int step = chaser->isRunning() ? chaser->currentStepIndex() : -1;

        if (m_chaserSteps.value(function->id(), -2) != step)
        {
            m_chaserSteps.insert(function->id(), step);
            m_functionsDirty = true;
        }
    }

    /* Where a running show has got to.
     *
     * Its own message rather than a field on the function list: elapsed changes
     * every tick, and marking the list dirty for it would push every function
     * in the project down every socket at the flush rate. This is three numbers.
     *
     * Without it a timeline is a drawing. With it the playhead is the show's
     * own clock, which is the difference between watching a pase and looking at
     * a picture of one. */
    for (Function *function : m_engine->doc()->functions())
    {
        if (function->type() != Function::ShowType)
            continue;

        const bool running = function->isRunning();
        if (running == false && m_runningShows.contains(function->id()) == false)
            continue;

        QJsonObject message;
        message["type"] = "show";
        message["id"] = qint64(function->id());
        message["running"] = running;
        message["paused"] = function->isPaused();
        message["elapsed"] = qint64(running ? function->elapsed() : 0);

        const QString payload =
            QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));

        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }

        if (running)
            m_runningShows.insert(function->id());
        else
            m_runningShows.remove(function->id());
    }

    /* Video, for the surfaces: started carries EVERYTHING a screen needs to
       begin playing (source name, screen, layer, geometry, rotation), sync
       every five seconds carries the show's own clock so a surface corrects
       its drift, stopped takes it down. A surface that connects mid-film
       catches up on the next sync -- it carries the same payload started
       does, on purpose. */
    const qint64 nowMs = QDateTime::currentMSecsSinceEpoch();
    for (Function *function : m_engine->doc()->functions())
    {
        if (function->type() != Function::VideoType)
            continue;

        const quint32 id = function->id();
        const bool running = function->isRunning();
        const bool known = m_playingVideos.contains(id);
        if (running == false && known == false)
            continue;

        const Video *video = qobject_cast<const Video *>(function);
        const bool paused = function->isPaused();

        QString action;
        if (running && known == false)
            action = QStringLiteral("started");
        else if (running == false)
            action = QStringLiteral("stopped");
        else if (paused != m_playingVideos.value(id).paused)
            action = paused ? QStringLiteral("paused") : QStringLiteral("resumed");
        else if (nowMs - m_playingVideos.value(id).lastSync >= 5000)
            action = QStringLiteral("sync");
        else
            continue;

        QJsonObject message;
        message["type"] = "video";
        message["id"] = qint64(id);
        message["action"] = action;
        if (action != QStringLiteral("stopped"))
        {
            message["elapsed"] = qint64(function->elapsed());
            message["serverTime"] = nowMs;
            message["paused"] = paused;
            message["screen"] = video->screen();
            message["fullscreen"] = video->fullscreen();
            message["layer"] = video->zIndex();
            const QRect geometry = video->customGeometry();
            if (geometry.isNull() == false)
            {
                QJsonObject rect;
                rect["x"] = geometry.x();
                rect["y"] = geometry.y();
                rect["width"] = geometry.width();
                rect["height"] = geometry.height();
                message["geometry"] = rect;
            }
            const QVector3D rotation = video->rotation();
            if (rotation != QVector3D(0, 0, 0))
            {
                QJsonObject rot;
                rot["x"] = rotation.x();
                rot["y"] = rotation.y();
                rot["z"] = rotation.z();
                message["rotation"] = rot;
            }
        }

        const QString payload =
            QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));
        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }

        if (running)
        {
            VideoState state;
            state.paused = paused;
            state.lastSync = (action == QStringLiteral("sync")
                              || action == QStringLiteral("started"))
                ? nowMs
                : m_playingVideos.value(id).lastSync;
            m_playingVideos.insert(id, state);
        }
        else
        {
            m_playingVideos.remove(id);
        }
    }

    /* The spectrum, at the flush rate rather than the capture's. The capture
       produces frames faster than anyone can watch, and the bars are drawn for
       a person. */
    if (m_engine->audio()->isCapturing() && m_clients.isEmpty() == false)
    {
        const QVector<uchar> spectrum = m_engine->audio()->spectrum();
        if (spectrum.isEmpty() == false)
        {
            QJsonArray bands;
            for (uchar band : spectrum)
                bands.append(int(band));

            QJsonObject message;
            message["type"] = "spectrum";
            message["bands"] = bands;
            message["volume"] = int(m_engine->audio()->volume());

            const QString payload =
                QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));

            for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
            {
                if (it.value().authenticated)
                    it.key()->sendTextMessage(payload);
            }
        }
    }

    if (m_remoteDirty)
    {
        m_remoteDirty = false;

        /* Somebody arrived or left. The count travels; whoever is showing the
           connections re-reads the list, everyone else has a number. */
        QJsonObject message;
        message["type"] = "remote";
        message["clients"] = m_clients.count();

        const QString payload =
            QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));

        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
    }

    if (m_projectDirty)
    {
        m_projectDirty = false;

        /* Nothing specific fired, so the change is one nothing reports in
           detail -- a universe renamed, an output patched. Naming the whole
           project is the honest answer, and the client reads everything back. */
        QJsonArray what;
        if (m_changed.isEmpty())
        {
            what.append(QStringLiteral("project"));
        }
        else
        {
            for (const QString &item : m_changed)
                what.append(item);
        }
        m_changed.clear();

        QJsonObject message;
        message["type"] = "changed";
        message["what"] = what;

        const QString payload =
            QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));

        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
    }

    if (m_functionsDirty)
    {
        m_functionsDirty = false;

        QJsonObject message;
        message["type"] = "functions";
        message["functions"] = JsonView::functions(m_engine->doc());
        const QString payload =
            QString::fromUtf8(QJsonDocument(message).toJson(QJsonDocument::Compact));

        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated)
                it.key()->sendTextMessage(payload);
        }
    }

    if (m_pending.isEmpty())
        return;

    for (auto frame = m_pending.constBegin(); frame != m_pending.constEnd(); ++frame)
    {
        const QByteArray packet = framePayload(frame.key(), frame.value());

        for (auto it = m_clients.begin(); it != m_clients.end(); ++it)
        {
            if (it.value().authenticated && it.value().universes.contains(frame.key()))
                it.key()->sendBinaryMessage(packet);
        }
    }

    m_pending.clear();
}
