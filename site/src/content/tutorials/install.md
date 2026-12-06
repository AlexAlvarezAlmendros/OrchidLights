---
title: "Install OrchidLights and open the demo show"
seoTitle: "Install free DMX lighting software on Windows, Mac and Linux"
description: "By the end you will have OrchidLights installed on Windows, macOS or Linux and the “Sala Orquídea” demo show open, ready to try without turning on any light."
order: 1
duration: "15 min"
level: "Beginner"
manual: ["01-primeros-pasos", "02-barra-del-show", "03-patch", "07-planta-y-escenario", "10-dispositivos-y-acceso", "12-escritorio-y-agentes", "13-problemas-y-glosario"]
cover: "img/01-ventana.png"
es: "instalar"
---

This tutorial explains how to install OrchidLights on a computer with Windows, macOS or Linux, and how to open the demo show, called “Sala Orquídea”. It is for getting the program running and seeing a complete show before you build your own: for example, to press its buttons and see on screen what color each light turns, without any light connected.

## What you need

- A computer with one of these systems:
  - Windows 10 or 11, 64-bit.
  - A Mac with Apple silicon (M1 or later) and macOS 15 Sequoia or later. Macs with an Intel processor do not have a version yet.
  - 64-bit Linux for Intel or AMD processors. On the downloads, this type of computer is labeled `x86_64` or `amd64`.
- On Linux, a terminal: the window where you type commands. The steps are given as commands so that you can copy them. You also need administrator permission (`sudo`), but only if you install the `.deb` package.
- No lights. This whole tutorial works without any devices connected.

## Before you choose: the two parts of the program

OrchidLights has two parts:

- The **engine**, which calculates the lighting and sends the signal to the lights.
- The **interface**, which is the screen you operate: buttons, faders (sliding controls) and lists.

The interface appears in its own window, if you use the desktop app, or in a web browser. Both show exactly the same thing.

## Step 1: choose what to download

Go to the [Downloads](/en/download/) page. There is one file for Windows, one for macOS and three for Linux, and you only need one:

| File | What it is | When to choose it |
|---|---|---|
| `OrchidLights_<version>_x64-setup.exe` | The installer of the desktop app for Windows. It installs for your user, without administrator permissions. | If you use Windows. |
| `OrchidLights_<version>_aarch64.dmg` | The desktop app for macOS, inside a disk image: a file that opens as if it were a folder. | If you use a Mac with Apple silicon. |
| `OrchidLights_<version>_amd64.deb` | The desktop app, as an installation package for Debian and Ubuntu. It appears in the applications menu and opens show files with a double click. | If you use Debian or Ubuntu. This is the recommended option. |
| `OrchidLights_<version>_amd64.AppImage` | The same desktop app, in a single file that runs without installing anything. It needs WebKitGTK 2.38 or later on the system, a library that draws the window. | If you use another Linux distribution, or if you want to try it without installing. |
| `OrchidLights-daemon-x86_64.AppImage` | Only the engine, without a window. The interface opens in the browser of that computer or of another one. | For a fixed computer in a venue that runs without a screen, or if you prefer to use the browser. |

An **AppImage** is a file that contains the whole program. It is not installed: you give it permission to run and then open it.

Next to the files there is `SHA256SUMS.txt`. It is for checking that the download arrived complete and unchanged. It is optional. If you downloaded it to the same folder, on Linux type:

```bash
cd ~/Downloads
sha256sum -c --ignore-missing SHA256SUMS.txt
```

On macOS the command is `shasum -a 256 -c --ignore-missing SHA256SUMS.txt`, in the Terminal. It checks the files you have downloaded and marks any file that does not match as failed: in that case, download that file again. On Windows, `Get-FileHash` in PowerShell gives the checksum of the installer, which must be the same as the one shown on the downloads page.

## Step 2: install or prepare the program

Follow only the section for the file you chose.

### Windows

1. Open the file `OrchidLights_<version>_x64-setup.exe`.
2. If the “Windows protected your PC” window appears, click *More info* and then *Run anyway*. The warning appears because the installer is not yet signed with a publisher certificate, which is how Windows recognizes who publishes a program.
3. Follow the installer. OrchidLights installs for your user, without asking for administrator permissions, and appears in the Start menu.
4. Open it from the Start menu. The first time, Windows Firewall asks whether OrchidLights can use the network: allow it on private networks. That is the way in for the phones and tablets that operate the desk.

If you use a USB to DMX adapter with an FTDI chip, such as the Enttec ones, Windows installs its driver the first time you plug it in. If it does not, the driver you need is D2XX, from the FTDI website.

### macOS

1. Open the file `OrchidLights_<version>_aarch64.dmg`. A window opens with the app.
2. Drag **OrchidLights** to the *Applications* folder.
3. Open it from *Applications*. The first time, macOS does not open it, because the app is not yet signed by Apple, and shows a warning: click *Done*. Then go to *System Settings › Privacy & Security*, scroll down to the message about OrchidLights and click *Open Anyway*. You only need to do this the first time.
4. Accept the **local network** permission it asks for at startup. Without it, the signal does not go out to network lights and phones cannot connect. If you use audio to follow the tempo of the music, it will also ask for the microphone.

If macOS says the app “is damaged and can't be opened”, it is not damaged: this is the mark macOS puts on files downloaded from the internet. Remove it by typing this in the Terminal, and open the app again:

```bash
xattr -dr com.apple.quarantine /Applications/OrchidLights.app
```

### Linux: desktop app, `.deb` package

1. Open a terminal in the download folder and install the package. Replace `<version>` with the number your file has, for example `0.2.0`:

   ```bash
   cd ~/Downloads
   sudo apt install ./OrchidLights_<version>_amd64.deb
   ```

   The `./` before the name tells `apt` to use that file. `apt` also installs whatever the system is missing to open the window.

2. Open the app from the applications menu, where it appears as **OrchidLights**, or type in a terminal:

   ```bash
   orchidlights-desktop
   ```

The package also installs two commands for advanced users: `orchidctl`, to operate the program from the terminal, and `orchidlights-mcp`, to connect it to an artificial intelligence agent. Both need Node.js 18 or later. The rest of the program does not.

### Linux: desktop app, AppImage

1. Give it permission to run and open it:

   ```bash
   cd ~/Downloads
   chmod +x OrchidLights_<version>_amd64.AppImage
   ./OrchidLights_<version>_amd64.AppImage
   ```

2. To open it again later, repeat only the last command.

The AppImage is not added to the applications menu and does not open show files with a double click. The `orchidctl` command is used like this: `./OrchidLights_<version>_amd64.AppImage --ctl status`.

### Linux: engine only, engine AppImage

1. Give it permission to run and start it with the `--open` option, which opens the interface in the browser:

   ```bash
   cd ~/Downloads
   chmod +x OrchidLights-daemon-x86_64.AppImage
   ./OrchidLights-daemon-x86_64.AppImage --open
   ```

2. If the browser does not open by itself, type this address in it: `http://127.0.0.1:9998`. `127.0.0.1` is the address of the computer itself, and `9998` is the **port**, the number that tells OrchidLights apart from other programs on the same computer.

3. Leave the terminal open. The engine runs while the terminal is open. To stop it, press `Ctrl+C` in the terminal.

The engine AppImage accepts the same options as the `orchidlightsd` command in the [manual](01-primeros-pasos.md) (in Spanish). The most useful ones:

| Option | What it is for |
|---|---|
| `--no-output` | Sends no signal to the lights. Useful for learning and testing. |
| `--open` | Opens the interface in the browser at startup. |
| `--port 9999` | Uses another port. The address becomes `http://127.0.0.1:9999`. |
| `--projects ~/shows` | Chooses the folder where the browser opens and saves projects. If you do not set it, it is the folder of the project you start with. |
| `--listen-all` | Allows connections from other devices on the network, for example a phone. |
| `--check show.qxw` | Opens a project, shows what it contains and exits. Useful for checking a file. |

If you open the program without any project, the console shows “Una mesa vacía” (An empty desk), with the three steps to start one. This is explained in [Your first show in four steps](/en/tutorials/first-show/).

## Step 3: download the demo show

The demo show is an example project with eight LED PAR lights, four moving heads (lights that turn and change direction), a strobe and the house light. All the screenshots in the manual are made with it.

Download it from this link: [sala-orquidea.qxw](sala-orquidea.qxw). Save it in your *Downloads* folder, which is the one the commands in the next steps use.

`.qxw` files are OrchidLights projects. It is the same format that QLC+, another lighting program, uses.

## Step 4: open the show

**In the desktop app:**

1. Click the project name, at the top left. The project menu opens.
2. Click *Open…* and choose the file `sala-orquidea.qxw`.

If you installed the `.deb` on Linux, you can also open it by double-clicking the file, or with the command `orchidlights-desktop ~/Downloads/sala-orquidea.qxw`. On Windows and macOS, open it from the project menu.

**With the engine only:** stop the engine if it is running (`Ctrl+C`) and start it with the file at the end:

```bash
cd ~/Downloads
./OrchidLights-daemon-x86_64.AppImage --no-output --open sala-orquidea.qxw
```

In both cases, go to *Live › Console* in the sidebar. The **Console** is the screen with the show's buttons. In this show they are grouped into *Looks*, *Paletas* (Palettes), *Posiciones* (Positions), *Efectos* (Effects), *Niveles* (Levels) and *Secuencia* (Sequence).

## Step 5: try it

1. Press the **Azul noche** (Night blue) button. The button fills with its color and shows the ▶ symbol: the function is running. A **function** is something the program does with the lights, such as setting them to a color.
2. In the sidebar, click *Live › Plan*. You will see a plan seen from above, with each light drawn in the color it is giving at that moment.

   ![The plan of the demo show: each light is a circle in the color it is giving, and below there are buttons to start functions](img/07-planta.png)

3. At the bottom of the Plan, press **Persecución** (Chase). It is a sequence of colors that repeats: the circles change color by themselves.
4. Press **STOP**, at the top right. It stops all the functions that are running.

If one day you see nothing, remember that **BLACKOUT**, also at the top right, turns everything off. While it is on, the button says **SALIR DE BLACKOUT** (Leave blackout).

## Practice without sending signal to the lights

The signal the lights receive is called **DMX**: it is the standard system for controlling lighting devices. It is sent through **universes**, which are lines of 512 **channels**. Each channel is a number from 0 to 255 that controls one thing of a light: its red, its intensity, its rotation, etc.

There are two ways to practice without the signal reaching any device:

- **With the engine only**, start it with `--no-output`, as in step 4. Everything works the same, but nothing is sent. In *Build › Patch › Universos* (Universes), the list of outputs is empty: this is normal.
- **With the desktop app**, which does not have the `--no-output` option, leave the universes without an output. You do this in *Build › Patch › Universos*, in the *Salida* (Output) field of each universe. A universe without an output sends nothing to the lights.

The demo show is already set up for practice. Its universe “Escenario” (Stage) sends the signal over ArtNet (a system for sending DMX over a computer network) to the address `127.0.0.1`, which is the computer itself. That is why the signal does not go out to the network. In the image, it is field number 2:

![The card of the “Escenario” universe in the Patch, with the ArtNet output to the address 127.0.0.1](img/03-universo.png)

> **Before you connect real lights**, check which output each universe has. If a universe sends over the network, the lights connected to that network turn on as soon as you press a button.

## If you use an ENTTEC USB interface

ENTTEC's USB to DMX interfaces connect the computer to the lights through a USB cable. When you plug one in, it appears by name in the *Salida* (Output) and *Entrada* (Input) lists of each universe, in *Build › Patch › Universos*. This is what each one can do:

| Interface | What it can do |
|---|---|
| **Open DMX USB** (70303) | One universe of output. It cannot receive DMX. |
| **DMX USB Pro** (70304) | One universe, either output or input, but not both at once. If you choose the same Pro as both the input and the output, the program uses it in only one of the two directions. |
| **DMX USB Pro Mk2** (70314) | Two ports. Port 1 is output or input; port 2 is output or MIDI. |

To use the MIDI of the Pro Mk2 you need ENTTEC's MIDI breakout accessory, which is sold separately. While MIDI is in use, port 2 does not send DMX.

## Open it from a phone

The desktop app starts the engine open to the network, so that you can connect from a phone or a tablet. With the engine only, you have to start it with `--listen-all`. In both cases, each phone needs to be registered in *Settings › Devices*. This is explained in [Control the lights from your phone](/en/tutorials/control-from-phone/).

## Leave it running as a service

A service is a program that runs in the background, without a window. It is for keeping the engine running even if you log out of the computer, for example on a fixed computer in a venue. It is only available on Linux.

The OrchidLights service is installed when you compile the program from its source code and install it on the system. The `.deb` package and the AppImages do not include it. With that installation, you turn it on like this:

```bash
systemctl --user enable --now orchidlights
sudo loginctl enable-linger $USER
```

The first command starts the engine and makes it start by itself every time you log in. The second keeps it running even if nobody has logged in. Then you open it in the browser at `http://127.0.0.1:9998`. The instructions for compiling are in the [repository README](https://github.com/AlexAlvarezAlmendros/OrchidLights#compilar).

## If something does not work

- **Windows does not let you open the installer.** If *Run anyway* does not appear in the “Windows protected your PC” window, click *More info* first. If your computer belongs to a company, its configuration may not allow installing unsigned programs: ask the person who manages it.
- **On Windows, phones cannot connect.** Windows Firewall may have blocked OrchidLights. In *Windows Security › Firewall & network protection › Allow an app through firewall*, tick OrchidLights for private networks.
- **macOS does not open the app.** If the warning only offers *Move to Trash* or says the app is damaged, follow the [macOS](#macos) steps of this tutorial: *Open Anyway* in *Privacy & Security*, or the `xattr` command.
- **On macOS the signal does not reach network lights.** Check that OrchidLights has permission in *System Settings › Privacy & Security › Local Network*.
- **The AppImage does not open and the message mentions FUSE.** FUSE is a Linux component that AppImages use to open, and your system does not have it. Start the AppImage with `APPIMAGE_EXTRACT_AND_RUN=1` in front, for example `APPIMAGE_EXTRACT_AND_RUN=1 ./OrchidLights-daemon-x86_64.AppImage --open`. This is how the project's automated tests start it, and they run without FUSE. The other usual solution is to install version 2 of FUSE from your distribution; on Ubuntu 24.04 the package is called `libfuse2t64`.
- **The desktop AppImage does not start.** One possible cause is that the system does not have WebKitGTK 2.38 or later, which this AppImage needs. If you use Debian or Ubuntu, install the `.deb` package instead: `apt` installs whatever is missing.
- **The engine closes at startup and says `Could not listen on 127.0.0.1:9998`.** Another program is already using that port, usually another copy of OrchidLights or the desktop app. Close it, or start the engine with `--port 9999` and go to `http://127.0.0.1:9999`.
- **The browser shows “Este daemon pide un token” (This daemon asks for a token).** You are connecting to an engine that is open to the network without being registered. This happens, for example, if you open the desktop app's engine in the browser. On that computer, use the app window. To connect from another device, register it as explained in [Control the lights from your phone](/en/tutorials/control-from-phone/).
- **The list of outputs is empty.** The engine was started with `--no-output`. If you want to send signal to the lights, start it without that option.
- **I press a button and nothing changes in the Plan.** Blackout may be on (the button says **SALIR DE BLACKOUT**), or the Grand Master may be down. The Grand Master is the **GM** control, which sets the intensity of all the lights. Press **SALIR DE BLACKOUT**, or press **GM** and raise it.

## Next step

- [Your first show in four steps](/en/tutorials/first-show/): build a show from scratch, with your lights, a scene and a button.
- If you already have QLC+ shows: [Bring your QLC+ shows over](/en/tutorials/qlc-plus-shows/).
