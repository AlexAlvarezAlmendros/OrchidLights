---
title: "Your first show in four steps"
seoTitle: "DMX lighting software tutorial: your first show in 4 steps"
description: "By the end you will have a saved project with your lights added, a color scene and a console button that turns it on and off."
order: 2
duration: "30 min"
level: "Beginner"
manual: ["01-primeros-pasos", "02-barra-del-show", "03-patch", "04-funciones", "05-consola", "06-mesa", "07-planta-y-escenario", "13-problemas-y-glosario"]
cover: "img/01-mesa-vacia.png"
es: "primer-show"
---

This tutorial explains how to build a show from an empty project. It is for learning the order in which any show is prepared: first you tell the program which lights you have, then you create what they are going to do, then you put that on buttons, and finally you operate it live. For example, at the end you will have a “BLUE” button that sets your lights to blue with one press.

## What you need

- OrchidLights installed. If you do not have it yet, follow [Install OrchidLights](/en/tutorials/install/).
- If you are going to use real lights: the **DMX address** and the **mode** of each one. You can see and change both in the menu or the switches of the light itself. What they are is explained just below.
- If you have no lights, that is fine: you can do everything and see the result on screen.

## The words you will use

| Word | What it is |
|---|---|
| **DMX** | The standard system used to control lighting devices. |
| **Fixture** | A lighting device: a spotlight, a moving head, a dimmer (a device that regulates intensity). In this tutorial it is called a “light”. |
| **Channel** | A number from 0 to 255 that controls one thing of a light: its red, its intensity, its rotation, etc. Each light uses several channels. |
| **Universe** | A DMX line with 512 channels. The signal to the connected lights is sent through it. |
| **Address** | The number of the first channel a light uses, from 1 to 512. It is the same number that is set on the light itself. |
| **Mode** | The setting of a light that decides how many channels it uses. The same light can have, for example, a 5-channel mode and a 12-channel mode. |

## Before you start: an empty project

**In the desktop app:**

1. Click the project name, at the top left. The project menu opens.
2. Click **New**. If you had unsaved changes, the program warns you first.

**With the engine only, in the browser:** if the engine is running, stop it with `Ctrl+C` in its terminal. Then start it without any project and with the `--projects` option, which sets the folder where yours will be saved. This way you start with an empty project:

```bash
mkdir -p ~/shows
cd ~/Downloads
./OrchidLights-daemon-x86_64.AppImage --no-output --projects ~/shows --open
```

On the *Live › Console* screen, “Una mesa vacía” (An empty desk) appears, with the first three steps of this tutorial. Each step in the list takes you to its screen.

## Step 1: Patch, tell the program which lights you have

The **Patch** is the screen where you set which lights there are, which address each one has and through which connection the signal is sent to them. It is in *Build › Patch*.

### Add the lights

1. Go to *Build › Patch* and press the **Fixtures** tab.
2. Open the *Añadir fixtures* (Add fixtures) section.
3. In **Fabricante** (Manufacturer), type part of the brand name of your light and choose it in the list.
4. In **Model**, choose the exact model. The program knows more than 1,700 models.
5. In **Modo** (Mode), choose the same mode that the light has set in its menu. The list shows how many channels each mode uses. If the mode does not match, the light turns on but does not do what you ask.
6. In **Universo** (Universe), leave `U1`, universe 1.
7. In **Dirección** (Address), type the DMX address of the light.
8. If you have several identical lights in a row, type how many in **Cantidad** (Quantity). **Hueco** (Gap) is the number of free channels left between one light and the next. If you do not want to leave free channels, leave 0.
9. Read the line above the button: it shows which channels the lights will use. For example, “1 × 14 canales, de 1 a 14” (1 × 14 channels, from 1 to 14).
10. Press **Añadir** (Add).

![The “Añadir fixtures” form: the pink numbers follow the order of the fields, from Fabricante (1) to Añadir (8)](img/03-anadir-fixtures.png)

The lights appear in the list of the **Fixtures** tab. Change the **Name** of each one to a name that says where it is, such as “Par 1” or “Front left”. It will help you in the next steps.

> **For a simple dimmer** that is not in the list, choose the manufacturer *Generic* and the model *Generic*. The mode sets how many channels it has.

### Choose where the signal goes out

1. Press the **Universos** (Universes) tab. Each universe is a card.
2. On the card of universe 1, in **Salida** (Output), choose the connection that takes the signal to your lights: the network (ArtNet or E1.31, two systems for sending DMX over a computer network) or a USB to DMX adapter.
3. If you have no lights connected, leave **Salida** unselected. The program works the same and sends nothing.

If you want to check that two lights do not use the same channels, press **ver los 512 canales** (see the 512 channels) on the universe card. Each light appears in its own color.

## Step 2: Functions, create a scene

A **function** is something the program does with the lights: turn them on in a color, move them, run a sequence. A **scene** is the simplest type of function: it sets some channels to fixed values. It is for storing one specific look of the lighting, for example “all lights in blue”.

1. Go to *Build › Functions* and press **Nueva función** (New function).
2. In **Tipo** (Type), choose **Escena** (Scene).
3. In **Name**, type “Blue” and press **Crear** (Create). The scene editor opens, empty.
4. Below the list of values there are two drop-down lists. In the first one, choose a light. In the second one, *Añadir canal…* (Add channel…), choose the channel. The channel names come from the definition of the light and are usually in English: *Red*, *Green*, *Blue*, *Dimmer* (intensity).
5. Add the *Blue* channel and raise its fader to 255, or type 255 in the number box. 0 is off and 255 is the maximum.
6. If the light has a *Dimmer* channel, add it too and raise it. It is the intensity channel: with it at 0, the light gives no light even if it has a color.
7. Repeat steps 4 to 6 with each light.

![The values of a scene: each row is a channel of a light, with its fader and its value from 0 to 255](img/04-escena.png)

To avoid setting the same color light by light, open *Herramientas de canal* (Channel tools), below the list. It lets you choose the color of a light with a color picker and copy it to all the lights of the same model.

**Try it.** In the list of functions, press ▶ next to “Blue”. The button turns green while the function is running. Press ■ to stop it.

Create a second scene in the same way, for example “Red” with the *Red* channel. This way you will have two buttons to compare in the next step.

> **Another way to create a scene:** set the lights as you want by hand in *Live › Desk* and save the result as a scene. This is called dumping, and it is explained in the [Desk](06-mesa.md#volcar-a-escena) (in Spanish) chapter of the manual.

## Step 3: Console, put the scene on a button

The **Console** is the screen with the buttons and faders (sliding controls) that you use to operate the show. Each control is called a **widget**. The console has three modes, which you choose in the top bar: **Tocar** (Play) to use it, **Ordenar** (Arrange) to move the controls around, and **Edit** to create and configure them.

1. Go to *Live › Console* and press **Edit** in the top bar.
2. In the *Añadir:* (Add:) row, press **+ Botón** (+ Button). The new button appears selected and its settings panel opens on the right.
3. In **Name**, type “BLUE”. It is the text of the button.
4. In **Función** (Function), choose the “Blue” scene.
5. In **Al pulsar** (On press), leave **Toggle**: one press turns the function on and another press turns it off. (**Flash** turns it on only while you hold the button down.)
6. Open *Apariencia* (Appearance) and choose a color in **Fondo** (Background). In a dark room, people recognize buttons by their color sooner than by their text.
7. Close the panel with `Esc` or with the ✕.
8. Repeat steps 2 to 7 for the “Red” scene.

![The console in Edit mode: the Add row (1), a selected button (2) and its settings panel on the right (3)](img/05-editar.png)

**A shortcut:** in *Build › Functions*, press **Selección** (Selection), tick the scenes and press **Crear botonera** (Create button bank). The program creates one button for each scene.

## Step 4: Live, operate the show

1. Press **Tocar** in the top bar. Now the buttons start their functions.
2. Press “BLUE”. The button fills with its color and shows the ▶ symbol: the scene is running.
3. Check the result on screen:
   - In *Live › Desk* you see the channels of the universe with their values. The channels of the scene move to 255.
   - In *Live › Plan* you see a plan seen from above, with each light in the color it is giving. New lights appear at the bottom, in *Sin colocar* (Not placed): press one to put it on the plan and drag it into place.
4. Press “BLUE” again to turn the scene off.

At the top right there are three controls that are always in the same place, on every screen:

| Control | What it does |
|---|---|
| **STOP** | Stops all the functions that are running. The number shows how many there are. |
| **GM** | The Grand Master: sets the intensity of all the lights at once. |
| **BLACKOUT** | Turns off all the lights instantly. While it is on, it says **SALIR DE BLACKOUT** (Leave blackout). When you leave blackout, the functions do not start again by themselves: you have to press them again. |

`Ctrl+Z` undoes changes to the project, such as deleting a scene. It does not stop a function that is running: for that you use **STOP**.

## Save the project

**Changes are not saved automatically.** Everything you have done is lost when you close the program if you do not save it.

1. The first time, open the project menu (click its name, at the top left) and click *Save as…*.
   - In the desktop app, the usual system window opens so that you can choose a folder and a name.
   - In the browser, the program asks only for a name and saves the file in the projects folder: the one you set with `--projects`.
2. After that, press the **Save** button. It appears in the top bar when there are unsaved changes.

The program also makes a recovery copy at regular intervals. If it closes because of a crash or a power cut, when you open it again it offers to **Recuperar** (Recover) the changes you did not save.

## If something does not work

- **I press the button and no light turns on.** The signal goes through several points and one of them is cut. Check them in this order: the BLACKOUT button must not say **SALIR DE BLACKOUT**; **GM** must not be at 0 %; in *Live › Desk* the values must change; in *Build › Patch › Universos* the universe must have a **Salida**; and in *Build › Patch › Fixtures* the address and the mode must be the same as on the light.
- **The values change in the Desk, but the light gives no light.** The light has no intensity. If it has a *Dimmer* channel, add it to the scene with a high value.
- **The colors come out wrong, or the light does something else.** The mode or the address do not match the ones set on the light. Correct them in *Build › Patch › Fixtures*.
- **When I press Save, an error says “nothing to save over”.** The project is new and does not have a file yet. Use *Save as…* the first time.
- **In the browser, New shows “El daemon pide un token” (The daemon asks for a token).** Creating a new project from the browser needs the master key, which the desktop app already has. Use the desktop app, or start the engine without a project as in “Before you start”.
- **In the browser, Save as… gives an error.** The engine was started without a project and without `--projects`, so it has no projects folder. Start it with `--projects` followed by a folder.
- **The list of outputs is empty.** The engine was started with `--no-output`. For practice, that is correct. To send signal to the lights, start it without that option.
- **`Ctrl+Z` does not turn off the scene.** Undo only reverses changes to the project. Use **STOP**.

## Next step

- [Control the lights from your phone](/en/tutorials/control-from-phone/): operate these buttons from a phone or a tablet.
- [Build a show by talking to the assistant](/en/tutorials/ai-assistant/): ask in one sentence for what you did here by hand, for example “six LED PAR lights in universe 1 and a blue scene”.
