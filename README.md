# Syed Muntazir Mehdi — Interactive 3D Portfolio

An original 3D portfolio starter built with HTML, CSS, JavaScript and Three.js.

## Run locally
Because this project uses JavaScript modules, run it through a local web server (not by double-clicking `index.html`).

Easy option:
1. Open this folder in Visual Studio Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` → **Open with Live Server**.

Or use Python:
```bash
python -m http.server 8000
```
Then visit http://localhost:8000

## Deploy to GitHub Pages
1. Create a GitHub repository named `YOUR-USERNAME.github.io`.
2. Upload all files and folders in this project to the repository root.
3. Open repository **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for deployment and open `https://YOUR-USERNAME.github.io/`.

## Personalize
Edit `data.js` to update your introduction, contact details, experience, education, skills, projects and research interests.

Before publishing:
- Replace `REPLACE-WITH-YOUR-USERNAME` in `data.js`.
- Check all dates and professional descriptions.
- Add your CV PDF and a download button if desired.
- Add your own photograph and project screenshots only if you want them.
- Review all content for accuracy and remove any confidential employer information.

## Notes
- The 3D scene uses Three.js from a public CDN, so an internet connection is required to load the 3D library and Google Fonts.
- The assistant is a local scripted demo with predefined answers. It is not connected to an external AI model and does not send visitor messages to an AI service.
- This project is a starting version. We can extend it with a richer room, custom 3D models, accessible mobile navigation, a CV download, and a real AI backend later.
