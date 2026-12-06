---
title: "Control the desk from Claude Code or OpenCode"
seoTitle: "Control DMX lights from Claude Code or OpenCode via MCP"
description: "By the end you will have OrchidLights connected to your AI agent and know how to export, review and apply a project as a text file with orchidctl."
order: 9
duration: "20 min"
level: "Advanced"
manual: ["12-escritorio-y-agentes", "01-primeros-pasos", "13-problemas-y-glosario"]
cover: "img/03-resumen-rig.png"
es: "agentes"
---

An agent is an artificial intelligence program that works in a terminal and can operate other programs, such as Claude Code or OpenCode. This tutorial is for connecting OrchidLights to one of them, so that you can write to it, for example, "add four LED PAR lights in universe 1 and create a blue scene", and it does it on the desk. It also explains `orchidctl`, a program for doing the same yourself, by typing commands in the terminal.

It is similar to the [Assistant](/en/tutorials/ai-assistant/), with one difference: the Assistant is inside OrchidLights and is used from its screen; an agent is a separate program that is used from a terminal.

## What you need

- OrchidLights installed: on Windows or macOS, with its installer; on Linux, with the `.deb` package or with the AppImage. They are on the [Download](/en/download/) page, and installation is explained in [Install OrchidLights](/en/tutorials/install/).
- Node 18 or newer. Node is the program that runs the MCP server and `orchidctl`, and it does not come inside OrchidLights. On Linux, the `.deb` package recommends it, so a normal installation with `apt` usually brings it in; on Windows and macOS you download it from [nodejs.org](https://nodejs.org).
- Claude Code or OpenCode installed.
- OrchidLights running: the desktop application open, or the engine started from a terminal.
- Knowing how to use a terminal.

## Step 1: practice without turning on any lights

The **engine** is the part of OrchidLights that calculates the lighting and sends the DMX signal (DMX is the standard system used to control lighting fixtures) to the lights. The signal goes out through **universes**: each universe is a DMX line with 512 channels, and each **channel** is a value from 0 to 255 that controls one thing on a light, such as its red or its intensity. While the engine has an active output, any channel the agent writes reaches the connected lights, even if nobody is watching the venue.

> **While you experiment, use the `--no-output` option.** With it the engine works the same, but it sends no signal to the fixtures. It is an option of the engine started from a terminal; the desktop application does not have it.

The engine on its own is only downloadable as `OrchidLights-daemon-x86_64.AppImage`, on the [Download](/en/download/) page. Start it like this:

```bash
chmod +x OrchidLights-daemon-x86_64.AppImage
./OrchidLights-daemon-x86_64.AppImage --no-output my-show.qxw
```

If you compiled OrchidLights from the source code, the equivalent command is `orchidlightsd --no-output my-show.qxw`. The `.deb` package does not install `orchidlightsd`: it carries the engine inside the desktop application.

If the desktop application is open, close it first: while it is open, the agent and `orchidctl` talk to it. If you prefer to work with the application, leave the universes you test with without output: in *Build › Patch*, **Universos** (Universes) tab, set the **Salida** (Output) field to "ninguna" (none).

## Step 2: register the MCP server

**MCP** is the system an agent uses to connect to another program and use its tools. OrchidLights comes with an **MCP server**, the `orchidlights-mcp` program, which gives the agent about twenty tools: see the status of the desk, search for lights in the library (the list of light models the program knows), apply changes, start functions, read the DMX, save, undo, etc. A **function** is an action the program performs with the lights, for example a scene with some fixed colors.

You register it only once. Choose the case that applies to you.

### Claude Code, with the `.deb` package

```bash
claude mcp add orchidlights -- orchidlights-mcp
```

### Claude Code, with the AppImage

The AppImage does not leave any program in the PATH (the list of folders where the terminal looks for programs). That is why the AppImage itself acts as the MCP server, with the `--mcp` option:

```bash
claude mcp add orchidlights -- /path/to/OrchidLights_amd64.AppImage --mcp
```

Replace `/path/to/OrchidLights_amd64.AppImage` with the path and name of your file; the name usually includes the version number. That path is what gets registered: if you move the file, register it again.

### Claude Code, on Windows

On Windows no program is left in the PATH either, so the application itself acts as the MCP server, with the `--mcp` option. In PowerShell:

```powershell
claude mcp add orchidlights -- "$env:LOCALAPPDATA\OrchidLights\orchidlights-desktop.exe" --mcp
```

### Claude Code, on macOS

The same as on Windows, with the application that is inside *Applications*:

```bash
claude mcp add orchidlights -- /Applications/OrchidLights.app/Contents/MacOS/orchidlights-desktop --mcp
```

### OpenCode

Add this to your `opencode.json` file:

```json
{ "mcp": { "orchidlights": { "type": "local", "command": ["orchidlights-mcp"] } } }
```

With the AppImage, the command is the path of the file followed by `--mcp`: `"command": ["/path/to/OrchidLights_amd64.AppImage", "--mcp"]`.

### Why no port is written

A **port** is a number that, together with the address of the computer, says where a program receives connections. The desktop application asks for port 9998, but if that port is taken it uses another free one. A registration with the port written in would work until the day the application ended up on a different one, and on that day it would talk to another desk.

That is why the application writes down where it started, in the file `~/.orchidlights/desktop-url`, and deletes that file when it closes. The MCP server and `orchidctl` read that file; if it does not exist, they use `http://127.0.0.1:9998`, which is where the engine started from a terminal listens. You do not need to type any password either: on the same computer, both read the desk's key on their own (`~/.orchidlights/api-token`).

## Step 3: ask the agent for something

1. Open Claude Code or OpenCode.
2. First ask it to read the guide for agents. The MCP server offers it as `orchid://guide`; it is the same text as [AGENTS.md](https://github.com/AlexAlvarezAlmendros/OrchidLights/blob/integracion/AGENTS.md) (in Spanish).
3. Write what you want. For example: "Read orchid://guide. Then add four LED PARs in universe 1 from address 1, create a blue scene, turn it on and check with the DMX that the light arrives. Do not save yet."
4. Look at the result in the OrchidLights window: the new lights are in *Build › Patch* and the scene is in *Build › Functions*.

![The list of lights in Build › Patch, with the name, universe, address and mode of each one](img/03-fixtures.png)

Three things worth knowing:

- **Nothing is saved on its own.** What the agent does lives in memory until it is saved. Ask it to save, or save yourself with **Save** or with `orchidctl save`.
- **It can be undone.** If the agent applies many changes at once, a single undo cancels them all: `Ctrl+Z` in the window or `orchidctl undo`.
- **Undo does not turn the lights off.** Turning on a function is not a change to the project. To stop it, use **STOP** or `orchidctl stop`.

## Step 4: control the desk with `orchidctl`

`orchidctl` is a program for controlling OrchidLights by typing commands in the terminal. It is useful for automating tasks and for people who prefer the keyboard. With the `.deb` package you type `orchidctl`; with the AppImage, the file followed by `--ctl`:

```bash
orchidctl status
/path/to/OrchidLights_amd64.AppImage --ctl status
```

On Windows, `orchidctl` is inside the installation, in the `sidecar` folder. In PowerShell:

```powershell
& "$env:LOCALAPPDATA\OrchidLights\sidecar\orchidctl.cmd" status
```

On macOS it is the application followed by `--ctl`. In Terminal:

```bash
/Applications/OrchidLights.app/Contents/MacOS/orchidlights-desktop --ctl status
```

The examples that follow use `orchidctl`: replace it with whatever applies to your system.

The basic commands:

| Command | What it does |
|---|---|
| `orchidctl status` | Shows which project is open and which functions are running. |
| `orchidctl run "Azul noche"` | Turns on the function with that name. |
| `orchidctl stop` | Stops all functions. With a name, it stops only that one. |
| `orchidctl blackout on` | Turns off all the lights instantly. With `off`, the output comes back. |
| `orchidctl dmx 1` | Shows the values going out on universe 1. |
| `orchidctl library martin` | Searches for lights in the list of models. |
| `orchidctl save` | Saves the project. |
| `orchidctl undo` | Undoes the last change. With `redo`, it redoes it. |
| `orchidctl auto on` | Turns on the [autopilot](/en/tutorials/autopilot/). With `off`, it turns it off. |

`orchidctl` on its own shows the full list of commands.

## Step 5: work with the project as a text file

OrchidLights can turn the project into a text file in **YAML** format (an orderly text format that uses indentation, easy to read and edit), and it can also change the project from a file like that. This is useful for having a readable copy, for comparing two versions of a show, and for preparing or fixing a show with a text editor or with the agent.

1. Save the open project to the file `show.yaml`:

   ```bash
   orchidctl export -o show.yaml
   ```

   The file includes the universes, the lights, the functions and the autopilot rules. To include the console as well (the buttons and sliders you use to run the show), add `--console`.

2. Open `show.yaml` in a text editor and change whatever you want. This is what it looks like inside:

   ```yaml
   orchidlights: 1
   stage: {width: 10, height: 5, depth: 6, units: meters}
   universes:
     - name: Escenario
   fixtures:
     - name: Par 1
       manufacturer: Stairville
       model: LED PAR56
       mode: Mode 1
       universe: 1
       address: 1
   functions:
     - name: Azul noche
       type: Scene
       values:
         - {fixture: Par 1, channel: Blue, value: 255}
   ```

3. See what would change, without changing anything:

   ```bash
   orchidctl diff show.yaml
   ```

   Each line starts with `+` (created), `~` (changed) or `-` (deleted). At the end it gives the total, for example `haría: +1 ~0 -0` ("would do").

4. Apply the file and save the project:

   ```bash
   orchidctl apply show.yaml --save
   ```

   Without `--save`, the changes stay in memory until you type `orchidctl save`.

5. If you do not like the result, `orchidctl undo` undoes the whole apply at once.

How the file behaves when you apply it:

| Rule | What it means |
|---|---|
| **Everything is identified by its name** | Lights, functions and channels are written by their name (`channel: Blue`), not by a number. Universes and addresses start at 1. |
| **It is checked before it is applied** | If the file has an error, for example a light that does not exist, nothing is applied and all the problems are shown at once. |
| **Only what is different is changed** | If you apply it twice, the second time changes nothing. |
| **It does not delete what it does not mention** | If the file only talks about the scenes, the lights are not touched. |

> **`--prune` does the opposite of the last rule:** `orchidctl apply show.yaml --prune` deletes from the project everything the file does not mention. Use it only with a complete file, and first review what it would delete with `orchidctl diff show.yaml --prune`.

The file is also a good backup, because it keeps the autopilot rules, which QLC+ loses if you save the project from QLC+. There is a complete example in [ejemplo-show.yaml](https://github.com/AlexAlvarezAlmendros/OrchidLights/blob/integracion/docs/api/ejemplo-show.yaml): four PAR lights placed on the stage, a dimmer, two scenes and a chaser (a function that plays scenes one after another).

## Step 6: check that the light arrives

A command that gives no error does not mean that the lights receive signal. Check it like this:

```bash
orchidctl run "Azul noche"
orchidctl dmx 1
orchidctl stop
```

`orchidctl dmx 1` shows one line for each channel of universe 1 that has a value: the channel number, the value (from 0 to 255) and which light and channel it belongs to, for example `Par 1 · Blue`. These are the values after the Grand Master (the control that sets the intensity of all the lights at once), that is, what the lights receive.

If it says `universo 1: a oscuras` (universe 1: dark) while a function is on, something is failing along the signal path. Check it with the list in [Problems and glossary](13-problemas-y-glosario.md) (in Spanish).

## If something does not work

- **"hace falta Node 18 o más nuevo y no lo encuentro" (Node 18 or newer is needed and I cannot find it) appears.** Cause: Node is not installed, or it is an old version. Solution: on Linux, install it with `sudo apt install nodejs`; on Windows and macOS, from [nodejs.org](https://nodejs.org). If you have it in an unusual folder, point to it like this: `ORCHID_NODE=/path/to/node orchidctl status`.
- **The terminal says it cannot find `orchidctl` or `orchidlights-mcp`.** Cause: you are using the AppImage, Windows or macOS, where nothing is left in the PATH. Solution: use the commands from steps 2 and 4 for your system.
- **`orchidctl` or the agent cannot connect to the desk.** Cause: OrchidLights is not running. Solution: open the desktop application or start the engine from a terminal, and try `orchidctl status`.
- **`orchidctl apply` rejects the file and changes nothing.** Cause: the file has an error, for example a light or a mode that does not exist. Solution: correct the problems in the list and try again with `orchidctl diff`.
- **You removed something from the file, but it is still in the project.** Cause: applying does not delete what the file does not mention. Solution: delete it in the window, or apply with `--prune` after reviewing the `diff`.
- **The agent's changes were gone after closing.** Cause: nobody saved the project. Solution: use `orchidctl save`, apply with `--save`, or ask the agent to save.
- **The exported file does not include the console.** Cause: `export` does not include it unless you ask for it. Solution: `orchidctl export --console -o show.yaml`.
- **The agent cannot edit the console of a QLC+ 4 project.** Cause: those projects have no identifiers on their controls. Solution: in *Live › Console*, enter **Edit** and click **Asignar identificadores** (Assign identifiers) once. It does not change anything else.

## Next step

- [AGENTS.md](https://github.com/AlexAlvarezAlmendros/OrchidLights/blob/integracion/AGENTS.md) (in Spanish): the complete guide for agents, with the rules worth knowing before building a whole show.
- The [Desktop and agents](12-escritorio-y-agentes.md) (in Spanish) chapter of the manual.
