# Will you go on a date with me? ❤️

A single-page date proposal. Ask the question, let her plan the evening, get her
answer emailed to you. No backend, no build step, no dependencies.

- A hero ask with a **No button that cannot be clicked** — it hops away when the
  cursor gets close, but stays right next to Yes rather than fleeing the screen
- A date planner: what to do, where to eat, which cinema, what time
- A compatibility meter, heart-framed photos, and a live countdown
- A confetti-and-fireworks finale with your initials in a beating heart
- Background music synthesised in the browser — no audio file, nothing to license

## Make it yours

Nothing personal is committed to this repo. Copy the example config and fill it in:

```bash
cp personal.example.js personal.js
```

That holds her name, your initials, the date, your contact details and the photo
captions. It's git-ignored but **is** deployed, so the live site works. Skip it
and the page still runs, just with neutral placeholders.

Photos go in `photos/`, also git-ignored. Three of them, any filenames you like —
point `personal.js` at them. They're masked into heart shapes, so the centre of
each is what shows; use `pos` to pan the crop and `size` to zoom. If a file is
missing the frame falls back to a gradient placeholder rather than breaking.

Resize photos to roughly 1000px on the long edge first. Phone originals are
several MB each and she'll probably open this on mobile data.

Everything else — restaurants, cinemas, takeaway options, time slots, the taunts
the No button throws at her — lives in `CONFIG` at the top of [app.js](app.js).

## Getting her answers back to you

By default this is a one-way letter: her choices live in her browser tab and
vanish on refresh. Two ways to change that, and you can use both.

### 1. Emailed to you automatically

1. Get a free access key at [web3forms.com](https://web3forms.com).
2. In their dashboard set the form's **Website URL** to your live domain
   (e.g. `your-site.vercel.app`). Not `localhost` — that will 403 in production.
3. In Vercel: **Settings → Environment Variables → Add**, name `WEB3FORMS_KEY`,
   value = the key, ticked for **Production**.
4. Redeploy. Vercel only reads environment variables at build time, so an
   existing deployment will never pick up a newly added variable.

The instant she taps **Confirm our date** you get an email with everything she
picked and her note, and she sees a confirmation on the celebration screen.

**How the key is handled, and why.** Web3Forms' free tier only accepts
submissions from the browser — a server-side call is rejected with *"Use our API
in client side... Pro plan is required"*. So the submission has to happen in the
page. To keep the key out of this repo anyway, [api/formkey.js](api/formkey.js)
serves it at runtime from the Vercel environment variable and the page fetches it
just before submitting.

Be clear about what that does and doesn't buy you:

- The key is **not in this repo** — safe to push to GitHub.
- The key **is visible** to anyone who opens the network tab on the live page.
  Unavoidable on the free tier; it's how Web3Forms is designed.
- The domain lock in step 2 is what actually protects it — a copied key is
  useless from any other origin.

Worst case is someone spamming your inbox and burning the 250/month quota, not
account access. If that happens, delete the key and issue a new one.

### 2. She sends it herself (fallback, zero setup)

If the email fails, a **"Send the details"** button appears on the final screen
and opens her mail app pre-filled. It stays hidden when the email works.

On Windows desktop a `mailto:` link may show an app picker if no default mail
client is set — that's the OS, not the site. On a phone it opens the mail app
directly. To use WhatsApp instead, set `whatsapp` in `personal.js`.

## Run it locally

```bash
npx serve .
```

The `/api` function won't run under `npx serve`, so the email path will always
fail locally and fall back to the share button. That's expected. To exercise the
whole thing, use `npx vercel dev` or just test on the deployed site.

## Deploy to Vercel (free)

```bash
npx vercel --prod
```

Choose **Other** when it asks for a framework. Or drag the folder onto
[vercel.com/new](https://vercel.com/new).

`.vercelignore` exists for a reason: without it Vercel falls back to `.gitignore`
and would strip `personal.js` and your photos out of the deployment. Don't delete it.

## Notes

- Respects `prefers-reduced-motion`, works down to small phones, keyboard focus
  visible throughout.
- The date is locked to a single day — the calendar shows that month with the day
  highlighted and nothing else selectable.

## Performance

The first build looked right but scrolled badly on phones. What changed:

| Problem | Fix |
|---|---|
| 13 elements with `backdrop-filter` (every card) | Down to 1. Cards use a translucent fill — over a soft gradient it reads the same |
| `background-attachment: fixed` on `<body>` | Gradients moved to a fixed `body::after` layer that paints once instead of every scroll frame |
| 19 floating hearts, each with `drop-shadow` | Shadow removed, count capped at 12 (7 on phones), spawning pauses in a background tab |
| `filter: blur()` on the animating hero glow | Removed — the radial gradient is soft enough alone |
| `getBoundingClientRect()` on every `pointermove` | Cached and rAF-throttled, so chasing the No button no longer forces constant layout |
| Countdown rewriting 5 DOM nodes every second | Only writes when a digit actually changes |
| Confetti canvas at 2× device pixel ratio | Capped at 1.5× |

Net: `backdrop-filter` 13 → 1, filtered elements 32 → 13, live animations 26 → 18.
