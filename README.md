# Azzaam Saqib: portfolio site

A plain static site: HTML pages, one stylesheet (`assets/css/site.css`) and one small script (`assets/js/site.js`). No build tools are needed to edit or host it.

## 1. Add your email (one time, before uploading)

The pages show a placeholder, `your.email@example.com`, wherever your email goes. Replace it with either method:

- **Script:** open a terminal in this folder and run `python set_email.py`. It asks for your address and updates every page.
- **VS Code:** open this folder, press Ctrl+Shift+H (Replace in Files), search `your.email@example.com`, type your address and click Replace All.

## 2. Put it online for free with GitHub Pages

1. Make a free GitHub account with the username **azzaamsaqib**. It was available on December 19, 2026. If it's taken by then, see "Different username" below.
2. Create a new **public** repository named exactly `azzaamsaqib.github.io`.
3. Upload everything in this folder, keeping the folder structure. The easiest way is **GitHub Desktop**: clone the empty repo, copy these files into it, then Commit and Push. The website uploader takes at most 100 files at a time, so with it, upload the `assets` folder first and then the rest.
4. In the repo, go to **Settings > Pages**, set Source to "Deploy from a branch", choose `main` and `/ (root)`, and save.
5. After a minute or two the site is live at **https://azzaamsaqib.github.io**. That's the link already on your resume.

Make sure the hidden `.nojekyll` file gets uploaded too. It stops GitHub from processing the files.

### Different username

If you use another username, the site address changes to `https://<username>.github.io`. Find and replace `azzaamsaqib.github.io` across all files (including `sitemap.xml` and `robots.txt`), and update the link on your resume.

## 3. Editing later

- **Text:** edit the HTML files directly. The home page is `index.html`; each project is `work/<project>/index.html`.
- **Resume:** replace `Azzaam_Saqib_Resume.pdf` with the new PDF (same file name). The site doesn't repeat the resume anywhere else, so that's the only file to change.
- **Antweight v2:** when the design changes, update the text in `work/combat-robots/index.html`, and the numbers in the Analysis tab of `index.html` if mass or speed changed.
- **Last updated:** change "Last updated December 2026" in the footer of each page when you make changes.
- **New project:** copy one of the folders in `work/`, rename it, edit the text, and add a row for it in the "Selected work" list in `index.html`. Put images in `assets/img/`. Keep the `width` and `height` attributes on every image tag; they stop the page from jumping while images load.

## What's in here

| Path | What it is |
|---|---|
| `index.html` | Home: short intro, then three tabs (Completed projects, Analysis, About me). Links like `/#analysis` or `/#wheel-inertia` open the right tab |
| `work/self-balancing-cube/` | Cube project page with the click-to-load 3D model |
| `work/combat-robots/` | Both antweights: the vertical spinner (with the weapon demo video) and the beater bar robot |
| `work/chp-plant/` | MEC514 nuclear CHP plant (team project) |
| `assets/video/weapon-demo.mp4` | Weapon demo video (0.8 MB) |
| `assets/models/cube.glb` | Cube assembly converted from your STEP file (0.3 MB) |
| `assets/js/model-viewer.min.js` | Google's model-viewer (Apache 2.0), loaded only when someone clicks "Rotate the 3D model" |
| `assets/fonts/` | IBM Plex Sans and Mono (SIL Open Font License) |

Every photo has had its location and camera data removed.
