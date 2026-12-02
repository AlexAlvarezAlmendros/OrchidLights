/*
  OrchidLights
  autorules.cpp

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

#include <QXmlStreamWriter>
#include <QXmlStreamReader>
#include <QJsonDocument>

#include "autorules.h"

#include "qlcchannel.h"
#include "function.h"
#include "fixture.h"
#include "scene.h"
#include "doc.h"

namespace
{
    const char *const LEVELS[] = {"low", "mid", "high"};
    const double SPEEDS[] = {0.25, 0.5, 1.0, 2.0, 4.0};

    QStringList energyNames(int energy)
    {
        QStringList names;
        for (int i = 0; i < 3; i++)
        {
            if (energy & (1 << i))
                names << QString::fromLatin1(LEVELS[i]);
        }
        return names;
    }

    bool energyFromNames(const QStringList &names, int &energy)
    {
        int bits = 0;
        for (const QString &name : names)
        {
            int bit = 0;
            for (int i = 0; i < 3; i++)
            {
                if (name == QString::fromLatin1(LEVELS[i]))
                    bit = 1 << i;
            }
            if (bit == 0)
                return false;
            bits |= bit;
        }

        /* An empty list is "any", the same as leaving it out: a rule that
           could never play is not something anybody means to write. */
        energy = bits == 0 ? int(AutoRule::AnyEnergy) : bits;
        return true;
    }

    bool validSpeed(double speed)
    {
        for (double one : SPEEDS)
        {
            if (qFuzzyCompare(one, speed))
                return true;
        }
        return false;
    }

    QJsonObject layerJson(const AutoSettings::Layer &layer, bool ordered)
    {
        QJsonObject json;
        json["enabled"] = layer.enabled;
        if (ordered)
            json["order"] = layer.sequence ? QStringLiteral("sequence") : QStringLiteral("random");
        return json;
    }

    bool mergeLayer(const QJsonValue &value, const QString &name, bool ordered,
                    AutoSettings::Layer &layer, QString &errorMessage)
    {
        if (value.isUndefined())
            return true;
        if (value.isObject() == false)
        {
            errorMessage = QStringLiteral("layers.%1 must be an object").arg(name);
            return false;
        }

        const QJsonObject json = value.toObject();
        if (json.contains("enabled"))
        {
            if (json.value("enabled").isBool() == false)
            {
                errorMessage = QStringLiteral("layers.%1.enabled must be true or false").arg(name);
                return false;
            }
            layer.enabled = json.value("enabled").toBool();
        }

        if (json.contains("order"))
        {
            const QString order = json.value("order").toString();
            if (ordered == false
                || (order != QStringLiteral("random") && order != QStringLiteral("sequence")))
            {
                errorMessage = ordered
                    ? QStringLiteral("layers.%1.order is random or sequence").arg(name)
                    : QStringLiteral("layers.%1 has no order: it does not choose between "
                                     "functions").arg(name);
                return false;
            }
            layer.sequence = order == QStringLiteral("sequence");
        }
        return true;
    }
}

/*****************************************************************************
 * AutoRule
 *****************************************************************************/

AutoRule AutoRule::defaults(Role role)
{
    AutoRule rule;
    rule.role = role;

    if (role == Accent)
    {
        /* An accent is the thing that happens on the drop and is over a bar
           later; the other three are states that last. */
        rule.enter = Drop;
        rule.holdMin = 1;
        rule.holdMax = 0;
    }
    return rule;
}

QString AutoRule::roleName(Role role)
{
    switch (role)
    {
    case Color:
        return QStringLiteral("color");
    case Position:
        return QStringLiteral("position");
    case Accent:
        return QStringLiteral("accent");
    default:
        return QStringLiteral("look");
    }
}

bool AutoRule::roleFromName(const QString &name, Role &role)
{
    if (name == QStringLiteral("look"))
        role = Look;
    else if (name == QStringLiteral("color"))
        role = Color;
    else if (name == QStringLiteral("position"))
        role = Position;
    else if (name == QStringLiteral("accent"))
        role = Accent;
    else
        return false;
    return true;
}

QString AutoRule::enterName(Enter enter)
{
    switch (enter)
    {
    case Bar:
        return QStringLiteral("bar");
    case Section:
        return QStringLiteral("section");
    case Drop:
        return QStringLiteral("drop");
    case Break:
        return QStringLiteral("break");
    default:
        return QStringLiteral("phrase");
    }
}

bool AutoRule::enterFromName(const QString &name, Enter &enter)
{
    if (name == QStringLiteral("bar"))
        enter = Bar;
    else if (name == QStringLiteral("phrase"))
        enter = Phrase;
    else if (name == QStringLiteral("section"))
        enter = Section;
    else if (name == QStringLiteral("drop"))
        enter = Drop;
    else if (name == QStringLiteral("break"))
        enter = Break;
    else
        return false;
    return true;
}

QJsonObject AutoRule::toJson(quint32 functionId) const
{
    QJsonObject hold;
    hold["min"] = holdMin;
    hold["max"] = holdMax;

    QJsonObject json;
    json["function"] = qint64(functionId);
    json["role"] = roleName(role);
    json["energy"] = QJsonArray::fromStringList(energyNames(energy));
    json["enter"] = enterName(enter);
    json["hold"] = hold;
    json["weight"] = weight;
    json["speed"] = speed;
    return json;
}

bool AutoRule::fromJson(const QJsonObject &json, AutoRule &rule, QString &errorMessage)
{
    Role role = Look;
    if (roleFromName(json.value("role").toString(), role) == false)
    {
        errorMessage = QStringLiteral("\"role\" is look, color, position or accent");
        return false;
    }

    AutoRule parsed = defaults(role);

    if (json.contains("energy"))
    {
        QStringList names;
        const QJsonValue energy = json.value("energy");
        if (energy.isString())
            names << energy.toString();
        else
        {
            for (const QJsonValue &one : energy.toArray())
                names << one.toString();
        }

        if ((energy.isArray() == false && energy.isString() == false)
            || energyFromNames(names, parsed.energy) == false)
        {
            errorMessage = QStringLiteral("\"energy\" is a list of low, mid and high");
            return false;
        }
    }

    if (json.contains("enter")
        && enterFromName(json.value("enter").toString(), parsed.enter) == false)
    {
        errorMessage = QStringLiteral("\"enter\" is bar, phrase, section, drop or break");
        return false;
    }

    if (json.contains("hold"))
    {
        const QJsonObject hold = json.value("hold").toObject();
        if (json.value("hold").isObject() == false)
        {
            errorMessage = QStringLiteral("\"hold\" is {min, max}, in bars");
            return false;
        }
        if (hold.contains("min"))
            parsed.holdMin = hold.value("min").toInt(-1);
        if (hold.contains("max"))
            parsed.holdMax = hold.value("max").toInt(-1);
    }

    if (parsed.holdMin < 1 || parsed.holdMin > 1024)
    {
        errorMessage = QStringLiteral("hold.min must be between 1 and 1024 bars");
        return false;
    }
    if (parsed.holdMax != 0 && (parsed.holdMax < parsed.holdMin || parsed.holdMax > 4096))
    {
        errorMessage = QStringLiteral(
            "hold.max must be 0 (no limit) or between hold.min and 4096 bars");
        return false;
    }

    if (json.contains("weight"))
        parsed.weight = json.value("weight").toInt(-1);
    if (parsed.weight < 1 || parsed.weight > 10)
    {
        errorMessage = QStringLiteral("\"weight\" must be between 1 and 10");
        return false;
    }

    if (json.contains("speed"))
        parsed.speed = json.value("speed").toDouble(-1.0);
    if (validSpeed(parsed.speed) == false)
    {
        errorMessage = QStringLiteral("\"speed\" is 0.25, 0.5, 1, 2 or 4");
        return false;
    }

    rule = parsed;
    return true;
}

/*****************************************************************************
 * AutoSettings
 *****************************************************************************/

AutoSettings::AutoSettings()
{
    /* Colours in order is what a palette bank is: the next one, not a
       surprise. And accents are off until asked for -- a strobe nobody
       expected is the one thing an autopilot must not do on its first night. */
    color.sequence = true;
    accent.enabled = false;
}

bool AutoSettings::isDefault() const
{
    return toJson() == AutoSettings().toJson();
}

const AutoSettings::Layer &AutoSettings::layer(AutoRule::Role role) const
{
    switch (role)
    {
    case AutoRule::Color:
        return color;
    case AutoRule::Position:
        return position;
    case AutoRule::Accent:
        return accent;
    default:
        return look;
    }
}

QJsonObject AutoSettings::toJson() const
{
    QJsonObject layers;
    layers["look"] = layerJson(look, true);
    layers["color"] = layerJson(color, true);
    layers["position"] = layerJson(position, true);
    layers["accent"] = layerJson(accent, false);
    layers["tempo"] = layerJson(tempo, false);

    QJsonObject silence;
    silence["after"] = silenceAfter;
    silence["function"] = silenceFunction == UINT_MAX ? QJsonValue() : QJsonValue(qint64(silenceFunction));

    QJsonObject json;
    json["beatsPerBar"] = beatsPerBar;
    json["barsPerPhrase"] = barsPerPhrase;
    json["manualHold"] = manualHold;
    json["layers"] = layers;
    json["silence"] = silence;
    return json;
}

bool AutoSettings::merge(const QJsonObject &json, const Doc *doc, QString &errorMessage)
{
    AutoSettings next = *this;

    if (json.contains("beatsPerBar"))
    {
        next.beatsPerBar = json.value("beatsPerBar").toInt(-1);
        if (next.beatsPerBar < 1 || next.beatsPerBar > 16)
        {
            errorMessage = QStringLiteral("beatsPerBar must be between 1 and 16");
            return false;
        }
    }

    if (json.contains("barsPerPhrase"))
    {
        next.barsPerPhrase = json.value("barsPerPhrase").toInt(-1);
        if (next.barsPerPhrase < 1 || next.barsPerPhrase > 64)
        {
            errorMessage = QStringLiteral("barsPerPhrase must be between 1 and 64");
            return false;
        }
    }

    if (json.contains("manualHold"))
    {
        next.manualHold = json.value("manualHold").toInt(-1);
        if (next.manualHold < 0 || next.manualHold > 1024)
        {
            errorMessage = QStringLiteral("manualHold must be between 0 and 1024 bars");
            return false;
        }
    }

    if (json.contains("layers"))
    {
        if (json.value("layers").isObject() == false)
        {
            errorMessage = QStringLiteral("\"layers\" must be an object");
            return false;
        }

        const QJsonObject layers = json.value("layers").toObject();
        for (const QString &name : layers.keys())
        {
            if (QStringList{"look", "color", "position", "accent", "tempo"}.contains(name) == false)
            {
                errorMessage = QStringLiteral(
                    "No layer called \"%1\": look, color, position, accent or tempo").arg(name);
                return false;
            }
        }

        if (mergeLayer(layers.value("look"), QStringLiteral("look"), true, next.look, errorMessage) == false
            || mergeLayer(layers.value("color"), QStringLiteral("color"), true, next.color, errorMessage) == false
            || mergeLayer(layers.value("position"), QStringLiteral("position"), true, next.position, errorMessage) == false
            || mergeLayer(layers.value("accent"), QStringLiteral("accent"), false, next.accent, errorMessage) == false
            || mergeLayer(layers.value("tempo"), QStringLiteral("tempo"), false, next.tempo, errorMessage) == false)
        {
            return false;
        }
    }

    if (json.contains("silence"))
    {
        if (json.value("silence").isObject() == false)
        {
            errorMessage = QStringLiteral("\"silence\" is {after, function}");
            return false;
        }

        const QJsonObject silence = json.value("silence").toObject();
        if (silence.contains("after"))
        {
            next.silenceAfter = silence.value("after").toInt(-1);
            if (next.silenceAfter < 0 || next.silenceAfter > 600)
            {
                errorMessage = QStringLiteral("silence.after must be between 0 and 600 seconds");
                return false;
            }
        }

        if (silence.contains("function"))
        {
            const QJsonValue function = silence.value("function");
            if (function.isNull())
                next.silenceFunction = UINT_MAX;
            else
            {
                const int id = function.toInt(-1);
                if (id < 0 || doc == nullptr || doc->function(quint32(id)) == nullptr)
                {
                    errorMessage = QStringLiteral("silence.function: no function with id %1")
                                       .arg(function.toVariant().toString());
                    return false;
                }
                next.silenceFunction = quint32(id);
            }
        }
    }

    *this = next;
    return true;
}

/*****************************************************************************
 * AutoRules
 *****************************************************************************/

AutoRules::AutoRules(Doc *doc, QObject *parent)
    : QObject(parent)
    , m_doc(doc)
{
    Q_ASSERT(doc != nullptr);

    /* A rule goes when its function goes. Doc hands out the lowest free id,
       so one left behind would be inherited by the next function created --
       a scene nobody marked, playing on the drop. */
    connect(doc, &Doc::functionRemoved, this, [this](quint32 id) {
        bool gone = m_rules.remove(id) > 0;
        if (m_settings.silenceFunction == id)
        {
            m_settings.silenceFunction = UINT_MAX;
            gone = true;
        }
        if (gone)
            emit changed();
    });
}

QList<quint32> AutoRules::functionsOf(AutoRule::Role role) const
{
    QList<quint32> ids;
    for (auto it = m_rules.constBegin(); it != m_rules.constEnd(); ++it)
    {
        if (it.value().role == role)
            ids.append(it.key());
    }
    return ids;
}

void AutoRules::setRule(quint32 functionId, const AutoRule &rule)
{
    m_rules.insert(functionId, rule);
    emit changed();
}

void AutoRules::removeRule(quint32 functionId)
{
    if (m_rules.remove(functionId) > 0)
        emit changed();
}

void AutoRules::setSettings(const AutoSettings &settings)
{
    m_settings = settings;
    emit changed();
}

void AutoRules::clear()
{
    m_rules.clear();
    m_settings = AutoSettings();
    emit changed();
}

QJsonArray AutoRules::rulesJson() const
{
    QJsonArray rules;
    for (auto it = m_rules.constBegin(); it != m_rules.constEnd(); ++it)
        rules.append(it.value().toJson(it.key()));
    return rules;
}

bool AutoRules::parseRule(const QJsonObject &body, AutoRule &rule, QString &errorMessage)
{
    return AutoRule::fromJson(body, rule, errorMessage);
}

bool AutoRules::parseSettings(const QJsonObject &body, AutoSettings &settings,
                              QString &errorMessage) const
{
    settings = m_settings;
    return settings.merge(body, m_doc, errorMessage);
}

QJsonArray AutoRules::suggestions() const
{
    QJsonArray list;
    for (const Function *function : m_doc->functions())
    {
        if (m_rules.contains(function->id()))
            continue;

        /* A show is the whole evening on a timeline, and a script or a sound
           is not a look: none of them is something to rotate through. */
        const Function::Type type = function->type();
        if (type == Function::ShowType || type == Function::ScriptType
            || type == Function::AudioType || type == Function::VideoType)
        {
            continue;
        }

        QJsonObject one;
        one["function"] = qint64(function->id());
        one["name"] = function->name();
        one["type"] = Function::typeToString(type);
        one["role"] = AutoRule::roleName(suggestRole(m_doc, function));
        list.append(one);
    }
    return list;
}

bool AutoRules::isAutoSection(const QString &section)
{
    QXmlStreamReader reader(section);
    return reader.readNextStartElement() && reader.name() == KXMLOrchidAuto;
}

void AutoRules::load(QStringList &preservedSections)
{
    m_rules.clear();
    m_settings = AutoSettings();

    for (int i = preservedSections.count() - 1; i >= 0; i--)
    {
        if (isAutoSection(preservedSections.at(i)) == false)
            continue;

        const QString section = preservedSections.takeAt(i);
        QXmlStreamReader reader(section);
        reader.readNextStartElement();

        while (reader.readNextStartElement())
        {
            const QXmlStreamAttributes attributes = reader.attributes();

            if (reader.name() == QStringLiteral("Settings"))
            {
                /* Through the same door as the API, so a file edited by hand
                   is held to the same limits as a request -- and a value out
                   of range leaves the default rather than a clock that counts
                   zero beats to the bar. */
                QJsonObject json;
                if (attributes.hasAttribute(QStringLiteral("BeatsPerBar")))
                    json["beatsPerBar"] = attributes.value(QStringLiteral("BeatsPerBar")).toInt();
                if (attributes.hasAttribute(QStringLiteral("BarsPerPhrase")))
                    json["barsPerPhrase"] = attributes.value(QStringLiteral("BarsPerPhrase")).toInt();
                if (attributes.hasAttribute(QStringLiteral("ManualHold")))
                    json["manualHold"] = attributes.value(QStringLiteral("ManualHold")).toInt();

                QJsonObject silence;
                if (attributes.hasAttribute(QStringLiteral("SilenceAfter")))
                    silence["after"] = attributes.value(QStringLiteral("SilenceAfter")).toInt();
                if (attributes.hasAttribute(QStringLiteral("SilenceFunction")))
                    silence["function"] = attributes.value(QStringLiteral("SilenceFunction")).toInt();
                if (silence.isEmpty() == false)
                    json["silence"] = silence;

                QJsonObject layers;
                while (reader.readNextStartElement())
                {
                    if (reader.name() == QStringLiteral("Layer"))
                    {
                        const QXmlStreamAttributes layer = reader.attributes();
                        QJsonObject one;
                        one["enabled"] = layer.value(QStringLiteral("Enabled")).toInt() != 0;
                        if (layer.hasAttribute(QStringLiteral("Order")))
                            one["order"] = layer.value(QStringLiteral("Order")).toString();
                        layers.insert(layer.value(QStringLiteral("Name")).toString(), one);
                    }
                    reader.skipCurrentElement();
                }
                if (layers.isEmpty() == false)
                    json["layers"] = layers;

                /* Field by field: one bad value must not cost the rest. */
                for (const QString &key : json.keys())
                {
                    QJsonObject single;
                    single.insert(key, json.value(key));
                    QString ignored;
                    m_settings.merge(single, m_doc, ignored);
                }
                continue;
            }

            if (reader.name() == QStringLiteral("Rule"))
            {
                bool ok = false;
                const quint32 id = attributes.value(QStringLiteral("Function")).toUInt(&ok);

                QJsonObject hold;
                hold["min"] = attributes.value(QStringLiteral("HoldMin")).toInt();
                hold["max"] = attributes.value(QStringLiteral("HoldMax")).toInt();

                QJsonObject json;
                json["role"] = attributes.value(QStringLiteral("Role")).toString();
                json["energy"] = QJsonArray::fromStringList(
                    attributes.value(QStringLiteral("Energy")).toString()
                        .split(QLatin1Char(','), Qt::SkipEmptyParts));
                json["enter"] = attributes.value(QStringLiteral("Enter")).toString();
                json["hold"] = hold;
                json["weight"] = attributes.value(QStringLiteral("Weight")).toInt();
                json["speed"] = attributes.value(QStringLiteral("Speed")).toDouble();

                AutoRule rule;
                QString ignored;
                /* A rule for a function that is not there is a rule for
                   whichever function gets that id next. */
                if (ok && m_doc->function(id) != nullptr
                    && AutoRule::fromJson(json, rule, ignored))
                {
                    m_rules.insert(id, rule);
                }
            }

            reader.skipCurrentElement();
        }
    }

    emit changed();
}

QString AutoRules::toXml() const
{
    if (m_rules.isEmpty() && m_settings.isDefault())
        return QString();

    QString xml;
    QXmlStreamWriter writer(&xml);
    writer.setAutoFormatting(true);
    writer.setAutoFormattingIndent(1);

    writer.writeStartElement(KXMLOrchidAuto);
    writer.writeAttribute(QStringLiteral("Version"), QStringLiteral("1"));

    writer.writeStartElement(QStringLiteral("Settings"));
    writer.writeAttribute(QStringLiteral("BeatsPerBar"), QString::number(m_settings.beatsPerBar));
    writer.writeAttribute(QStringLiteral("BarsPerPhrase"), QString::number(m_settings.barsPerPhrase));
    writer.writeAttribute(QStringLiteral("ManualHold"), QString::number(m_settings.manualHold));
    writer.writeAttribute(QStringLiteral("SilenceAfter"), QString::number(m_settings.silenceAfter));
    if (m_settings.silenceFunction != UINT_MAX)
    {
        writer.writeAttribute(QStringLiteral("SilenceFunction"),
                              QString::number(m_settings.silenceFunction));
    }

    const auto writeLayer = [&writer](const QString &name, const AutoSettings::Layer &layer,
                                      bool ordered) {
        writer.writeStartElement(QStringLiteral("Layer"));
        writer.writeAttribute(QStringLiteral("Name"), name);
        writer.writeAttribute(QStringLiteral("Enabled"), layer.enabled ? QStringLiteral("1")
                                                                       : QStringLiteral("0"));
        if (ordered)
        {
            writer.writeAttribute(QStringLiteral("Order"),
                                  layer.sequence ? QStringLiteral("sequence")
                                                 : QStringLiteral("random"));
        }
        writer.writeEndElement();
    };
    writeLayer(QStringLiteral("look"), m_settings.look, true);
    writeLayer(QStringLiteral("color"), m_settings.color, true);
    writeLayer(QStringLiteral("position"), m_settings.position, true);
    writeLayer(QStringLiteral("accent"), m_settings.accent, false);
    writeLayer(QStringLiteral("tempo"), m_settings.tempo, false);
    writer.writeEndElement(); // Settings

    for (auto it = m_rules.constBegin(); it != m_rules.constEnd(); ++it)
    {
        const AutoRule &rule = it.value();
        writer.writeStartElement(QStringLiteral("Rule"));
        writer.writeAttribute(QStringLiteral("Function"), QString::number(it.key()));
        writer.writeAttribute(QStringLiteral("Role"), AutoRule::roleName(rule.role));
        writer.writeAttribute(QStringLiteral("Energy"),
                              energyNames(rule.energy).join(QLatin1Char(',')));
        writer.writeAttribute(QStringLiteral("Enter"), AutoRule::enterName(rule.enter));
        writer.writeAttribute(QStringLiteral("HoldMin"), QString::number(rule.holdMin));
        writer.writeAttribute(QStringLiteral("HoldMax"), QString::number(rule.holdMax));
        writer.writeAttribute(QStringLiteral("Weight"), QString::number(rule.weight));
        writer.writeAttribute(QStringLiteral("Speed"), QString::number(rule.speed));
        writer.writeEndElement();
    }

    writer.writeEndElement();
    return xml;
}

QByteArray AutoRules::ruleSnapshot(quint32 functionId) const
{
    const auto it = m_rules.constFind(functionId);
    if (it == m_rules.constEnd())
        return QByteArray();
    return QJsonDocument(it.value().toJson(functionId)).toJson(QJsonDocument::Compact);
}

void AutoRules::restoreRule(quint32 functionId, const QByteArray &snapshot)
{
    AutoRule rule;
    QString ignored;
    if (snapshot.isEmpty() == false
        && AutoRule::fromJson(QJsonDocument::fromJson(snapshot).object(), rule, ignored))
    {
        if (m_rules.contains(functionId) == false
            || m_rules.value(functionId).toJson(functionId) != rule.toJson(functionId))
        {
            setRule(functionId, rule);
        }
        return;
    }

    removeRule(functionId);
}

QByteArray AutoRules::settingsSnapshot() const
{
    return QJsonDocument(m_settings.toJson()).toJson(QJsonDocument::Compact);
}

void AutoRules::restoreSettings(const QByteArray &snapshot)
{
    AutoSettings settings;
    QString ignored;
    if (settings.merge(QJsonDocument::fromJson(snapshot).object(), m_doc, ignored))
        setSettings(settings);
}

AutoRule::Role AutoRules::suggestRole(const Doc *doc, const Function *function)
{
    if (function == nullptr || function->type() != Function::SceneType)
        return AutoRule::Look;

    const Scene *scene = qobject_cast<const Scene *>(function);
    if (scene == nullptr)
        return AutoRule::Look;

    int colour = 0;
    int position = 0;
    int shutter = 0;
    int other = 0;

    for (const SceneValue &value : scene->values())
    {
        const Fixture *fixture = doc->fixture(value.fxi);
        const QLCChannel *channel = fixture != nullptr ? fixture->channel(value.channel) : nullptr;
        if (channel == nullptr)
        {
            other++;
            continue;
        }

        switch (channel->group())
        {
        case QLCChannel::Colour:
            colour++;
            break;
        case QLCChannel::Intensity:
            /* A red channel is an intensity to the engine and a colour to
               everybody else; a dimmer is neither. */
            if (channel->colour() != QLCChannel::NoColour)
                colour++;
            else
                other++;
            break;
        case QLCChannel::Pan:
        case QLCChannel::Tilt:
            position++;
            break;
        case QLCChannel::Shutter:
            shutter++;
            break;
        default:
            other++;
            break;
        }
    }

    if (other > 0)
        return AutoRule::Look;
    if (colour > 0 && position == 0 && shutter == 0)
        return AutoRule::Color;
    if (position > 0 && colour == 0 && shutter == 0)
        return AutoRule::Position;
    if (shutter > 0 && colour == 0 && position == 0)
        return AutoRule::Accent;
    return AutoRule::Look;
}
