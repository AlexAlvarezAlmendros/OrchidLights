---
title: "Connect a MIDI controller"
seoTitle: "Control DMX lights with a MIDI controller"
description: "By the end you will have a MIDI controller connected to OrchidLights, its buttons and faders assigned to the console, and its lights and motors following the show."
order: 4
duration: "20 min"
level: "Intermediate"
manual: ["03-patch", "05-consola", "02-barra-del-show", "12-escritorio-y-agentes"]
cover: "img/03-perfiles-entrada.png"
es: "midi"
---

A MIDI controller is a device with physical buttons, faders (sliding controls) and knobs that connects to the computer, usually over USB. MIDI is the connection system these devices use. Connecting one to OrchidLights lets you run the show with your hands, without looking at the screen: for example, raise the house lights with a real fader or turn on a color with a button. This tutorial does it in four steps: connect the controller to a universe, choose its input profile, turn on feedback, and assign each physical control to a control on the console.

## What you need

- OrchidLights running, started **without** the `--no-output` option. With that option the program does not load any connection, so the controller does not appear either.
- A MIDI controller connected to the computer before you start the program.
- A project with at least one button or one fader on the console. The console is the screen with the controls you use to run the show. If you do not have any yet, follow [Your first show](/en/tutorials/first-show/).

## Step 1: connect the controller to a universe

DMX is the standard system for controlling lighting equipment. A **universe** is a DMX line of 512 channels. A **channel** is a number from 0 to 255 that controls one thing on a light, such as its red or its intensity. Each universe has an output, through which it sends the signal to the lights, and an input, through which it receives commands from an external controller. The controller connects to that input.

1. Go to *Build › Patch* and open the *Universos* (Universes) tab.
2. On the card of the universe, open the **Entrada** (Input) list and choose your controller. It appears with the name of the system in front, for example "MIDI · BCF2000".
3. When you choose it, two new fields appear: **Perfil de entrada** (Input profile) and **Feedback**. You fill them in steps 2 and 3.
4. Leave **Passthrough** unticked. That option sends what comes from the controller straight to the lights, without the program changing it.

You can use the same universe that your lights are on. As long as **Passthrough** is unticked, the input does not change what goes out to them.

![The card of a universe, with its numbered fields: name, output, second output, connection settings, input, passthrough, channel map and delete](img/03-universo.png)

In the picture, **Entrada** is number 5 and **Passthrough** is number 6. The input is set to "(ninguna — nada externo mueve este universo)" (none — nothing external moves this universe), which is how a new universe starts.

## Step 2: choose the input profile

Input profiles are for setting up external control devices, such as any MIDI controller. A profile is the list of the controls of a device (faders, buttons, knobs), each one with its name. Without a profile, the program only sees numbers, such as "channel 81". With a profile, it sees names, such as "Fader 1".

1. On the card of the universe, open **Perfil de entrada** and look for the model of your controller. The program includes profiles for the most common ones: Behringer BCF2000, Akai APC, KORG nanoKONTROL, Novation Launchpad and others.
2. If it is in the list, choose it and go to step 3.

### If your controller is not in the list

Create its profile. You do it in the **Perfiles de entrada** (Input profiles) box, which is on the same *Universos* tab, below the **+ Añadir universo** (+ Add universe) button.

1. Open **Perfiles de entrada**.
2. Type the manufacturer in **Nuevo: fabricante** (New: manufacturer) and the model in **Model**. Click **Crear** (Create).
3. Click **Aprender** (Learn) and move a control on the controller. The program detects which one it is and writes its number in **Canal** (Channel).
4. Type its **Name**, for example "Fader 1". In **Tipo** (Type), choose *Button* if it is a button, *Slider* if it is a fader, or *Knob* if it is a knob. Click **Guardar canal** (Save channel).
5. Repeat steps 3 and 4 for each control.
6. Go back to the card of the universe and choose the new profile in **Perfil de entrada**.

![The Perfiles de entrada box with the included Behringer BCF2000 profile: each line is a control, with its number, its name and its type](img/03-perfiles-entrada.png)

You can look at the profiles that come with the program, but you cannot change them. If you need a different one, create a new one.

## Step 3: turn on feedback

**Feedback** is the signal the program sends back to the controller. It makes the lights on the controller's buttons come on, or its motorized faders move, when something changes in the program. A motorized fader is a fader with a small motor that moves it on its own.

1. On the card of the universe, open **Feedback**.
2. Choose the same controller you chose in **Entrada**.

If you leave it at "(ninguno — los LED del control no se enteran)" (none — the controller's LEDs are not told), the controls work the same, but the lights and motors of the controller do not respond. If your controller has no lights and no motors, you can skip this step.

## Step 4: assign the physical controls to the console

Each control on the console (a button, a fader, etc.) can be operated with a physical control on the controller. You make the assignment in the **Control externo** (External control) section of each control.

1. Go to *Live › Console* and click **Edit** in the top bar.
2. Click the button or the fader you want to assign. Its panel opens.
3. Open **Control externo** and click **Aprender**. The button changes to "Esperando… mueve el control" (Waiting… move the control).
4. Press the button or move the fader on the controller. The program detects it and leaves it assigned. The panel shows which physical control it is linked to, for example "Universo de entrada 1, canal 47" (Input universe 1, channel 47).
5. Repeat steps 2 to 4 for each control.
6. Click **Tocar** (Play) to go back to the normal mode, and try the physical controls.

**Remove** deletes the assignment of a control.

![The panel of a button in Edit mode: name, function, behavior when pressed, appearance and, at the end, Control externo with the Aprender and Remove buttons](img/05-e-boton.png)

With feedback turned on, a motorized fader moves on its own when the console fader changes value in the program.

Three more things are assigned the same way:

- **The lights of a button.** When a button is already assigned, **LED apagado** (LED off) and **LED encendido** (LED on) appear. They are the values, from 0 to 255, that the program sends to the light of the physical button when the function is off and when it is on. If the light does not behave as you expect, check in the manual of your controller which values it uses.
- **The Grand Master**, the control that sets the intensity of all the lights at once. Click **GM** in the top bar, open **Control externo**, click **Aprender** and move the physical fader you want to use.
- **The pages of a frame.** A frame is a box that groups controls on the console, and it can have several pages. If it has more than one, its panel includes **Aprender pasar página** (Learn next page) and **Aprender página atrás** (Learn previous page), to change pages with two buttons on the controller.

## And the tempo

The **TAP** button in the top bar is for tapping out the tempo, but it has no external control: it cannot be assigned to a physical control on the controller.

To tap the tempo with a button on the controller, you need a **tempo dial**: a control on the console that changes the speed of the functions assigned to it, with four external controls (tap out the tempo, multiply, divide, and go back to the starting speed).

- If your project comes from QLC+ and already has a tempo dial with its external controls assigned, it works the same in OrchidLights.
- A dial created from the screen does not yet let you choose the functions it controls. For now, you set it up with the project as a text file, which is explained in the manual chapter [Desktop and agents](12-escritorio-y-agentes.md#el-proyecto-como-archivo-de-texto) (in Spanish) and, with the dial example, in the [guide for agents](https://github.com/AlexAlvarezAlmendros/OrchidLights/blob/main/AGENTS.md) (in Spanish).

## If something does not work

- **The controller does not appear in the Entrada list.** Cause: the program was started with `--no-output`, or the controller was not connected when the program started. Solution: connect the controller and start the program again without `--no-output`.
- **Aprender stays at "Esperando…" (Waiting…) and does not detect anything.** Cause: the universe has no input chosen. Solution: choose the **Entrada** in *Patch › Universos* (step 1).
- **The controller does nothing on the console.** Cause: the universe has no input, or the console control has no physical control assigned. Solution: check step 1 and step 4.
- **The lights of the controller do not come on, or the motorized faders do not move.** Cause: **Feedback** is set to "ninguno" (none). Solution: choose the controller in **Feedback** (step 3). If only the light of one button fails, check its **LED apagado** and **LED encendido** values.
- **The stage lights change when you move a physical control you have not assigned.** Cause: **Passthrough** is ticked. Solution: untick it on the card of the universe.
- **You cannot change a profile.** Cause: it is a profile included with the program. Solution: create a new one with **Crear**.
- **You cannot edit the console.** Cause: the project comes from QLC+ 4. Solution: in *Console › Edit*, click **Asignar identificadores** (Assign identifiers). You only have to do it once, and it does not change anything else.

## Next step

- [Place your lights on the 3D stage](/en/tutorials/3d-stage/), to see on screen what your physical controls do.
- The manual chapter [Console](05-consola.md) (in Spanish) explains all the types of control.
