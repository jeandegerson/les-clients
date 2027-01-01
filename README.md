# We Are Still Alive — v0.15
A mobile-first, low-poly Parisian café physics comedy. No names or player badges appear in the 3D scene. Built with Babylon.js and Supabase Realtime; hosted on GitHub Pages.

## Play
Open https://jeandegerson.github.io/we-are-still-alive/ on a WebGL-enabled browser. Rotate a phone to landscape. Select **Enter the café** to join the same public café as other visitors (maximum four clients). You can move and interact with the café before another visitor arrives; the existing match begins when two players are present. There is no separate practice mode or room-code screen. Complete three randomized private tasks and walk to the pavement exit within five minutes.

- Drag on the left to move and on the right to orbit. Horizontal orbit is reversed from v0.8. Pinch or tap + and − for zoom. Double tap on the right or tap ◎ to recenter.
- Tap Grab for the named object or person. Hold Grab to cycle among nearby targets. Walk to carry or drag the target and tap Release with your other thumb to let go. Release also frees you from another player's grip.
- On desktop, move with WASD or arrows, drag to orbit, scroll to zoom, and use E or Space to grab and release.

Arms swing with the stride and reach forward near obstacles. Small objects follow the carrying hand. Trays and plants use both hands. Held props ignore forearm collisions until release.

## Falling, climbing and breakage

- Keep steering through a tumble. A low body reaches with alternating arms and bends the opposite knee. Grounded movement assistance and joint targets follow the joystick through recovery. Reversing the stick redirects the effort. Releasing it lets balance take over.
- Walk into loose furniture to push it. Climbing requires sustained obstruction and less than 32% of intended forward progress over about half a second. Keep pressing into a blockage to reach for moving rims, chair backs or tipped furniture. The controller samples nearby points on the moving bodies and retries when a support slips. Grip and occupied-seat restrictions still apply. Furniture can move away or cause another fall.
- Espresso cups with saucers and flowerpots break on floor contact above 2 m/s downward speed. Fragments are brief local effects. The room host synchronizes breakage and puts replacements on an available section of the counter after 15 seconds. Deliver espresso onto a terrace table to avoid breaking it.

## Café behaviour

One customer and one waiter share the same physics as players. Customers take breaks, look for open chairs and react to disturbances. The waiter checks on falls and tries to return dropped service items to the bar. Characters steer around nearby obstacles and can get stuck in clutter. Camera obstruction is estimated with segment tests against architectural bounds. Only intervening masonry walls and their architectural framing fade; counters, furniture, awnings, vegetation and fixtures remain opaque. The orbit is unchanged.

## Visual identity
The café has redesigned low-poly human models with tapered anatomy, tailored
jackets, real facial volumes and hands, and a traditionally dressed waiter.
Cane chairs have curved hoops and red/cream weave; tables have marble tops,
brass borders and iron bases. The Paris-inspired frontage uses deep French
windows, wrought-iron balconies, slate mansards and chimneys, terracotta
awnings, warm pendant lamps, a working-looking counter, and a distant iron
tower framed by street architecture. Photographic CC0 limestone, cobbles,
paving and timber textures are downsampled for a nostalgic rendering style,
with static material shading and a baked floor-shadow layer. There are no
dynamic shadow maps or full-screen post-processing. The original collision
bounds, item positions, two NPCs, physics rig and interactions remain.
See [material credits](art/CREDITS.md).

## Physics and rooms

Havok runs at 60 fixed steps per simulated second, limited to three substeps per frame. Rendering is capped at 30 FPS during play and throttled in the menu. Furniture uses compound collision shapes. Cups, spoons, newspapers, pastries, pots and trays are dynamic bodies. Objects stay where they settle during a round. Walking alternates foot placement targets in world space. Lower leg impulses, knee flexion, arm swing and torso rotation follow the stride. A damped grip pulls at a local point on the target with an opposite impulse on the forearm. Excessive separation and falls release the grip.

Each player and NPC has ten dynamic bodies joined by nine limited joints throughout play. The chair stays independent. Seated NPCs use real chair contact. Joint motors follow walking and sitting targets and yield to collisions. A hard impact releases the motors, then the controller helps the torso rise and waits for a supported upright stance before restoring control. Obstacles can prevent recovery. The host streams joint rotations throughout play. The active bodies increase CPU use on the room host. The hand controller guides objects with damped velocity.

One room host runs the simulation. Other players send movement and actions and interpolate replicated poses. Dynamic objects use quantized changes and periodic full updates. A host change can lose momentum. Closing or suspending the host tab can interrupt play. Rooms use public Supabase Realtime channels and rely on cooperative clients. The renamed v0.15 café uses a separate Realtime channel from earlier builds. The first visitor can interact while waiting in the shared café; the existing match reset synchronizes the room when a second visitor joins.

## Sound
Ambient city and café loops are removed; no continuous background audio is fetched or played.
Actual footstep, chair scrape, ceramic contact, pottery break and thud recordings
play in response to movement and impacts with distance attenuation and stereo
placement. The browser loads and unlocks sound on the Enter the café gesture;
it stops sounds when leaving or hiding the tab. All recordings are bundled
locally (approximately 26 KB), without synthesized effects or music.
See [audio recording credits and licenses](audio/CREDITS.md).

## Verification

Run npm ci, npm test, npm run test:match, and npm run test:social-match. The two match commands start temporary live Realtime clients in an isolated test channel. Physics tests use a local test-only connection stub, never a public café. The headless tests use the npm lockfile versions. Browser dependencies are pinned separately in index.html. Touch input and rendering were checked with mobile emulation in Chromium. Measure sustained temperature and battery use on a physical device separately.

### Human meshes and coffee
The existing articulated Havok actors now drive CC0 anatomical skin, hair and fitted garment meshes using a ten-bone GPU skin. Assets total approximately 1.1 MB plus existing scenery. Models use a separate mobile-reduced mesh pipeline; see [credits](characters/CREDITS.md). The procedural actors are retained only as a loading-failure fallback.
Coffee cups have a hollow wall and a gravity-referenced liquid surface. The host computes retained volume from the angle and slosh; overflowing coffee produces short-lived droplets and floor/table stains. Absolute remaining fill is replicated with the existing object snapshot. Uprighting a spilled cup does not restore its contents. Existing carrying and drinking interactions remain unchanged.

### Mobile workload
The mobile framebuffer targets about 240,000 pixels (rather than 420,000) and can adapt down to 145,000 when frame pacing is slow. The 30 FPS ceiling, camera, 60 Hz physics step and gameplay are unchanged. Small decorative meshes use lower tessellation on touch devices; full human meshes retain their detail and share immutable vertex/index buffers across actors. Joining no longer builds and discards procedural body meshes once the anatomical assets are available. The static menu stops rendering after loading, unchanged HUD text is not rewritten, and settled coffee cups reuse their volume estimate. Background audio is entirely disabled; only recorded interaction effects are loaded and played. Actual iPhone temperature and battery use require physical-device testing.

### Café activities and smooth edges
A single FXAA post-process softens geometry edges at the existing adaptive mobile framebuffer; textures, 30 FPS cap and 60 Hz physics are unchanged. No supersampling or dynamic shadow maps are used.
The contextual Sit/Stand action uses the existing physical chair controller, respects occupancy and lets movement stand the character up. A player can sit holding a cup or a newspaper and pick up light objects while seated. Read opens the newspaper in the character's hands, displays a small printed excerpt, and stops when walking, dropping or falling. Drink raises the held espresso toward the mouth, consumes a small amount on contact, and leaves the remaining liquid in the cup; actual spills still occur outside the sip. The room host validates interactions, synchronizes the pose and remaining volume, and distinguishes consumed liquid from spilled liquid. Desktop F is Sit/Stand; R is Read/Drink.
