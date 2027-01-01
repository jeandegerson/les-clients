# Les Clients — v0.3
A mobile-first, low-poly Parisian café physics comedy. No names or player badges appear in the 3D scene. Built with Babylon.js and Supabase Realtime; hosted on GitHub Pages.

## Play
Open https://jeandegerson.github.io/les-clients/ on a WebGL-enabled browser. Rotate a phone to landscape. Create a room and share the code with up to three friends, or select Practice alone. A match begins when two players are present. Complete three randomized private tasks and walk to the pavement exit within five minutes.

- Left-side drag: movement (invisible joystick).
- Right-side drag: camera.
- Grab / Drop: manipulate nearby objects.
- Use: drink, eat, read, sit, stand or place an object.
- Desktop: WASD or arrows, E grab/drop, Space use; drag right side to move camera.

Pinch or use + and − to zoom, double tap to recenter, and hold Drop to throw. On desktop use Shift+E to throw.

## Physics and rooms

Havok runs at 60 fixed steps per simulated second, limited to three substeps per frame. Rendering is capped at 30 FPS during play and throttled in the menu. Furniture uses compound collision shapes. Cups, spoons, newspapers, pastries, pots and trays are dynamic bodies. Objects stay where they settle during a round. Seated customers share a compound collider with the chair until a hard impact dislodges them. Standing characters use a driven capsule with angular stabilisation. A knockdown replaces it with ten dynamic bodies connected by nine joints with angular limits. Head, torso, upper arms, forearms, thighs and lower legs can each contact the world. Shoes share the lower leg collider. The host sends joint rotations during falls. Assisted recovery starts after the initial tumble and has a 3.65 second fallback for trapped bodies. Normal walking and gestures remain procedural. The hand controller guides objects with damped velocity.

One room host runs the simulation. Other players send movement and actions and interpolate replicated poses. Dynamic objects use quantized changes and periodic full updates. A host change can lose momentum. Closing or suspending the host tab can interrupt play. Rooms use public Supabase Realtime channels and rely on cooperative clients. The v0.3 channel is separate from earlier builds. Solo practice and room warm-up both run local physics.

## Verification

Run npm ci, npm test, and npm run test:match. The last command starts two temporary live Realtime clients. The headless tests use the npm lockfile versions. Browser dependencies are pinned separately in index.html. Touch input and rendering were checked with mobile emulation in Chromium. Measure sustained temperature and battery use on a physical device separately.
