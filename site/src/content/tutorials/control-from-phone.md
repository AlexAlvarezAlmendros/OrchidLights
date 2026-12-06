---
title: "Control the lights from your phone"
seoTitle: "Control DMX lights from your phone or tablet, no app needed"
description: "By the end you will have a phone or tablet paired with OrchidLights, allowed to do only what it needs, and you will know how to remove its access."
order: 3
duration: "10 min"
level: "Beginner"
manual: ["10-dispositivos-y-acceso", "01-primeros-pasos", "12-escritorio-y-agentes"]
cover: "img/01-movil-consola.png"
es: "movil"
---

This tutorial explains how to use OrchidLights from a phone or a tablet. It is for operating the lights without being in front of the computer: for example, so that another person can turn on the colors from the stage with their phone, without being able to delete or change the show. The phone does not need any app: it uses its web browser.

## What you need

- OrchidLights running on a computer with Windows, macOS or Linux. If you do not have it yet, follow [Install OrchidLights](/en/tutorials/install/).
- A project with some buttons on the console. The console is the screen with the buttons and faders (sliding controls) that you use to operate the show. If you do not have any yet, follow [Your first show](/en/tutorials/first-show/).
- A phone or a tablet with a browser and a camera.
- The computer and the phone connected to the same network, for example the same Wi-Fi.

## Step 1: open the program to the network

OrchidLights has an **engine**, which is the part that calculates the lighting and sends the signal to the lights. If you start the engine from a terminal without options, it only accepts connections from its own computer. This is for security: otherwise, anyone connected to the same Wi-Fi could turn off the lights. The desktop app, on the other hand, starts the engine already open to the network.

To check how it is set:

1. On the computer, press the gear button in the top bar. The **Settings** open.
2. Press **Devices**.
3. Look at the *Network access* section:
   - If it shows one or more addresses, each with a QR code, the program is already open to the network. Go to step 2.
   - If it says “The engine only listens on this machine”, close the program and start it again from a terminal with the `--listen-all` option:

```bash
orchidlightsd --listen-all my-show.qxw
```

With the program open to the network, every device that connects from another computer needs a **key**: a code that lets it in. The QR codes in *Network access* only carry the address of the computer, not the key. Each phone gets its own key in the next step.

## Step 2: pair the phone

Pairing means registering a device so that it can connect to the program. When you pair a device, the program creates a key just for that device.

Do it on the computer, on the same *Settings › Devices* screen:

1. In **Name**, type a name that identifies the device, for example “Ana's phone”.
2. In **Role**, choose **Operate** or **Design**. The table below explains which one to choose.
3. Press **Pair**.
4. A card appears with the name of the device and a QR code. Open the camera of the phone and point it at the code. The phone opens OrchidLights in its browser.
5. When the phone shows the console, press **Done** on the computer.

> **The key is shown only once.** Scan the code before you press **Done**. If you close the card without scanning it, remove that device with **Revoke** (step 4) and pair it again.

If the camera does not read the code, type into the phone's browser the address that appears below the QR code. That address already contains the key.

The phone stores the key in its browser. To connect again another day, open on the phone the address of the computer that appears in *Network access*. You do not need to pair it again.

![The Devices screen with a device that has just been paired. As the program is not open to the network, the card warns that the phone will not be able to connect and shows the key as text instead of the QR code](img/11-emparejar.png)

In this image the program was not open to the network. That is why the card warns that the phone will not be able to connect and shows the key as text, instead of the QR code. If this happens to you, go back to step 1.

### Which role to choose

The role decides what the device can do.

| Role | What it can do | What it cannot do | Who it is for |
|---|---|---|---|
| **Operate** | Use the console and the Desk (the screen for controlling the channels one by one), turn everything off (BLACKOUT), stop everything (STOP), set the Grand Master and turn on the autopilot. | Create, change or delete anything. Open or save projects. Undo. | People who only operate the lights during the show. |
| **Design** | Everything above, and also create and change lights, functions and console controls. | Open files from the disk, shut down the program and pair other devices. | People who prepare the show. |

A **channel** is a number from 0 to 255 that controls one thing of a light, such as its red or its intensity. The **Grand Master** is the control that sets the intensity of all the lights at once.

You can change the role later, in the list of devices on this same screen, with the drop-down list next to each device.

## Step 3: operate the lights from the phone

On the phone the program is the same as on the computer, but it is laid out differently:

- **At the top**: the project name, a green dot that shows there is a connection with the engine, **GM** (the Grand Master) and **BLACKOUT**, which turns off all the lights instantly.
- **At the bottom**: five tabs to choose the screen: *Console*, *Desk*, *Plan*, *Build* and *Assistant*. The *Build* tab gives access to Functions, Patch and Stage.
- **Just above the tabs**: the live controls. These are the tempo (the metronome button, the speed in BPM or beats per minute, and **TAP** to set it by tapping), **AUTO**, which turns on the autopilot, and **STOP**, which stops all the functions that are running.

![The console on a phone: the buttons in two columns, the Niveles button, the row with the tempo, AUTO and STOP, and the five tabs at the bottom](img/01-movil-consola.png)

In the *Console*, the buttons are laid out in two columns. The faders open with the **Niveles** (Levels) button.

The faders on a touch screen do not jump to the point where you put your finger. They move up or down by as much as you move your finger, starting from where they were. This way you do not change a value suddenly by touching it by accident.

A phone with the **Operate** role only shows the screens that this role can use: the *Console* and the *Desk*. The other tabs do not appear.

## Step 4: remove the access of a device

Removing access is for making sure a phone cannot connect again, for example if it is lost or if that person no longer works on the show.

In *Settings › Devices*, the list shows each paired device with its status: *never used* (it has never connected), *seen at…* (the last time it connected) or *connected* (it is connected right now).

1. Next to the device, press **Revoke**. The button changes to **Revoke?**.
2. Press it again to confirm. Its key stops working and, if the phone was connected, it is disconnected at once.

To let that phone connect again, pair it again as in step 2.

The *Connected* section shows the devices that are connected at this moment. **Disconnect** closes the connection of one device, but does not cancel its key. To make sure it cannot connect again, use **Revoke**.

You can do the same from a terminal: `orchidctl pair "Ana's phone"` pairs a device, `orchidctl devices` shows the list and `orchidctl revoke "Ana's phone"` removes its access.

## Step 5 (optional): limit the computer screen too

If other people can also reach the computer, you can leave only the console on its screen. There are two ways:

- **Operator mode.** It hides everything used for editing on that screen. To turn it on, press the **Operador** (Operator) button in the top bar, the one with the padlock. To leave it, press and hold that same button.
- **Kiosk mode.** It is a stricter version, only for the desktop app. You turn it on by starting the app with the `--kiosk` option. To leave it you have to type a PIN, which you choose with the `--kiosk-pin` option, for example `orchidlights-desktop --kiosk --kiosk-pin 4321`. The restriction also applies to the phones connected to the same program.

## If something does not work

- **The phone does not load the page.** Cause: the program is not open to the network, or the phone is connected to another network. Solution: check step 1 and connect the phone to the same Wi-Fi as the computer.
- **The device card shows the key as text, without a QR code.** Cause: the program is not open to the network. Solution: open it to the network (step 1), revoke that device and pair it again.
- **The phone shows “Conectar con la mesa” (Connect to the desk) and says “Este daemon pide un token” (This daemon asks for a token).** Cause: the phone does not have a valid key. It connected through an address without a key, or its device was revoked. Solution: pair it (step 2) and scan its QR code. Do not type the master key, the code that gives full access to the program, into a phone: with that key you cannot limit what the phone does or remove its access.
- **The phone only sees the Console and the Desk, and cannot edit anything.** Cause: it has the **Operate** role. Solution: if that person has to prepare the show, change the role to **Design** in the list of devices.
- **You closed the card without scanning the code.** Cause: the key is shown only once. Solution: revoke that device and pair it again.

## Next step

- [Connect a MIDI controller](/en/tutorials/midi-controller/), to operate the console with physical buttons and faders.
- The [Devices and access](10-dispositivos-y-acceso.md) (in Spanish) chapter of the manual has all the details.
