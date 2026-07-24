/* ============================================================
   Ask for a date — all the moving parts.
   Everything you'd want to personalise lives in CONFIG below.
   ============================================================ */

/* Anything identifying — her name, your initials, your email, the photos —
   lives in personal.js, which is git-ignored. Copy personal.example.js to
   personal.js and fill it in. Without it the page still runs, just neutrally. */

const DEFAULTS = {
  herName: 'my love',
  initials: { me: 'A', her: 'B' },   // shown inside the big heart at the end
  theDate: '2026-07-24',             // the only date on offer
  notifyEmail: '',
  whatsapp: '',                      // e.g. '447700900123' — country code, no + or spaces
  memories: [
    { src: '', caption: 'Our first smile ❤️',         tint: ['#FFD3E0', '#FFB3C7'], ph: '💕' },
    { src: '', caption: 'Our favourite moment ✨',     tint: ['#FFE3CF', '#FFC4A8'], ph: '🌙' },
    { src: '', caption: 'More memories coming soon…',  tint: ['#F3D9FF', '#D9C4FF'], ph: '📸' }
  ]
};

const CONFIG = {
  ...DEFAULTS,
  ...(window.PERSONAL || {}),

  activities: [
    { id: 'dinner', emoji: '🍽️', name: 'Dinner',              sub: 'Somewhere good, no rushing' },
    { id: 'movie',  emoji: '🎬', name: 'Movie',                sub: 'Big screen, small popcorn' },
    { id: 'both',   emoji: '🥂', name: 'Dinner + Movie',       sub: 'The full evening' },
    { id: 'home',   emoji: '🏡', name: 'Movie night at home',  sub: 'Blanket, sofa, order in' }
  ],

  restaurants: [
    { emoji: '🍸', name: 'Permit Room by Dishoom', sub: 'Bombay, with cocktails',   url: 'https://www.permitroom.co.uk/locations/oxford/' },
    { emoji: '🍜', name: 'Pho',                    sub: 'Vietnamese, warm and easy', url: 'https://www.phocafe.co.uk/locations/oxford/' },
    { emoji: '🌶️', name: 'Mowgli',                 sub: 'Indian street food',        url: 'https://mowglistreetfood.com/' },
    { emoji: '🍥', name: 'Wagamama',               sub: 'Ramen, always a yes',       url: 'https://www.wagamama.com/restaurants/oxford/oxford' },
    { emoji: '🥥', name: 'Banana Tree',            sub: 'Southeast Asian',           url: 'https://bananatree.co.uk/' },
    { emoji: '🍛', name: 'Namaste Village',        sub: 'Proper home-style Indian',  url: 'https://namastevillage.co.uk/restaurants/oxford/' }
  ],

  cinemas: [
    { emoji: '🎟️', name: 'The Odyssey', sub: 'You pick the film, I buy the tickets' }
  ],

  takeaway: [
    { emoji: '🍕', name: 'Pizza' }, { emoji: '🍛', name: 'Curry' },
    { emoji: '🍜', name: 'Noodles' }, { emoji: '🍣', name: 'Sushi' },
    { emoji: '🍔', name: 'Burgers' }, { emoji: '🤍', name: 'You decide' }
  ],

  times: ['7:30 PM', '7:45 PM', '8:00 PM', '8:15 PM', '8:30 PM'],

  // Save the three photos into a /photos folder next to index.html with these
  // exact names. Until they exist, the gradient placeholders show instead.
  taunts: [
    'Nope.', 'Not today.', 'Try again 🙈', 'Too slow!', 'That button is shy.',
    'It moved. Weird.', 'Still no.', 'You cannot catch me.', 'Physically impossible.',
    'The button has feelings too.', 'Ok now you\'re just teasing me.'
  ]
};

/* ============================================================
   Little helpers
   ============================================================ */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  activity: null, restaurant: null, cinema: null, takeaway: null,
  date: null, time: null, message: ''
};

/* Drop her name into the copy. Elements marked data-tpl carry a {her} token. */
(function personalise() {
  const name = String(CONFIG.herName || DEFAULTS.herName)
    .replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
  $$('[data-tpl]').forEach(el => { el.innerHTML = el.innerHTML.replace(/\{her\}/g, name); });
})();

/* ============================================================
   Floating hearts
   ============================================================ */
(function hearts() {
  if (reduced) return;
  const wrap = $('#hearts');
  const glyphs = ['❤️', '💕', '💗', '🤍', '✨', '💫'];
  // Phones get fewer. Every heart is a composited layer; a dozen is plenty
  // to read as "floating" and cheap enough not to cost frames.
  const CAP = innerWidth < 700 ? 7 : 12;
  const GAP = innerWidth < 700 ? 2600 : 1900;

  const make = () => {
    if (document.hidden || wrap.childElementCount >= CAP) return;
    const el = document.createElement('span');
    el.className = 'float';
    el.textContent = glyphs[(Math.random() * glyphs.length) | 0];
    el.style.left = rand(0, 100) + 'vw';
    el.style.setProperty('--s', rand(12, 30).toFixed(0) + 'px');
    el.style.setProperty('--t', rand(13, 26).toFixed(1) + 's');
    el.style.setProperty('--x', rand(-90, 90).toFixed(0) + 'px');
    el.style.setProperty('--r', rand(-40, 40).toFixed(0) + 'deg');
    el.style.setProperty('--o', rand(.25, .65).toFixed(2));
    el.style.setProperty('--delay', '0s');
    el.addEventListener('animationiteration', () => el.remove(), { once: true });
    wrap.appendChild(el);
  };

  for (let i = 0; i < CAP; i++) setTimeout(make, i * 1100);
  setInterval(make, GAP);
})();

/* ============================================================
   Canvas: confetti, hearts, fireworks
   ============================================================ */
const FX = (() => {
  const cv = $('#fx'), ctx = cv.getContext('2d');
  let parts = [], raf = null, dpr = 1;

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);   // confetti doesn't need retina
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size(); addEventListener('resize', size);

  const PALETTE = ['#F0789E', '#C81E4A', '#FF9BB6', '#F7D9C4', '#FFFFFF', '#FFC2D4'];

  function spawn(x, y, n, opts = {}) {
    const { spread = Math.PI * 2, power = 9, gravity = .16, hearts = .35, angle = -Math.PI / 2 } = opts;
    for (let i = 0; i < n; i++) {
      const a = angle + rand(-spread / 2, spread / 2);
      const v = rand(power * .35, power);
      parts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        g: gravity, life: 1, decay: rand(.006, .014),
        size: rand(5, 11), rot: rand(0, 6.28), vr: rand(-.2, .2),
        color: PALETTE[(Math.random() * PALETTE.length) | 0],
        heart: Math.random() < hearts
      });
    }
    start();
  }

  function tick() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += p.g; p.vx *= .992; p.vy *= .992;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= p.decay;
      if (p.life <= 0 || p.y > innerHeight + 60) { parts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      if (p.heart) {
        const s = p.size * 1.7;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, s * .32);
        ctx.bezierCurveTo(s * .52, -s * .2, s * .34, -s * .62, 0, -s * .28);
        ctx.bezierCurveTo(-s * .34, -s * .62, -s * .52, -s * .2, 0, s * .32);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      ctx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(tick);
    else { cancelAnimationFrame(raf); raf = null; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function start() { if (!raf) raf = requestAnimationFrame(tick); }

  return {
    burst(x, y, n = 60) { if (reduced) return; spawn(x, y, n, { spread: Math.PI * 2, power: 11 }); },
    fromElement(el, n = 70) {
      if (reduced || !el) return;
      const r = el.getBoundingClientRect();
      spawn(r.left + r.width / 2, r.top + r.height / 2, n, { spread: Math.PI * 2, power: 12 });
    },
    cannons(n = 90) {
      if (reduced) return;
      spawn(0, innerHeight * .9, n, { angle: -Math.PI / 3.2, spread: .8, power: 24, gravity: .22 });
      spawn(innerWidth, innerHeight * .9, n, { angle: -Math.PI + Math.PI / 3.2, spread: .8, power: 24, gravity: .22 });
    },
    fireworks(duration = 6000) {
      if (reduced) return;
      const end = Date.now() + duration;
      (function loop() {
        spawn(rand(innerWidth * .12, innerWidth * .88), rand(innerHeight * .12, innerHeight * .55),
              50, { spread: Math.PI * 2, power: 13, gravity: .1, hearts: .3 });
        if (Date.now() < end) setTimeout(loop, rand(380, 750));
      })();
    }
  };
})();

/* ============================================================
   Music — synthesised, so there is no file to load and
   nothing to go stale. Soft arpeggio in F major.
   ============================================================ */
const Music = (() => {
  let ctx, master, timer, on = false, chordIdx = 0, next = 0;
  const N = f => f;
  const CHORDS = [
    [174.61, 220.00, 261.63, 349.23], // F
    [130.81, 196.00, 261.63, 329.63], // C
    [146.83, 220.00, 293.66, 349.23], // Dm
    [116.54, 174.61, 233.08, 293.66]  // Bb
  ];

  function voice(freq, t, dur, gain, type = 'sine') {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = N(freq);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + .08);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + .1);
  }

  function schedule() {
    const now = ctx.currentTime;
    while (next < now + 1.2) {
      const chord = CHORDS[chordIdx % CHORDS.length];
      const bar = 3.6, step = bar / 8;
      chord.forEach(f => voice(f / 2, next, bar * 1.05, .035, 'triangle')); // pad
      for (let i = 0; i < 8; i++) {                                        // arpeggio
        const f = chord[[0, 2, 1, 3, 2, 1, 3, 2][i]] * 2;
        voice(f, next + i * step, step * 2.4, .05, 'sine');
      }
      voice(chord[0] * 4, next + step * 6, step * 3, .022, 'sine');        // sparkle
      next += bar; chordIdx++;
    }
  }

  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 2600;
    master.connect(lp); lp.connect(ctx.destination);
    next = ctx.currentTime + .1;
  }

  return {
    get on() { return on; },
    toggle() { on ? this.stop() : this.play(); return on; },
    play() {
      if (!ctx) init();
      ctx.resume();
      on = true;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(.85, ctx.currentTime + 1.4);
      schedule();
      timer = setInterval(schedule, 500);
    },
    stop() {
      if (!ctx) return;
      on = false;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + .6);
      clearInterval(timer);
    }
  };
})();

const musicBtn = $('#music');
function paintMusic() {
  musicBtn.setAttribute('aria-pressed', String(Music.on));
  $('.music__label', musicBtn).textContent = Music.on ? 'Music on' : 'Music off';
  musicBtn.title = Music.on ? 'Mute' : 'Play music';
}
musicBtn.addEventListener('click', () => { Music.toggle(); paintMusic(); });

/* ============================================================
   The "No" button, which cannot be caught
   ============================================================ */
(function runaway() {
  const no = $('#no'), taunt = $('#taunt');
  const HOP = { min: 55, max: 105 };   // how far one hop travels
  const LEASH = 190;                   // never wander further than this from home
  let loose = false, dodges = 0, home = null, measure = null;

  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

  function flee() {
    const w = no.offsetWidth, h = no.offsetHeight, pad = 12;
    if (!loose) {
      const r = no.getBoundingClientRect();
      // The hero button row keeps a transform after its reveal animation, which
      // would make it the containing block for position:fixed. Escape to <body>.
      document.body.appendChild(no);
      no.classList.add('loose');
      no.style.left = r.left + 'px';
      no.style.top = r.top + 'px';
      no.style.width = w + 'px';
      home = { x: r.left, y: r.top };
      loose = true;
    }

    const maxX = Math.max(pad, innerWidth - w - pad);
    const maxY = Math.max(pad, innerHeight - h - pad);
    const cur = { x: parseFloat(no.style.left) || 0, y: parseFloat(no.style.top) || 0 };
    const leash = Math.min(LEASH, innerWidth * .34, innerHeight * .28);

    let x = cur.x, y = cur.y;
    for (let tries = 0; tries < 14; tries++) {
      const a = rand(0, Math.PI * 2), d = rand(HOP.min, HOP.max);
      const nx = clamp(cur.x + Math.cos(a) * d, pad, maxX);
      const ny = clamp(cur.y + Math.sin(a) * d, pad, maxY);
      x = nx; y = ny;
      // stay on the leash, and actually move somewhere new
      if (Math.hypot(x - home.x, y - home.y) <= leash && Math.hypot(x - cur.x, y - cur.y) > HOP.min * .7) break;
    }
    // if the leash snapped (window resize, corner), spring back toward home
    if (Math.hypot(x - home.x, y - home.y) > leash) {
      x = clamp(home.x + rand(-leash * .5, leash * .5), pad, maxX);
      y = clamp(home.y + rand(-leash * .5, leash * .5), pad, maxY);
    }

    no.style.left = x + 'px';
    no.style.top = y + 'px';
    no.style.transform = `rotate(${rand(-9, 9).toFixed(1)}deg)`;
    no.animate(
      [{ transform: `${no.style.transform} translateY(0)` },
       { transform: `${no.style.transform} translateY(-13px)`, offset: .45 },
       { transform: `${no.style.transform} translateY(0)` }],
      { duration: 340, easing: 'cubic-bezier(.34,1.4,.64,1)' }
    );

    if (measure) measure();

    dodges++;
    if (dodges > 1 && dodges % 2 === 0) taunt.textContent = CONFIG.taunts[(dodges / 2 - 1) % CONFIG.taunts.length];
  }

  ['mouseenter', 'pointerenter', 'pointerdown', 'touchstart', 'focus'].forEach(ev =>
    no.addEventListener(ev, e => { e.preventDefault(); flee(); }, { passive: false }));

  no.addEventListener('click', e => { e.preventDefault(); flee(); });

  // Hop away before the cursor lands on it. The box is cached and the check is
  // rAF-throttled — reading getBoundingClientRect on every pointermove forced a
  // layout recalculation hundreds of times a second.
  let box = null, queued = false, px = 0, py = 0;
  const remeasure = () => { const r = no.getBoundingClientRect(); box = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width }; };

  addEventListener('pointermove', e => {
    px = e.clientX; py = e.clientY;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (!box) remeasure();
      const reach = (loose ? 82 : 58) + box.w / 2;
      if (Math.hypot(px - box.cx, py - box.cy) < reach) flee();
    });
  }, { passive: true });

  addEventListener('scroll', () => { if (!loose) box = null; }, { passive: true });
  measure = remeasure;   // flee() refreshes the cache after each hop

  addEventListener('resize', () => {
    if (!loose) return;
    home = { x: clamp(home.x, 12, Math.max(12, innerWidth - no.offsetWidth - 12)),
             y: clamp(home.y, 12, Math.max(12, innerHeight - no.offsetHeight - 12)) };
    flee();
  });
})();

/* ============================================================
   Yes → open the journey
   ============================================================ */
$('#yes').addEventListener('click', e => {
  FX.fromElement(e.currentTarget, 90);
  FX.cannons(70);
  if (!Music.on) { Music.play(); paintMusic(); }

  const journey = $('#journey');
  journey.hidden = false;
  observeSections();
  setTimeout(() => $('#planner').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), 420);
  $('#yes').disabled = true;
  $('#no').style.display = 'none';
  $('#taunt').textContent = 'Good choice ❤️';
});

/* ============================================================
   Option groups
   ============================================================ */
function chip(item, { link = false } = {}) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'opt'; b.setAttribute('role', 'radio');
  b.setAttribute('aria-checked', 'false');
  b.innerHTML = `<span class="opt__emoji" aria-hidden="true">${item.emoji}</span>
    <span class="opt__text"><span class="opt__name"></span>${item.sub ? '<span class="opt__sub"></span>' : ''}</span>`;
  $('.opt__name', b).textContent = item.name;
  if (item.sub) $('.opt__sub', b).textContent = item.sub;
  if (link && item.url) {
    const a = document.createElement('a');
    a.className = 'opt__link'; a.href = item.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.textContent = '↗'; a.setAttribute('aria-label', `Open ${item.name} website`);
    a.addEventListener('click', ev => ev.stopPropagation());
    b.appendChild(a);
  }
  return b;
}

function group(mountSel, items, key, opts = {}) {
  const mount = $(mountSel);
  mount.innerHTML = '';
  items.forEach(item => {
    const b = chip(item, opts);
    b.addEventListener('click', () => {
      $$('.opt', mount).forEach(o => o.setAttribute('aria-checked', 'false'));
      b.setAttribute('aria-checked', 'true');
      state[key] = item.name;
      FX.fromElement(b, 18);
      if (opts.onPick) opts.onPick(item);
      sync();
    });
    mount.appendChild(b);
  });
}

group('#activity', CONFIG.activities, 'activity', {
  onPick(item) {
    const food = item.id === 'dinner' || item.id === 'both';
    const film = item.id === 'movie' || item.id === 'both';
    const home = item.id === 'home';
    toggleCard('#card-food', food);
    toggleCard('#card-cinema', film);
    toggleCard('#card-takeaway', home);
    if (!food) state.restaurant = null;
    if (!film) state.cinema = null;
    if (!home) state.takeaway = null;
  }
});
group('#restaurants', CONFIG.restaurants, 'restaurant', { link: true });
group('#cinemas', CONFIG.cinemas, 'cinema');
group('#takeaway', CONFIG.takeaway, 'takeaway');

function toggleCard(sel, show) {
  const el = $(sel);
  if (show === !el.hidden) return;
  if (show) {
    el.hidden = false;
    el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
      { duration: reduced ? 1 : 520, easing: 'cubic-bezier(.22,1,.36,1)' });
  } else {
    el.hidden = true;
    $$('.opt', el).forEach(o => o.setAttribute('aria-checked', 'false'));
  }
}

/* ---------- times ---------- */
(function times() {
  const mount = $('#times');
  CONFIG.times.forEach(t => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'opt opt--time'; b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', 'false'); b.textContent = t;
    b.addEventListener('click', () => {
      $$('.opt', mount).forEach(o => o.setAttribute('aria-checked', 'false'));
      b.setAttribute('aria-checked', 'true');
      state.time = t; FX.fromElement(b, 14); sync();
    });
    mount.appendChild(b);
  });
})();

/* ============================================================
   Calendar
   ============================================================ */
const Cal = (() => {
  const grid = $('#cal-grid'), label = $('#cal-month');
  const [dy, dm, dd] = CONFIG.theDate.split('-').map(Number);
  const theDay = new Date(dy, dm - 1, dd);
  const view = new Date(dy, dm - 1, 1);

  label.textContent = view.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  const lead = (view.getDay() + 6) % 7;                          // Monday-first
  const days = new Date(dy, dm, 0).getDate();

  for (let i = 0; i < lead; i++) {
    const s = document.createElement('span'); s.className = 'day day--out'; grid.appendChild(s);
  }
  for (let d = 1; d <= days; d++) {
    const cell = document.createElement('span');
    cell.className = 'day'; cell.textContent = d; cell.setAttribute('role', 'gridcell');
    if (d === dd) {
      cell.classList.add('day--today');
      cell.setAttribute('aria-selected', 'true');
      cell.setAttribute('aria-label', theDay.toLocaleDateString('en-GB',
        { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' — our date');
    } else {
      cell.classList.add('day--past');
    }
    grid.appendChild(cell);
  }

  state.date = theDay;
  return { day: theDay };
})();

/* ============================================================
   Message
   ============================================================ */
$('#message').addEventListener('input', e => {
  state.message = e.target.value.trim();
  $('#count').textContent = e.target.value.length;
  sync();
});

/* ============================================================
   Memories
   ============================================================ */
(function gallery() {
  const mount = $('#gallery');
  CONFIG.memories.forEach((m, i) => {
    const fig = document.createElement('figure');
    fig.className = 'frame';
    fig.style.animation = reduced ? '' : `up .9s cubic-bezier(.22,1,.36,1) ${.1 * i}s both`;
    const pic = document.createElement('div');
    pic.className = 'frame__pic';

    // Show the placeholder until the real photo is confirmed to load, so a
    // missing file degrades to something pretty instead of an empty heart.
    pic.style.background = `linear-gradient(140deg, ${m.tint[0]}, ${m.tint[1]})`;
    pic.innerHTML = `<span class="frame__ph" aria-hidden="true">${m.ph}</span>`;
    if (m.src) {
      const probe = new Image();
      probe.onload = () => {
        pic.innerHTML = '';
        pic.style.background = '';
        pic.style.backgroundImage = `url("${m.src}")`;
        pic.style.backgroundPosition = m.pos || 'center';
        pic.style.backgroundSize = m.size || 'cover';
      };
      probe.src = m.src;
    }
    const cap = document.createElement('figcaption');
    cap.className = 'frame__cap'; cap.textContent = m.caption;
    fig.append(pic, cap);
    mount.appendChild(fig);
  });
})();

/* ============================================================
   Love meter
   ============================================================ */
const Meter = (() => {
  let ran = false;
  const steps = [
    ['activity', 'What we\'re doing'],
    ['venue',    'Where we\'re going'],
    ['time',     'The time'],
    ['message',  'A note from you']
  ];
  const list = $('#meter-list');
  steps.forEach(([id, text]) => {
    const li = document.createElement('li'); li.dataset.id = id; li.textContent = text;
    list.appendChild(li);
  });

  function checklist() {
    const done = {
      activity: !!state.activity,
      venue: venueDone(),
      time: !!state.time,
      message: state.message.length > 0
    };
    $$('li', list).forEach(li => li.classList.toggle('on', !!done[li.dataset.id]));
  }

  function run() {
    if (ran) return; ran = true;
    const fill = $('#meter-fill'), bar = $('#meter-bar'), pct = $('#meter-pct'), status = $('#meter-status');
    fill.style.height = '100%'; bar.style.width = '100%';
    let v = 0;
    const t = setInterval(() => {
      v += Math.max(1, Math.round((99 - v) / 8));
      if (v >= 99) {
        v = 99; clearInterval(t);
        pct.textContent = '99%';
        status.textContent = 'Hold on…';
        setTimeout(() => {
          pct.textContent = '100%';
          status.textContent = '100%. Obviously.';
          FX.fromElement($('.meter__heart'), 70);
        }, 700);
      }
      pct.textContent = v + '%';
    }, 26);
    status.textContent = 'Running the numbers…';
  }

  return { run, checklist };
})();

/* ============================================================
   Countdown
   ============================================================ */
const Countdown = (() => {
  const el = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') }, when = $('#cd-when');
  const pad = n => String(Math.max(0, n)).padStart(2, '0');

  function target() {
    if (!state.date) return null;
    const t = new Date(state.date);
    const time = state.time || CONFIG.times[0];
    const [hm, ap] = time.split(' ');
    let [hh, mm] = hm.split(':').map(Number);
    if (ap === 'PM' && hh !== 12) hh += 12;
    if (ap === 'AM' && hh === 12) hh = 0;
    t.setHours(hh, mm, 0, 0);
    return t;
  }

  const set = (node, v) => { if (node.textContent !== v) node.textContent = v; };

  function tick() {
    const t = target();
    if (!t) return;
    const diff = t - Date.now();

    if (diff <= 0) {
      Object.values(el).forEach(e => set(e, '00'));
      set(when, 'It\'s today. It\'s now. I\'m already smiling.');
      return;
    }
    set(when, t.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      + ' at ' + (state.time || CONFIG.times[0]));

    const s = Math.floor(diff / 1000);
    set(el.d, pad(Math.floor(s / 86400)));
    set(el.h, pad(Math.floor(s % 86400 / 3600)));
    set(el.m, pad(Math.floor(s % 3600 / 60)));
    set(el.s, pad(s % 60));
  }

  setInterval(tick, 1000);
  return { tick };
})();

/* ============================================================
   Summary + gating
   ============================================================ */
function venueDone() {
  if (!state.activity) return false;
  const a = CONFIG.activities.find(x => x.name === state.activity);
  if (!a) return false;
  if (a.id === 'dinner') return !!state.restaurant;
  if (a.id === 'movie') return !!state.cinema;
  if (a.id === 'both') return !!state.restaurant && !!state.cinema;
  if (a.id === 'home') return !!state.takeaway;
  return false;
}

function rows() {
  const a = CONFIG.activities.find(x => x.name === state.activity);
  const out = [['Plan', state.activity]];
  if (a && (a.id === 'dinner' || a.id === 'both')) out.push(['Table', state.restaurant]);
  if (a && (a.id === 'movie' || a.id === 'both')) out.push(['Screen', state.cinema]);
  if (a && a.id === 'home') out.push(['Ordering', state.takeaway]);
  out.push(['Date', state.date ? state.date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }) : null]);
  out.push(['Time', state.time]);
  if (state.message) out.push(['Her note', state.message]);
  return out;
}

function sync() {
  const mount = $('#summary');
  mount.innerHTML = '';
  rows().forEach(([k, v]) => {
    const li = document.createElement('li');
    if (!v) li.className = 'pending';
    const s = document.createElement('span'); s.textContent = k;
    const b = document.createElement('b'); b.textContent = v || 'not yet';
    li.append(s, b); mount.appendChild(li);
  });

  const ready = !!state.activity && venueDone() && !!state.time;
  const btn = $('#confirm-btn');
  btn.disabled = !ready;
  $('#confirm-hint').textContent = ready
    ? 'Everything\'s set. One tap and it\'s real.'
    : 'Finish the plan above and this button lights up.';

  Meter.checklist();
  Countdown.tick();
}

$('#confirm-btn').disabled = true;
sync();

/* ============================================================
   Scroll reveals
   ============================================================ */
function observeSections() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      if (en.target.id === 'meter') Meter.run();
      io.unobserve(en.target);
    });
  }, { threshold: .18 });
  $$('.section').forEach(s => io.observe(s));
}

/* ============================================================
   Finale
   ============================================================ */
function plainText() {
  return rows().filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
}

/* Emails her answers to you. The key comes from /api/formkey (a Vercel env var)
   rather than living in this file, but the submission itself has to happen here
   in the browser — Web3Forms rejects server-side calls on the free plan.
   Fire-and-forget: the celebration never waits on the network. */
async function deliver() {
  const sent = $('#sent'), share = $('#share');

  sent.hidden = false;
  sent.textContent = 'Telling Amey…';
  try {
    const keyRes = await fetch('/api/formkey');
    const { key } = await keyRes.json();
    if (!key) throw new Error('no key');

    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: key,
        subject: `${CONFIG.herName} said YES ❤️`,
        from_name: 'The date planner',
        botcheck: '',
        'Said yes at': new Date().toLocaleString('en-GB'),
        ...Object.fromEntries(rows().filter(([, v]) => v))
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) throw new Error('not delivered');
    // It went through — no need to ask her to do anything else.
    sent.textContent = 'Amey knows ❤️';
    sent.classList.add('sent--ok');
  } catch {
    // Local preview, or the key isn't configured. Give her the manual route.
    sent.textContent = 'One more tap to send it to him ↓';
    sent.classList.add('sent--warn');
    share.hidden = false;
  }
}

$('#share').addEventListener('click', async e => {
  const body = `I said yes ❤️\n\n${plainText()}`;

  if (CONFIG.whatsapp) {
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(body)}`, '_blank', 'noopener');
    return;
  }
  if (CONFIG.notifyEmail) {
    window.open(`mailto:${CONFIG.notifyEmail}?subject=${encodeURIComponent('I said yes ❤️')}&body=${encodeURIComponent(body)}`, '_blank', 'noopener');
    return;
  }
  // Nothing configured — put it on the clipboard so it isn't a dead end.
  try {
    await navigator.clipboard.writeText(body);
    e.currentTarget.textContent = '📋 Copied — paste it to him';
  } catch {
    e.currentTarget.textContent = 'Screenshot this page ❤️';
  }
});

$('#confirm-btn').addEventListener('click', () => {
  const fin = $('#finale');
  $('#ini-me').textContent = CONFIG.initials.me;
  $('#ini-her').textContent = CONFIG.initials.her;

  const ticket = $('#ticket');
  ticket.innerHTML = '';
  rows().forEach(([k, v]) => {
    if (!v) return;
    const li = document.createElement('li');
    const s = document.createElement('span'); s.textContent = k;
    const b = document.createElement('b'); b.textContent = v;
    li.append(s, b); ticket.appendChild(li);
  });

  fin.hidden = false;
  document.body.style.overflow = 'hidden';
  if (!Music.on) { Music.play(); paintMusic(); }
  FX.cannons(120);
  setTimeout(() => FX.fireworks(7000), 400);
  deliver();
});

$('#cant-wait').addEventListener('click', e => {
  FX.fromElement(e.currentTarget, 120);
  FX.cannons(100);
  FX.fireworks(4000);
  const soon = $('#soon');
  soon.hidden = false;
  e.currentTarget.textContent = 'Me neither ❤️';
  soon.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
});
