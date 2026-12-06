#!/usr/bin/env python3
"""Stage the daemon and everything it needs into the shell's bundle resources,
on macOS.

    desktop/scripts/collect-sidecar-macos.py <installed Contents> --qt <QTDIR>

Runs after the daemon has been built with -Dserver=ON and installed, which on
macOS lands in ~/OrchidLights.app/Contents with QLC+'s own layout -- the one
the engine's compiled-in relative paths expect, and the one
desktop/src-tauri/src/layout.rs knows:

    resources/sidecar/
      MacOS/orchidlightsd
      Frameworks/     the engine, Qt and the Homebrew libraries, flattened
      PlugIns/        the output plugins; Audio/ the decoders; platforms/ and
                      tls/ Qt's own
      Resources/      Fixtures/, InputProfiles/, RGBScripts/, ..., web/, api/,
                      mcp/ (the MCP server and the CLI, one file each)

Every library that is not the system's is copied into Frameworks/ and every
reference to it, wherever it pointed (Homebrew, the Qt install, @rpath,
@loader_path), is rewritten to @executable_path/../Frameworks/<name>. The
plugins are loaded by the daemon, so @executable_path is the daemon's MacOS/
for them too. Qt's frameworks travel as their bare binaries: the bundler
copies resources by following symbolic links, and a framework's links would
put every Qt library in the package three times.

Bare binaries leave QtCore with no bundle, and Qt 6.4 asks CoreFoundation
for that bundle to find its own prefix -- and crashes on the null answer,
inside QGuiApplication's constructor. A qt.conf answers first, so Qt never
asks.

Rewriting a binary breaks its signature, and Apple silicon runs nothing
unsigned, so everything is signed again ad hoc at the end.
"""

import argparse
import os
import shutil
import stat
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
OUT = REPO / "desktop/src-tauri/resources/sidecar"
FRAMEWORKS = "@executable_path/../Frameworks"
MACHO_MAGIC = {
    b"\xcf\xfa\xed\xfe",  # 64-bit, little endian
    b"\xce\xfa\xed\xfe",  # 32-bit
    b"\xca\xfe\xba\xbe",  # universal
    b"\xbe\xba\xfe\xca",
}


def run(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout


def is_macho(path):
    if path.is_symlink() or not path.is_file():
        return False
    with open(path, "rb") as handle:
        return handle.read(4) in MACHO_MAGIC


def is_system(dep):
    return dep.startswith("/System/") or dep.startswith("/usr/lib/")


def own_id(path):
    lines = run("otool", "-D", str(path)).splitlines()
    return lines[1].strip() if len(lines) > 1 else None


def dependencies(path):
    me = own_id(path)
    deps = []
    # A universal binary prints one "file (architecture x):" header per
    # architecture; the references are the indented lines under them.
    for line in run("otool", "-L", str(path)).splitlines():
        if not line[:1].isspace():
            continue
        dep = line.strip().split(" (compatibility")[0].strip()
        if dep and dep != me and dep not in deps:
            deps.append(dep)
    return deps


def thin(path):
    """Qt ships universal binaries; the package is for Apple silicon only,
    and the Intel half would double Qt's weight in it for nothing."""
    archs = run("lipo", "-archs", str(path)).split()
    if len(archs) > 1 and "arm64" in archs:
        slim = path.with_name(path.name + ".arm64")
        run("lipo", "-thin", "arm64", str(path), "-output", str(slim))
        os.replace(slim, path)


def rpaths(path):
    found, lines = [], run("otool", "-l", str(path)).splitlines()
    for i, line in enumerate(lines):
        if line.strip() == "cmd LC_RPATH":
            for follow in lines[i + 1:i + 4]:
                follow = follow.strip()
                if follow.startswith("path "):
                    found.append(follow[5:].split(" (offset")[0])
    return found


def flat_name(dep):
    """QtCore.framework/Versions/A/QtCore -> QtCore; libfoo.1.dylib stays."""
    return dep.rsplit("/", 1)[-1]


def resolve(dep, origin, search):
    """Where the library a reference names actually is, on this machine."""
    loader = origin.parent
    if dep.startswith("@loader_path/"):
        candidates = [loader / dep[len("@loader_path/"):]]
    elif dep.startswith("@executable_path/"):
        candidates = [OUT / "MacOS" / dep[len("@executable_path/"):]]
    elif dep.startswith("@rpath/"):
        tail = dep[len("@rpath/"):]
        candidates = []
        for rp in rpaths(origin) + [str(d) for d in search]:
            rp = rp.replace("@loader_path", str(loader))
            rp = rp.replace("@executable_path", str(OUT / "MacOS"))
            candidates.append(Path(rp) / tail)
    else:
        candidates = [Path(dep)]
    for candidate in candidates:
        if candidate.exists():
            return candidate.resolve()
    return None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("contents", type=Path, help="the installed .app/Contents")
    parser.add_argument("--qt", type=Path, required=True, help="QTDIR")
    args = parser.parse_args()

    contents, qt = args.contents.resolve(), args.qt.resolve()
    if not (contents / "MacOS/orchidlightsd").is_file():
        sys.exit(f"no daemon in {contents}: build with -Dserver=ON and install first")
    for bundle in ("orchidlights-mcp.mjs", "orchidctl.mjs"):
        if not (REPO / "mcp/dist/bundle" / bundle).is_file():
            sys.exit("el paquete de agentes no está empaquetado; "
                     "corre pnpm install && pnpm bundle en mcp/ primero")

    shutil.rmtree(OUT, ignore_errors=True)
    shutil.copytree(contents, OUT, symlinks=False)
    (OUT / ".gitkeep").touch()
    (OUT / "Frameworks").mkdir(exist_ok=True)

    # The shell starts the daemon offscreen, and TLS goes through the
    # system's own Secure Transport: the OpenSSL backend would be picked
    # first and find no OpenSSL.
    for kind, names in {
        "platforms": ["libqoffscreen.dylib", "libqminimal.dylib"],
        "tls": ["libqsecuretransportbackend.dylib", "libqcertonlybackend.dylib"],
    }.items():
        (OUT / "PlugIns" / kind).mkdir(parents=True, exist_ok=True)
        for name in names:
            shutil.copy2(qt / "plugins" / kind / name, OUT / "PlugIns" / kind / name)

    brew = Path(run("brew", "--prefix").strip())
    search = [OUT / "Frameworks", qt / "lib", brew / "lib"]

    # Where each staged file came from: @loader_path means the ORIGINAL
    # neighbourhood of a Homebrew library, not the one it was copied into.
    origin = {}
    queue = [p for p in sorted(OUT.rglob("*")) if is_macho(p)]
    for path in queue:
        origin[path] = path
    done = set()

    while queue:
        path = queue.pop(0)
        if path in done:
            continue
        done.add(path)
        path.chmod(path.stat().st_mode | stat.S_IWUSR)
        thin(path)
        if path.parent == OUT / "Frameworks":
            run("install_name_tool", "-id", f"{FRAMEWORKS}/{path.name}", str(path))
        for dep in dependencies(path):
            if is_system(dep):
                continue
            name = flat_name(dep)
            target = OUT / "Frameworks" / name
            if not target.exists():
                source = resolve(dep, origin[path], search)
                if source is None:
                    sys.exit(f"{path.relative_to(OUT)} needs {dep}, and it is nowhere")
                shutil.copy2(source, target)
                target.chmod(target.stat().st_mode | stat.S_IWUSR)
                origin[target] = source
                queue.append(target)
                print(f"  + {name}  ({source})")
            if dep != f"{FRAMEWORKS}/{name}":
                run("install_name_tool", "-change", dep, f"{FRAMEWORKS}/{name}", str(path))

    # Nothing may still point outside the package.
    machos = [p for p in sorted(OUT.rglob("*")) if is_macho(p)]
    stray = [(p, d) for p in machos for d in dependencies(p)
             if not is_system(d) and not d.startswith(FRAMEWORKS + "/")]
    if stray:
        for path, dep in stray:
            print(f"still outside the package: {path.relative_to(OUT)} -> {dep}", file=sys.stderr)
        sys.exit(1)

    for path in machos:
        run("codesign", "--force", "--sign", "-", str(path))

    # Qt's paths, so that QtCore never looks for the framework bundle it no
    # longer has. Qt reads qt.conf from the main bundle's resources, then
    # from beside the executable; which directory CoreFoundation takes for
    # the daemon's bundle depends on where the shell's package puts it, so
    # both get one. Relative paths are taken from the daemon's MacOS/.
    qt_conf = "[Paths]\nPrefix = ..\nPlugins = PlugIns\n"
    for where in ("MacOS", "Resources"):
        (OUT / where / "qt.conf").write_text(qt_conf)

    # The agent package, with the guide the MCP server serves as orchid://guide.
    agents = OUT / "Resources/mcp"
    agents.mkdir(parents=True, exist_ok=True)
    for name in ("orchidlights-mcp.mjs", "orchidctl.mjs"):
        shutil.copy2(REPO / "mcp/dist/bundle" / name, agents / name)
    shutil.copy2(REPO / "AGENTS.md", agents / "AGENTS.md")

    # The same non-negotiables as on Linux and Windows.
    for need, what in [
        ("Resources/Fixtures/FixturesMap.xml", "the fixture library"),
        ("Resources/web/index.html", "the web interface"),
        ("PlugIns/platforms/libqoffscreen.dylib", "the offscreen platform plugin"),
        ("PlugIns/tls/libqsecuretransportbackend.dylib", "the TLS plugin"),
        ("MacOS/qt.conf", "Qt's paths"),
        ("Resources/mcp/orchidlights-mcp.mjs", "the MCP server"),
    ]:
        if not (OUT / need).exists():
            sys.exit(f"missing from the sidecar: {need} ({what})")
    if not list((OUT / "PlugIns/Audio").glob("*sndfile*.dylib")):
        sys.exit("missing from the sidecar: the audio decoder")

    size = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file())
    print(f"sidecar staged at {OUT}: {len(machos)} binaries, {size / 1e6:.0f} MB")


if __name__ == "__main__":
    os.umask(0o022)
    main()
