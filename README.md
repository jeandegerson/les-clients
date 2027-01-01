# Les Clients — v0.1
A mobile-first, low-poly Parisian café physics comedy. No names or player badges appear in the 3D scene. Built with Babylon.js and Supabase Realtime; hosted on GitHub Pages.

## Play
Open https://jeandegerson.github.io/les-clients/ on a WebGL-enabled browser. Rotate a phone to landscape. Create a room and share the code with up to three friends, or select Practice alone. A match begins when two players are present. Complete three randomized private tasks and walk to the pavement exit within five minutes.

- Left-side drag: movement (invisible joystick).
- Right-side drag: camera.
- Grab / Drop: manipulate nearby objects.
- Use: drink, eat, read, sit, stand or place an object.
- Desktop: WASD or arrows, E grab/drop, Space use; drag right side to move camera.

## Implementation
- Three interior tables, two terrace tables, ten chairs, four customer NPCs and one waiter.
- Same character-building routine for humans and NPCs; no nameplates.
- Original procedural models and textures; no third-party screenshot artwork copied.
- 30 FPS rendering ceiling, lower-resolution render target, adaptive quality, 6–7 FPS menu, paused rendering in hidden tabs, static-mesh batching, merged colored character limbs, simplified collisions and drops. No real-time shadow maps or post-processing.
- Realtime presence / broadcast at 8 Hz in a dedicated namespace using the existing The Living World Supabase project. No tables or schemas are modified. Public client key only; room codes are convenience codes, **not authentication**.
- Client-side victory and object claims are prototype-grade; not hardened against cheating, concurrent grabs or transient disconnections. NPC movement is lightweight local animation, not a server-authoritative simulation.
- Physical interactions are deliberately simplified (not a full rigid-body simulation). Characters do not yet have detailed custom models, advanced procedural IK or full furniture physics.

## Tests
Install dev dependencies with npm install; then npm test for a Babylon NullEngine smoke test and npm run test:realtime for a two-connection live presence/broadcast test. Both passed during development. Run npm run test:match for the live two-client round-start and avatar-replication smoke test; this also passed after fixing channel teardown. The game uses pinned browser CDN versions; development tests use the locally available pinned test versions.

The published HTML was verified, but cloud Chrome lacks WebGL, so rendered gameplay and sustained device testing remain outstanding. In particular, run a 20-minute two-player iPhone 13 Safari session to assess heat, battery drain, touch accuracy and frame pacing before calling this production-ready.
