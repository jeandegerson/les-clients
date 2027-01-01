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

Set CHROMIUM to a compatible executable to reuse a local browser. The default width is 1080. Widths 270, 540 and 720 render smaller and upscale to 1080 × 1920. Each second uses 30 distinct frames and 60 physics steps. A two-second title follows the scene. Outputs sharing the chosen basename are replaced. Keep the MP4, caption TXT (including any required sound credit), and JSON take report together. There is no publishing or cloud storage step.

The renderer serves game files in memory to a fresh browser, suppresses the game loop and online connection, and replaces the gameplay camera and live speaker output. Only the isolated browser sees these changes. Review the take before posting. The game still decides whether each interaction succeeds. Logs record attempts, per-second observations, cuts and audio cues, not a rewindable physics recording. Seeds influence appearance and randomness but cannot guarantee identical physics across machines.

## Direct a film

Copy chair.json under a new name. Set title, caption and an integer duration from 1 to 90 seconds. Use increasing times, starting camera coverage at zero. Actions are [seconds, verb, optional target, optional speed fraction]. Walk to [x,z] or a named object. Use face, wait, sit, stand, grab, drop, read, stopRead, drink, eat, sweep, callWaiter or orderCoffee. A cue runs until the next cue. Unreachable grabs and seats are retried in that window. Use empty actions for observation.

Each shot needs at, eye and aim. Supply optional to and pan for smooth camera travel and aim interpolation, fov in radians, follow for relative camera placement, and track for a relative aim point. Coordinates are [x,height,z]. Subjects include actor, waiter, chair0 through chair9, table0 through table4 and prop IDs such as coffee0. Check the report for positions.

regular.json uses the indecisive actor, which looks for a nearby unused seat, waits after sitting, and abandons blocked approaches. Automatic camera cuts follow this customer every three seconds. Both policies are local rules. No paid services or model credentials are needed.

For a separate agent, import capture and export from render.py. Supply capture(plan,540,frames,1,13,decide=policy) with a temporary Path and a scripted plan. Every half-second policy(state) can examine position, reachable objects, seats, offers, held items and world coordinates. Return None to continue, or a dictionary like {"action":["grab","chair7"]}. An optional "shot" carries the same camera fields without "at". Each override replaces remaining cues on that channel. Use export(report,frames,output_path) before deleting the frames. The engine runs offline while policy thinks.
