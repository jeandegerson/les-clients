# We Are Still Alive — v0.31
A mobile-first, low-poly Parisian café physical simulation. No names or player badges appear in the 3D scene. Built with Babylon.js and Supabase Realtime; hosted on GitHub Pages.

## Play
Open https://jeandegerson.github.io/we-are-still-alive/ on a WebGL-enabled browser. Rotate a phone to landscape. Select **Enter the café** to join the same public café as other visitors (maximum four clients). The café is always available, even alone. Late visitors join the current café without resetting its objects. There is no separate practice mode, countdown, tasks, score or forced match end.

- Drag on the left to move and on the right to orbit. Horizontal orbit is reversed from v0.8. Camera distance is fixed at 4.78 metres (between the original 4.35 and v0.17’s 5.15). Pinch, double-tap and scroll cannot zoom.
- Look towards a nearby object with the camera, or tap the visible object directly. Only the eligible object becomes 40% brighter; the contextual action appears at the bottom right. Pick up a portable item or Grab a large object/person. Put down releases held objects; Release also frees you from another player’s grip.
- On desktop, move with WASD or arrows, drag to orbit, click nearby items to select, and use E or Space to grab and release.

Arms swing with the stride and reach forward near obstacles. Small objects are attached at their actual hand-grip points, and both hands support a spread newspaper, trays and pots. Held light objects no longer chase the hands as loose rigid bodies; they recover their real Havok body and hand momentum on release.

## Falling, climbing and breakage

- Keep steering through a tumble. A low body reaches with alternating arms and bends the opposite knee. Grounded movement assistance and joint targets follow the joystick through recovery. Reversing the stick redirects the effort. Releasing it lets balance take over.
- Walk into loose furniture to push it. Climbing requires sustained obstruction and less than 32% of intended forward progress over about half a second. Keep pressing into a blockage to reach for moving rims, chair backs or tipped furniture. The controller samples nearby points on the moving bodies and retries when a support slips. Grip and occupied-seat restrictions still apply. Furniture can move away or cause another fall.
- Espresso cups and flowerpots break on floor contact above 2 m/s downward speed. Fragments are brief local effects. The room host synchronizes breakage and puts replacements on an available section of the counter after 15 seconds. The original saucers remain on the tables when coffee is lifted.

## Café behaviour

One customer and one waiter share the same physics as players. Customers take breaks, look for open chairs and react to disturbances. The waiter checks on falls and tries to return dropped service items to the bar. Characters steer around nearby obstacles and can get stuck in clutter. Camera obstruction is estimated with segment tests against architectural bounds. Only intervening architectural walls, their attached window frames, signs, balconies and the canopy fade when they obstruct the player; counters, furniture, vegetation and other fixtures remain opaque. The viewing angle still follows the player’s orbit input, never an obstruction.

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
dynamic shadow maps; one lightweight FXAA pass softens edges. The original collision
bounds, item positions, two NPCs, physics rig and interactions remain.
See [material credits](art/CREDITS.md).

## Physics and rooms

Havok runs at 60 fixed steps per simulated second, limited to three substeps per frame. Rendering is capped at 30 FPS during play and throttled in the menu. Furniture uses compound collision shapes. Cups, spoons, newspapers, pastries, pots and trays are dynamic bodies. Objects stay where they settle during the café session. Walking alternates foot placement targets in world space. Lower leg impulses, knee flexion, arm swing and torso rotation follow the stride. A damped grip pulls at a local point on the target with an opposite impulse on the forearm. Excessive separation and falls release the grip.

Each player and NPC has ten dynamic bodies joined by nine limited joints throughout play. The chair stays independent. Seated NPCs use real chair contact. Joint motors follow walking and sitting targets and yield to collisions. A hard impact releases the motors, then the controller helps the torso rise and waits for a supported upright stance before restoring control. Obstacles can prevent recovery. The host streams joint rotations throughout play. The active bodies increase CPU use on the room host. The hand controller drives the physical arm joints toward their grip targets; loose objects retain Havok physics.

One room host runs the simulation. Other players send movement and actions and interpolate replicated poses. Dynamic objects use quantized changes and periodic full updates. A host change can lose momentum. Closing or suspending the host tab can interrupt play. Rooms use public Supabase Realtime channels and rely on cooperative clients. v0.23 uses a distinct Realtime channel so all visitors share the same host-driven vocal events and audio behaviour. Older incompatible builds use separate channels. The first visitor begins the continuous café session; late visitors receive the current snapshot without resetting the world. The host is elected through presence.

## Sound
Ambient city and café loops are removed; no continuous background audio is fetched or played.
Actual footstep, chair scrape, ceramic contact, pottery break and thud recordings
play in response to movement and impacts with distance attenuation and stereo
placement. The browser loads and unlocks sound on the Enter the café gesture;
it stops sounds when leaving or hiding the tab. All recordings are bundled
locally (approximately 150 KB), without synthesized effects or music.
See [audio recording credits and licenses](audio/CREDITS.md).

## Verification

Run npm ci, npm test, npm run test:match, and npm run test:social-match. The two match commands start temporary live Realtime clients in an isolated test channel. Physics tests use a local test-only connection stub, never a public café. The headless tests use the npm lockfile versions. Browser dependencies are pinned separately in index.html. Touch input and rendering were checked with mobile emulation in Chromium. Measure sustained temperature and battery use on a physical device separately.

### Human meshes and coffee
The existing articulated Havok actors now drive CC0 anatomical skin, hair and fitted garment meshes using a ten-bone GPU skin. Assets total approximately 1.1 MB plus existing scenery. Models use a separate mobile-reduced mesh pipeline; see [credits](characters/CREDITS.md). The procedural actors are retained only as a loading-failure fallback.
Coffee cups have a hollow wall and a gravity-referenced liquid surface. Spilled coffee moves under gravity, lands on actual support surfaces and follows moving/tipped tables rather than hovering. The host computes retained volume from the angle and slosh; overflowing coffee produces short-lived droplets and floor/table stains. Absolute remaining fill is replicated with the existing object snapshot. Uprighting a spilled cup does not restore its contents. Held cups retain their actual liquid level and can spill or be sipped.

### Mobile workload
The mobile framebuffer targets about 240,000 pixels (rather than 420,000) and can adapt down to 145,000 when frame pacing is slow. The 30 FPS ceiling, camera, 60 Hz physics step and gameplay are unchanged. Small decorative meshes use lower tessellation on touch devices; full human meshes retain their detail and share immutable vertex/index buffers across actors. Joining no longer builds and discards procedural body meshes once the anatomical assets are available. The static menu stops rendering after loading, unchanged HUD text is not rewritten, and settled coffee cups reuse their volume estimate. Background audio is entirely disabled; only recorded interaction effects are loaded and played. Actual iPhone temperature and battery use require physical-device testing.

### Café activities and smooth edges
A single FXAA post-process softens geometry edges at the existing adaptive mobile framebuffer; textures, 30 FPS cap and 60 Hz physics are unchanged. No supersampling or dynamic shadow maps are used.
The contextual Sit/Stand action uses the existing physical chair controller, respects occupancy and lets movement stand the character up. A player can sit holding a cup or a newspaper and pick up light objects while seated. Read opens the newspaper in the character's hands, shows its printed pages in the world, and stops when walking, dropping or falling. Drink raises the held espresso toward the mouth, consumes a small amount on contact, and leaves the remaining liquid in the cup; actual spills still occur outside the sip. The room host validates interactions, synchronizes the pose and remaining volume, and distinguishes consumed liquid from spilled liquid. Desktop F is Sit/Stand; R is Read/Drink.

### v0.16 camera and hand interaction
The awning has its own oriented obstruction volumes and fades only when between the camera and character. Selection uses a directional cone and individual material variants, with no brightness accumulation or global material mutation. Props held in either hand are anchored to their actual grip points on the rendered avatar, including on guests. A separate plate remains on the table when lifting coffee. The newspaper has a printed paper surface, folded leaves and a curved two-page spread in the hands; arm bend targets adjust from real wrist positions. Coffee is held through its handle, stays upright during raising, and tilts for a sip at the mouth. All previous low-load graphics and audio choices are retained.

### v0.17 fixed camera and direct selection
The camera is fixed at 5.15 metres, with orbit input retained but no zoom controls or gestures. A short tap or click ray-selects visible, reachable objects even outside the look cone; dragging and two-thumb movement/orbit remain separate. Dragging or moving out of reach clears the tapped target. Safari gesture cancellation and CSS suppress browser selection and touch callouts during play. Nearby building wall groups include attached masonry, glazing, windows, signs and balcony details; occlusion uses the actual current player position, not the lagged camera focus. Furniture and the bar remain opaque.

### v0.18 responsive browser viewport
A single game shell follows the actual visible viewport when Safari restores a magnified page, changes orientation, or expands/collapses its toolbar. Inverse browser-scale compensation preserves normal-sized UI and camera controls; touch coordinates are translated back into the logical canvas. The menu no longer has a minimum-width overflow. The fixed 5.15 m camera and all v0.17 interaction/occlusion rules are unchanged.

### v0.19 café service and pigeons
Sit at a chair adjacent to a table. The waiter approaches seated human customers one at a time and presents Coffee, Croissant or Both contextual actions when in reach. Orders are validated by the room host. The waiter navigates around actual furniture, collects an empty cup from the physical counter stock, positions it beneath the espresso machine and operates the machine while espresso flows into the cup over 3.4 seconds. He carries the same cup in his hand and places it on the customer's table, then separately carries a croissant if ordered. Delivered items retain normal physics and can be picked up by anybody. Four empty cups and four croissants are finite counter stock; used stock remains in the world rather than being silently respawned. Empty cups returned to the bar can be refilled, including empty cups collected from unoccupied tables. A missed offer or customer leaving the chair releases the waiter; no item is created at the table. Order phase, remaining time, item ownership and fill are synchronized by the host. Only the actual NPC customer’s table begins with coffee and pastry; the unoccupied tables have neither. Newspapers and spoons remain physical items. Three lightweight cosmetic pigeons walk, peck and flutter away from approaching people outside; they are locally animated, not shared physics bodies. No ambient audio or new objectives.

The waiter's priorities are human interruption and immediate disturbances, current customer service and new seated customers, an already-started maintenance task, then nearby broken shards and coffee spills, displaced furniture, returned loose items and wandering. He waits between maintenance checks, approaches the mess and visibly sweeps with a broom; floor stains and shards survive long enough to be cleaned, with bounded visual effects. He uses physical grips, angular and linear impulses to right tipped chairs/tables and drag them near their home positions; he does not teleport furniture or disturb occupied or actively held furniture. Blocked furniture is left for a later attempt. Room hosts synchronize furniture physics and broadcast a local cleanup location rather than individual dirt particles.
Run `npm run test:service-match` for an isolated live host/guest coffee order.

### v0.20 persistent tools, calmer tidying and mobile optimization
The broom now exists from the start as a single pickable physical object stored near the rear wall. The waiter must fetch it, hold the actual handle, carry it to the dirt, sweep with its unchanged-size head near the floor, then physically put it down. Players can pick it up, use the Sweep action, and put it down; the waiter respects player possession. Interruptions release the same real object rather than hiding it. Furniture recovery uses continuous bounded corrective forces, two-hand reach and stepping back to let furniture settle; attempts with little progress stop and are retried later. Unoccupied tables begin without coffee or croissants; the previous table items supply the bar instead of creating additional stock bodies. A small online indicator counts connected human players. The rock pigeons have more recognizable plumage and anatomy with 2,164 triangles each, about 46% fewer.
Mobile's adaptive framebuffer budget is 200,000 pixels (floor 120,000 under load), retaining FXAA and the 30 FPS cap. Service route search uses a cached fixed grid and reusable typed arrays; the same routes are calculated far faster. Decorative geometry and visibility batching are optimized; GPU resize only occurs on genuine dimensions or quality changes. The tests report software/browser emulation, not physical-phone temperature.

### v0.21 event-driven sound
Human characters react with recorded nonverbal screams, gasps, grunts, irritation and occasional laughter. The host tests the actual falling coffee against head/torso/limb positions and the intervening tabletop or floor; a real splash on the head/body triggers a startled scream, never a phantom scream just from spilling near someone. The same reaction is sent to other clients once in the existing host snapshot, spatially attenuated at the actor’s position. Falling, forceful collisions, being grabbed, broken objects and frustrating maintenance can trigger short reactions; nearby witnesses sometimes react after a beat. Per-character cooldowns, two simultaneous voices and the existing seven total audio-node limit avoid constant cries. No ambient loop, spoken dialogue, music or synthetic effect is introduced. Distinct recorded wooden knocks, short scrapes, sustained dragging, furniture topples and ceramic/metal impacts are classified from actual object motion, orientation and velocity, with short/long movement variation instead of replaying the same clip. Two quiet recorded liquid splashes are selected upon actual contact, with a shared cooldown for many droplets. All recordings load locally in a bounded four-file decode queue and are licensed as credited in audio/CREDITS.md.

Run `npm run test:voices-match` for the live two-client splash and deduplication check.

### v0.22 near-wall visibility, furniture recovery and grounded falls
Wall visibility now uses finite, unpadded camera-to-avatar segments that end inside the silhouette. Only primary architectural surfaces can trigger a cutaway; a decorative frame or a wall immediately beyond the avatar cannot make the wall disappear. The furniture and bar remain opaque.
The waiter approaches a real reachable edge, rights furniture with bounded physical forces, moves it using clearance-aware steps, then lowers it before releasing. Fallen objects are included in his route planning; occupied or held furniture remains off limits. Blocked home locations can be temporarily parked, with per-object retry delays. New disturbances do not repeatedly cancel ongoing work. The physical regression covers a neighbouring fallen table and two chairs. Dense obstructions may still require several attempts.
Fall recovery now transfers weight through actual recent hand, knee and foot contacts. The character first folds low and braces, then extends only with support and finally plants a foot; movement intent and renewed impacts remain active. No new physics bodies or rendering effects.

### v0.23 stable objects, purposeful customer and a persistent café
Broom drops now use the brush's centre-of-mass velocity, low wooden restitution and a short forearm-contact release grace. Before creating the dropped rigid body, correct only actual floor penetration. The broom remains pickable, pushable and able to sweep. Quiet floor-supported pieces arrest sub-visible solver drift. A settled occupant's chair and adjacent table may sleep without changing transforms while nobody is disturbing them; approaching movers, object impacts or grabs reactivate their existing dynamic bodies.
Pick up a croissant and tap Eat. Three visible hand-to-mouth bites consume that actual pastry. Interrupted, partly eaten pastry remains physical; guests receive the same bite count. The customer stays seated unless genuinely displaced, sips coffee, eats, reads and sets items down using real hand reaches. He can order a meal through the existing waiter system, capped to one replenishment order in the room, reserving the final service stock for humans.
The public café is saved to a private Supabase table via narrowly scoped RPCs. A server capability lease with monotonic sequence prevents stale former hosts writing after handover. Checkpoints contain named object transforms, consumed food, coffee volumes, settled spills and chips, and two NPC positions/safe chairs/meal cap. Guest joins await a complete live physical snapshot; a promoted guest keeps the live state. When everyone leaves a fresh visitor loads the stored world. A 4-second checkpoint cadence and final keepalive checkpoint reduce loss from browser close/refresh; abruptly interrupted requests may lose recent seconds and stale leases expire after 30 seconds. No player identity/private account data is stored. A public anonymous room is still cooperative client-authoritative, not a secure account system.
Tests: npm test; npm run test:world-save-match (isolated live room), npm run test:eating-match. Browser tests used pinned Babylon 8.32.1 and real Havok in landscape Chromium rather than physical iPhone measurements.

### v0.24 reliable orders, seated sipping and proportional reactions
The waiter offers service when genuinely within conversational reach of a seated customer, not merely when reaching a fixed table-side waypoint. Approach candidates follow moved chairs and reject obstructed paths; the menu uses the host's current offer/stock mask and accepts exactly one valid order. Contextual action rows stack without overlap at narrow portrait and landscape sizes.
A damped, bounded physical hand motor helps guide the cup rim to the mouth while seated or standing. A gradual raise, contact-gated tilt, measured consumption, and return phase retain the existing rigid-body character. Normal intentional sips do not leak; a cup dropped, interrupted or tilted away still spills normally.
A scream now requires substantial fresh coffee contacting the head or torso, not a tiny droplet, the drinker's own ordinary sip, old runoff or a replayed network particle. Vocal events have bounded freshness and strength. This update is wire-compatible with v0.23 and retains the same persistent room and Realtime channel; refresh all connected clients to run the new host logic.
Landscape uses a slightly narrower fixed field of view (.76 radians; portrait remains .92), preserving the existing orbit distance and wall transparency. No manual zoom controls.

### v0.25 contextual actions and attentive but unobtrusive service
Contextual action rows distinguish the chair from a held or selected object. While sitting with a newspaper, Chair: Stand is separate from Newspaper: Read/Stop reading/Put down. While standing beside a chair with free hands, Sit and Grab naturally share the chair row. The rows stack in portrait and landscape and remain independently tappable.
The waiter gives one spontaneous greeting the first time the human customer sits during a café visit. After the first offer, while sitting (including after standing and sitting again) the Call waiter action appears. A pending call is marked and cannot be duplicated; a requested visit is queued behind current service and the waiter returns through his normal physical route. Declined/expired offers and completed orders never restart automatically. A new café visit can have a fresh greeting; the per-customer request, seat serial and greeting state are synchronized in the existing multiplayer frames, preserved during host handover, and do not alter persistent physical world storage.

### v0.26 kitchen and basement

The rear doorway opens onto a new service annex: tiled kitchen with a four-burner range, two ovens, extractor, refrigerator, stainless sink and draining board, preparation surfaces, wall shelves and four additional portable physical objects (saucepan, plate, bottle and folded towel). The original room, service counter, table count and item identities are unchanged. A WC sign points to the public passage and the cast-iron spiral stairs. The basement contains a separate screened WC, porcelain toilet, washbasin, mirror and fittings.

The 16 visible spiral treads follow a single continuous static Havok collision surface. Players can walk them in either direction, or use the contextual **Staircase: Go downstairs / Go upstairs** action at the landings; this steers the ordinary physical walking controller, can be interrupted by the joystick, and never teleports the actor. The camera uses the actual elevation and an appropriately shorter range in the service rooms, with architectural wall/ceiling cutaways. Existing movable objects remain opaque. The four new movable objects use the existing selection, grab/drop and snapshot protocol. The appliances and bathroom fittings are scenery for now, rather than a new cooking or plumbing simulation.

Database: apply `db/cafe-annex-bounds.sql` once to an existing installation. It only expands the bounded physical snapshot validation for the annex's depth and the cellar's negative height; it does not reset any room, change permissions or modify other tables. Existing snapshots remain version 1 and original stable object keys retain their meaning. Refresh older open browser tabs after deployment so that all participants have the same floor plan.

Verification: `npm test` includes `tests/annex.cjs` (access the kitchen, pick up real crockery, descend, walk into WC, drop and restore object at basement elevation, return to ground floor); `npm run test:annex-match` checks real isolated Supabase room, guest descent, host handover and a subsequent late join after everyone disconnects. No public CAFE state is used by those tests.


### v0.27 — a real café service room and public staircase

The rear opening now extends the **public salon** to the spiral staircase, with matching café wainscoting and a separate entrance to the kitchen. A normal double-action swing door with a glazed porthole is a physical Havok body: walking into the doorway opens it away from the arriving person, and it closes gently once the way is clear. Its angle is shared in the existing authoritative world frame. No new user action is required.

The kitchen is a separate tiled restaurant workspace: open commercial stainless-steel preparation benches, double sink and draining surface, six-burner gas range with two ovens, extractor baffles, upright professional refrigerator, prep island, cookware and shelving. The original physical objects and save keys are preserved.

The staircase action row and the special ascent/descent request have been removed, including their network handlers. Both desktop and mobile movement use the ordinary physical walking controller. Only narrow stairs have a locally reduced pace and limited movement-direction assistance, and no movement continues automatically when the joystick is released. The outer spiral rail is collidable. No database migration or reset is needed. Refresh all older browser tabs to use the same layout.

`tests/annex.cjs` now exercises ordinary movement through the physical kitchen door and down and back up the stairs, as well as basement object persistence. `npm run test:annex-match` exercises the actual guest movement broadcasts, shared door animation, the guest's descent, host migration and persistent objects in an isolated café.


### v0.28 — cups, table orders and café life

The espresso cups are 20% smaller, including their real liquid cavity and handle, collision body, saucer and grip alignment. The base-to-table placement anchor is unchanged, so existing persisted cups remain on their actual supports. Sip and brew behavior uses the corresponding scaled rim and handle coordinates.

A pending conversation still requires the same actual seat and visit, but an **accepted order belongs to the original table**. Standing up, walking away, sitting elsewhere or returning does not abandon the accepted preparation or delivery. The normal single-order guard prevents duplicate requests while the waiter is working. A toppled table cannot receive food or drinks until physically usable.

Calling the waiter triggers a brief left-hand raise and wave with appropriate body language, or a small nod when using both hands. The existing physical joint stream replicates the movement; it requires no new UI or network event.

The NPC customer now evaluates his current table, real nearby food/coffee/newspapers and available stock instead of being permanently marked as served after one order. He can relocate and order or resume ordinary activities after an appropriate pause, and leaves the final stock item for human customers. Chairs displaced away from all tables are reconsidered rather than becoming permanent idle seats.

New regressions: cup geometry and physics, seated call gesture, NPC relocation and service continuity while standing or re-seating. The additional isolated live test is `npm run test:order-continuity-match`. No world reset or schema migration is required; the optional NPC visit fields remain compatible with older snapshots.


### v0.29 — an inhabited street

Four individually dressed, proportioned pedestrians walk along the actual near-curb and opposite pavements at varied speeds and intervals. The curb and pavements extend coherently past the café. Their shared room-time routes are decorative beyond the accessible collision boundary; each is a compact, roughly 1,100–1,230 triangle skinned mesh with a contact shadow, culled by distance, and requires no additional Havok ragdoll or subscription. The mobile frame/pixel budget and no-ambient-audio policy are unchanged.

The existing regular customer is a physical café visitor: after spending several minutes at a table and finishing current activities, he walks out using real movement and navigation. His exterior walk continues with the very same character beyond the playable pavement, followed by a brief absence, visible return and ordinary physical re-seating and service. Quiet chairs are stabilized only while he sits and immediately wake on genuine external contact. There is still only one physical customer and one waiter.

Pigeons seek real dropped croissants on the terrace; they retreat from approaching people, peck portions gradually and consume the existing pastry rather than spawning new food. Their compact pose/mode fields ride on the existing multiplayer frame so all participants see the same feeding. Customer visit/absence timings are saved as optional fields in the existing snapshot; world time pauses when nobody is present. No database migration or reset is needed.

Verification: `tests/street-life.cjs` covers a physical departure and return, actual table service, pedestrian render budget, real consumed pastry and saved exterior/absence state. `npm run test:street-match` exercises the same real shared food and visitor state through host handoff and complete reconnection in an isolated diagnostic room.

### v0.30 — people of the street

Five recurring people share exactly the same anatomical meshes, hair, clothing, materials and rig as the café's players and NPCs. Four are available to walk the pavements; the fifth is the current physical customer. The identity of the customer rotates: an approaching pedestrian turns into the café from their actual position and keeps their appearance, walks to a free chair, orders and consumes real food/drinks, and eventually leaves. The departing person returns to street traffic after walking out of view. There is no duplicate background copy of the customer. The existing waiter and single physical customer limit are maintained; the other people require no ragdolls. All model variants reuse geometry and texture buffers. The visitor identity, street clock and pedestrian route phases are included in the existing host frame and optional checkpoint fields (no migration/reset). The live room is conserved.

### v0.31 — cinematic review of Just a Splash

A review of the original footage exposed open neck/collar geometry, angular scream mouths, uneven finger deformation, oversized bead-like espresso droplets, insufficient whole-body reaction and the missing salon ceiling. The shared skin geometry now includes a blended neck, recessed mouth cavity and a small upper tooth edge. Smooth, mirrored visual finger weights adapt to the actual held cup, pastry or newspaper. The canvas tote has a closer shoulder strap and softer, matte folds. A genuine significant splash interrupts eating, reading or sipping and drives a short physical recoil and free-hand guard with bounded impulses. The original thresholds, liquid conservation and host authority remain intact. Falling coffee beads are thinner and align with their ballistic velocity. The croissant uses a continuous laminated crescent with a distinct bitten end while conserving the same prop and bite rules. The new salon ceiling is part of the normal camera obstruction system; low eye-level views no longer see buildings through the roof. No new physics bodies, textures, subscriptions, or database writes are required.

The same espresso scene is re-recorded offline in the game, with clear camera lines and the original 20-second format. Added a physical pour, protective reaction, conservation and ceiling regression. The filmmaker can choose solid architectural occlusion without changing gameplay rules.

### v0.32 · The hour of rain

The café now passes through quiet overcast showers, gradual clearing and
brighter intervals. Weather derives from the existing shared street clock,
so it follows the current room through reconnects and host migration without
additional realtime messages, database writes or migrations. Rain is drawn as
one batched mesh (144 streaks on touch devices, 420 on desktop), restricted to
the outdoor street beyond the café awning. A second tiny, transparent batch
suggests wet pavement; no reflection targets, particle physics, shadow maps,
or background audio were added. The original mobile framebuffer and 30 FPS
render cap are unchanged. A single shadowless, short-range amber pendant
comes on in overcast weather; clear weather restores the original daylight.

The autonomous customer now takes a measured 4.74-second coffee sip instead
of 2.82 seconds, with the same physical lip/contact/volume rules and modest
pauses between sips. Player-controlled drink timing remains unchanged. No
items, seated positions, world snapshots or service rules were reset.

The rainy cinematic recipe in `cinema/rain-afternoon.json` rehearses the real
NPC and actual shared weather. `cinema/rain_score.py` renders an original short
piano-and-strings score using a local soundfont, with restrained tape wear and
room reverberation; this soundtrack is only for the offline film, not loaded
by the live game. Use `CAFE_BABYLON` with a local copy of the pinned production
Babylon build if needed, and `--score /tmp/rain-score.wav` for the final cut.

Weather unit check: `node tests/weather.cjs`. Live shared-clock smoke:
`npm run test:weather-match` creates a uniquely named isolated test room.

### v0.34 · Attention at the table

- Nearby idle patrons now turn the existing physical neck joint towards an actual nearby person, with a smoothly damped yaw and pitch. Looking is limited by distance, forward cone, same level, solid walls and existing actions. Walking, reading, eating, sipping, pouring, recovery and waiter gestures take precedence. No extra network state, collision body or animation mesh.
- A normally held cup is kept more level by the wrist and short acceleration jolts are damped in ordinary carrying. Running, deliberate pouring, tilting, falling and dropping keep their previous physical behavior and conserve liquid; the drink still consumes the same volume. Saucer and handle identities stay unchanged.
- Warm reflected colour on marble and porcelain plus a slightly softer existing storm lamp and sky light improve faces and pale surfaces without adding lights, texture files or rendering passes. Dry daylight, mobile framebuffer/FPS budgets, and weather synchronization are unchanged.
- The matched offline dialogue film confirms a real .26 sip and a freely falling spill; English speech remains an editorial film layer, not a new gameplay or networking feature. The same normal carry route retained .785 cup units instead of .708 before the sip. Both avatars glance towards each other rather than past one another.

### v0.33 · A small encounter in the rain

The salon's rainy-weather lamp is warmer and brighter, with textured dark
timber using the existing fine-wood atlas. Lighting, mesh and texture counts
remain unchanged. Pigeons now sometimes take a short spontaneous flight
after consuming a croissant, using the existing bounded ground route, wing
animation and multiplayer frame; this introduces no new physics bodies,
persistent records or network messages. The offline cinematic recipe
`cinema/rain-pigeon.json` records a single continuous physical rehearsal:
the regular drinks, sets down his cup, carries an existing pastry outside,
the pigeon eats it, and the regular returns to the same cup. A brief edit
skips uneventful travel; nothing in the simulation is teleported.
