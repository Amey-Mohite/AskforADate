/* Copy this file to `personal.js` and fill it in.
   `personal.js` is git-ignored, so none of this reaches GitHub — but it IS
   deployed, so the live page works. Skip it entirely and the site falls back to
   neutral placeholders. */

window.PERSONAL = {
  herName: 'my love',                  // used in the hero, the planner and the closing letter
  initials: { me: 'A', her: 'B' },     // shown inside the big heart at the end
  theDate: '2026-07-24',               // the only date on offer (YYYY-MM-DD)

  notifyEmail: 'you@example.com',      // fallback "send me the details" button
  whatsapp: '',                        // e.g. '447700900123' — country code, no + or spaces

  // Photos go in /photos, which is also git-ignored.
  //   pos  - CSS background-position; '50% 30%' shifts the crop upward
  //   size - CSS background-size; 'cover' fills the frame, a percentage zooms in
  //          (needed for wide shots where you're both small in the frame)
  memories: [
    { src: 'photos/one.jpg',   caption: 'Our first smile ❤️',        tint: ['#FFD3E0', '#FFB3C7'], ph: '💕', pos: '50% 40%', size: 'cover' },
    { src: 'photos/two.jpg',   caption: 'Our favourite moment ✨',    tint: ['#FFE3CF', '#FFC4A8'], ph: '🌙', pos: '50% 40%', size: 'cover' },
    { src: 'photos/three.jpg', caption: 'More memories coming soon…', tint: ['#F3D9FF', '#D9C4FF'], ph: '📸', pos: '50% 50%', size: 'cover' }
  ]
};
