set(module_name "orchidlightsd")

add_executable(${module_name}
    main.cpp
    aigateway.cpp aigateway.h
    apiauth.cpp apiauth.h
    audioinput.cpp audioinput.h
    audiotriggers.cpp audiotriggers.h
    autopilot.cpp autopilot.h
    autorules.cpp autorules.h
    projectstyle.cpp projectstyle.h
    energymeter.cpp energymeter.h
    musicclock.cpp musicclock.h
    inputrouter.cpp inputrouter.h
    clockscheduler.cpp clockscheduler.h
    widgetactions.cpp widgetactions.h
    apiserver.cpp apiserver.h
    consolelayout.cpp consolelayout.h
    docwriter.cpp docwriter.h
    projectimport.cpp projectimport.h
    undoring.cpp undoring.h
    enginehost.cpp enginehost.h
    fixturelibrary.cpp fixturelibrary.h
    installpaths.cpp installpaths.h
    virtualconsole.cpp virtualconsole.h
    vcpatch.cpp vcpatch.h
    jsonview.cpp jsonview.h
    levelsource.cpp levelsource.h
    simpledesksource.cpp simpledesksource.h
    livefeed.cpp livefeed.h
    workspaceloader.cpp workspaceloader.h
    xmltree.cpp xmltree.h
)

target_include_directories(${module_name} PRIVATE
    ../../engine/src
    ../../engine/audio/src
)

target_link_libraries(${module_name} PRIVATE
    Qt${QT_MAJOR_VERSION}::Core
    Qt${QT_MAJOR_VERSION}::Gui
    Qt${QT_MAJOR_VERSION}::Qml
    Qt${QT_MAJOR_VERSION}::HttpServer
    Qt${QT_MAJOR_VERSION}::Network
    Qt${QT_MAJOR_VERSION}::WebSockets
    Qt${QT_MAJOR_VERSION}::Multimedia
    qlcplusengine
)

install(TARGETS ${module_name}
    DESTINATION ${INSTALLROOT}/${BINDIR}
)
