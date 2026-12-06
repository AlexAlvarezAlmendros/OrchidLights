project(platforms)

# OrchidLights makes its own packages. QLC+'s Windows installers, macOS
# bundles and Android and iOS packaging were removed with the rest of its
# packaging; they live on in QLC+ and in this repository's history. On Windows
# and macOS the daemon travels inside the desktop shell's own installer and
# disk image, staged by desktop/scripts/.
if(UNIX AND NOT APPLE)
    add_subdirectory(linux)
endif()
