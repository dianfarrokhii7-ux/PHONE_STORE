# Phone Tycoon Online — Open World 4.2.3

## Fixes
- Converted the supplied GLB's legacy specular-glossiness material to core glTF metallic-roughness while preserving its embedded city texture.
- Explicit sRGB texture handling and non-white world palette.
- More visible third-person camera angle and closer initial storefront placement.
- The original supplied `low_poly_city_v2.glb` is included at `public/assets/low_poly_city_v2.glb`.

## Deploy
Replace the repository contents with this folder, commit and push. Render installs dependencies using `npm install` and starts with `npm start`.

## Checks
The archive and GLB container were structurally validated. Browser/WebGL rendering still needs to be verified on the live Render deployment.


## Version 4.3.0 – controls, vehicles and performance
- Improved keyboard and touch movement; stuck movement keys are cleared when the window loses focus or the tab is hidden.
- Vehicle entry now uses a practical proximity check. Online cars synchronize driver movement and seat occupancy.
- Each car supports up to four online players (one driver and three passengers); only the driver controls the car.
- Reduced rendering cost on mobile and desktop by lowering pixel ratio caps and disabling expensive real-time shadows in the city scene.

Note: browser/device runtime testing is still required after deployment; static syntax and package checks do not prove performance on every phone or PC.
