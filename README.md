# Phone Tycoon Online — Open World City Update

## Run locally
`npm install && npm start` then open http://localhost:3000

## Deploy
Push the project to GitHub and connect the repository to Render as a Node Web Service. Build command: `npm install`; start command: `npm start`. `render.yaml` contains the same configuration.

## Version 3.0 additions
- Animated Three.js 3D city hub and floating 3D phone display behind the in-game phone interface.
- Improved 3D mall lighting, shadows, glass shop fronts, neon accents, roof and player avatars.
- New **My Phone** app: choose your own current design as your personal device, or select a phone bought from another online player.
- Device settings show brand, model, OS, processor, display, camera, battery and memory details. The brand name can be edited in Settings.
- Component tiers (entry, mid-range, flagship) now have different part costs and quality contributions. Production cost changes with the chosen components.
- Player-to-player purchases now transfer a fuller set of device specifications into the buyer's collection.
- Existing apps and systems (Gramly, DMs, market, design, OS studio, factory, finance, accessories, contracts, mall and more) remain available from the phone home screen.

## Important limitations
- The 3D city hub and mall are browser-based prototypes. The app screens remain 2D interfaces displayed on the in-game phone, by design.
- Three.js is loaded from a CDN; the 3D scenes require an internet connection to fetch it.
- The free/in-memory server keeps player presence, chat, social posts, offers and loans in RAM. A Render restart clears those server-side records. Use PostgreSQL (or another persistent database) before treating loans, transactions, or long-term social history as permanent.
- Online scores and game state are client-reported and are not cheat-proof. The multiplayer mall is not a full physics-based MMO world.


## 3.0.1 startup fix
- Fixed a JavaScript initialization-order error: `PARTS` was reading `PART_TIERS` before its declaration. The declarations are now ordered correctly so the game can render its startup screen.

## 4.0.0 — Economy, shops, Gramly Reviews
- `public/rating.js` (shared by server and client): one formula gives every phone a 1–10 Gramly score (hardware 40%, OS 20%, ergonomics 15%, value-for-price 25%) and a demand factor. Price above ~1.9x the fair price = zero sales.
- Server-side customers: every 5s each online shop with stock may get a visitor. Buy/leave depends on score and price. Owners get `cust_sale` / `cust_leave` events.
- 3D mall: one shop per online player (name sign, your own is green), walk the corridor with WASD/arrows/touch pad, stand at a door to see the shop and buy; customers visibly walk into shops.
- Economy: higher unit cost (parts, quality, under-display fingerprint), fixed monthly costs (rent, staff, OS team, debt interest), 10% profit tax, base income halved, online-store sales reduced because walk-in customers are the main channel.
- Design Lab: button/port layout editor (power, volume, fingerprint, USB-C, 3.5mm jack) drawn on the phone preview; ergonomics score feeds rating.
- OS Studio: kernel base (AOSP / Linux / Custom), dev team, optimization levels, feature dependencies, monthly bugs, bug fixing, versioned releases.
- Gramly → ⭐ Reviews: ranks all phones (yours, online players, AI rivals) with breakdown and a written verdict.


## 4.1.0 — Open-world city update
- A full-screen third-person city mode now starts after choosing a company; the existing phone apps open as an in-world handheld phone overlay and can be closed to return to the city.
- Added the supplied `low_poly_city_v2.glb` as the central city environment, with a connected road grid, additional buildings, sidewalks, trees and spaced player storefronts.
- Added a third-person player model with visible hands and individual fingers, plus a phone prop positioned in the character's right hand. The phone is raised while the in-game phone UI is open.
- Added drivable cars (`WASD` / arrow keys after entering), on-foot movement, keyboard `E` to enter/exit, touch movement controls, and online player avatar position updates.
- One storefront is placed for the current player and one additional storefront is distributed across separate city blocks for every known player record (up to the server's 500-player limit).

### Open-world controls
- `W`, `A`, `S`, `D` or arrow keys: walk / drive.
- `E`: enter the nearest parked car or exit it.
- Use the **Phone** button to open the existing management apps; choose **Return to city** on the phone home screen to close it.
- Touch controls are shown on the city screen for mobile devices.

### Notes
- Three.js and its GLTF loader are loaded from a CDN; an internet connection is required.
- The city model is served locally from `public/assets/low_poly_city_v2.glb`.
- This is an expanded playable prototype, not yet a persistent MMO: online player records and positions still use the existing in-memory Socket.IO server, and player storefronts are visualized from known player records.


## 4.2.0 — Full open-world gameplay correction
- After choosing a phone company, gameplay now starts directly in the 3D city instead of opening the old management home screen.
- The city remains rendered while the player uses the in-world phone. All previous management apps remain accessible from that phone; closing it returns to the same city position.
- Removed the old floating-phone splash scene so it cannot be mistaken for the playable world.
- The supplied `low_poly_city_v2.glb` is loaded from `public/assets/low_poly_city_v2.glb`, enlarged into the central district, and used as the central terrain/road detail layer. The surrounding playable city is extended with connected roads, sidewalks, lane markings, varied buildings, trees and storefronts.
- Each player storefront uses a deterministic shared location based on the server player ID. The local player spawns directly in front of their own shop; other players' shops and avatars use the same coordinates on every client.
- Storefronts now include a glass display, entrance door, sign and awning. Stores are distributed around the city rather than placed together.
- Added more drivable vehicles on the road network, a wider city play area, a raised phone-holding arm animation, and keyboard `P` to open the phone / `Esc` to return to the city.
- Updated server position bounds for the larger city.

### 4.2.0 controls
- `W A S D` / arrow keys: walk or drive.
- `E`: enter or leave a nearby vehicle.
- `P`: open the in-world phone while in the city.
- `Esc`: close the phone and return to the city.
- The on-screen phone button, movement pad, vehicle button and shop interaction remain available.

### Important technical note
The supplied GLB contains a low-height city surface mesh (approximately 17 × 17 source units), not a complete tall-building city by itself. It is scaled and integrated as the central city layer; buildings, storefronts, roads and street props are generated by the game around it. Three.js and GLTFLoader are still loaded from their CDNs, so the browser needs an internet connection for the 3D world renderer.

## Open-world asset loading fix (v4.2.1)

Three.js and its GLTFLoader are now served from the app's own Render deployment instead of third-party browser CDNs. Render installs the pinned `three@0.128.0` dependency during `npm install`; Express exposes its build and examples folders under `/vendor/three/` and `/vendor/three-examples/`. The uploaded city remains at `public/assets/low_poly_city_v2.glb` and is served at `/assets/low_poly_city_v2.glb`.

After pushing this version to GitHub, let Render finish a fresh deploy. Then verify these URLs on the deployed domain:
- `/health` should return `ok`
- `/vendor/three/three.min.js` should return JavaScript
- `/vendor/three-examples/loaders/GLTFLoader.js` should return JavaScript
- `/assets/low_poly_city_v2.glb` should return the GLB file (about 2.4 MB)

If the project is deployed from a subdirectory, ensure the Render root directory points to `phone-tycoon-online`.
