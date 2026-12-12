/* ===== Edit your contact details here ===== */
const CONFIG = {
  whatsapp: '919743140915',      // with country code, no +
  instagram: 'official_hifzu',    // Instagram username (leave '' to hide)
  email: ''                       // e.g. 'you@example.com' (leave '' to hide)
};

(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  $('#yr').textContent = new Date().getFullYear();

  /* ---- contact links from CONFIG ---- */
  const wa = $('[data-link="whatsapp"]'); wa.href = `https://wa.me/${CONFIG.whatsapp}`;
  const ig = $('[data-link="instagram"]');
  if (CONFIG.instagram) { ig.href = `https://instagram.com/${CONFIG.instagram}`; $('[data-handle]').textContent = '@' + CONFIG.instagram; } else ig.hidden = true;
  const em = $('[data-link="email"]');
  if (CONFIG.email) { em.href = `mailto:${CONFIG.email}`; $('[data-email]').textContent = CONFIG.email; } else em.hidden = true;
  $('#ctLinks').style.gridTemplateColumns = innerWidth > 860 ? `repeat(${$$('#ctLinks a:not([hidden])').length},1fr)` : '';

  /* ---- split words for reveal ---- */
  $$('.reveal-words').forEach(el => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement('span'); w.className = 'w';
          const inner = document.createElement('span'); inner.textContent = part; w.append(inner); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
    $$('.w > span', el).forEach((s, i) => s.style.transitionDelay = i * 45 + 'ms');
  });

  /* ---- nav, progress, steps line ---- */
  const nav = $('#nav'), steps = $('#steps');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 30);
    nav.classList.toggle('hide', y > 500 && y > lastY && menu.hidden);
    lastY = y;
    if (steps) {
      const r = steps.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height));
      steps.style.setProperty('--p', p.toFixed(3));
      $$('.step', steps).forEach((s, i, all) => s.classList.toggle('lit', p >= (i + 0.2) / all.length));
    }
  };

  /* ---- mobile menu ---- */
  const menu = $('#mobileMenu'), mBtn = $('#menuBtn');
  const setMenu = open => { menu.hidden = !open; mBtn.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; };
  mBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('a, button', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- reveal ---- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    if (el.classList.contains('reveal')) {
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
      el.style.transitionDelay = Math.max(0, sibs.indexOf(el)) * 80 + 'ms';
    }
    el.classList.add('in'); io.unobserve(el);
  }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, .reveal-words').forEach(el => io.observe(el));

  /* ---- counters ---- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    const t0 = performance.now(), dur = 1800;
    const step = t => { const p = Math.min(1, (t - t0) / dur); el.textContent = pre + Math.round(end * (1 - Math.pow(1 - p, 4))) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); cio.unobserve(el);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---- work filters ---- */
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.filter;
    $$('.w-item').forEach(it => it.classList.toggle('hidden', f !== 'all' && it.dataset.cat !== f));
  }));

  /* ---- lightbox ---- */
  const lb = $('#lightbox'), lbImg = $('img', lb);
  $$('.zoom').forEach(z => z.addEventListener('click', () => { lbImg.src = z.dataset.full; lbImg.alt = $('img', z).alt; lb.hidden = false; }));
  lb.addEventListener('click', () => lb.hidden = true);

  /* ---- reels: autoplay muted, tap for sound (one at a time) ---- */
  const reels = $$('.w-item.reel');
  const ui = (it, on) => { it.classList.toggle('on', on); $('.snd', it).innerHTML = on ? '<span>🔊</span> Sound on' : '<span>🔇</span> Tap for sound'; };
  const muteAll = except => reels.forEach(it => { if (it !== except) { $('video', it).muted = true; ui(it, false); } });
  reels.forEach(it => {
    const v = $('video', it);
    $('.w-img', it).addEventListener('click', () => {
      if (v.muted) { muteAll(it); v.muted = false; v.currentTime = 0; v.play().catch(() => {}); ui(it, true); }
      else { v.muted = true; ui(it, false); }
    });
  });
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); }
    else { v.pause(); const it = v.closest('.reel'); if (it && !v.muted) { v.muted = true; ui(it, false); } }
  }), { threshold: 0.4 });
  $$('video').forEach(v => vio.observe(v));

  /* ---- lead form -> WhatsApp ---- */
  const modal = $('#leadModal'), form = $('#leadForm'), F = form.elements, err = $('#formErr');
  let lastFocus;
  const open = btn => {
    lastFocus = document.activeElement;
    if (btn && btn.dataset.service) $$('input[name=svc]', form).forEach(c => c.checked = c.value === 'Meta Ads');
    modal.hidden = false; document.body.style.overflow = 'hidden'; setTimeout(() => F.name.focus(), 60);
  };
  const close = () => { modal.hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus(); };
  $$('[data-open-form]').forEach(b => b.addEventListener('click', () => open(b)));
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', close));
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (!modal.hidden) close(); if (!lb.hidden) lb.hidden = true; } });
  F.phone.addEventListener('input', () => F.phone.value = F.phone.value.replace(/\D/g, '').slice(0, 10));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = F.name.value.trim(), phone = F.phone.value.trim(), biz = F.biz.value.trim();
    const svcs = $$('input[name=svc]:checked', form).map(c => c.value);
    $$('input', form).forEach(i => i.classList.remove('bad'));
    let msg = '';
    if (name.length < 2) { F.name.classList.add('bad'); msg = 'Please enter your name.'; }
    else if (!/^[6-9]\d{9}$/.test(phone)) { F.phone.classList.add('bad'); msg = 'Please enter a valid 10-digit WhatsApp number.'; }
    else if (biz.length < 2) { F.biz.classList.add('bad'); msg = 'Please enter your business name.'; }
    else if (!svcs.length) msg = 'Pick at least one service.';
    err.textContent = msg; if (msg) return;
    const text = [
      'Hi Hifzurrahman! I found you through your portfolio.',
      '',
      `Name: ${name}`,
      `WhatsApp: +91 ${phone}`,
      `Business: ${biz}`,
      `Services needed: ${svcs.join(', ')}`,
      `Monthly budget: ${$('input[name=budget]:checked', form).value}`,
      '',
      "I'd like to discuss growing my business."
    ].join('\n');
    location.href = `https://api.whatsapp.com/send?phone=${CONFIG.whatsapp}&text=${encodeURIComponent(text)}`;
  });
})();
