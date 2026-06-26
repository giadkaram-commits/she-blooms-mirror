# SHE BLOOMS · Bloom Mirror 🌸

An interactive **face → flower** experience for the **e& (etisalat by e&) — SHE BLOOMS** women's event.

A woman stands in front of a camera. The app reads her facial geometry and expression
on-device, then reveals which of **12 flowers** best matches her — *Power. Purpose. Presence.*

This is the camera companion to the QR personality-test idea in the proposal:
same "Discover which flower is you" concept, but it reads your face instead of asking questions.

## What it does
- Live camera ("bloom mirror") with an on-brand red scanning mesh.
- Uses Google **MediaPipe FaceLandmarker** (468 face points + expression blendshapes) — runs
  entirely in the browser, no photos are uploaded or stored.
- Maps the face onto 5 traits — **Elegance, Softness, Fullness, Delicacy, Radiance** —
  and finds the nearest of 12 flowers (each hand-drawn as on-brand SVG art).
- Shows the match %, archetype, traits, a poetic line, trait meters, and your 3 runner-up blooms.
- Kiosk-friendly: auto-returns to the welcome screen after 30s.

## The 12 flowers
Rose · Orchid · Lotus · Cherry Blossom · Protea · Dahlia · Peony · Sunflower · Jasmine · Lily · Tulip · Magnolia

## Run it (MacBook test)
The camera needs a *secure context*. `localhost` counts as secure, so just serve the folder:

```bash
cd she-blooms-mirror
python3 -m http.server 8000
```

Then open **http://localhost:8000** in **Google Chrome** and allow the camera.

> Or double-click **`serve.command`** in Finder — it starts the server and opens Chrome for you.

**Notes**
- First load downloads the MediaPipe model from a CDN (~3 MB) — needs internet once.
- Chrome is recommended. Safari can be stricter about camera on `http://localhost`.
- Files are static — drop them on any HTTPS host for the real event kiosk.

## Tuning
- Flower copy, colors, and the 5-axis "personality" of each flower live in `flowers.js`.
- Facial-feature → axis math, scoring weights, and kiosk timing live in `app.js` (top of file).
