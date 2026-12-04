#!/bin/bash
#
# Stage the daemon and everything it needs into the shell's bundle resources,
# on Windows. Runs in an MSYS2 MINGW64 shell, after the daemon has been built
# with -Dserver=ON and installed (cmake --install), which on Windows lands in
# C:/orchidlights:
#
#   desktop/scripts/collect-sidecar-windows.sh [install dir]
#
# Windows keeps QLC+'s own flat layout, the one the engine's compiled-in
# relative paths expect (Fixtures/, Plugins/, RGBScripts/... next to the
# executable). desktop/src-tauri/src/layout.rs knows it:
#
#   resources/sidecar/
#     orchidlightsd.exe, qlcplusengine.dll, Qt, MinGW and MSYS2 DLLs
#     platforms/ tls/ ...        Qt's plugins, where Qt looks first
#     Plugins/                   the output plugins, Plugins/Audio the decoders
#     Fixtures/ InputProfiles/ RGBScripts/ ... web/ api/
#     mcp/                       the MCP server and the CLI, one file each
#     orchidctl.cmd, orchidlights-mcp.cmd
#
# Needs QTDIR (the Qt the daemon was built against) and ntldd
# (mingw-w64-x86_64-ntldd). The web and the agent package must be built first.

set -euo pipefail

REPO=$(cd "$(dirname "$0")/../.." && pwd)
INSTALL=${1:-/c/orchidlights}
OUT="$REPO/desktop/src-tauri/resources/sidecar"
: "${QTDIR:?QTDIR must point at the Qt the daemon was built against}"
MINGW_BIN=$(cygpath -m "${MINGW_PREFIX:-/mingw64}/bin")
QT_BIN=$(cygpath -m "$QTDIR/bin")
# ntldd resolves through PATH: Qt's DLLs must be found in the Qt the daemon
# was built against, and nowhere else.
export PATH="$QTDIR/bin:$PATH"

[ -f "$INSTALL/orchidlightsd.exe" ] || {
    echo "no daemon in $INSTALL: build with -Dserver=ON and cmake --install first" >&2
    exit 1
}
[ -f "$REPO/mcp/dist/bundle/orchidlights-mcp.mjs" ] || {
    echo "el paquete de agentes no está empaquetado;" >&2
    echo "corre pnpm install && pnpm bundle en mcp/ primero" >&2
    exit 1
}

rm -rf "$OUT"
mkdir -p "$OUT"
cp -r "$INSTALL/." "$OUT/"
# The placeholder that keeps tauri-build satisfied on a fresh checkout.
touch "$OUT/.gitkeep"

# Qt's plugins, by hand. windeployqt is not used: the 6.4 one reads its
# module table from whatever Qt it finds and stops at the windowed platform
# plugin, which this daemon never loads. The Qt DLLs themselves are followed
# from the real imports below, like the MSYS2 ones.
#
# The shell starts the daemon with QT_QPA_PLATFORM=offscreen: it draws no
# window.
mkdir -p "$OUT/platforms"
cp "$QTDIR/plugins/platforms/qoffscreen.dll" "$QTDIR/plugins/platforms/qminimal.dll" "$OUT/platforms/"
# Image decoding and, where this Qt has them as plugins, the multimedia
# backends and the network reachability probe.
for dir in imageformats multimedia networkinformation; do
    if [ -d "$QTDIR/plugins/$dir" ]; then
        mkdir -p "$OUT/$dir"
        find "$QTDIR/plugins/$dir" -maxdepth 1 -name '*.dll' \
            -exec cp {} "$OUT/$dir/" \;
    fi
done

# TLS through Schannel, which every Windows has. The OpenSSL backend would be
# picked first and then find no OpenSSL: the assistant's HTTPS would fail.
mkdir -p "$OUT/tls"
cp "$QTDIR/plugins/tls/qschannelbackend.dll" "$QTDIR/plugins/tls/qcertonlybackend.dll" "$OUT/tls/"
rm -f "$OUT/tls/qopensslbackend.dll"

# Every DLL any binary here needs from Qt or from MSYS2 (the GCC runtime,
# libusb, libsndfile and the codecs behind it, fftw...), followed transitively
# by ntldd. A DLL missing here is a plugin that silently fails to load.
copy_msys_deps() {
    local added=1
    while [ $added -ne 0 ]; do
        added=0
        while IFS= read -r binary; do
            while IFS= read -r dep; do
                local name
                name=$(basename "$dep")
                if [ ! -f "$OUT/$name" ]; then
                    cp "$dep" "$OUT/"
                    echo "  + $name"
                    added=1
                fi
            done < <(ntldd -R "$binary" 2>/dev/null \
                     | tr '\\' '/' \
                     | grep -i -F -e "$MINGW_BIN/" -e "$QT_BIN/" \
                     | sed -E 's/^\s*[^ ]+ => (.*) \(0x[0-9a-fA-F]+\)\s*$/\1/' \
                     | sort -u)
        done < <(find "$OUT" -name '*.exe' -o -name '*.dll')
    done
}
echo "Qt and MSYS2 libraries:"
copy_msys_deps
# The runtime the daemon was compiled against, whatever ntldd resolved first:
# it is newer than the one Qt ships with, and Qt's DLLs run on it too.
for runtime in libstdc++-6.dll libgcc_s_seh-1.dll libwinpthread-1.dll; do
    cp "$MINGW_BIN/$runtime" "$OUT/"
done

# The agent package. The guide travels next to the bundles because the MCP
# server serves it as orchid://guide and looks for it beside itself.
mkdir -p "$OUT/mcp"
cp "$REPO/mcp/dist/bundle/orchidlights-mcp.mjs" \
   "$REPO/mcp/dist/bundle/orchidctl.mjs" \
   "$REPO/AGENTS.md" "$OUT/mcp/"
for name in orchidlights-mcp orchidctl; do
    printf '@echo off\r\nnode "%%~dp0mcp\\%s.mjs" %%*\r\n' "$name" > "$OUT/$name.cmd"
done

strip "$OUT/orchidlightsd.exe" "$OUT/qlcplusengine.dll" 2>/dev/null || true

# The same non-negotiables as on Linux: a bundle without the fixture library,
# the interface, the audio decoder or TLS looks like it works, which is worse
# than not working.
check() {
    [ -e "$OUT/$1" ] || { echo "missing from the sidecar: $1 ($2)" >&2; exit 1; }
}
check Fixtures/FixturesMap.xml "the fixture library"
check web/index.html "the web interface"
check platforms/qoffscreen.dll "the offscreen platform plugin"
check tls/qschannelbackend.dll "the TLS plugin"
check libstdc++-6.dll "the C++ runtime"
check Qt6Core.dll "Qt"
check Qt6HttpServer.dll "Qt's HTTP server"
check qlcplusengine.dll "the engine"
check mcp/orchidlights-mcp.mjs "the MCP server"
ls "$OUT"/Plugins/Audio/*sndfile*.dll > /dev/null 2>&1 \
    || { echo "missing from the sidecar: the audio decoder" >&2; exit 1; }

echo "sidecar staged at $OUT"
du -sh "$OUT" | cut -f1
