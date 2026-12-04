#!/bin/bash
#
# Stage the daemon and everything it needs into the shell's bundle resources.
#
#   desktop/scripts/collect-sidecar.sh
#
# There is exactly ONE source of truth for what a self-contained OrchidLights
# needs -- the CMake install rules behind -Dappimage=ON, the same ones the
# headless AppImage ships with. This script runs that install into a staging
# directory and rearranges the result into the layout desktop/src-tauri's
# layout.rs expects:
#
#   resources/sidecar/
#     bin/orchidlightsd
#     bin/orchidlights-mcp       el lanzador, dos veces con dos nombres
#     bin/orchidctl
#     lib/                       engine + Qt6 + icu
#     qtplugins/platforms/       offscreen + minimal
#     plugins/orchidlights/      13 output plugins + audio/ decoders
#     share/orchidlights/        fixtures, gobos, inputprofiles, midi
#                                templates, modifier templates, rgbscripts,
#                                web, Sample.qxw
#     share/orchidlights/mcp/    el servidor MCP y el CLI, un fichero cada uno,
#                                más AGENTS.md, que el servidor sirve como
#                                recurso orchid://guide
#
# Duplicating that list here instead would be the classic two-copies bug: the
# AppImage gains a dependency, the desktop bundle silently loses audio.
#
# The web must be built first (pnpm build) -- CMake installs web/dist as-is.

set -euo pipefail

REPO=$(cd "$(dirname "$0")/../.." && pwd)
BUILD="$REPO/build-sidecar"
STAGE=$(mktemp -d)
OUT="$REPO/desktop/src-tauri/resources/sidecar"

trap 'rm -rf "$STAGE"' EXIT

[ -f "$REPO/web/dist/index.html" ] || {
    echo "web/dist is not built; run pnpm build in web/ first" >&2
    exit 1
}

# El servidor MCP y el CLI viajan como UN fichero cada uno, no como un
# node_modules de producción: 25 MB de árbol de enlaces que hay que copiar
# entero y que se rompe si falta uno, contra un megabyte que no se copia a
# medias.
[ -f "$REPO/mcp/dist/bundle/orchidlights-mcp.mjs" ] || {
    echo "el paquete de agentes no está empaquetado;" >&2
    echo "corre pnpm install && pnpm bundle en mcp/ primero" >&2
    exit 1
}

cmake -S "$REPO" -B "$BUILD" -G Ninja \
      -DCMAKE_BUILD_TYPE=Release \
      -Dserver=ON -Dappimage=ON \
      -DINSTALL_ROOT="$STAGE" > /dev/null
cmake --build "$BUILD" --parallel "$(nproc || echo 4)"
cmake --install "$BUILD" > /dev/null

# The same non-negotiable the AppImage script has: a bundle without the
# fixture library looks like it works, which is worse than not working.
[ -f "$STAGE/share/orchidlights/fixtures/FixturesMap.xml" ] || {
    echo "the fixture library was not installed" >&2
    exit 1
}
[ -f "$STAGE/share/orchidlights/web/index.html" ] || {
    echo "the web interface was not installed" >&2
    exit 1
}

rm -rf "$OUT"
mkdir -p "$OUT/bin" "$OUT/qtplugins"
# The placeholder that keeps tauri-build satisfied on machines that have not
# staged a sidecar (CI lint, a fresh checkout); harmless in the bundle.
touch "$OUT/.gitkeep"

cp "$STAGE/usr/bin/orchidlightsd" "$OUT/bin/"
cp -r "$STAGE/usr/lib" "$OUT/lib"
# Keep libraries out of the systemd unit's way: that file is for a system
# install, not for a bundle.
rm -rf "$OUT/lib/systemd"
cp -r "$STAGE/usr/plugins/platforms" "$OUT/qtplugins/platforms"
cp -r "$STAGE/usr/plugins/tls" "$OUT/qtplugins/tls"
cp -r "$STAGE/lib/qt6/plugins/orchidlights" "$OUT/plugins"
mv "$OUT/plugins" "$OUT/plugins.tmp"
mkdir -p "$OUT/plugins"
mv "$OUT/plugins.tmp" "$OUT/plugins/orchidlights"
cp -r "$STAGE/share" "$OUT/share"

# El paquete de agentes. La guía viaja junto a los bundles porque el servidor
# MCP la sirve como recurso `orchid://guide` y la busca a su lado: un servidor
# que dice "la guía no viaja con esta instalación" es un servidor al que un
# agente le pregunta cómo se hacen las cosas y no obtiene respuesta.
mkdir -p "$OUT/share/orchidlights/mcp"
cp "$REPO/mcp/dist/bundle/orchidlights-mcp.mjs" \
   "$REPO/mcp/dist/bundle/orchidctl.mjs" \
   "$REPO/AGENTS.md" "$OUT/share/orchidlights/mcp/"

# El mismo lanzador con dos nombres: decide cuál correr por el suyo.
for name in orchidlights-mcp orchidctl; do
    cp "$REPO/desktop/scripts/orchid-launcher.sh" "$OUT/bin/$name"
    chmod +x "$OUT/bin/$name"
done

# The icu glob in the CMake rules is deliberately wide and drags in static
# archives nothing at runtime can use; a bundle is no place for 80 MB of .a.
find "$OUT/lib" -name '*.a' -delete

strip "$OUT/bin/orchidlightsd" 2>/dev/null || true

# The daemon links libqlcplusengine.so and the build leaves it with NO runpath:
# on a machine where the engine also happens to be installed system-wide it
# resolves by accident, and on a clean one (the CI bundler) linuxdeploy dies
# with "Could not find dependency". $ORIGIN/../lib makes the staged tree say
# where its own engine lives, everywhere, forever.
if command -v patchelf > /dev/null; then
    patchelf --set-rpath '$ORIGIN/../lib' "$OUT/bin/orchidlightsd"
else
    echo "patchelf is missing: the staged daemon keeps no runpath and a clean" >&2
    echo "machine's bundler will not find libqlcplusengine.so" >&2
    exit 1
fi
find "$OUT/lib" -name 'libqlcplusengine.so*' -exec strip {} \; 2>/dev/null || true

# The daemon's audio decoders live under <plugins>/audio; assert rather than
# assume, because a silent bundle is the bug this whole script exists to stop.
[ -f "$OUT/plugins/orchidlights/audio/libsndfileplugin.so" ] || {
    echo "the audio decoder did not make it into the sidecar" >&2
    exit 1
}

# The assistant reaches its provider over HTTPS, through Qt's TLS plugin. A
# bundle without it works everywhere except the one place it is used.
[ -f "$OUT/qtplugins/tls/libqopensslbackend.so" ] || {
    echo "the TLS plugin did not make it into the sidecar" >&2
    exit 1
}

# Y que el lanzador encuentre de verdad lo que tiene al lado. Es una ruta
# relativa dentro del árbol, y una ruta relativa mal escrita no da error hasta
# que alguien instala el paquete.
[ -x "$OUT/bin/orchidlights-mcp" ] \
    && [ -f "$OUT/share/orchidlights/mcp/orchidlights-mcp.mjs" ] \
    && [ -f "$OUT/share/orchidlights/mcp/AGENTS.md" ] || {
    echo "el servidor MCP no llegó al sidecar" >&2
    exit 1
}

# The third-party notices, next to the COPYING and NOTICE the install put in
# share/orchidlights. Besides the sidecar, the bundle carries the web and MCP
# packages and the shell's crates, and the AppImage bundler later adds WebKit,
# GTK, the tray library and the modules they load at run time: those are named
# here, since they are not in the sidecar yet.
SYSLIB=/usr/lib/$(gcc -dumpmachine)
node "$REPO/platforms/linux/avisos-terceros.mjs" \
    --salida "$OUT/share/orchidlights" \
    --deb /usr/lib/OrchidLights/sidecar/share/orchidlights \
    --elf "$OUT" \
    --npm "$REPO/web" --npm "$REPO/mcp" \
    --cargo "$REPO/desktop/src-tauri/Cargo.toml" \
    --con libwebkit2gtk-4.1.so.0 --con "$SYSLIB/webkit2gtk-4.1" \
    --con libayatana-appindicator3.so.1 --con librsvg-2.so.2 \
    --con "$SYSLIB/gdk-pixbuf-2.0" --con "$SYSLIB/gtk-3.0" \
    --con "$SYSLIB/gio/modules"

for f in COPYING NOTICE THIRD-PARTY-NOTICES.txt; do
    [ -f "$OUT/share/orchidlights/$f" ] || {
        echo "$f did not make it into the sidecar: the bundle cannot be distributed without it" >&2
        exit 1
    }
done

echo "sidecar staged at $OUT"
du -sh "$OUT" | cut -f1
