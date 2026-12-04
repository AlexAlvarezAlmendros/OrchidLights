project(platforms)

if(UNIX AND NOT APPLE)
    add_subdirectory(linux)
endif()
# The Windows and macOS rules package the QLC+ applications (an NSIS script, an
# Info.plist, a fixed list of Qt frameworks). The daemon travels inside the
# desktop shell's own bundle instead, staged by desktop/scripts/.
if(WIN32 AND NOT server)
    add_subdirectory(windows)
endif()
if(APPLE AND NOT server)
    add_subdirectory(macos)
endif()
