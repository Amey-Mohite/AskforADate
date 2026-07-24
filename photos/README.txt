Put three photos in this folder, then point personal.js at them.

Everything in here except this file is git-ignored, so your photos never reach
GitHub. They ARE deployed, because .vercelignore overrides that for the upload.

Notes:
  - Each photo is masked into a heart shape, so the centre is what shows.
  - Use `pos` in personal.js to pan the crop  ('50% 30%' moves it upward).
  - Use `size` to zoom in. 'cover' fills the frame; a percentage like '230%'
    zooms, which you need for wide shots where the two of you are small.
  - A missing file falls back to a gradient placeholder. Nothing breaks.
  - Resize to about 1000px on the long edge. Phone originals are several MB and
    she'll likely open this on mobile data.
