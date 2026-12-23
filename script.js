/* Abdullah Imran — portfolio (vanilla JS, no dependencies) */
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

  /* Mobile menu */
  const burger = $('#burger'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.textContent = open ? 'Close' : 'Menu';
  }
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* Highlight the current section in the menu */
  const links = new Map($$('[data-spy]').map(l => [l.dataset.spy, l]));
  links.set('toolkit', links.get('hr-tools'));
  const spy = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(l => l.classList.remove('is-active'));
    links.get(en.target.id).classList.add('is-active');
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => spy.observe(document.getElementById(id)));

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
      s.textContent = m.src;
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
  copyBtn.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(CONFIG.email);
      else {
        const ta = document.createElement('textarea');
        ta.value = CONFIG.email; ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      copyBtn.textContent = 'Copied';
      toast('Email address copied');
      setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1800);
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

  $('#year').textContent = new Date().getFullYear();
})();
