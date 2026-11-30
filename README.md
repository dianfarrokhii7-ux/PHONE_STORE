# Phone Tycoon Online — 3D Hub Update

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
