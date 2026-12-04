project(platforms)

# OrchidLights is packaged for Linux only. QLC+'s Windows installers, macOS
# bundles and Android and iOS packaging were removed with the rest of its
# packaging; they live on in QLC+ and in this repository's history.
if(UNIX AND NOT APPLE)
    add_subdirectory(linux)
endif()
