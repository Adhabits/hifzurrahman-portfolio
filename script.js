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

  /* ---- lightbox ---- */
  const lb = $('#lightbox'), lbImg = $('img', lb);
  $$('.zoom').forEach(z => z.addEventListener('click', () => { lbImg.src = z.dataset.full; lbImg.alt = $('img', z).alt; lb.hidden = false; }));
  lb.addEventListener('click', () => lb.hidden = true);

  /* ---- hero name: split into rising characters ---- */
  let ci = 0;
  $$('.hero-name .chars').forEach(el => {
    el.innerHTML = [...el.textContent].map(c => `<span class="ch"><i style="--c:${ci++}">${c}</i></span>`).join('');
  });

  /* ---- story statement: words light up while scrolling ---- */
  $$('[data-scrub]').forEach(el => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) return f.append(part);
          const w = document.createElement('span'); w.className = 'sw'; w.textContent = part; f.append(w);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
  });

  /* ---- reels coverflow ---- */
  const items = $$('.cf-item'), stage = $('#cfStage');
  let cur = 0, cfVisible = false, sx = null, dragged = false;
  const sndUI = (it, on) => { it.classList.toggle('on', on); $('.snd', it).textContent = on ? 'Sound on' : 'Tap for sound'; };
  const layout = () => {
    const n = items.length, mob = innerWidth < 860, gap = mob ? 150 : 250;
    items.forEach((it, i) => {
      let d = i - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
      const a = Math.abs(d);
      it.style.transform = `translateX(${d * gap}px) translateZ(${-a * 200}px) rotateY(${-d * 32}deg)`;
      it.style.zIndex = 10 - a;
      it.style.opacity = a > 1.5 ? (mob ? 0 : .35) : a ? .75 : 1;
      it.style.filter = a ? 'brightness(.55)' : 'none';
      it.classList.toggle('front', d === 0);
      const v = $('video', it);
      if (d === 0 && cfVisible) { if (!v.getAttribute('src')) v.src = v.dataset.src; v.play().catch(() => {}); }
      else { v.pause(); if (!v.muted) { v.muted = true; sndUI(it, false); } }
    });
  };
  new IntersectionObserver(([e]) => { cfVisible = e.isIntersecting; layout(); }, { threshold: .25 }).observe(stage);
  const go = k => { cur = (cur + k + items.length) % items.length; layout(); };
  $('#cfPrev').addEventListener('click', () => go(-1));
  $('#cfNext').addEventListener('click', () => go(1));
  items.forEach((it, i) => it.addEventListener('click', () => {
    if (dragged) return;
    if (i !== cur) { cur = i; layout(); return; }
    const v = $('video', it);
    if (v.muted) { v.muted = false; v.currentTime = 0; v.play().catch(() => {}); sndUI(it, true); }
    else { v.muted = true; sndUI(it, false); }
  }));
  stage.addEventListener('pointerdown', e => { sx = e.clientX; dragged = false; });
  addEventListener('pointerup', e => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 40) { dragged = true; go(dx < 0 ? 1 : -1); setTimeout(() => dragged = false, 50); }
  });
  addEventListener('resize', layout);
  layout();

  /* ---- design cards: 3D tilt on hover ---- */
  if (matchMedia('(hover: hover)').matches) $$('.d-card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.setProperty('--try', x * 14 + 'deg'); c.style.setProperty('--trx', -y * 14 + 'deg');
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--try', '0deg'); c.style.setProperty('--trx', '0deg'); });
  });

  /* ---- scroll rig: every 3D move follows scroll, smoothed ---- */
  const hero = $('#hero'), h3d = $('#hero3d'), heroCopy = $('#heroCopy');
  const hwork = $('#work'), track = $('#hTrack'), hCards = $$('.h-card'), hMeter = $('.hwork-meter'), hCount = $('#hCount');
  const svc = $$('.svc-card'), scrub = $$('[data-scrub]'), tilts = $$('[data-tilt-in]');
  const footBig = $('#footBig'), mq = $('#mqSkew'), prog = $('#progress');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let mx = 0, my = 0, rx = 0, ry = 0, lastS = scrollY, vel = 0, hCur = 0, trackMax = 0;

  const measure = () => {
    if (innerWidth >= 860) {
      trackMax = Math.max(0, track.scrollWidth - innerWidth);
      hwork.style.height = (innerHeight + trackMax) + 'px';
    } else { hwork.style.height = ''; trackMax = 0; }
  };
  addEventListener('resize', measure); addEventListener('load', measure); measure();

  if (fine) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

  const frame = () => {
    const y = scrollY, vh = innerHeight;
    vel += ((y - lastS) - vel) * .15; lastS = y;
    const docH = document.documentElement.scrollHeight - vh;
    prog.style.transform = `scaleX(${docH > 0 ? y / docH : 0})`;

    // hero: mouse tilt + tilt away on scroll
    const hp = clamp(y / (hero.offsetHeight * .9));
    if (hp < 1 || rx < 21) {
      rx += ((-my * 10 + hp * 22) - rx) * .08;
      ry += ((mx * 14) - ry) * .08;
      h3d.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      h3d.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      h3d.style.setProperty('--ty', (hp * 80).toFixed(1) + 'px');
      h3d.style.setProperty('--sc', (1 - hp * .12).toFixed(3));
      h3d.style.setProperty('--gx', (50 + mx * 80).toFixed(0) + '%');
      h3d.style.setProperty('--gy', (30 + my * 80).toFixed(0) + '%');
      hero.style.setProperty('--hp', hp.toFixed(3));
      heroCopy.style.opacity = (1 - hp * 1.1).toFixed(3);
      heroCopy.style.transform = `translateY(${(-hp * 60).toFixed(1)}px)`;
    }

    // marquee leans with scroll speed
    mq.style.setProperty('--sk', clamp(vel * -.25, -10, 10).toFixed(2) + 'deg');

    // story words light up
    scrub.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const p = clamp((vh * .85 - r.top) / (r.height + vh * .35));
      const ws = el.querySelectorAll('.sw'), n = Math.round(p * ws.length);
      ws.forEach((w, i) => w.classList.toggle('lit', i < n));
    });

    // panels rise up in 3D
    tilts.forEach(el => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ti', clamp((r.top - vh * .35) / (vh * .65)).toFixed(3));
    });

    // services: cards stack and sink back
    const tops = svc.map(c => c.getBoundingClientRect());
    for (let i = 0; i < svc.length; i++) {
      let d = 0;
      for (let j = i + 1; j < svc.length; j++) d += clamp(1 - (tops[j].top - tops[i].top) / tops[i].height);
      svc[i].firstElementChild.style.setProperty('--d', Math.min(d, 3).toFixed(3));
    }

    // work: vertical scroll drives a horizontal 3D track
    if (trackMax) {
      const r = hwork.getBoundingClientRect(), p = clamp(-r.top / (hwork.offsetHeight - vh));
      const prev = hCur; hCur += (p * trackMax - hCur) * .1;
      track.style.transform = `translate3d(${(-hCur).toFixed(1)}px,0,0)`;
      const wob = clamp((hCur - prev) * -.35, -12, 12);
      hCards.forEach(c => {
        const cr = c.getBoundingClientRect(), off = (cr.left + cr.width / 2) / innerWidth - .5;
        c.style.setProperty('--wob', (wob + off * -10).toFixed(2) + 'deg');
        c.style.setProperty('--px', (off * -8 - 6).toFixed(2) + '%');
      });
      hMeter.style.setProperty('--hp', p.toFixed(3));
      hCount.textContent = '0' + Math.min(hCards.length, 1 + Math.round(p * (hCards.length - 1)));
    }

    // footer name rises in 3D
    const fr = footBig.getBoundingClientRect();
    footBig.style.setProperty('--fp', clamp((fr.top - (vh - fr.height - 60)) / (vh * .4)).toFixed(3));

    requestAnimationFrame(frame);
  };
  if (reduce) {
    $$('[data-scrub] .sw').forEach(w => w.classList.add('lit'));
    footBig.style.setProperty('--fp', 0);
  } else requestAnimationFrame(frame);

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
