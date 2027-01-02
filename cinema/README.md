# casual coffee game · offline film generator

Run from the repository root with Node, Python 3.10+, FFmpeg (libx264, AAC and drawtext), a serif font, and Playwright. The locked npm versions supply Babylon and Havok.

```sh
npm ci --ignore-scripts
python -m pip install playwright
python -m playwright install chromium
python cinema/check.py
python cinema/render.py cinema/chair.json --width 540 --out films/terrace.mp4
python cinema/render.py cinema/regular.json --seed 21 --out films/regular-take.mp4
```

Set CHROMIUM to a compatible executable to reuse a local browser. The default width is 1080. Widths 270, 540 and 720 render smaller and upscale to 1080 × 1920. Each second uses 30 distinct frames and 60 physics steps. End every Reel with a two-second card showing only “casual coffee game”. Keep the scene title off screen, including in custom edits. Outputs sharing the chosen basename are replaced. Keep the MP4, caption TXT (including any required sound credit), and JSON take report together. There is no publishing or cloud storage step.

The renderer serves game files in memory to a fresh browser, suppresses the game loop and online connection, and replaces the gameplay camera and live speaker output. Only the isolated browser sees these changes. Review the take before posting. The game still decides whether each interaction succeeds. Logs record attempts, per-second observations, cuts and audio cues, not a rewindable physics recording. Seeds influence appearance and randomness but cannot guarantee identical physics across machines.

## Direct a film

Copy chair.json under a new name. Set title, caption and an integer duration from 1 to 90 seconds. Use increasing times, starting camera coverage at zero. Actions are [seconds, verb, optional target, optional speed fraction]. Walk to [x,z] or a named object. Use face, wait, sit, stand, grab, drop, read, stopRead, drink, pour, eat, sweep, callWaiter or orderCoffee. A cue runs until the next cue. Unreachable grabs and seats are retried in that window. Use empty actions for observation.

Each shot needs at, eye and aim. Supply optional to and pan for smooth camera travel and aim interpolation, fov in radians, follow for relative camera placement, and track for a relative aim point. Coordinates are [x,height,z]. Subjects include actor, waiter, customer (the first café regular), chair0 through chair9, table0 through table4 and prop IDs such as coffee0. Check the report for positions.

espresso.json starts at multiplayer spawn 2 and checks for a customer reaction to spilled coffee and a return to reading. The optional spawn index starts at zero.

regular.json uses the indecisive actor, which looks for a nearby unused seat, waits after sitting, and abandons blocked approaches. Automatic camera cuts follow this customer every three seconds. Both policies are local rules. No paid services or model credentials are needed.

For a separate agent, import capture and export from render.py. Supply capture(plan,540,frames,1,13,decide=policy) with a temporary Path and a scripted plan. Every half-second policy(state) can examine position, reachable objects, seats, offers, held items and world coordinates. Return None to continue, or a dictionary like {"action":["grab","chair7"]}. An optional "shot" carries the same camera fields without "at". Each override replaces remaining cues on that channel. Use export(report,frames,output_path) before deleting the frames. The engine runs offline while policy thinks.

## Cinema-driven development

Start with the situation the film should depict. Write down what must actually happen in gameplay. Add a named subject, seed and requirements to the scene. Each requirement counts frames within a half-open interval in seconds. For example, the reading spread in old-news.json must exceed 90 percent for at least 45 frames. Missing signals fail. Add measurements to sample() in director.js for new interactions. The rehearsal and final take must both pass. A successful command alone cannot satisfy the checks.

```sh
python cinema/render.py cinema/old-news.json --rehearse
python cinema/render.py cinema/just-a-bite.json --width 540 --out films/breakfast.mp4
```

Use produce.py for an optional development loop. It accepts a trusted local coding agent as the final argument, `--developer /path/to/agent [arguments]`. The agent must accept a brief on standard input and edit the current checkout. Use a clean development checkout with your usual agent sandbox and no publishing credentials. Without this option, the runner reports missing capabilities and stops. The example below runs without an external developer.

```sh
python cinema/produce.py cinema/old-news.json --brief 'Read the paper twice, then let it flutter to the pavement' --out films/news.mp4
```

For a new scene, the developer writes a recipe first. For a failed rehearsal the runner supplies diagnostics and requests permanent game mechanics. It retries at most twice by default and runs npm test after development. A change to existing requirements, seed or subject stops the cycle for review. No hosted coding service, recurring schedule or Instagram token is configured here.

Before releasing a film, inspect the close-ups and the final mix. The checks can verify joint motion, timing, item state and landing. They cannot judge whether a gesture looks convincing. Paper leaves share a collision body and have individual visual flex. Facial deformation uses the loaded human skin rig. The emergency primitive fallback lacks facial skinning.

## A contemplative rainy film

The production weather system (not a screen overlay) uses the room's shared
clock, starting with a rainy period in a fresh rehearsal. The recipe below
records the ordinary customer drinking naturally, without driving the NPC or
forcing cup movement. The score is an original composition rendered offline
with the local TimGM6mb instrument; it is not played in the live café.

```sh
python cinema/rain_score.py
python cinema/render.py cinema/rain-afternoon.json --width 540 --score /tmp/rain-score.wav --out films/the-hour-of-rain.mp4
```

Optionally set `CAFE_BABYLON` to a local copy of the game's pinned Babylon
8.32.1 script to render with the exact public engine. The default still uses
the locked development version.

The local instrument is TimGM6mb, by Tim Brechbill (2004) and David Bolton
(2010), distributed by Debian under GPL-2. The score contains newly composed
notes, and no soundfont binary or commercial recording is redistributed.

### The hour of rain — with a pigeon

The regular can be directed using `directCustomer` in an offline-only
recipe. The director calls the ordinary movement, seating, reaching and
item-interaction routines; neither actors nor props are teleported. Rain,
feeding, consumption, flight and both coffee sips are checked against live
simulation evidence before the render is accepted. The optional `edit`
field gives ordered, non-overlapping source-time intervals in seconds; it
cuts picture and audio after rehearsal, preserving the original evidence.

```sh
python cinema/rain_score.py
ffmpeg -y -i /tmp/rain-score.wav -af 'atempo=0.62222222,apad,atrim=duration=45,afade=t=out:st=43.8:d=1.2' /tmp/rain-score-45.wav
python cinema/render.py cinema/rain-pigeon.json --width 540 --score /tmp/rain-score-45.wav --out films/the-hour-of-rain-with-a-pigeon.mp4
```

## Supper on the terrace

This 44-second short is a scripted production. The cast uses the café meshes and skeletons, with offline arm targets, facial deformation, a folding newspaper, a hinged oven, prop animation and a faster street clock during the weather change. The camera follows a fixed shot list. The production script runs in a separate browser without joining a multiplayer room. These actions are specific to the shoot.

Run from the repository root with the standard renderer dependencies. Use an empty output directory. The last two numbers are the portrait width and frame stride. Set the stride to 15 for a rehearsal or 1 for the full film. Optional start and end frame arguments limit pickups to a half-open interval.

```sh
python cinema/supper.py frames 576 1
python cinema/supper_mix.py stems mix.wav
python cinema/supper_export.py frames mix.wav supper.mp4
```

The mix uses NumPy, SciPy, the included game effects and ten external stereo 48 kHz PCM16 WAV stems. Keep the original recordings with the production assets. The music and recordings are separate from the repository. Supply waltz.wav (46 seconds), rain.wav (16), wings.wav (3), kitchen.wav (8), chop.wav (4), street.wav (38), ignite.wav (2.5), hiss.wav (1.6), folding.wav (4.4) and hinge.wav (3). The cutting sequence synchronizes individual transients from the original knife take. A replacement recording needs updated offsets. The exporter also accepts a finished 46-second mix directly and adds the two-second house card.

## Alternate glitch cut

The 34-second variant uses the same base shoot and a separate directory of staged pickups. The animation overrides and the editing effect are confined to the offline production. No multiplayer session is involved.

After generating the standard frames above, run these commands from the repository root. In addition to the regular stems, supply jaunty.wav (21 seconds, the fast café piano cue) and coo.wav (3 seconds, solo pigeon). Both are stereo 48 kHz PCM16.

```sh
MALFUNCTION=1 python cinema/supper.py pickups 576 1
python cinema/supper_mix.py stems alternate.wav --malfunction
python cinema/supper_export.py frames alternate.wav alternate.mp4 --malfunction pickups
```

The edit uses original frame numbers. Full-resolution pickup runs only render the altered frames used in the cut. A stride above one rehearses the whole alternate sequence. The export builds the edited frame order with temporary symlinks and leaves the original frames intact.
