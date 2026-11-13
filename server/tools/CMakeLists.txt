# Bench tools: built with the daemon, never installed. They measure what the
# daemon would do with a recording instead of a room.

add_executable(orchid-earbench
    earbench.cpp
    ../src/energymeter.cpp ../src/energymeter.h
)

target_include_directories(orchid-earbench PRIVATE
    ../src
    ../../engine/src
    ../../engine/audio/src
)

target_link_libraries(orchid-earbench PRIVATE
    Qt${QT_MAJOR_VERSION}::Core
    Qt${QT_MAJOR_VERSION}::Multimedia
    qlcplusengine
)
