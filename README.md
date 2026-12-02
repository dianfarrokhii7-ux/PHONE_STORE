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

## 4.0.0 — Economy, shops, Gramly Reviews
- `public/rating.js` (shared by server and client): one formula gives every phone a 1–10 Gramly score (hardware 40%, OS 20%, ergonomics 15%, value-for-price 25%) and a demand factor. Price above ~1.9x the fair price = zero sales.
- Server-side customers: every 5s each online shop with stock may get a visitor. Buy/leave depends on score and price. Owners get `cust_sale` / `cust_leave` events.
- 3D mall: one shop per online player (name sign, your own is green), walk the corridor with WASD/arrows/touch pad, stand at a door to see the shop and buy; customers visibly walk into shops.
- Economy: higher unit cost (parts, quality, under-display fingerprint), fixed monthly costs (rent, staff, OS team, debt interest), 10% profit tax, base income halved, online-store sales reduced because walk-in customers are the main channel.
- Design Lab: button/port layout editor (power, volume, fingerprint, USB-C, 3.5mm jack) drawn on the phone preview; ergonomics score feeds rating.
- OS Studio: kernel base (AOSP / Linux / Custom), dev team, optimization levels, feature dependencies, monthly bugs, bug fixing, versioned releases.
- Gramly → ⭐ Reviews: ranks all phones (yours, online players, AI rivals) with breakdown and a written verdict.

## 4.1.0 — Open-world city
- Game now starts in a shared 3D city (`public/assets/city.glb`, parsed by `public/citycore.js`, rendered by `public/city.js`). The phone is opened with the 📱 button and all phone apps work on top of the city; the 🌆 app on the phone home returns to the city.
- Walk with WASD/arrows (Shift = run) or the on-screen pad. Collision comes from a height grid built from the model, so you can't walk through buildings.
- One shop per online player, placed on 11 pre-computed spread-out sites (reachable door facing a road, not touching a road, farthest-point spacing). Stand near a door to see the phone, Gramly score, price and Buy button.
- Cars (9) drive the 5x5 road lattice on the right lane, take random turns, and stop for pedestrians.
- Server customers (`customer` event) appear as NPCs that walk to the shop door.
- Tunables: `K` in `citycore.js` (metres per model unit, default 18), `XL/ZL` road lines in `city.js`, car count in `city.js`.

## 4.2.0 — Shop interiors
- Stand near a shop door and press **E** (or the 🚪 button) to enter. The screen fades, you appear inside a 12x10 m shop: tiled floor, counter with register, shop-name banner, Gramly score board, 3 display tables and wall shelves showing the owner's phone.
- Interior is built on demand far from the city (x=5000), so no extra load while you are outside. Walk to the door mat (or press 🚪 Leave shop) to go back to the street.
- Near the counter/tables the info panel shows phone, score, price and the Buy button (for other players' shops).
- When a server customer arrives while you are inside that shop, an NPC walks in to the counter and leaves.
- Others see you standing at the shop door while you are inside.

## 4.3.0 — Players see each other everywhere + shared cars
- Real positions (city and shop interiors) are relayed by the server and stored in `board`, so players who join later see everyone at once. Each shop interior has its own coordinate block (hash of the shop id), so two players in the same shop see each other and players in different shops never overlap.
- Shops are solid now (players and cars can't drive through them).
- Every player gets a free car (server `CARS`, events `car_new/car_gift/car_list/car_del`). Walk within ~6 m and press **F** (or the 🚗 button) to board. 4 seats: seat 0 is the driver (first one in), others are passengers. Driver leaves -> next passenger becomes driver. Owner disconnects -> car removed and passengers ejected.
- Driving: W/S or ▲▼ accelerate/brake, A/D or ◀▶ steer, Space handbrake. Collisions use the city height grid and shop boxes. Driver streams `car_state` (~11/s); others interpolate. NPC traffic stops for player cars.
- Seated players are hidden (inside the car); on exit they appear beside the car.
