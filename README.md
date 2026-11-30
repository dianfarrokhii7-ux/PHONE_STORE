# Phone Tycoon Online

## Run locally
`npm install && npm start` then open http://localhost:3000

## Deploy
Push the project to GitHub and connect the repository to Render as a Node Web Service. Build command: `npm install`; start command: `npm start`. `render.yaml` contains the same configuration.

## Added systems
- Expanded phone design catalog with named chipset, display, camera, battery and memory options.
- OS customization for wallpaper theme, RAM profile and performance profile, plus additional OS feature unlocks.
- Accessories inventory with buy/sell actions.
- Online finance offers, player-to-player loans and full repayment.
- 3D mall scene with player shop fronts, local movement controls and live player position updates.
- Player phone listings and online purchase flow.
- Shared world clock: the server advances the shared game month once per real minute.
- Gramly-style public player posts with phone showcase details, alongside direct messages.

## Important limitations
The free/in-memory server keeps player presence, chat, social posts, offers and loans in RAM. A Render restart clears those server-side records. Use PostgreSQL (or another persistent database) before treating loans, transactions, or long-term social history as permanent. Online scores and game state are client-reported and are not cheat-proof. The 3D mall is a lightweight prototype scene, not a full physics-based multiplayer world.
