---
title: "Place your lights on the 3D stage"
seoTitle: "3D DMX visualizer: place your lights and moving heads"
description: "By the end you will have your lights placed on the plan and in the 3D view, with height and rotation, and see their colors on screen without turning them on."
order: 5
duration: "15 min"
level: "Beginner"
manual: ["07-planta-y-escenario", "11-ajustes-y-atajos"]
cover: "img/08-escenario.png"
es: "escenario"
---

The Stage is a three-dimensional view of your lights and of the light they give at each moment. It lets you see how the show looks without turning on the real fixtures: for example, to prepare the colors for a concert at home, on your laptop, and see on screen what the lights will do in the venue. For the view to look like the venue, each light has to be in its place, at its height and with its rotation. This tutorial explains how to place them, first on the **Plan** (the stage plan seen from above) and then in the 3D view.

## What you need

- OrchidLights running. If you start it from a terminal with the `--no-output` option, everything looks the same on screen, but no signal is sent to the real lights.
- A project with lights added to the Patch, the project's list of lights. If you do not have any yet, follow [Your first show](/en/tutorials/first-show/) or the [Patch](03-patch.md) (in Spanish) chapter of the manual.
- The measurements of your stage and where each light goes. A drawing on paper is enough.
- A mouse and a keyboard: the 3D view uses keyboard shortcuts.

## Step 1: enter the stage measurements

1. Go to *Live › Plan*.
2. Open the **Stage** box, below the plan.
3. Type the **Ancho** (Width) and the **Fondo** (Depth) of the stage. The depth is the distance from front to back.
4. In **Unidades** (Units), choose **Metros** (Meters) or **Pies** (Feet).
5. If you have a plan of the venue as a picture (PNG, JPG or SVG), load it in **Imagen de fondo** (Background image). The lights are drawn on top of it, which makes them easier to place.

The measurements you entered are shown above the plan, for example "10 × 6 m".

Each value is measured in a different unit:

| Value | Unit |
|---|---|
| The stage measurements | Meters or feet. For example, 12 wide. |
| The position and height of each light | Millimeters. For example, 2000 is two meters. |
| Rotations | Degrees. |

## Step 2: place the lights on the plan

On the plan, each circle is a light, seen from above.

1. Open the **Sin colocar** (Not placed) box. It shows the project's lights that are not on the plan yet, and how many there are, in parentheses.
2. Click a light in the list. It appears in the center of the plan.
3. Drag it to its place.
4. Repeat with each light.

![The plan of a 10 × 6 m stage with a red scene running. The pink numbers mark a light (1), the function buttons (2), the Sin colocar box (3) and the Stage box (4)](img/07-planta.png)

In the picture, 1 is a light, 2 are the buttons that start functions from the plan, 3 is the **Sin colocar** box and 4 is the **Stage** box from step 1.

To place several lights in a line, for example four PARs (a very common type of fixed light) along the front, drag across the background of the plan to draw a box around them. They become selected, and four icon buttons appear: align them in a row, align them in a column, space them evenly across the width, or space them evenly in depth. Hover the mouse over each button to see what it does.

## Step 3: hang and rotate the lights in the 3D view

The plan only decides where each light is, seen from above. In the 3D view you also decide how high it hangs and which way it faces.

1. Go to *Build › Stage* and click **Edit**. A vertical line drops from each light to the floor, so you can see how high it is.
2. Click a light to select it.
3. Click **Move** or press `G`. Arrows appear on the light. Drag an arrow to move the light in that direction. The vertical arrow raises or lowers it. If you hold `Ctrl` while dragging, the movement snaps to the grid.
4. Click **Rotate** or press `R`. Rings appear on the light. Drag a ring to rotate the light in that direction.
5. While you drag, the right end of the bar shows the position in meters (the height appears as "alt") or the rotation in degrees.
6. When you finish, click **Done** to leave Edit mode.

![The 3D view in Edit mode. The pink numbers mark the Done (1), Move (2), Rotate (3) and Remove (4) buttons, and the Add… list with the Place button (5)](img/08-editar.png)

Other actions in Edit mode:

- `F` centers the view on the selected light.
- `Esc` clears the selection.
- **Remove** or the `Delete` key removes the light from the view. The light still exists in the project.
- **Add…** and **Place** bring into the view a light that was not placed yet. Choose it in the **Add…** list and click **Place**: it appears in the center of the stage, 2 m high, already selected.
- `Ctrl+Z` undoes the last change.

A light that you leave at floor level and with no inclination is drawn standing upright, with its light pointing up.

### With exact measurements

If you know the exact measurements, you can type them in. In *Live › Plan*, click the light and open **Propiedades** (Properties):

| Field | What you type |
|---|---|
| **Altura (mm)** (Height) | How many millimeters above the floor it hangs. For example, 3500 is 3.5 m. |
| **Rotación** (Rotation) | The rotation of the light seen from above, in degrees, from 0 to 359. |
| **Inclinación (X°)** (Inclination) | In degrees, how the fixture is hung. It is not where the light points. |
| **Pan invertido** (Inverted pan) · **Tilt invertido** (Inverted tilt) | Tick them if a moving head turns the opposite way on screen from the way it turns in the venue. |

A **moving head** is a light that can turn and change direction. **Pan** is its horizontal rotation and **tilt** is its vertical rotation.

The position, the height and the rotations are changes to the project: they are saved when you click **Save** and can be undone with `Ctrl+Z`.

## Step 4: look at the stage from each side

The buttons at the top of the 3D view choose where you look at it from:

- **Libre** (Free): drag to rotate the view and use the mouse wheel to zoom in or out.
- **Cenital** (Top): from above.
- **Frontal** (Front): from the front.
- **Lateral** (Side): from the side.

In the **Frontal** and **Lateral** views you can clearly see how high each light is.

![The same stage in the Cenital (top), Frontal (front) and Lateral (side) views, from left to right](img/08-vistas.png)

**Calidad** (Quality) changes how the view is drawn: *Alta* (High) looks better and *Ligera* (Light) runs faster on less powerful computers.

## Step 5: check the colors live

The plan and the 3D view show what the lights are doing at that moment. This way you can check a show without looking at the venue.

1. Start a function. A function is something the program does with the lights, such as a color scene or a sequence. You can start it from the console or with the buttons below the plan on the Plan view.
2. On the Plan, each circle takes the color its light is giving. A dotted circle with no fill is a light that is off.
3. On the Stage, each beam (the cone of light that comes out of a light) is drawn with the color and direction that light has.

To test a single light, click it on the Plan. A panel opens with **Intensidad** (Intensity), eight colors and **Soltar** (Release). What you set there is manual control: it is not saved in the project. **Soltar** stops controlling the light. If you want to keep that color as a scene, use dump to scene: see [Volcar a escena](06-mesa.md#volcar-a-escena) (in Spanish).

To aim the moving heads, click the floor in the 3D view, outside Edit mode. All the moving heads point at that spot. If you click one or more of them first, only those point there.

When you finish, click **Save** in the top bar. The placement also shows in QLC+ if you open the project there.

## If something does not work

- **A light does not appear on the Plan or on the Stage.** Cause: it is not placed yet, or it is marked as hidden. Solution: place it from **Sin colocar** (step 2). If it appears in the **Ocultas** (Hidden) box, click it there to make it visible again.
- **You cannot drag a light on the Plan.** Cause: it is marked as **Bloqueada** (Locked) in its **Propiedades**. Solution: untick that box.
- **All the lights look off on screen.** Cause: no function is running, BLACKOUT is on, or the Grand Master (the control that sets the intensity of all the lights at once) is down. Solution: start a function; if the button at the top says *SALIR DE BLACKOUT* (Leave blackout), click it; click **GM** and raise it.
- **A moving head points the opposite way on screen from the way it points in the venue.** Cause: that light has its pan or tilt inverted compared with what the program assumes. Solution: tick **Pan invertido** or **Tilt invertido** in its **Propiedades**.
- **The 3D view is slow.** Cause: the computer has little graphics power. Solution: in **Calidad**, choose *Ligera*.
- **You moved a light by accident.** Cause: a drag in Edit mode or on the Plan. Solution: press `Ctrl+Z`.

## Next step

- [Control the lights from your phone](/en/tutorials/control-from-phone/): with the **Design** role, the Plan is also shown on the phone.
- The [Plan and Stage](07-planta-y-escenario.md) (in Spanish) chapter of the manual has all the details.
