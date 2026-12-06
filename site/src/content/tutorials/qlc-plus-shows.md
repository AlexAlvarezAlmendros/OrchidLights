---
title: "Bring your QLC+ shows over"
seoTitle: "Open and edit your QLC+ shows in free DMX software"
description: "By the end you will have your QLC+ show open and editable in OrchidLights, with your fixture profiles in place and a copy that keeps what QLC+ does not save."
order: 7
duration: "20 min"
level: "Intermediate"
manual: ["01-primeros-pasos", "02-barra-del-show", "03-patch", "05-consola", "12-escritorio-y-agentes", "13-problemas-y-glosario"]
cover: "img/02-menu-proyecto.png"
es: "qlcplus"
---

This tutorial explains how to open in OrchidLights the shows you made with QLC+, the lighting control program that OrchidLights comes from. It lets you keep using your shows without rebuilding them: for example, open the project for a tour that you built in QLC+ and run it from a tablet, or open it again in QLC+ if you need to.

## What you need

- OrchidLights installed. If you do not have it yet, follow [Install OrchidLights](/en/tutorials/install/).
- The file of your QLC+ show, which ends in `.qxw`.
- If you created your own profiles for any light in QLC+, their `.qxf` files (what they are is explained below).

## What the two programs have in common

OrchidLights uses the same lighting engine as QLC+ and the same file format, `.qxw`. Because of that:

- A project made in QLC+ opens in OrchidLights.
- A project saved in OrchidLights opens in QLC+.
- The list of light models is the QLC+ list: more than 1,700 models.

Some screens have a different name. The QLC+ virtual console (*Virtual Console*) is the **Console** here, and the *Simple Desk* is the **Desk**.

## Step 1: check the file (optional)

If you have the engine AppImage, you can check the show before you open it. The `--check` option opens the project, shows what it contains and closes, without sending anything to the lights:

```bash
cd ~/Downloads
./OrchidLights-daemon-x86_64.AppImage --check --no-output ~/shows/my-show.qxw
```

The output lists the lights (`Fixtures:`), with their universe and their channels, and the functions (`Functions:`). If any light is missing its profile, `Project loaded with unresolved definitions:` appears at the end, with the manufacturer and the model it cannot find. In that case, follow step 2 before you open the show.

## Step 2: bring the profiles of your lights

A **profile** (or definition) of a light is a `.qxf` file that describes its channels: which one is the red, which one is the intensity, which one is the rotation. With it, the program knows what each channel does. OrchidLights comes with the profiles from the QLC+ list.

If you created or modified profiles in QLC+, those files are not in the list. OrchidLights looks for them in two folders:

| Folder | What it contains |
|---|---|
| `~/.qlcplus/fixtures` | The folder where QLC+ keeps user profiles. OrchidLights reads it too. |
| `~/.orchidlights/fixtures` | The OrchidLights folder for user profiles. |

The `~` symbol is your home folder.

- **If you used QLC+ on this same computer**, you do not have to do anything: your profiles are already in `~/.qlcplus/fixtures`.
- **If the show comes from another computer**, copy its `.qxf` files to the OrchidLights folder:

  ```bash
  mkdir -p ~/.orchidlights/fixtures
  cp /path/to/your-profiles/*.qxf ~/.orchidlights/fixtures/
  ```

Then close OrchidLights and open it again: profiles are read at startup. If one of your profiles has the same manufacturer and model as one in the list, the program uses yours.

The input profiles you created in QLC+ are read too, from `~/.qlcplus/inputprofiles`. An input profile is the list of the controls of an external controller, such as a MIDI controller, each one with its name.

OrchidLights does not have a `.qxf` profile editor yet. To create a new profile, use the QLC+ fixture editor and copy the file to `~/.orchidlights/fixtures`.

## Step 3: open the show

> **Before you open it near the lights:** the show keeps the outputs it had in QLC+. If this computer is connected to the network or to the adapter of the lights, they will come on as soon as you press a button. To check the show calmly, open it with the engine alone and the `--no-output` option.

**In the desktop app:**

1. Click the project name, at the top left. The project menu opens.
2. Click *Open…* and choose your `.qxw` file.

If you installed the `.deb` package, you can also open it by double-clicking the file.

**With the engine alone:** start it with the file at the end. It opens in the browser:

```bash
cd ~/Downloads
./OrchidLights-daemon-x86_64.AppImage --no-output --open ~/shows/my-show.qxw
```

In the browser, the *Open* section of the project menu shows the `.qxw` files in that same folder.

When you open it, you will see that **the console does not look the same as in QLC+**. QLC+ puts each control in a fixed position, designed for one particular screen. OrchidLights puts the controls in rows that adapt to the width of each screen, from the computer to the phone, and keeps their order. If you want a different order, change it in *Live › Console › Ordenar* (Arrange).

## Step 4: if the show is from QLC+ 4, assign identifiers

Projects saved with QLC+ 4 have no **widget identifiers**. A widget is each control on the console (a button, a fader…), and the identifier is the number the program uses to tell each one apart. Without it, the console of that project cannot be edited.

1. Go to *Live › Console* and click **Edit** in the top bar.
2. If the project is from QLC+ 4, a notice appears saying that there are widgets without an identifier, from an old version of QLC+. The affected controls show "sin identificador" (no identifier).
3. Click **Asignar identificadores** (Assign identifiers). You only have to do it once, and it does not change anything else in the show.
4. Click **Save** in the top bar, so that the identifiers stay in the file.

Do it as soon as you open the project, even if you are not going to edit anything: the level faders of that project do not respond either until they have their identifier.

## Step 5: check the outputs and the inputs

1. Go to *Build › Patch › Universos* (Universes).
2. Check the **Salida** (Output) of each universe: it is the connection through which the signal is sent to the lights. If the show was made on another computer, that connection may not exist on this one (for example, a different network card). Choose it again.
3. If you use a MIDI controller, check the **Entrada** (Input) and the **Perfil de entrada** (Input profile) of the universe it is connected to.

If the list of outputs is empty, the engine was started with `--no-output`. That is expected while you check the show.

## Step 6: save an OrchidLights version

To keep the original QLC+ file intact, the first time use *Save as…* in the project menu and give it another name. After that, save your changes with the **Save** button in the top bar.

## Going back and forth between OrchidLights and QLC+

Almost all of the show works the same in both programs. For example, the keys assigned to the console buttons and the placement of the lights on the Plan also work in QLC+, and a tempo dial made in QLC+ works in OrchidLights.

There are three OrchidLights things that QLC+ does not know. OrchidLights saves them in its own sections of the `.qxw` file. QLC+ warns that it does not understand them and opens the show anyway, but **if you save the project from QLC+, those sections are lost**:

| What it is | What happens when you save in QLC+ |
|---|---|
| The order of the console controls, the one you change in *Ordenar* mode | The order is lost. The controls are kept. |
| The autopilot rules, which say which functions it can use and when | The rules are lost. The functions are kept. |
| The **Override** buttons, which put a color scene on top of what is on | In QLC+ they work as normal buttons. |

![The console in Ordenar mode: each control can be dragged to another place, and that order is what QLC+ does not save](img/05-ordenar.png)

### Make a copy that keeps everything

The `orchidctl export` command saves the open project to a text file that includes the order of the console and the autopilot rules. If someone later saves the show from QLC+, that copy lets you get them back.

With OrchidLights open and your show loaded, type this in a terminal:

```bash
orchidctl export -o my-show.yaml
```

To get back what was lost, open the show in OrchidLights and type:

```bash
orchidctl diff my-show.yaml          # shows what would change, without changing anything
orchidctl apply my-show.yaml --save  # applies it and saves the project
```

`orchidctl` comes with the `.deb` package. With the desktop AppImage, you type `./OrchidLights_<version>_amd64.AppImage --ctl` instead of `orchidctl`. It needs Node.js 18 or later. The commands are explained in the manual chapter [Desktop and agents](12-escritorio-y-agentes.md) (in Spanish).

## Copying parts of another show

To reuse lights or functions from another `.qxw` without opening all of it, use *Import from another project…* in the project menu:

1. Choose the file.
2. Tick the lights and the functions you want to copy.
3. Click **Importar** (Import).

A ticked function is copied with everything it needs to work, even if you do not tick it: its scenes, its groups and its palettes. Do this from the desktop app: from the browser, the program asks for the master key.

## If something does not work

- **I cannot edit the console.** The project comes from QLC+ 4 and its widgets have no identifier. In *Live › Console › Edit*, click **Asignar identificadores**.
- **A light appears as "· sin definición" (no definition) in *Build › Patch › Fixtures*.** The program is missing its `.qxf` profile, and treats it as a simple dimmer, without channel names. Copy the file to `~/.orchidlights/fixtures` and open the program again.
- **The engine closes at startup and says `Project loaded with unresolved definitions`.** It is the same problem: the profile of a light is missing, and the engine does not start, so that you do not treat that light as a simple dimmer without noticing. Copy the `.qxf` it names to `~/.orchidlights/fixtures` and start the engine again.
- **I have lost the order of the console or the autopilot rules.** The project was saved from QLC+. Get them back with `orchidctl apply` from a copy made with `orchidctl export`.
- **I click a color over a sequence and I get a mix, for example magenta.** With a normal button, colors add up. In *Console › Edit*, change the button: in **Al pulsar** (On press), choose **Override**. It is explained in [Color palettes](05-consola.md#paletas-de-color) (in Spanish).
- **No light comes on.** The universe has no output, or has one that does not exist on this computer. Choose it in *Build › Patch › Universos*, in the **Salida** field.
- **The MIDI controller does nothing.** The universe has no input. In *Build › Patch › Universos*, choose the **Entrada** and its **Perfil de entrada**.
- **`orchidctl` says "hace falta Node 18 o más nuevo" (Node 18 or newer is needed).** Install Node.js: `sudo apt install nodejs`.

## Next step

- [Control the lights from your phone](/en/tutorials/control-from-phone/): use your QLC+ show from a phone or a tablet.
- [Make your lights follow the music: the autopilot](/en/tutorials/autopilot/): let the program change the lights of your show following the music.
