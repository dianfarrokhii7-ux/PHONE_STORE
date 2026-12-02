# Mobile Store Simulator

A Persian, browser-based 3D mobile-store simulator starter project using your `low_poly_city_v2.glb` map.

## Features in this MVP
- Three.js 3D scene, third-person follow camera and WASD/arrow movement
- Your supplied GLB city map, plus a small sample storefront
- Multiplayer presence and player movement synchronization via Socket.IO
- Store inventory, buy/sell loop, cash and store upgrades
- Repair parts catalog (OLED display, battery, camera, motherboard, processor, storage, speaker, charging flex)
- Random per-player phone model: iPhone 17 Pro or iPhone 17 Pro Max
- Personal phone with lock screen, live clock, PIN `0000`, Instagram-style local feed, settings and profile

## Run locally
Requires Node.js 20+.

```bash
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally http://localhost:5173).

## Deploy to Render
1. Create a GitHub repository and upload the contents of this folder.
2. In Render, choose **New + → Blueprint**, connect the repository and let Render read `render.yaml`.
3. Deploy. The server serves the built Vite app and Socket.IO from the same web service.

## Important scope notes
This is a playable prototype, not a finished commercial MMO. Multiplayer currently synchronizes presence and player positions only; cash, inventory, repairs, social posts and player accounts are local client state. For persistent accounts and shared economy, add a database and authentication (for example Supabase/Postgres), server-authoritative game state, anti-cheat validation and moderation. The included social feed is an in-game mock feed, not connected to Instagram.
The lock PIN `0000` is a game mechanic only and must not be used as real device security. The phone model labels are fictional game inventory choices; this project is not affiliated with Apple.
