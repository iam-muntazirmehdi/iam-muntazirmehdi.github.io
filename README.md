# Syed Muntazir Mehdi — Creative AI Universe Portfolio

A responsive, interactive portfolio built with semantic HTML, CSS, vanilla JavaScript ES modules and Three.js. It combines a 3D solar-system hero with conventional accessible portfolio sections.

## Run locally

This site uses JavaScript modules and a Three.js import map. Serve the folder with a local web server rather than opening `index.html` directly.

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy with GitHub Pages

1. Merge the reviewed pull request into `main`.
2. Open repository Settings → Pages.
3. Select Deploy from a branch, choose `main` and `/(root)`, then Save.
4. Wait for GitHub Pages to publish the site.

## Portfolio content

Edit `data.js` to update the profile, work history, education, skills, projects, research interests and certificates. The portfolio assistant reads this same local profile data and does not call an external AI API.

## Features

- Four-scene hero slider with autoplay, dots, previous/next controls and pause-on-hover.
- Interactive Three.js universe with draggable orbit, clickable destination planets, camera movement, keyboard section shortcuts and an Explore mode.
- Scroll reveal, section-aware navigation, reading progress, back-to-top, card tilt and restrained pointer glow.
- CSS 3D skills orbit, animated timeline and interactive project cards.
- Local portfolio assistant with typing animation and per-tab conversation history.
- Animated loading screen, responsive navigation and premium multi-column footer.
- Reduced-motion support, visible keyboard focus, WebGL fallback and hidden-tab/offscreen rendering pause.
- Responsive breakpoints for mobile, tablet and desktop; no framework or build step required.

## Notes

- Three.js and Google Fonts load from public CDNs, so visitors need an internet connection for those enhancements. The ordinary portfolio content remains available if WebGL cannot initialize.
- The 3D scene uses one renderer and efficient point clouds. Rendering pauses when the hero is off-screen or the browser tab is hidden.
- The assistant uses predefined answers from `data.js`; it is not connected to a live AI service.
- Employer project details are intentionally generalized to avoid exposing confidential banking information.
- Add a CV PDF or optional profile photo only after reviewing the final assets and content.
