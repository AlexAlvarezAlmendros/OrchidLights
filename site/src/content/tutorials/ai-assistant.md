---
title: "Build a show by talking to the assistant"
seoTitle: "AI assistant for DMX lighting: build a show by chatting"
description: "By the end you will have the assistant set up with your AI provider and a first show built from what you write to it, checked and saved."
order: 8
duration: "15 min"
level: "Beginner"
manual: ["09-asistente", "11-ajustes-y-atajos", "02-barra-del-show"]
cover: "img/10-asistente.png"
es: "asistente"
---

The Assistant is a chat with an artificial intelligence (AI) that creates and changes the project for you. It lets you build a show by writing what you want in your own words, instead of doing it screen by screen: for example, you write "add six LED PAR lights in universe 1 and a blue scene", and the Assistant creates the lights and the scene.

## What you need

- OrchidLights installed and open. If you do not have it yet, follow [Install OrchidLights](/en/tutorials/install/).
- To be at the computer where OrchidLights is installed. The Assistant can only be set up from that computer.
- An account with an AI service and the **key** that service gives you. The key is a code that lets OrchidLights use the service on your behalf. *Anthropic* or any *OpenAI-compatible* service works.
- Or, instead of an account, an AI program installed on your own computer, such as Ollama or LM Studio. These do not need a key.
- Optional: photos of the venue or a floor plan.

## Step 1: set up the provider and the key

The **provider** is the AI service the Assistant will use. You set it up only once.

1. On the OrchidLights computer, click the gear button in the top bar. *Settings* opens.
2. Scroll down to the **Assistant** section.
3. In **Provider**, choose *Anthropic* or *OpenAI-compatible*. Also choose *OpenAI-compatible* for Ollama or LM Studio.
4. In **Key**, paste the key the service gave you. If you use a program installed on your computer, leave it empty.
5. In **Model**, type the name of the AI model you want to use. The model is the specific version of the AI within the service. With *Anthropic* one is already filled in, and you can leave it.
6. In **Service address**, type the web address of the service. With *Anthropic* it is already filled in. For Ollama it is `http://localhost:11434/v1`; for LM Studio, `http://localhost:1234/v1`. With *OpenAI-compatible*, these addresses and those of other services appear below the field.
7. In **Requests per device per day**, type how many messages a day each paired phone (a phone registered to access the program) can send. It is there to limit spending. The OrchidLights computer has no limit, and 0 means "no limit".
8. Click **Test**. It saves what you have typed and checks that the key and the address work. If *Works* appears, you are done. If *Does not work* appears, read the reason shown next to it.
9. Click **Done** to close the settings.

![The settings, with the Assistant section: the Anthropic provider, the key field, the model and the service address](img/12-ajustes.png)

Below the buttons, the day's usage is shown: how many requests have been made. **Remove the key** deletes the key.

> **The key stays on the OrchidLights computer.** A connected phone can use the Assistant, but it never sees the key: the program itself adds the key to each request it sends to the service.

## Step 2: open the Assistant

Click **Assistant** in the sidebar. It also opens with `Ctrl+K` from any screen.

At the top you see the provider and the model it is using. If it says "Set the provider and the key in Settings to start.", go back to step 1.

## Step 3: write what you want

1. Type your request in the text box ("What do you want to build or change…").
2. Click **Send** or press `Enter`. To make a line break without sending, use `Shift+Enter`.
3. The Assistant answers and makes the changes.

A clear request says how many lights there are, what model they are, where they are connected and what you want them to do. Two words worth using:

- A **universe** is a DMX line: it carries up to 512 channels to the connected lights. **DMX** is the standard system used to control lighting fixtures, and each **channel** is a number from 0 to 255 that controls one thing on the light: its red, its intensity, its rotation.
- The **address** of a light is the number of the first channel it uses. It is the same number that is set on the light itself.

An example to start from scratch: "Six LED PAR lights in universe 1 from address 1, two moving heads, and a blue scene and an amber one."

More examples of what you can ask for:

| Goal | Example |
|---|---|
| Add something | "Add a four-channel dimmer for the house lights at address 101." |
| Change something | "Make the chase run twice as fast." |
| Check | "Turn on the blue scene and tell me if signal reaches Par 3." |

If you know the exact make and model of your lights, write them. The Assistant looks up the model in the program's fixture library.

## Step 4: attach photos or a plan (optional)

A photo of the venue or a floor plan helps the Assistant place the lights.

1. Click **Attach** and choose one or more files.
2. The files appear next to the text box; photos appear as thumbnails. To remove one before sending, click it.
3. Write some text too: without text, the message is not sent. For example: "The PAR lights are on the front bar, four meters high."
4. Click **Send**.

With *Anthropic* you can attach photos and PDF plans. With *OpenAI-compatible*, only photos: export the plan as an image.

## Step 5: review what it did

The Assistant shows each thing it does, at the moment it does it:

- **Look at the project**: it has checked what is in the project.
- **Apply · Ha aplicado +1 fixture, +1 función** (Applied +1 fixture, +1 function): it has made changes, and says which ones. A *fixture* is a lighting unit. Click that line to see the details.

![A conversation with the assistant: the request, the Look at the project line and the Apply line with the changes made](img/10-asistente.png)

Before changing anything, the Assistant checks that it can be done. If you ask for something impossible (a light that does not exist, an address already in use), it changes nothing and tells you.

Check the result yourself too:

- The new lights are in *Build › Patch*.
- The new scenes are in *Build › Functions*. Click ▶ next to one to turn it on and test it.

If the answer takes too long or goes the wrong way, click **Stop**.

## Step 6: undo what you do not like

Each time an **Apply** line appears, a single `Ctrl+Z` (or the **Undo** button in the top bar) cancels all those changes, even if there are many.

You can also ask for the fix in words: "Change the amber scene to make it warmer."

Undo only cancels changes to the project. If the Assistant turned on a function to test it, `Ctrl+Z` does not turn it off: use **STOP**.

## Step 7: save

The Assistant does not save the project. When you are happy with it, click **Save** in the top bar. If you do not, the changes are lost when you close the program.

To start another conversation from scratch, click **New conversation**. If you change the provider or the model, a new conversation also starts.

## If something does not work

- **The Assistant says "Set the provider and the key in Settings to start."** Cause: it is not set up yet. Solution: follow step 1.
- **On a phone it says "The assistant is not set up on this desk."** Cause: the Assistant can only be set up from the OrchidLights computer. Solution: set it up there; after that the phone can use it.
- **In *Settings › Assistant* there are no fields, only "It is set up from the desk's own machine, with its master key."** Cause: you are not on the OrchidLights computer. Solution: open the settings on that computer.
- **Test says "Does not work".** Cause: the key, the address or the model is wrong, or the local program (Ollama, LM Studio) is not open. Solution: check the three fields and that the local program is running, and click **Test** again.
- **"This provider does not read PDF: export the plan as an image." appears.** Cause: with *OpenAI-compatible* you cannot attach PDFs. Solution: save the plan as an image (PNG or JPG) and attach that image.
- **`Ctrl+Z` does not turn off the light the Assistant turned on.** Cause: turning on a function is not a change to the project. Solution: click **STOP**.
- **The changes were gone when you opened the program again.** Cause: the project was not saved. Solution: click **Save** after each session with the Assistant. If the program closed because of a crash, when you open it again click **Recuperar** (Recover) in the recovery copy notice.

## Next step

- [Make your lights follow the music: the autopilot](/en/tutorials/autopilot/): with the Assistant set up, the rules table offers **Proponer con IA** (Suggest with AI).
- [Control the desk from Claude Code or OpenCode](/en/tutorials/ai-agents/): the same as the Assistant, but from a terminal.
