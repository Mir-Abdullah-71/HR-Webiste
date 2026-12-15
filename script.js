/* ==========================================================================
   Abdullah Imran — HR Portfolio · script.js (vanilla JS, no dependencies)
   ========================================================================== */
(() => {
  'use strict';

  /* ------------------------------------------------------------------
     CONFIG — edit these
     formEndpoint: URL of a form service (e.g. Formspree "https://formspree.io/f/xxxx"
                   or a Netlify/Web3Forms endpoint). Leave empty to use the
                   email-app fallback. See README.md.
     linkedin/github: leave empty until verified; the buttons stay hidden.
  ------------------------------------------------------------------ */
  const CONFIG = {
    email: 'abdullahmran96@gmail.com',
    formEndpoint: '',
    linkedin: '',
    github: ''
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const body = document.body;
  const html = document.documentElement;

  /* 1. Loader ------------------------------------------------------- */
  const loader = $('#loader');
  function finishLoading() {
    if (!body.classList.contains('is-loading')) return;
    loader.classList.add('is-done');
    body.classList.remove('is-loading');
    body.classList.add('loaded');
    window.scrollTo(0, 0);
    setTimeout(() => loader.remove(), 1400);
  }
  (function runLoader() {
    if (history.scrollRestoration) history.scrollRestoration = 'manual';
    if (reduced) { finishLoading(); return; }
    const bar = $('#loaderBar'), count = $('#loaderCount');
    const dur = 1500, t0 = performance.now();
    const tick = now => {
      const t = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - t, 3);
      bar.style.transform = `scaleX(${e})`;
      count.textContent = Math.round(e * 100);
      if (t < 1) requestAnimationFrame(tick); else setTimeout(finishLoading, 250);
    };
    requestAnimationFrame(tick);
    setTimeout(finishLoading, 4000); // safety net
  })();

  /* 2. Header, progress, back-to-top --------------------------------- */
  const header = $('#header'), progress = $('#progress');
  const backtop = $('#backtop'), backtopFg = $('#backtopFg');
  let lastY = 0, ticking = false;
  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const r = max > 0 ? y / max : 0;
    header.classList.toggle('is-scrolled', y > 30);
    if (!body.classList.contains('menu-open')) header.classList.toggle('is-hidden', y > lastY && y > 400);
    progress.style.transform = `scaleX(${r})`;
    backtop.classList.toggle('is-show', y > 700);
    backtopFg.style.strokeDashoffset = String(100 - r * 100);
    updateTimeline();
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  backtop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  /* 3. Mobile nav ---------------------------------------------------- */
  const burger = $('#burger'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) header.classList.remove('is-hidden');
  }
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  window.matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* 4. Smooth anchor scrolling -------------------------------------- */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const t = $(id);
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', id);
    });
  });

  /* 5. Scroll spy ---------------------------------------------------- */
  const spyLinks = $$('[data-spy]');
  const spyMap = new Map(spyLinks.map(l => [l.dataset.spy, l]));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      spyLinks.forEach(l => l.classList.remove('is-active'));
      const l = spyMap.get(en.target.id);
      if (l) l.classList.add('is-active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  // toolkit shares the HR Tools nav item
  spyMap.set('toolkit', spyMap.get('hr-tools'));
  spyMap.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  /* 6. Reveal + counters -------------------------------------------- */
  function countUp(el) {
    const target = parseFloat(el.dataset.count), dec = parseInt(el.dataset.decimals || '0', 10);
    if (reduced) { el.textContent = target.toFixed(dec); return; }
    const t0 = performance.now(), dur = 1500;
    const step = now => {
      const t = Math.min((now - t0) / dur, 1);
      el.textContent = (target * (1 - Math.pow(1 - t, 4))).toFixed(dec);
      if (t < 1) requestAnimationFrame(step); else el.textContent = target.toFixed(dec);
    };
    requestAnimationFrame(step);
  }
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('is-in');
      $$('[data-count]', el).forEach(countUp);
      const i = parseInt(getComputedStyle(el).getPropertyValue('--i') || '0', 10) || 0;
      setTimeout(() => { el.style.transitionDelay = '0s'; }, 1000 + i * 90);
      obs.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* 7. Timeline fill -------------------------------------------------- */
  const tl = $('#timeline'), tlFill = $('#tlFill');
  function updateTimeline() {
    if (!tl) return;
    const r = tl.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(Math.max((vh * 0.6 - r.top) / r.height, 0), 1);
    tlFill.style.transform = `scaleY(${reduced ? 1 : p})`;
  }

  /* 8. Cursor (desktop only) ----------------------------------------- */
  if (canHover && !reduced) {
    html.classList.add('has-cursor');
    const dot = $('#cursorDot'), ring = $('#cursorRing');
    let mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px, ${my}px)`; }, { passive: true });
    (function loop() { rx += (mx - rx) * .17; ry += (my - ry) * .17; ring.style.transform = `translate(${rx}px, ${ry}px)`; requestAnimationFrame(loop); })();
    const sel = 'a, button, .tile, .xcard, .wcard, input, textarea';
    document.addEventListener('mouseover', e => { if (e.target.closest(sel)) ring.classList.add('is-hover'); });
    document.addEventListener('mouseout', e => { if (e.target.closest(sel)) ring.classList.remove('is-hover'); });
    document.addEventListener('mouseleave', () => { dot.style.opacity = 0; ring.style.opacity = 0; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = 1; ring.style.opacity = 1; });
  }

  /* 9. Magnetic buttons ---------------------------------------------- */
  if (canHover && !reduced) {
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--bx', `${(e.clientX - (r.left + r.width / 2)) * .3}px`);
        el.style.setProperty('--by', `${(e.clientY - (r.top + r.height / 2)) * .3}px`);
      });
      el.addEventListener('mouseleave', () => { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); });
    });
  }

  /* 10. Expertise cards (expand / collapse + spotlight) --------------- */
  const xcards = $$('.xcard');
  xcards.forEach(card => {
    const btn = $('.xtoggle', card);
    btn.addEventListener('click', () => {
      const open = !card.classList.contains('is-open');
      card.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    if (canHover) card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* 11. PeoplePulse AI demo ------------------------------------------- */
  const SCENARIOS = [
    [
      { t: 'u', text: 'Where can I find the onboarding checklist?' },
      { t: 'b', text: 'Your onboarding checklist is part of the HR onboarding guide. It covers documents, access setup and induction steps.', src: 'Source: HR Onboarding Guide' }
    ],
    [
      { t: 'u', text: 'Can I carry my leave over to next year?' },
      { t: 'b', esc: true, text: "I couldn't find this in the current HR policy documents, so I won't guess. I've passed your question to the HR team and they'll reply to you directly.", src: 'Escalated to HR' }
    ]
  ];
  const chatBody = $('#chatBody');
  let chatToken = 0;
  function addMsg(m) {
    const d = document.createElement('div');
    d.className = `msg msg--${m.t}${m.esc ? ' msg--esc' : ''}`;
    d.append(document.createTextNode(m.text));
    if (m.src) {
      const s = document.createElement('small');
      const ic = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      ic.setAttribute('class', 'icon');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', m.esc ? '#i-alert' : '#i-file-check');
      ic.appendChild(use);
      s.append(ic, document.createTextNode(m.src));
      d.appendChild(s);
    }
    chatBody.appendChild(d);
  }
  function typing() {
    const t = document.createElement('div');
    t.className = 'typing';
    t.innerHTML = '<i></i><i></i><i></i>';
    chatBody.appendChild(t);
    return t;
  }
  function playScenario(i) {
    const token = ++chatToken;
    chatBody.innerHTML = '';
    const msgs = SCENARIOS[i];
    if (reduced) { msgs.forEach(addMsg); return; }
    addMsg(msgs[0]);
    const t = typing();
    setTimeout(() => {
      if (token !== chatToken) return;
      t.remove();
      addMsg(msgs[1]);
    }, 1100);
  }
  $$('.chat__tabs button').forEach(b => b.addEventListener('click', () => {
    $$('.chat__tabs button').forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
    playScenario(Number(b.dataset.scn));
  }));
  // play when the card scrolls into view
  const chatIO = new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { playScenario(0); o.disconnect(); } }, { threshold: .35 });
  chatIO.observe($('.chat'));

  /* 12. Contact ------------------------------------------------------- */
  const setSocial = (id, url) => { const a = document.getElementById(id); if (a && url) { a.href = url; a.hidden = false; } };
  setSocial('linkedinLink', CONFIG.linkedin);
  setSocial('githubLink', CONFIG.github);

  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
  }

  const copyBtn = $('#copyEmail');
  const copyIcon = '<svg class="icon"><use href="#i-copy"/></svg>';
  copyBtn.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(CONFIG.email);
      else {
        const ta = document.createElement('textarea');
        ta.value = CONFIG.email; ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      copyBtn.classList.add('is-copied');
      copyBtn.innerHTML = '<svg class="icon"><use href="#i-check"/></svg>';
      toast('Email address copied');
      setTimeout(() => { copyBtn.classList.remove('is-copied'); copyBtn.innerHTML = copyIcon; }, 1800);
    } catch (_) { toast('Could not copy. Please select the address manually.'); }
  });

  const form = $('#contactForm'), note = $('#formNote'), submitBtn = $('#submitBtn');
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function validate(input) {
    const wrap = input.closest('.field'), err = $('.field__err', wrap);
    const v = input.value.trim();
    let msg = '';
    if (!v) msg = 'This field is required.';
    else if (input.type === 'email' && !emailRe.test(v)) msg = 'Please enter a valid email address.';
    else if (input.name === 'message' && v.length < 10) msg = 'Please write at least 10 characters.';
    wrap.classList.toggle('has-error', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    err.textContent = msg;
    return !msg;
  }
  const fields = $$('input[required], textarea[required]', form);
  fields.forEach(f => {
    f.addEventListener('blur', () => { if (f.value) validate(f); });
    f.addEventListener('input', () => { if (f.closest('.field').classList.contains('has-error')) validate(f); });
  });

  function setNote(text, cls) { note.className = `form__note ${cls || ''}`; note.textContent = text; }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if ($('#gotcha').value) return; // bot
    const ok = fields.map(validate);
    if (ok.includes(false)) {
      setNote('Please fix the highlighted fields.', 'is-err');
      fields.find(f => f.getAttribute('aria-invalid') === 'true').focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    delete data._gotcha;

    if (CONFIG.formEndpoint) {
      submitBtn.disabled = true;
      setNote('Sending…');
      try {
        const res = await fetch(CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        setNote("Thank you — your message has been sent. I'll reply as soon as I can.", 'is-ok');
        toast('Message sent');
      } catch (_) {
        setNote(`Sorry, your message could not be sent. Please email ${CONFIG.email} directly.`, 'is-err');
      } finally { submitBtn.disabled = false; }
      return;
    }

    // No backend configured: be honest. Open the visitor's email app with a prefilled draft.
    const bodyText = `${data.message}\n\n—\n${data.name}\n${data.email}`;
    const href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(bodyText)}`;
    setNote('Your email app should open with a draft. Your message is not sent until you press send there. If nothing opens, email me at ' + CONFIG.email + '.', 'is-ok');
    window.location.href = href;
  });

  /* 13. Footer year --------------------------------------------------- */
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  onScroll();
})();
