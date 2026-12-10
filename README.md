# LIFE CITY 2027

A mobile-first 3D open-world life simulation project.

## Current foundation
- Three.js scene and third-person camera
- Procedural city-block and road layout
- Basic player movement, jump, and touch joystick
- Touch-drag camera look
- Responsive layout for phone screens

## Run locally
This is a browser-based ES module project. Serve the repository with a local static web server (do not open `index.html` as a `file://` URL).

## Publish with GitHub Pages
1. Open the repository's **Settings**.
2. Open **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then Save.
5. Wait for the Pages deployment and open the published URL.

## Important production notes
This is a playable prototype foundation, not a finished AAA game. The player is currently a procedural placeholder and the city uses generated geometry. Production-quality human characters, vehicles, buildings, animations, audio, save systems, missions, and optimization still need to be developed and tested. Three.js is loaded from a public CDN, so the first load requires an internet connection.
