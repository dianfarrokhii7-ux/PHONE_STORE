# Phone Tycoon Online — Open World 4.2.2

## Deploy
1. Upload the complete `phone-tycoon-online` folder contents to the GitHub repository root (keep `public/assets/low_poly_city_v2.glb`).
2. Render build command: `npm install`
3. Render start command: `npm start`
4. After deploy, open `/world-check` and verify the JSON response. Also open `/assets/low_poly_city_v2.glb`; it should download/serve the 2.4 MB GLB.
5. Hard refresh the game with Ctrl+F5.

## Open-world controls
- WASD / arrow keys: walk or drive
- E: enter/exit a nearby car
- P: open personal phone
- Esc: close phone and return to the city
- Touch D-pad and on-screen actions are available on mobile.

The original uploaded `low_poly_city_v2.glb` is bundled at `public/assets/low_poly_city_v2.glb` and loaded from the same Render origin. Three.js and GLTFLoader are served from the installed `three@0.128.0` package on the same origin.
