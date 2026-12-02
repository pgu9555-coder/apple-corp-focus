# Changelog

## Unreleased

- Firmware: `USE_SENSOR` is on again. The IR sensor signal now reaches D9, so each Collect waits for the treat to pass the chute sensor and reports **DISPENSED** only after it does.
- Firmware: `USE_SENSOR` is off for now, because the IR sensor signal does not reach D9 on the current board. Each Collect reports **DISPENSED** right after the servo moves, instead of waiting 10 seconds and reporting "out of treats". Turn it back on once the IR wire is fixed.
- Firmware: with the sensor off, the servo waits 1.5 s at the outlet instead of 10 s, so Collect confirms in about 3 seconds. The LCD says "Enjoy your treat" instead of "Done (no sensor)".

## 0.6.7 — 2026-11-29

- **Full-screen "Still Life" warning.** When you open a blocked site or look away, the warning now fills the screen: a framed apple painting, a huge 10-second countdown, and one line saying what to do ("Leave youtube.com" or "Look back at the screen"). A **Leave this site** button sends the blocked tab to a new tab page. Paused, camera and session-ended notices use the same screen.

## 0.6.6 — 2026-11-29

- Firmware: pins match the soldered board. Servo signal is now D3 and the chute sensor (FC-51) is D9.
- Firmware: servo calibrated on the real machine: `LOAD_US` 1500 (pocket under the magazine), `RELEASE_US` 620 (pocket over the outlet). The board now starts in live mode and dispenses.
- **Connect page opens as a normal tab.** Chrome did not show the USB chooser in the small connect window, so it always said "No device chosen". **Connect device** now opens the page in a regular tab.

## 0.6.5

- **First-run eye-tracking choice.** The first time the popup opens, it asks whether to use eye tracking. **Yes, set up camera** turns eye tracking on and opens camera setup; **No camera / not now** leaves it off. Changing the camera preference in settings also counts as the answer, so the question is never asked again.
- **Custom chip highlights when chosen.** Clicking **Custom**, or typing your own focus or break minutes, now highlights Custom instead of the preset that still matched.
- **Camera unavailable no longer traps focus in a pause.** If the camera cannot start during a focus block, eye tracking turns off for that session only and focus keeps running. A camera that stops mid-session still pauses once, and the saved setting is unchanged.

## 0.6.4 — 2026-11-12

- **Connect device works from the toolbar popup.** Chrome closes the popup when its USB chooser opens, so the first connection now opens a small "Connect your Focus Machine" window with a **Choose USB device** button. After a device has been chosen once, **Connect device** reconnects it straight from the popup with no chooser. If that reconnect fails, the next click opens the chooser window.
- Firmware: servo pulse limits are now 544–2400 µs, matching the Servo library, so calibrated values behave the same on the first move and later ones.
- `firmware/mac-upload.sh` now installs the **LiquidCrystal I2C** library that the default LCD build needs, so it compiles on a fresh Mac.
- No timer, reward, website or camera behavior changed.

## 0.6.3 — 2026-11-11

- Firmware ignores the IR sensor while the disc is still moving (first 500 ms), so the disc passing the sensor is no longer counted as a treat.
- When the sensor already reads blocked before dispensing, the LCD shows "Sensor blocked / Check IR sensor" (nothing moves).
- The popup now explains every Collect result: treat dispensed, out of treats, sensor blocked, treat stuck, no reply, or test mode.

## 0.6.2 — 2026-11-11

- After Collect, the dispenser waits up to 10 seconds at the outlet for the IR beam to break. If no treat passes in that time, the LCD shows "No treats left / Please refill" and the popup says the machine is out of treats. The reward is still not resent automatically.

## 0.6.1 — 2026-11-11

- The dispenser's 16x2 LCD now mirrors the extension timer: focus and break countdowns, Quiet Flow time to the next reward, blocked-site and look-away warnings, "Paused", and rewards ready to collect. The extension sends a short `SHOW` frame on every state change, when the device connects and every 30 seconds; the Arduino counts between frames. Display failures never affect timing or rewards.
- Firmware: `USE_LCD` is now on by default (needs the "LiquidCrystal I2C" library). Chute sensor moved to D3 and the D7 servo power switch removed to match the current circuit (servo on the 5 V rail).

## 0.6.0 — 2026-11-10

- Added on-device camera attention monitoring to focus sessions, enabled by default with a setting to turn it off. Added setup calibration and a practice flow for head turns and leaving the frame.
- Added visible countdown windows for look-away and blocked-site grace periods, and a paused notice when looking away exceeds its deadline.
- Added separate lower threshold for downward head tilt.
- Retry browser-state reads during normal tab/window changes instead of treating transient activity races as monitor failures.
- Pause the session and show a recovery prompt if camera access fails or frames stop arriving.
- Kept the existing session, reward, website, logo, and Arduino release behavior.


## 0.5.5 — 2026-11-04

- Added `firmware/FocusMachineServo`, Arduino Uno firmware that drives the dispenser servo and confirms each treat with the chute sensor. It stays in LED test mode until the servo positions are calibrated. It compiles for the Uno; it has not yet run on the real machine.
- Added `firmware/mac-upload.sh` to compile and upload the firmware from macOS.
- The release ZIP now includes the `firmware` folder.
- The incompatible-firmware message now points to the servo sketch. No timer, reward, or website behavior changed.

## 0.5.4 — 2026-11-04

- Replaced the extension logo with the Apple Corp padlock apple: new toolbar and extension icons at 16/32/48/128 px, and a matching header mark in the popup and website rules page.

## 0.5.3 — 2026-11-01

- Added an optional on-page ten-second countdown with explicit permission for blocked domains only. Denying access leaves the timer, popup countdown, badge, and supported browser notifications available.
- Added a manual **Finish & take a break** transition after the focus goal, alongside **Finish without break**. Early finish and duplicate transitions cannot create extra rewards or restart a break.
- Fixed the Pomodoro label advertising a nonexistent next reward after its single reward had been earned.
- Made Quiet Flow's next-reward countdown and this-run/available reward counts clearer.
- Added explicit mode descriptions, an autosave retry action, and stable preset elements during polling.
- Preserved schema-5 balances, settings, history, and the existing pause, grace, and reward rules. No new hardware behavior is claimed.

## 0.5.2 — 2026-10-28

- Added a ten-second grace period when a focused tab enters a blocked website.
- Frozen focus time during the grace period; leaving in time resumes the same session.
- Kept the grace deadline when switching between blocked hosts.
- Ended the session and cleared incomplete progress when the grace period expires, while preserving earned rewards.
- Added browser notifications and an attention badge for the grace period.
- Updated documentation and release metadata for the public Apple Corp repository.

- Included the previously unreleased Quiet Flow fix: each full user-selected interval earns another reward; popup labels show the actual count.
