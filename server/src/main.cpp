/*
  OrchidLights
  main.cpp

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

#include <QCommandLineParser>
#include <QDesktopServices>
#include <QGuiApplication>
#include <QSocketNotifier>
#include <QTextStream>
#include <QUrl>

#ifdef Q_OS_UNIX
#include <sys/socket.h>
#include <csignal>
#include <unistd.h>
#endif

#include "enginehost.h"
#include "apiserver.h"
#include "qlcconfig.h"
#include "qlcfile.h"
#include "doc.h"
#include "fixture.h"
#include "function.h"
#include "inputoutputmap.h"

namespace
{
#ifdef Q_OS_UNIX
    /* The one legal bridge between a signal handler and Qt.
     *
       A handler runs between any two instructions of the program, so it may
       touch nothing of Qt's -- no event loop, no allocation, no locks. It may
       write to a socket, and a QSocketNotifier on the other end turns that
       byte into an ordinary event in the main thread, where shutting the
       engine down is safe. Without this, SIGTERM simply kills the process
       mid-tick and the rig latches whatever frame was last on the wire.
     */
    int signalPipe[2] = { -1, -1 };

    void onSignal(int)
    {
        const char byte = 1;
        // The return value is unusable here; if the write fails the process
        // is going down the hard way regardless.
        (void)!::write(signalPipe[0], &byte, sizeof(byte));
    }

    bool installSignalBridge()
    {
        if (::socketpair(AF_UNIX, SOCK_STREAM, 0, signalPipe) != 0)
            return false;

        struct sigaction action = {};
        action.sa_handler = onSignal;
        // Unqualified: macOS defines sigemptyset as a macro.
        sigemptyset(&action.sa_mask);
        action.sa_flags = SA_RESTART;

        return ::sigaction(SIGTERM, &action, nullptr) == 0
            && ::sigaction(SIGINT, &action, nullptr) == 0;
    }
#endif

    void report(QTextStream &out, const EngineHost &engine)
    {
        out << "Fixture library: " << engine.manufacturerCount() << " manufacturers" << Qt::endl;
        out << "  system: " << engine.fixtureLibraryPath() << Qt::endl;
        for (const QString &path : engine.userFixturePaths())
            out << "  user:   " << path << Qt::endl;

        if (engine.pluginPath().isEmpty())
        {
            out << "Output plugins: none" << Qt::endl;
        }
        else if (engine.loadedPlugins().isEmpty())
        {
            /* Told apart from "found none", because the two have different
               fixes and only one of them is a problem. */
            out << "Output plugins: not loaded (--no-output), from "
                << engine.pluginPath() << Qt::endl;
        }
        else
        {
            out << "Output plugins: " << engine.loadedPlugins().count()
                << " from " << engine.pluginPath() << Qt::endl;
            for (const QString &name : engine.loadedPlugins())
                out << "  " << name << Qt::endl;
        }

        /* Whether an Audio function in the project will make a sound, which
           takes two things: a decoder that can read the file, and an output to
           put the samples on. Reported on startup because a show discovering it
           at the first cue is a show discovering it too late. */
        if (engine.audioFormats().isEmpty())
        {
            out << "Audio: no decoder found, so no file will play" << Qt::endl;
        }
        else
        {
            out << "Audio: " << engine.audioFormats().count() << " formats, "
                << engine.audioOutputs().count() << " outputs" << Qt::endl;
            if (engine.audioOutputs().isEmpty())
                out << "  nowhere to play them: this machine reports no audio output"
                    << Qt::endl;
        }
    }

    void describeProject(QTextStream &out, Doc *doc, const QString &fileName)
    {
        out << "Project: " << fileName << Qt::endl;
        out << "Universes: " << doc->inputOutputMap()->universesCount() << Qt::endl;

        out << "Fixtures: " << doc->fixtures().count() << Qt::endl;
        for (Fixture *fixture : doc->fixtures())
        {
            out << "  U" << (fixture->universe() + 1)
                << " @ " << (fixture->address() + 1)
                << "-" << (fixture->address() + fixture->channels())
                << "  " << fixture->name() << Qt::endl;
        }

        const QList<Function *> functions = doc->functions();
        out << "Functions: " << functions.count() << Qt::endl;
        for (Function *function : functions)
        {
            out << "  [" << Function::typeToString(function->type()) << "] "
                << function->name() << Qt::endl;
        }
    }
}

int main(int argc, char **argv)
{
    /* QGuiApplication, not QCoreApplication: the engine pulls in QColor, QImage
       and QPainter. No window is ever created. */
    QGuiApplication app(argc, argv);

    QGuiApplication::setOrganizationName(QStringLiteral("orchidlights"));
    QGuiApplication::setApplicationName(QStringLiteral(APPNAME));
    QGuiApplication::setApplicationVersion(QStringLiteral(APPVERSION));

    /* Tells the engine there is no window manager around, so it never tries to
       raise dialogs at us. */
    QLCFile::setHasWindowManager(false);

    QCommandLineParser parser;
    parser.setApplicationDescription(
        QStringLiteral("OrchidLights lighting daemon - headless QLC+ engine with a web API"));
    parser.addHelpOption();
    parser.addVersionOption();
    parser.addPositionalArgument(QStringLiteral("project"),
                                 QStringLiteral("Project file to open (.qxw)"));

    QCommandLineOption fixturesOption(
        QStringLiteral("fixtures"),
        QStringLiteral("Directory holding the system fixture library "
                       "(the one containing FixturesMap.xml)."),
        QStringLiteral("dir"));
    parser.addOption(fixturesOption);

    QCommandLineOption pluginsOption(
        QStringLiteral("plugins"),
        QStringLiteral("Directory holding the input/output plugins."),
        QStringLiteral("dir"));
    parser.addOption(pluginsOption);

    QCommandLineOption noOutputOption(
        QStringLiteral("no-output"),
        QStringLiteral("Do not load the output plugins. The engine still runs and "
                       "functions still execute, but no DMX reaches the network."));
    parser.addOption(noOutputOption);

    QCommandLineOption checkOption(
        QStringLiteral("check"),
        QStringLiteral("Load the project, report it and exit instead of staying up."));
    parser.addOption(checkOption);

    QCommandLineOption projectsOption(
        QStringLiteral("projects"),
        QStringLiteral("Directory the API may read and write projects in. "
                       "Defaults to the directory of the project given here."),
        QStringLiteral("dir"));
    parser.addOption(projectsOption);

    QCommandLineOption portOption(
        QStringLiteral("port"),
        QStringLiteral("Port for the web API (default 9998)."),
        QStringLiteral("number"),
        QStringLiteral("9998"));
    parser.addOption(portOption);

    QCommandLineOption listenAllOption(
        QStringLiteral("listen-all"),
        QStringLiteral("Serve on every network interface instead of loopback only. "
                       "This turns the bearer token on."));
    parser.addOption(listenAllOption);

    QCommandLineOption streamRateOption(
        QStringLiteral("stream-rate"),
        QStringLiteral("How often DMX frames go out over the WebSocket, in Hz "
                       "(default 25). The engine itself runs at 50."),
        QStringLiteral("hz"),
        QStringLiteral("25"));
    parser.addOption(streamRateOption);

    QCommandLineOption openOption(
        QStringList() << QStringLiteral("open"),
        QStringLiteral("Open the web interface in the default browser once the "
                       "engine is up. This is what the menu entry uses; on a "
                       "server it is off, because there is nobody there to see "
                       "it."));
    parser.addOption(openOption);

    QCommandLineOption requireAuthOption(
        QStringLiteral("require-auth"),
        QStringLiteral("Demand the bearer token even on loopback."));
    parser.addOption(requireAuthOption);

    QCommandLineOption zeroOnExitOption(
        QStringLiteral("zero-on-exit"),
        QStringLiteral("On shutdown, send a zeroed frame before exiting, so "
                       "the rig goes dark instead of latching the last look. "
                       "Off by default: walking away from a daemon mid-show "
                       "should not black out the venue."));
    parser.addOption(zeroOnExitOption);

    parser.process(app);

    QTextStream out(stdout);
    QTextStream err(stderr);

    out << APPNAME << " " << APPVERSION << Qt::endl;

    EngineHost::Options options;
    options.fixtureDirectory = parser.value(fixturesOption);
    options.pluginDirectory = parser.value(pluginsOption);
    options.noOutput = parser.isSet(noOutputOption);

    EngineHost engine;
    QString errorMessage;

    if (engine.start(options, errorMessage) == false)
    {
        err << "ERROR: " << errorMessage << Qt::endl;
        return 1;
    }

    /* Set before loading, so an explicit directory wins over the fallback of
       "wherever the project happened to be". */
    engine.setProjectsDirectory(parser.value(projectsOption));

    report(out, engine);

    if (options.noOutput)
        out << "Output disabled (--no-output): nothing will reach the network." << Qt::endl;
    else if (engine.pluginPath().isEmpty())
        err << "WARNING: no output plugin directory found, so no DMX can be sent. "
               "Install the daemon or set ORCHID_PLUGIN_DIR." << Qt::endl;

    const QStringList args = parser.positionalArguments();
    if (args.isEmpty() == false)
    {
        if (engine.loadProject(args.first(), errorMessage) == false)
        {
            err << "Failed to load project: " << errorMessage << Qt::endl;
            return 1;
        }

        describeProject(out, engine.doc(), args.first());

        /* Doc records every fixture whose definition or mode could not be
           resolved. Those fixtures still appear above, patched at the right
           address, but they are backed by a generic dimmer -- no channel names,
           no capabilities. That is silent data loss unless it is reported. */
        const QString projectErrors = engine.projectErrors();
        if (projectErrors.isEmpty() == false)
        {
            err << Qt::endl << "Project loaded with unresolved definitions:" << Qt::endl;
            err << projectErrors << Qt::endl;
            return 2;
        }
    }

    if (parser.isSet(checkOption))
        return 0;

    bool portOk = false;
    const uint port = parser.value(portOption).toUInt(&portOk);
    if (portOk == false || port == 0 || port > 65535)
    {
        err << "ERROR: --port must be between 1 and 65535" << Qt::endl;
        return 1;
    }

    ApiServer::Options apiOptions;
    apiOptions.port = quint16(port);
    apiOptions.listenAll = parser.isSet(listenAllOption);
    apiOptions.requireAuth = parser.isSet(requireAuthOption);
    apiOptions.streamRate = parser.value(streamRateOption).toInt();

    ApiServer api(&engine);
    if (api.start(apiOptions, errorMessage) == false)
    {
        err << "ERROR: " << errorMessage << Qt::endl;
        return 1;
    }

    out << Qt::endl << "API listening on " << api.url() << Qt::endl;

    /* Every deliberate way out funnels through here: SIGTERM/SIGINT from the
       shell or a supervisor, and POST /api/v1/shutdown from a client holding
       the token. One path, so "did it stop the functions first" is not a
       question with per-exit answers. */
    const bool zeroOnExit = parser.isSet(zeroOnExitOption);
    const auto exitCleanly = [&engine, &app, zeroOnExit]() {
        engine.shutDown(zeroOnExit);
        app.quit();
    };

    QObject::connect(&api, &ApiServer::shutdownRequested, &app, exitCleanly);

#ifdef Q_OS_UNIX
    if (installSignalBridge())
    {
        auto *notifier = new QSocketNotifier(signalPipe[1], QSocketNotifier::Read, &app);
        QObject::connect(notifier, &QSocketNotifier::activated, &app,
                         [notifier, exitCleanly]() {
            char byte = 0;
            (void)!::read(notifier->socket(), &byte, sizeof(byte));
            // One shot: a second signal while winding down must not re-enter.
            notifier->setEnabled(false);
            exitCleanly();
        });
    }
    else
    {
        err << "WARNING: could not install signal handlers; "
               "a TERM will exit without stopping the engine." << Qt::endl;
    }
#endif

    if (api.auth().isRequired())
    {
        out << "Authentication: required" << Qt::endl;
        out << "  token file: " << api.auth().tokenPath() << Qt::endl;
        if (api.auth().wasGenerated())
            out << "  a new token was generated for this machine" << Qt::endl;
    }
    else
    {
        out << "Authentication: not required on loopback (see --require-auth)" << Qt::endl;
    }

    if (parser.isSet(openOption))
    {
        /* Queued, so the browser is only launched once the event loop is
           running and the server is actually accepting: opening it from here
           can beat listen() to the first request and show a connection error
           on a daemon that came up perfectly. */
        const QString url = api.url();
        QMetaObject::invokeMethod(&app, [url]() {
            QDesktopServices::openUrl(QUrl(url));
        }, Qt::QueuedConnection);

        out << "Opening " << url << " in the browser" << Qt::endl;
    }

    return app.exec();
}
