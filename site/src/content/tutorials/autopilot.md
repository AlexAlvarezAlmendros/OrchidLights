---
title: "Make your lights follow the music: the autopilot"
seoTitle: "Sound-to-light DMX: make your lights follow the music"
description: "By the end you will have a project where the program changes looks, colors and positions to the music on its own, using the functions you choose."
order: 6
duration: "20 min"
level: "Intermediate"
manual: ["08-piloto-automatico", "02-barra-del-show", "04-funciones"]
cover: "img/09-piloto-panel.png"
es: "piloto"
---

The autopilot is a mode in which the program changes the lights on its own, following the rhythm of the music. It keeps the show running without anyone pressing buttons, for example at a party or in a bar: you prepare the scenes and the chasers, you tell it which ones it may use and at what moments, and it chooses among them. The autopilot does not create new lighting: it only uses the functions you have given a **rule**.

## What you need

- A project with lights and several functions. A **function** is an action the program performs with the lights, for example a **scene** (a set of fixed colors) or a **chaser** (several scenes, one after another). If you do not have any yet, follow the [first show](/en/tutorials/first-show/) tutorial first.
- Optional: some scenes that only change the color, and others that only move the moving heads (lights that can turn and change direction).
- Optional: a microphone or an audio input on the computer. Without one, you set the rhythm yourself with **TAP**.

## The words you will use

| Word | What it is |
|---|---|
| **Channel** | A value from 0 to 255 that controls one thing on a light: its red, its intensity, its rotation. |
| **Bar** | A group of beats in the music. It is almost always 4. |
| **Phrase** | A group of bars. It is almost always 8. |
| **Energy** | How intense the music sounds at a given moment: *Baja* (Low), *Media* (Medium) or *Alta* (High). |
| **Drop** | The moment when the music bursts out after a build-up. |
| **Breakdown** | The moment when the music goes almost silent. |
| **BPM** | Beats per minute. It is the speed of the music. |
| **Rule** | The setting that says whether the autopilot may use a function, and when. |
| **Layer** | Each group into which the autopilot sorts the functions. Only one function plays in each layer at a time. |

The autopilot has four layers of functions and a fifth one for speed:

| Layer | Which functions go in it | Example |
|---|---|---|
| **Look** | The ones that set the overall look: scenes, chasers, collections (several functions on at the same time), moving-head movements and animated color effects. | "Azul noche" |
| **Color** | Scenes that only have color channels. They are placed on top of the look and change its color. | "Color rojo" |
| **Posición** (Position) | Scenes that only have the pan (horizontal turn) and tilt (vertical angle) of the moving heads. | "Pos · centro" |
| **Acento** (Accent) | Short effects, such as a strobe (fast flashes). They last a few bars. | "Estrobo blanco" |
| **Tempo** | It uses no functions. It sets the tempo dials to the speed of the music. Tempo dials are controls on the console (the screen with the show's buttons and sliders) that set the speed of other functions. | — |

## Step 1: give each function a rule

There are two places to do it: the editor of each function, and a table with all of them at once.

### In the editor of a function

1. Go to *Build › Functions* and click the name of a function. Its editor opens.
2. Scroll down to the *Piloto automático* (Autopilot) section, below the common fields.
3. In **Capa** (Layer), choose *Look*, *Color*, *Posición* or *Acento*. *Fuera* (Off) means the autopilot does not use it. This is the only required field: the others already have a sensible value.
4. In **Cuándo: energía** (When: energy), tick the levels at which it can play: *Baja*, *Media* or *Alta*. You can tick several.
5. In **Entra en** (Enters on), choose at which moment of the music it can come on (see the table below).
6. If you want, adjust the rest:
   - **Mínimo (compases)** (Minimum, in bars): the minimum number of bars it stays on. In the *Acento* layer it is called **Dura (compases)** (Lasts, in bars).
   - **Máximo** (Maximum): the maximum number of bars it stays on. With 0 there is no limit.
   - **Peso en el sorteo** (Weight in the draw): from 1 to 10. The higher it is, the more often it is chosen.
   - **Tempo mientras suena** (Tempo while it plays), only in *Look*: the speed of the tempo dials while this function plays: *Al beat* (On the beat, at the speed of the music), ÷2, ×2, etc.

![The autopilot rule in the editor of a function: layer, energy, Entra en, minimum and maximum bars, weight in the draw and tempo](img/09-regla.png)

The numbers in the picture follow the same order as this list: 1 is the layer and 7 is the tempo.

The options of **Entra en**:

| Option | When it can come on |
|---|---|
| **Cualquier compás** (Any bar) | At the start of any bar. |
| **Principio de frase** (Start of a phrase) | Only at the start of a phrase. |
| **Cambio de energía** (Energy change) | Only when the music changes energy level. |
| **Solo en el drop** (Only on the drop) | Only when the music bursts out. |
| **Solo en el bajón** (Only on the breakdown) | Only when the music goes almost silent. |

### In the rules table, with "Proponer"

The rules table shows all the functions at once. It lets you mark many functions in one go, without opening each editor.

1. In *Build › Functions*, click **Piloto** (Autopilot). The table opens.
2. Click **Proponer** (Suggest). The button text says how many functions have no rule, for example **Proponer las 8 sin marcar** (Suggest the 8 unmarked ones).
3. The program looks at which channels each function without a rule uses, and gives it a layer: if it only has color, *Color*; if it only has pan and tilt, *Posición*; if it only has the shutter (the channel that makes the strobe), *Acento*; everything else, *Look*.
4. Check each row. In the table you can change the layer, the energy (*Baja*, *Media*, *Alta*) and **Entra en**. The minimum, the maximum, the weight and the tempo are changed in the editor of each function.
5. If you do not like what it suggested, press `Ctrl+Z`: everything is undone at once.

![The autopilot rules table, with the layer, the energy and the entry moment of each function, and the Proponer button at the top right](img/09-piloto-tabla.png)

If you have set up the [Assistant](/en/tutorials/ai-assistant/), **Proponer con IA** (Suggest with AI) appears next to **Proponer**. It does the same, but it also chooses the energy and the entry moment of each function.

### The general settings

At the end of the same table there are settings for the whole project. You can leave them as they are:

| Setting | What it is |
|---|---|
| **Capas** (Layers) | Which layers the autopilot handles, and how it chooses in each one: *Sorteo* (Draw: at random, according to the weight) or *En orden* (In order: the next one in the list). |
| **Beats por compás** (Beats per bar) | How many beats a bar has. It is almost always 4. |
| **Compases por frase** (Bars per phrase) | How many bars a phrase has. It is almost always 8. |
| **Compases que respeta tu pulsación** (Bars your press is respected for) | If you press a button by hand, how many bars the autopilot waits before it changes that layer again. |
| **Silencio para aparcar** (Silence before parking) | How many seconds without music must pass before the autopilot stops making changes. With 0, never. |
| **En silencio, dejar** (In silence, leave) | Which function it leaves on when there is no music, for example the house lights. |

Click **Done** to close the table.

### A split that works

If you do not know where to start, this split works for a party night:

1. The calm scenes: layer *Look*, energy *Baja* and *Media*.
2. The busiest chaser: layer *Look*, energy *Alta*, **Entra en** *Solo en el drop*.
3. Four or five [color palettes](05-consola.md#paletas-de-color) (in Spanish), that is, scenes that change the color of what is on without stopping it: layer *Color*.
4. Three or four position scenes for the moving heads: layer *Posición*.
5. The strobe: layer *Acento*, *Solo en el drop*, 1 bar.
6. In **En silencio, dejar**, the house lights.

## Step 2: save the rules

The rules and the settings are part of the project. Click **Save** in the top bar. If you do not save, they are lost when you close the program.

## Step 3: give it a rhythm

The autopilot only changes the lights at the start of a bar, so it needs to know how fast the music is going. You have two ways:

- **Without a microphone:** in the top bar, click **BPM** to turn on the metronome. Then click **TAP** several times in time with the music, and the program works out the speed. You can also type the number. If more than three seconds pass between two clicks on **TAP**, it starts counting again.
- **With a microphone:** in the autopilot panel (step 4), choose **Audio**. The program takes the rhythm from the sound that comes in through the microphone.

## Step 4: turn on the autopilot

1. Click **AUTO** in the top bar. When it is amber, it is on.
2. Click the arrow next to **AUTO**. The autopilot panel opens.

![The autopilot panel switched on: tempo, energy, rhythm source, the layers with their current function, and the Siguiente and Uno aquí buttons](img/09-piloto-panel.png)

In the panel you see, from top to bottom (these are the numbers in the picture):

1. **AUTO**: turns the autopilot on and off.
2. **The counter**: the BPM of the music and which bar of the phrase it is on.
3. **Energía** (Energy): *Medida* (Measured) or a fixed level (see step 5).
4. **Metrónomo · Audio** (Metronome · Audio): where it takes the rhythm from.
5. **The layers**: which function is playing in each layer, and for how many bars.
6. **Siguiente** (Next): makes the layers change on the next bar.
7. **Uno aquí** (One here): tells the autopilot that a bar starts at that moment.

The console buttons light up and go off according to what the autopilot chooses, just as if you pressed them yourself.

## Step 5: choose how the energy is decided

The energy decides which functions can play: with *Alta* energy, only the functions that have *Alta* ticked play.

- **Medida:** the program measures it by listening to the music. It needs a microphone. It does not measure the volume: it compares the intensity of the music with that of the last few minutes, so it does not matter how loud the sound is.
- **Baja, Media or Alta:** you set it by hand. For example, click *Alta* when the dance floor fills up.

If the computer has no audio input, the panel says "La mesa no tiene entrada de audio: la energía se fija a mano" (The desk has no audio input: the energy is set by hand), and the energy stays at *Media* until you change it.

## Step 6: mark the start of the bar with "Uno aquí"

The program detects the beat of the music, but it does not know on which beat the bar starts. If you do not tell it, the changes can come in out of time.

1. Listen to the music and find the first beat of a bar, the "one".
2. Click **Uno aquí** exactly on that beat.

From that moment on, the changes match the music better.

## Step 7: run part of it yourself

The autopilot does not take control away from you. There are three ways to step in:

- **Press a button on the console.** The autopilot respects what you have set in that layer for a few bars (16, unless you change it in **Compases que respeta tu pulsación**). Then it takes over that layer again.
- **Turn off a layer.** In the panel, click the name of the layer, and the autopilot stops handling it. For example, if you turn off *Look*, you choose the looks and the autopilot keeps changing colors and positions. Click it again to hand the layer back.
- **Force a change.** Click ⏭ next to a layer to make it change on the next bar, or **Siguiente** to make all of them change.

## What the autopilot never does

- **It does not use functions without a rule.** If a function is set to *Fuera*, the autopilot does not touch it.
- **It does not start on its own.** When you open a project it is always off, even if it was on when you saved it. Turning it on is not a change to the project.
- **It does not stay on after STOP.** Clicking **STOP** (or pressing `Ctrl+Shift+Esc`) stops all the functions and turns off the autopilot.

> **QLC+ does not save the autopilot rules.** If you open the project in QLC+ and save it there, the rules are lost; the functions are not. Before you do that, make a copy with `orchidctl export` (explained in [Control the desk from Claude Code or OpenCode](/en/tutorials/ai-agents/)).

## If something does not work

- **The autopilot is on but nothing changes.** Cause: no function has a rule, or there is no rhythm. Solution: mark functions in *Build › Functions › Piloto* and turn on the metronome with **BPM**.
- **The changes come in out of time.** Cause: the autopilot does not know where the bar starts. Solution: click **Uno aquí** right at the start of a bar.
- **The energy never changes.** Cause: the computer has no audio input, so it cannot be measured. Solution: set it by hand with *Baja*, *Media* or *Alta*.
- **The panel says "No suena música: el piloto espera a que vuelva" (No music is playing: the autopilot waits for it to come back).** Cause: the seconds set in **Silencio para aparcar** have passed without music. Solution: the autopilot carries on by itself when the music comes back. If you do not want it to stop, set that setting to 0.
- **The autopilot changes something you have just set by hand.** Cause: the bars your press is respected for have already passed. Solution: raise **Compases que respeta tu pulsación**, or turn off that layer in the panel.
- **You have lost the rules.** Cause: you saved the project from QLC+. Solution: get them back from a copy made with `orchidctl export`.

## Next step

- [Build a show by talking to the assistant](/en/tutorials/ai-assistant/): with it you can use **Proponer con IA** in the rules table.
- The manual chapter [Autopilot](08-piloto-automatico.md) (in Spanish) has all the details.
