# Wake the Sun

Chapter-by-chapter study games. Static files only, so it runs on GitHub Pages as-is.

## Folder layout

```
index.html            Home page: lists every chapter, grouped by subject
chapter.html          Plays one chapter (opened as chapter.html?ch=<id>)
assets/
  engine.js           Game logic shared by all chapters (no need to edit)
  style.css           Shared look
chapters/
  catalog.js          THE LIST of chapters shown on the home page
  _template.js        Copy this to start a new chapter
  ss7-ch07-tribal-communities.js
```

## Add a chapter (2 steps)

1. **Create the content file.** Copy `chapters/_template.js` to e.g. `chapters/ss7-ch08-my-chapter.js`, set its `id` (e.g. `"ss7-ch08"`) and fill in the levels.
   Or: give Claude the chapter PDF and ask it to "write a chapter file for Wake the Sun using _template.js".
2. **List it.** Add one entry to `chapters/catalog.js` with the same `id` and the file name.

Upload both files to the `chapters/` folder on GitHub. The home page picks it up automatically.

## Rules that avoid problems

- The `id` in the chapter file and in `catalog.js` must be identical. Don't change an id later, because saved stars are stored under it.
- File names are case-sensitive on GitHub Pages.
- If something is wrong, the chapter page shows a red box saying what to fix.
- Progress is saved in the browser on each device.

## Publish on GitHub Pages

Repository → Settings → Pages → Deploy from a branch → `main` / root. The site is at `https://<username>.github.io/<repo>/`.
