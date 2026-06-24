GitHub Pages deploy — Motion Studios Website
===========================================

This file explains how to publish this static site to GitHub Pages so it gets a public URL.

Recommended repo name: motion-studios-website
Expected public URL after publishing: https://busin3386.github.io/motion-studios-website/

Option A — Quick (GitHub web UI)
1. Create a new repository on GitHub named `motion-studios-website` (public).
2. In the repo page, click **Add file → Upload files**, then drag-and-drop the site files from this project (all HTML, CSS, JS, images).
3. Commit the upload.
4. Open **Settings → Pages** and set the Source to `main` branch and `/ (root)`, then Save.
5. Wait a minute — the site will be available at: `https://busin3386.github.io/motion-studios-website/`.

Option B — Command line (recommended if you have `git` and `gh` installed)
Open PowerShell in the project folder and run:

```powershell
git init
git add .
git commit -m "Initial site commit"
# create the repo on GitHub (uses GitHub CLI)
gh repo create busin3386/motion-studios-website --public --source=. --remote=origin --push
```

After pushing, enable Pages in the repo Settings → Pages and select `main` branch → `/ (root)` as the source. The site will appear at:

https://busin3386.github.io/motion-studios-website/

If you prefer automatic publishing via a `gh-pages` branch, or want me to prepare a short deploy script, tell me and I will add it.

Notes
- If GitHub shows a 404 for the Pages URL, wait a minute and clear cache — GitHub sometimes takes a short while to provision.
- If you want me to create the repository and push it for you, I will need either:
  - `gh` CLI authenticated in this environment (you run `gh auth login`) or
  - a GitHub Personal Access Token and repo permission (not recommended to paste here)
