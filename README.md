# Syed Muntazir Mehdi — Creative AI Universe Portfolio

A hybrid portfolio: an animated Three.js cosmic scene with orbiting, clickable planets, alongside conventional responsive sections for About, Experience, Skills, Projects, Education, Research and Contact.

## Run locally
This site uses JavaScript modules. Serve the folder with a local web server rather than opening index.html directly.

```bash
python -m http.server 8000
```
Then visit http://localhost:8000.

## Deploy with GitHub Pages
1. Merge the redesign branch into main.
2. Open repository Settings → Pages.
3. Select Deploy from a branch, choose main and /(root), then Save.
4. Wait for GitHub Pages to publish the site.

## Portfolio content
Edit data.js to update the profile, work history, education, skills, projects, research interests and certificates. The assistant uses this same local data and does not call a paid AI API.

## Notes
- Three.js and Google Fonts load from public CDNs, so visitors need an internet connection.
- The 3D universe includes a starfield, central world, orbiting planets, camera drag and zoom. Planet clicks jump to matching portfolio sections.
- The layout falls back to ordinary responsive portfolio sections on smaller screens.
- Employer project details are intentionally generalized to avoid exposing confidential banking information.
- Add the latest CV PDF and an optional profile photo after reviewing the final content.
