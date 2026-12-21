# Our Little Universe ✦

A dreamy, interactive New Year surprise website built with plain HTML, CSS and JavaScript.

## Project structure

```text
our-little-universe/
├── .github/
│   └── workflows/
│       └── pages.yml
├── media/
│   ├── README.md
│   ├── intro.mp4
│   ├── img1.jpg ... img6.jpg
│   └── song1.mp3 ... song3.mp3
├── .nojekyll
├── index.html
├── style.css
├── script.js
└── README.md
```

The `media/` files are personal assets and must be uploaded by the site owner. The README inside that folder lists the exact filenames expected by `script.js`.

## Current experience

- Tap-to-open gate and ASCII video intro with skip control
- Animated flower garden and scroll-revealed messages
- Galaxy background, pointer/touch photo trail and pond-style ripples
- 3D circular memory ring with drag, swipe, arrow buttons and autoplay
- Selecting a memory changes the scene palette, background photo, particles, caption and optional music

## Personalise the content

Open `script.js` and edit the `CONFIG` object near the top:
- `title` and `subtitle`
- `messages`
- `memories`: image path, title, date, description, accent, background colours, particle scene and song

Keep the media paths relative to the repository root, for example `media/img1.jpg`.

## Publish with GitHub Pages

This repository includes a GitHub Actions workflow at `.github/workflows/pages.yml`.

1. Open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions** (not “Deploy from a branch”).
3. Commit/push to `main`, or open **Actions → Deploy static site to GitHub Pages → Run workflow**.
4. Wait for the workflow to finish with a green check.
5. The project site URL is:

   `https://shubham13du.github.io/our-little-universe/`

No Node.js build step is required.

## Notes

- The site code is stored at the repository root; do not move `index.html`, `style.css` or `script.js` into another folder.
- The media folder is intentionally separate. Missing media files do not cause the HTML entry point itself to be missing, but their related visual/audio content will not load.
- This is a public GitHub repository. Any photos, video or audio uploaded here can be accessed publicly.
