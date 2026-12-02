<p align="center">
  <img src="docs/images/product-hero.png" alt="Apple Corp Focus Machine: the Chrome extension popup next to the treat dispenser, joined by a USB cable" width="100%">
</p>

# Apple Corp Focus Machine v0.6.7

[![Tests](https://github.com/pgu9555-coder/apple-corp-focus/actions/workflows/ci.yml/badge.svg)](https://github.com/pgu9555-coder/apple-corp-focus/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/pgu9555-coder/apple-corp-focus?color=2E6B40)](https://github.com/pgu9555-coder/apple-corp-focus/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-2E6B40)](LICENSE)
![Chrome extension](https://img.shields.io/badge/Chrome-Manifest%20V3-1B3A30?logo=googlechrome&logoColor=white)
![Arduino Uno](https://img.shields.io/badge/Arduino-Uno-1B3A30?logo=arduino&logoColor=white)

**Stay on task. Earn the treat.**

Apple Corp Focus Machine is a study tool in two parts that work as one product: a Chrome extension that keeps you focused and a desk-top dispenser that hands you a real treat when you have earned it. The extension decides when a treat is earned. The machine only delivers it.

<table>
<tr>
<td width="50%" valign="top">

### 💻 The extension

- **Focus timer** with 25/5, 50/10 or your own focus and break lengths
- **Blocked-site check.** Opening a distracting site starts a 10-second warning and freezes focus time.
- **Look-away check (optional).** The camera checks, on your own computer, that you are facing the screen. Nothing is saved or uploaded.
- **Reward bank.** Every completed focus interval adds one reward.
- **Collect** sends one reward to the machine over USB.

</td>
<td width="50%" valign="top">

### 🍬 The machine

- **One treat per claim.** A servo turns a one-pocket rotor under the candy magazine.
- **Drop check.** An IR sensor watches the chute for the falling treat.
- **Front display.** A 16×2 LCD mirrors the timer and the rewards waiting.
- **Pull-out tray** and a twist-lock refill cap
- **Safe by design.** Each claim ID is stored before the servo moves, so a repeated claim never drops a second treat.

</td>
</tr>
</table>


## See it in action

<p align="center">
  <img src="docs/images/popup-ready.png" alt="Extension popup ready to start a 25-minute focus session" height="420">
  &nbsp;
  <img src="docs/images/popup-focus.png" alt="Extension popup during a focus session with rewards ready to collect" height="420">
</p>
<p align="center"><em>Set up a session · focus and collect</em></p>

<p align="center">
  <img src="docs/images/popup-warning.png" alt="Full-screen ten-second warning after opening youtube.com, with a Leave this site button" width="80%">
</p>
<p align="center"><em>Open a blocked site and a full-screen ten-second warning appears. Focus time is frozen until you leave.</em></p>

<p align="center">
  <img src="docs/images/look-away-check.png" alt="Look-away check: calibrate the camera once; looking away starts a ten-second Look back at the screen warning and freezes focus time; looking back resumes, staying away pauses the session. The face model runs on the computer and frames are never saved or uploaded." width="100%">
</p>

<p align="center">
  <img src="docs/images/prototype-photo.jpg" alt="Photograph of the assembled dispenser with its candy magazine, LCD and collection tray" height="320">
  &nbsp;&nbsp;
  <img src="docs/images/cad-isometric.jpg" alt="Isometric CAD model of the dispenser with the tray extended" height="320">
</p>
<p align="center"><em>The assembled machine (left) and its CAD model (right)</em></p>

## Quick start

1. **Install the extension.** Download the ZIP from the [latest release](https://github.com/pgu9555-coder/apple-corp-focus/releases/latest) and load its `extension` folder in `chrome://extensions` with **Load unpacked** ([details](#install-from-a-release)).
2. **Flash the machine.** Plug the Uno in by USB and run `./firmware/mac-upload.sh`, or upload the sketch with Arduino IDE 2 ([details](#firmware)).
3. **Focus and collect.** Click **Connect device** in the popup, start a focus session, and press **Collect** when a reward is ready.

## Contents

- [How it works](#how-it-works)
- [Repository layout](#repository-layout)
- [Hardware](#hardware)
- [Build your own](#build-your-own)
- [Firmware](#firmware)
- [Chrome extension](#chrome-extension)
- [USB serial protocol](#usb-serial-protocol)
- [Testing and current status](#testing-and-current-status)
- [FAQ](#faq)
- [Development and releases](#development-and-releases)
- [Acknowledgements](#acknowledgements)

## How it works

<p align="center">
  <img src="docs/images/system-design.png" alt="System design: the Chrome extension on the laptop sends HELLO, SHOW and CLAIM frames over USB serial to the Arduino Uno, which drives the servo and rotor, reads the IR sensor on the chute and updates the LCD" width="100%">
</p>

<p align="center">
  <img src="docs/images/rotor-drop-simulation.gif" alt="Animated simulation: seen from above, the rotor turns the pocket with one wrapped candy from under the magazine to the outlet; seen from the side, the candy falls down the chute past the IR sensor into the tray" width="640">
</p>
<p align="center"><em>Design simulation of one dispense: the rotor carries one candy to the outlet (left) and it falls down the chute past the IR sensor (right)</em></p>

One reward from start to finish:

1. **Earn.** You start a focus session in the extension. Each full focus interval adds one reward to the bank. Opening a blocked site, or looking away when the camera check is on, starts a ten-second warning and freezes focus time.
2. **Show.** While connected, the extension sends `SHOW` frames so the LCD can display the same countdown and the number of rewards ready to collect.
3. **Claim.** You click **Collect**. The extension saves a claim with a unique ID, then sends one `CLAIM` frame. A claim is never resent automatically.
4. **Dispense.** The Uno stores the claim ID in EEPROM *before* it moves anything. The servo turns the rotor pocket from under the magazine to the outlet, and gravity carries the treat down the chute to the tray.
5. **Confirm.** The IR sensor watches the chute for the falling treat. The Uno replies `DISPENSED`, or an error such as `NO_PASSAGE` (out of treats) or `CHUTE_JAM`. A repeated or interrupted claim never moves the servo a second time.

## Repository layout

| Path | What it is |
|---|---|
| `extension/` | Chrome extension (Manifest V3): popup, background service worker, Web Serial worker, camera check, warning pages |
| `extension/protocol.js` | Serial frame encoder/decoder with CRC-16 |
| `firmware/FocusMachineServo/` | Uno firmware for the dispenser: servo, IR sensor, LCD, claim memory. Its [README](firmware/FocusMachineServo/README.md) covers calibration and bench commands. |
| `firmware/FocusMachineBankTest/` | LED-only sketch that speaks the same protocol, for testing without the mechanism |
| `firmware/mac-upload.sh` | Installs `arduino-cli` and the libraries, then compiles and uploads from macOS |
| `hardware/cad/print-parts/` | The 11 printable parts as STL files. GitHub shows each one as an interactive 3D model. |
| `hardware/cad/` | Editable FreeCAD assembly (`Study_Dispenser_C3.FCStd`) and a STEP export for other CAD tools |
| `tests/` | Automated tests with simulated clocks, browser APIs and serial port |
| `docs/images/` | Photos, CAD renders and the circuit diagram used in this README |

## Hardware

### Mechanism

<p align="center">
  <img src="docs/images/exploded-view.png" alt="Exploded CAD view of the dispenser showing its separate parts" width="520">
</p>

From top to bottom, the C3.2 assembly has:

| Part | Role |
|---|---|
| Twist-lock cap | Twist and lift to refill |
| Candy magazine | Vertical tube; gravity feeds the bottom treat into the rotor |
| Separator roof | Holds back the stack so only one treat drops into the pocket |
| Metering rotor | One pocket. The servo turns it from the loading position under the magazine to the outlet. |
| Rotor guide and servo | Supports the rotor and mounts the servo |
| Control electronics | Uno and protoboard inside the housing |
| Chute and IR sensor | Guides the treat to the tray. The sensor looks across the chute through an angled opening in the side of the housing. |
| LCD and cover | 16×2 display on the front |
| Collection tray | Pull-out tray under the display |

The parts were modeled in FreeCAD and 3D-printed. The USB cable enters at the rear.

### Bill of materials

| Component | Source | Cost (USD) |
|---|---|---|
| Arduino Uno R3 | EG kit | 17.00 |
| DS3225MG servo | EG kit | 1.99 |
| 16×2 LCD with I2C backpack | EG kit | 4.33 |
| FC-51 IR obstacle sensor module | EG kit | 6.99 |
| ElectroCookie protoboard | EG kit | 1.75 |
| USB data cable | EG kit | 3.99 |
| Small breadboard | EG kit | 0.99 |
| Capacitor (across the servo supply) | EG kit | negligible |
| Heat shrink | EG kit | 0.10 |
| Wire | EG kit | 0.20 |
| Clear plastic sheet | Amazon | 7.99 |
| PTFE sheet | Amazon | 11.60 |
| Rubber feet (optional) | Amazon | 4.99 |
| 3D-printed parts | Makerspace | ≈2.00 |
| **Total** | | **≈63.92** (58.93 without the feet) |

### Wiring

<p align="center">
  <img src="docs/images/circuit-diagram.png" alt="Circuit diagram: Uno powered over USB, servo signal on D3, IR sensor output on D9, I2C LCD on A4 and A5, capacitor on the breadboard power rail" width="720">
</p>

| Uno pin | Connects to | Notes |
|---|---|---|
| D3 | Servo signal | `SERVO_PIN` |
| D9 | FC-51 IR sensor output | `SENSOR_PIN`. Active low: `LOW` means a treat is in the beam. |
| A4 / A5 | LCD SDA / SCL | I2C address `0x27` (some backpacks use `0x3F`) |
| 5V | Servo, sensor and LCD power via the breadboard rail | Capacitor near the servo smooths its start-up current |
| GND | All grounds joined on the breadboard rail | |

In the diagram, the laptop powers the Uno over USB and the Uno's 5V pin feeds the breadboard rail. Power the servo from 4.8–6 V; never connect a 9 V battery straight to it. The DS3225MG's published stall current is about 2.1 A at 5 V, more than a laptop USB port can supply, so for a sturdier build give the servo its own regulated 5 V supply (the CAD reference uses 5 V, 4 A) and join its ground to the Uno's. The diagram was drawn in Tinkercad, which has no FC-51 part, so the IR sensor appears as a generic three-pin component.

## Build your own

The finished machine is 154 × 142.8 × 252.8 mm with the tray stowed (176 mm deep with it pulled out). It holds up to 12 wrapped candies laid flat, each at most 22 × 22 × 11 mm and at least 9 mm thick.

### 1. Print the parts

Print the 11 STL files in [`hardware/cad/print-parts`](hardware/cad/print-parts). Click any file on GitHub to rotate it in 3D.

| File | Size (mm) | Print orientation |
|---|---|---|
| [`01_Compact_body.stl`](hardware/cad/print-parts/01_Compact_body.stl) | 154 × 141 × 121.8 | As modeled |
| [`02_Mechanism_floor_and_guide.stl`](hardware/cad/print-parts/02_Mechanism_floor_and_guide.stl) | 147 × 134.1 × 16.8 | As modeled |
| [`03_Rotor_with_lift_ramp.stl`](hardware/cad/print-parts/03_Rotor_with_lift_ramp.stl) | 120 × 120 × 19.7 | Top face down; ramp and journal up |
| [`04_Compact_separator_roof.stl`](hardware/cad/print-parts/04_Compact_separator_roof.stl) | 154 × 141 × 6 | As modeled |
| [`05_Display_surround.stl`](hardware/cad/print-parts/05_Display_surround.stl) | 86 × 42 × 1.6 | Front face on the bed |
| [`06_Slim_magazine.stl`](hardware/cad/print-parts/06_Slim_magazine.stl) | 58 × 58 × 120 | As modeled |
| [`07_Twist_lock_cap.stl`](hardware/cad/print-parts/07_Twist_lock_cap.stl) | 50 × 50 × 10.5 | Top face down |
| [`08_DS3225MG_servo_cradle.stl`](hardware/cad/print-parts/08_DS3225MG_servo_cradle.stl) | 74 × 61 × 33.8 | As modeled |
| [`09_Gravity_chute.stl`](hardware/cad/print-parts/09_Gravity_chute.stl) | 86.2 × 67.1 × 107.1 | On its side; support under the mounting flange |
| [`10_Sliding_collection_tray.stl`](hardware/cad/print-parts/10_Sliding_collection_tray.stl) | 54 × 50 × 14 | As modeled |
| [`11_ElectroCookie_board_tray.stl`](hardware/cad/print-parts/11_ElectroCookie_board_tray.stl) | 90 × 97 × 8 | As modeled |

To change the design, open [`Study_Dispenser_C3.FCStd`](hardware/cad/Study_Dispenser_C3.FCStd) in FreeCAD, or [`Study_Dispenser_C3_assembly.step`](hardware/cad/Study_Dispenser_C3_assembly.step) in another CAD tool.

### 2. Gather the parts

The electronics are in the [bill of materials](#bill-of-materials). You also need:

- M3 screws: 4 × M3×8 flat-head (board tray), 2 × M3×12 countersunk (servo cradle), 4 × M3×10 countersunk with nuts (chute), 4 × M3×30 low-profile (roof and deck stack), 4 × M3×8 with washers (magazine)
- 1 × M2.5×6 pan-head screw for the FC-51 sensor, and M2 screws if your servo horn takes them
- 1 PTFE washer, 48 mm OD × 38 mm ID × 0.3 mm, under the rotor
- 1 clear PET strip, 10 × 86 × 1 mm, for the magazine viewing slot
- 2 narrow cable ties for the protoboard; optional 5 × 2 mm magnets to hold the tray shut, and rubber feet

### 3. Assemble

1. Fit the Uno in the body with its USB socket facing the rear opening. Mount the LCD and its I2C backpack at the front behind the display surround.
2. Screw the board tray above the Uno and strap the ElectroCookie protoboard to it with the two cable ties.
3. Lay the PTFE washer on the mechanism floor, drop the rotor in from above, and attach the servo horn to the bottom of the rotor journal.
4. Screw the servo into its cradle, fix the cradle under the floor, and line the spline up with the rotor before tightening.
5. Mount the FC-51 on the chute's sensor shelf with both LEDs facing across the chute, then screw the chute in. Route wires outside the chute, away from the horn.
6. Stack the separator roof and magazine, fit the twist-lock cap, and slide in the tray.

### 4. Wire, flash and calibrate

1. Wire the parts as in the [wiring table](#wiring): servo signal to D3, IR sensor output to D9, LCD to A4/A5.
2. Upload the [firmware](#firmware).
3. With the mechanism empty, find the servo's loading and outlet positions with the bench commands and write them into `LOAD_US` and `RELEASE_US`. The [firmware README](firmware/FocusMachineServo/README.md#calibrate-the-two-servo-positions) walks through it.
4. Tune the IR sensor: with an empty chute, the `i` command must print `IR=clear`. Turn the trimmer on the FC-51 until your least reflective wrapper reads `IR=blocked` near, in the middle of, and far across the chute, then clears when you pull it out. Check every wrapper colour under normal room light.
5. Load one treat, connect the extension and press **Collect**. Try a stack only after single treats drop cleanly.

## Firmware

`firmware/FocusMachineServo/FocusMachineServo.ino` runs on the Uno. It needs the **Servo** library and, with the LCD enabled, **LiquidCrystal I2C** (Frank de Brabander).

**Upload from macOS:**

```bash
chmod +x firmware/mac-upload.sh
```

```bash
./firmware/mac-upload.sh servo monitor
```

The script installs `arduino-cli`, the Uno core and both libraries on its first run, then compiles, uploads and opens the serial monitor at 115200 baud. Arduino IDE 2 also works: open the sketch, choose **Arduino Uno** and its port, install the two libraries, then upload.

Disconnect the device in the extension before uploading, and close the Serial Monitor before connecting the extension. Only one program can use the USB port at a time.

**Settings at the top of the sketch:**

| Constant | Current value | Meaning |
|---|---|---|
| `SERVO_PIN` / `SENSOR_PIN` | `3` / `9` | Match the wiring table above |
| `LOAD_US` / `RELEASE_US` | `1500` / `620` | Servo pulse widths for the loading and outlet positions, calibrated on the real machine. While either is `0`, the servo never moves and claims only flash the LED (test mode). |
| `USE_SENSOR` | `true` | The Uno waits up to 10 s for the IR beam to break and replies `DISPENSED` only after it sees the treat. Set it to `false` to skip the check and reply right after the motion. |
| `SENSOR_ACTIVE_LOW` | `true` | Flip if your sensor module reads the other way |
| `USE_LCD` | `1` | Set to `0` when no LCD is connected |

For calibration, the bench commands (`p1500`, `x`, `i`, `s`) and the full list of device replies, see the [firmware README](firmware/FocusMachineServo/README.md).

## Chrome extension

### Install from a release

1. Download the `apple-corp-focus-v0.6.7.zip` asset from the [latest release](https://github.com/pgu9555-coder/apple-corp-focus/releases/latest). It contains both the extension and the firmware.
2. Extract it to a stable folder. Find the `extension` subfolder containing `manifest.json`.
3. Open `chrome://extensions` in desktop Chrome and enable **Developer mode**.
4. Choose **Load unpacked** and select that `extension` subfolder.
5. Pin Apple Corp Focus Machine and click its toolbar icon.

Disable an older copy so that two timers are not running at the same time. Updating the same installation preserves schema-5 settings, blocked hosts, balances, claims, sessions, and history. A fresh folder may have separate local settings.

To update an existing unpacked installation, finish or pause the current session, replace the files in its previously loaded extension folder, and click **Reload** on its Chrome extensions card. Check that the popup says **v0.6.7**. Legacy schema 1–4 data follows the one-time reset of rewards and history; settings are retained. Do not import older storage backups.

### Connect the dispenser

1. Plug the Uno into the laptop by USB and close the Arduino Serial Monitor.
2. Click **Connect device** in the popup. The first time, a connect page opens in a new tab; click **Choose USB device**, pick the Arduino and click **Connect**.
3. Chrome remembers that choice, so later clicks reconnect straight from the popup.

The reward bank is separate from physical dispensing. After connecting a device, **Collect** sends one unique claim to the Arduino. The claim is persisted before sending and is not automatically resent after a timeout, disconnect, or uncertain reply.

### Session rules

- Choose any whole-number focus duration from 1–180 minutes and a positive break duration up to 180 minutes. There is no fixed ratio or automatic rest calculation.
- The built-in 25/5 and 50/10 presets can be deleted with their `×` controls. **Save preset** stores a reusable custom pair; the active fields are saved automatically for the next block.
- Start each focus and break manually. Quiet Flow earns one reward for every full selected focus interval. For example, a 1-minute selection earns at 1 and 2 minutes, while a 100-minute selection earns at 100 and 200 minutes. Partial intervals do not carry into a later manual run. Pomodoro is capped at one reward per focus session.
- Finish is unavailable before the focus goal. Cancel requires confirmation, clears incomplete progress, earns no reward, and does not create a break. After reaching the goal, **Finish & take a break** ends focus and starts the chosen break with one manual click. **Finish without break** keeps the break available for later.
- Emergency pause requires confirmation. Paused time is excluded; resume is manual. Closing the popup does not stop a session.
- Quiet Flow does not interrupt at reward milestones. Pomodoro gives a goal reminder. Neither starts a break automatically. A confirmed emergency pause during a website warning cancels that warning; resuming focus still requires leaving blocked sites.
- During focus, an active blocked website starts a ten-second grace period. Focus time is frozen while the warning is active. Leaving any blocked host before the deadline resumes the session; switching between blocked hosts does not restart the countdown. Expiry ends the block, clears incomplete progress, and keeps rewards already earned.
- Browser close, restart, lock, long monitoring gaps, or backwards clock changes pause at the last trusted checkpoint. Short sleep periods cannot always be distinguished from normal browser scheduling, so pause manually before sleep when exact exclusion is required.

### Warnings

When a focused tab visits a blocked site, or the camera check sees you looking away, a full-screen warning shows a ten-second countdown and one line saying what to do. **Leave this site** sends the blocked tab to a new tab page.

**On-page countdown (optional).** Open **Settings → Enable on-page warnings** in the popup to request access to the websites in your blocked list. Approve Chrome's permission prompt only if you want the countdown banner. The extension requests the listed domains and their subdomains, not access to all sites at once. After adding a new blocked domain, enable warnings again to cover it. The banner does not read page contents, take keyboard focus, or alter the reward rules. The original ten-second deadline remains authoritative even if the page loads slowly or the banner cannot be displayed.

Declining or revoking website access does not disable the timer or blocked-site checks. The popup countdown and toolbar badge remain available, with browser notifications where Chrome and the operating system allow them. You can revoke granted site access in Chrome's extension settings.

### Camera attention checks

The first time the popup opens, it asks whether to use the camera. The check runs locally in Chrome with a bundled MediaPipe face model. Frames are not saved or uploaded. The detector checks face presence, head direction, and closed eyes; it is not precise eye-gaze tracking, so looking away with only the eyes may not be detected. Turn it off any time in **Settings → Pause when I look away**.

Before your first camera session, open **Settings → Set up camera** once to grant camera access and calibrate your normal screen-facing posture. The setup page includes a practice flow. During focus, looking away starts a ten-second warning that freezes focus time. Looking back resumes before the deadline; otherwise the session pauses. If the camera cannot start, the check turns off for that session and focus keeps running; a camera that stops mid-session pauses once.

### History and sounds

Recent activity keeps the latest eight records from a local history of up to 100 events. It includes completed sessions, per-interval rewards, cancellations, warnings, failures, pauses, and claims. Success uses a short ascending cue; blocked-site failure uses a descending cue. Sound can be muted in Preferences.

## USB serial protocol

The extension talks to the Uno with the Web Serial API at **115200 baud**. Each message is one line of six `|`-separated fields ending in a CRC-16 checksum:

```text
F1|<sequence>|<command>|<claim id or 0>|<value>|<CRC16>
```

| Command | Sent when | Typical reply |
|---|---|---|
| `HELLO` | On connect | `ACK … READY_BANK` (calibrated) or `READY_BANK_TEST` (test mode) |
| `SHOW` | While a session runs | `ACK … SHOWN`; the LCD updates |
| `CLAIM` | You click **Collect** | `ACK … DISPENSED`, `ACK … SIMULATED` (test mode), or one of the errors below |

| Error reply | Meaning |
|---|---|
| `CHUTE_BLOCKED` | The chute was blocked before the start, so nothing moved |
| `NO_PASSAGE` | No treat broke the beam within 10 s, so the machine is probably out of treats |
| `CHUTE_JAM` | The beam stayed blocked for 300 ms; servo power was cut |
| `FAULT_RESET_REQUIRED` | An earlier jam has not been cleared: clear the chute and press the Uno's reset button |

The Uno keeps the last 16 claim IDs in EEPROM. A claim ID it has already handled returns the stored result without moving the servo.

## Testing and current status

### Automated tests

```bash
npm test
```

```bash
node tests/independent-acceptance.mjs
```

On 2026-12-02, `npm test` passed **150 tests** and the acceptance script passed **7 checks**, with no failures. The tests use simulated clocks and mocked browser and serial interfaces. They do not prove a real installed toolbar session, uninterrupted long-duration timing, or physical hardware behavior. See [`TEST_RESULTS.md`](TEST_RESULTS.md) for details and limits.

### Bench measurements

Measured on the breadboard during development:

| Measurement | Result |
|---|---|
| IR sensing range | 42 mm (the original chute width, so little margin) |
| Servo travel | 90° |
| Servo current | about 100–150 mA |
| Voltage at the components | 5.0 V |

### Hardware status

As of 2026-12-02, every part works on the assembled machine:

| Part | Status |
|---|---|
| Servo | Calibrated at `LOAD_US` 1500 and `RELEASE_US` 620; turns the rotor for each claim |
| IR sensor | Reads on D9; `USE_SENSOR` is `true`, so every drop is confirmed before the Uno replies `DISPENSED` |
| LCD | Replacement fitted; mirrors the focus and break timer and the rewards waiting |
| Camera check | Calibrates and detects looking away on a MacBook Air camera |

Next step: run longer drop trials that compare the number of treats in the tray with each sensor event across wrapper types, stack sizes and lighting.

## FAQ

<details>
<summary><b>How much does it cost to build?</b></summary>

About $64 in parts, or $59 without the rubber feet. See the [bill of materials](#bill-of-materials).

</details>

<details>
<summary><b>Which browsers does it work in?</b></summary>

Desktop Chrome. The extension uses Manifest V3 and the Web Serial API to talk to the Arduino. Other browsers have not been tested.

</details>

<details>
<summary><b>Can I use the extension without the machine?</b></summary>

Yes. Timers, blocked sites, the look-away check and the reward bank all work on their own. Rewards stay banked until you connect a device and press **Collect**. To require the machine, turn on **Require device before starting focus** in Settings.

</details>

<details>
<summary><b>What candy fits?</b></summary>

Wrapped pieces laid flat, up to 22 × 22 × 11 mm and at least 9 mm thick. The magazine holds 12.

</details>

<details>
<summary><b>Can a glitch give me two treats?</b></summary>

No. Every claim has a unique ID that the Uno saves before the servo moves. A repeated or interrupted claim returns the saved result and never turns the servo again.

</details>

<details>
<summary><b>What happens when it runs out?</b></summary>

The IR sensor sees nothing fall within 10 seconds, the Uno replies `NO_PASSAGE`, and the LCD asks you to refill. The reward stays unconfirmed in the extension.

</details>

<details>
<summary><b>Does the camera record me?</b></summary>

No. The face model runs inside Chrome on your computer. Frames are never saved or uploaded, and the check is off unless you turn it on.

</details>

<details>
<summary><b>Do I need a Mac to flash the firmware?</b></summary>

No. `mac-upload.sh` is a shortcut for macOS. On Windows or Linux, open the sketch in Arduino IDE 2 and upload it.

</details>

## Development and releases

Pushes and pull requests run the test suite on GitHub Actions. Maintainers publish a release by updating the version and pushing its matching `v` tag, for example `v0.6.7`; the release workflow tests again, checks the manifest version, and attaches an installable ZIP containing the extension and the Arduino firmware. Ordinary pushes do not create releases. See [`CHANGELOG.md`](CHANGELOG.md) for version history.

## Acknowledgements

- [MediaPipe](https://github.com/google-ai-edge/mediapipe) Tasks Vision and the Face Landmarker model by Google (Apache License 2.0), bundled for the look-away check
- [LiquidCrystal I2C](https://github.com/johnrickman/LiquidCrystal_I2C) by Frank de Brabander, and the Arduino [Servo](https://github.com/arduino-libraries/Servo) library
- [FreeCAD](https://www.freecad.org/) for the enclosure and mechanism, and [Tinkercad](https://www.tinkercad.com/) for the circuit diagram
- NYU Tandon EG-UY 1004, where Apple Corps designed and built the machine

## License

Released under the [MIT License](LICENSE). See [`PRIVACY.md`](PRIVACY.md) for how the extension handles data on your computer.
