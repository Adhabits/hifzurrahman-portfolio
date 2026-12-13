/* Rahman · AdHabits portfolio */
// Fill these in to turn the contact buttons on (left empty they scroll to #contact).
const CONFIG = {
  whatsapp: "917258055245", // digits only, with country code (+91)
  whatsappText: "Hi Rahman, I saw your portfolio and want to grow my business with Meta Ads.",
  email: "adhabits5@gmail.com",
  instagram: "https://www.instagram.com/official_hifzu/",
};

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const small = matchMedia("(max-width: 860px)").matches || (navigator.connection && navigator.connection.saveData);
  const q = small ? "720" : "1080";
  $("#yr").textContent = new Date().getFullYear();

  // ---------- contact links
  const wa = CONFIG.whatsapp ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(CONFIG.whatsappText)}` : "#contact";
  $$(".js-wa").forEach(a => { a.href = wa; if (CONFIG.whatsapp) a.target = "_blank"; });
  $$(".js-mail").forEach(a => { if (CONFIG.email) a.href = `mailto:${CONFIG.email}`; else a.hidden = true; });
  $$(".js-ig").forEach(a => { if (CONFIG.instagram) { a.href = CONFIG.instagram; a.target = "_blank"; } else a.hidden = true; });

  // ---------- hero videos
  const hero = $("#hero"), introV = $("#introV"), loopV = $("#loopV");
  const skipBtn = $("#skipBtn"), replayBtn = $("#replayBtn"), soundBtn = $("#soundBtn");
  introV.src = `assets/video/hero_intro_${q}.mp4`;
  loopV.src = `assets/video/hero_loop_${q}.mp4`;
  introV.load(); loopV.load();
  let muted = false, done = false;

  function showCopy() {
    if (done) return; done = true;
    hero.classList.add("is-done");
    skipBtn.hidden = true; replayBtn.hidden = false;
    const items = $$(".hero__copy > *");
    if (window.gsap) gsap.to(items, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.09 });
    else items.forEach(el => { el.style.opacity = 1; el.style.transform = "none"; });
  }
  function toLoop() {
    loopV.currentTime = 0;
    const p = loopV.play(); if (p) p.catch(() => {});
    const fade = (el, to, ms) => { el.style.transition = `opacity ${ms}ms ease`; el.style.opacity = to; };
    fade(loopV, 1, 350);
    setTimeout(() => { introV.pause(); fade(introV, 0, 300); }, 120);
    showCopy();
  }
  introV.addEventListener("ended", toLoop);
  // show the name a little before the intro ends, while he says "scroll down"
  introV.addEventListener("timeupdate", () => { if (introV.duration && introV.duration - introV.currentTime < 1.2) showCopy(); });
  skipBtn.addEventListener("click", toLoop);
  replayBtn.addEventListener("click", () => {
    done = false; hero.classList.remove("is-done"); replayBtn.hidden = true; skipBtn.hidden = false;
    $$(".hero__copy > *").forEach(el => { el.style.opacity = 0; el.style.transform = "translateY(26px)"; });
    loopV.style.opacity = 0; introV.style.opacity = 1; introV.currentTime = 0; introV.muted = muted;
    introV.play().catch(() => {});
    window.scrollTo({ top: 0 });
  });
  soundBtn.addEventListener("click", () => {
    muted = !muted; introV.muted = muted; soundBtn.classList.toggle("is-muted", muted);
    soundBtn.setAttribute("aria-label", muted ? "Unmute" : "Mute");
  });

  // ---------- gate
  const gate = $("#gate");
  $("#enterBtn").addEventListener("click", () => {
    introV.muted = false;
    const p = introV.play();
    if (p) p.catch(() => { introV.muted = true; muted = true; soundBtn.classList.add("is-muted"); introV.play().catch(toLoop); });
    gate.classList.add("is-out");
    const close = () => { gate.remove(); document.body.classList.remove("is-locked"); if (window.ScrollTrigger) ScrollTrigger.refresh(); };
    if (window.gsap) gsap.to(gate, { opacity: 0, duration: 0.9, ease: "power2.inOut", onComplete: close });
    else { gate.style.opacity = 0; setTimeout(close, 400); }
  });

  // lazy videos (reels, contact background): play only while on screen
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (!v.src && v.dataset.src) v.src = v.dataset.src; v.play().catch(() => {}); }
    else v.pause();
  }), { rootMargin: "200px 0px" });
  $$("video[data-src]").forEach(v => io.observe(v));

  // pause the hero loop when it's off screen
  new IntersectionObserver(([e]) => { if (!done) return; e.isIntersecting ? loopV.play().catch(() => {}) : loopV.pause(); }).observe(hero);

  // ---------- motion (needs GSAP; without it the page stays fully visible)
  window.addEventListener("load", () => {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add("js-anim");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lenis = null;
    if (window.Lenis && !reduce) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
        const id = a.getAttribute("href"); if (id.length < 2) return; const t = $(id); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { offset: 0, duration: 1.4 });
      }));
    }

    // nav: hide on scroll down, show on scroll up
    const nav = $(".nav"); let lastY = 0;
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: s => {
      const y = s.scroll(); nav.classList.toggle("is-solid", y > 40);
      nav.classList.toggle("is-hidden", y > lastY && y > innerHeight * 0.6); lastY = y;
    }});

    // headings: words rise line by line
    $$(".h2, .contact__title").forEach(h => {
      const parts = [];
      h.childNodes.forEach(n => {
        if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(w => parts.push(w.trim() ? `<span class="line-wrap"><span>${w}</span></span>` : w));
        else parts.push(`<span class="line-wrap"><span>${n.outerHTML}</span></span>`);
      });
      h.innerHTML = parts.join(""); h.classList.remove("reveal"); h.style.opacity = 1;
      gsap.from(h.querySelectorAll(".line-wrap > span"), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.05,
        scrollTrigger: { trigger: h, start: "top 85%" } });
    });
    $$(".reveal").forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } }));

    // counters
    $$(".js-count").forEach(el => {
      const to = +el.dataset.to, o = { v: 0 };
      gsap.to(o, { v: to, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" },
        onUpdate: () => (el.textContent = Math.round(o.v)) });
    });

    // 01: funnel steps light up with scroll (pinned on desktop)
    const steps = $$(".funnel__step"), bar = $(".funnel__bar i");
    const setStep = p => {
      const n = Math.min(steps.length, Math.floor(p * (steps.length + 0.6)));
      steps.forEach((s, i) => s.classList.toggle("is-on", i < n));
      bar.style.height = `${Math.min(100, p * 112)}%`;
    };
    if (!small && !reduce) {
      ScrollTrigger.create({ trigger: ".meta__pin", start: "top top", end: "+=140%", pin: true, scrub: true, onUpdate: s => setStep(s.progress) });
    } else {
      ScrollTrigger.create({ trigger: ".funnel", start: "top 75%", end: "bottom 45%", scrub: true, onUpdate: s => setStep(s.progress) });
    }

    // 02: service cards
    ScrollTrigger.batch(".card", { start: "top 90%", onEnter: b => gsap.fromTo(b, { rotationX: 14 }, { opacity: 1, y: 0, rotationX: 0, transformPerspective: 1000, duration: 1.2, ease: "expo.out", stagger: 0.07 }) });

    // 03: reels slide sideways while the section is pinned
    const track = $(".work__track");
    gsap.to(".reel", { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: ".work", start: "top 70%" } });
    if (!reduce) {
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      gsap.to(track, { x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: ".work__pin", start: small ? "top 10%" : "top top", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true } });
    }

    // 04: process line + steps
    gsap.to(".steps__line i", { [small ? "scaleY" : "scaleX"]: 1, ease: "none", scrollTrigger: { trigger: ".steps", start: "top 75%", end: "bottom 60%", scrub: true } });
    ScrollTrigger.batch(".step", { start: "top 85%", onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.12 }) });

    // 05: about photos drift (parallax)
    gsap.to(".about__img--a", { yPercent: -8, ease: "none", scrollTrigger: { trigger: ".about", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.to(".about__img--b", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".about", start: "top bottom", end: "bottom top", scrub: true } });

    // hero: video gently pushes in as you scroll away
    gsap.fromTo(".hero__stage", { scale: small ? 1 : 1.05 }, { scale: small ? 1.04 : 1.12, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    // ---------- 3D layer ----------
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    gsap.set(".hero__stage", { transformPerspective: 1400 });
    if (fine && !reduce) {
      // hero: room turns slightly with the mouse, glass card floats against it
      const stage = $(".hero__stage"), copy = $(".hero__copy");
      const rx = gsap.quickTo(stage, "rotationX", { duration: 1.2, ease: "power3.out" });
      const ry = gsap.quickTo(stage, "rotationY", { duration: 1.2, ease: "power3.out" });
      const sx = gsap.quickTo(stage, "xPercent", { duration: 1.2, ease: "power3.out" });
      let cx = 0, cy = 0, tx = 0, ty = 0;
      hero.addEventListener("pointermove", e => {
        const r = hero.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        rx(ny * -2.2); ry(nx * 3); sx(nx * -1.2); tx = nx; ty = ny;
        const cr = copy.getBoundingClientRect();
        copy.style.setProperty("--mx", `${e.clientX - cr.left}px`); copy.style.setProperty("--my", `${e.clientY - cr.top}px`);
      });
      hero.addEventListener("pointerleave", () => { rx(0); ry(0); sx(0); tx = ty = 0; });
      gsap.ticker.add(() => {
        cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
        copy.style.setProperty("--ry", `${cx * -9}deg`); copy.style.setProperty("--rx", `${cy * 7}deg`);
      });

      // cards, photos: tilt toward the cursor with a light sheen
      $$(".tilt, .about__img").forEach(el => {
        const qx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3.out" });
        const qy = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3.out" });
        gsap.set(el, { transformPerspective: 900 });
        el.addEventListener("pointermove", e => {
          const r = el.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
          qx((0.5 - ny) * 10); qy((nx - 0.5) * 12);
          el.style.setProperty("--mx", `${nx * 100}%`); el.style.setProperty("--my", `${ny * 100}%`);
        });
        el.addEventListener("pointerleave", () => { qx(0); qy(0); });
      });
    }

    // moments: photos swing in from depth, row drifts sideways while scrolling
    gsap.from(".moment", { rotationY: -28, z: -160, opacity: 0, transformPerspective: 1200, transformOrigin: "left center",
      duration: 1.3, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".moments", start: "top 75%" } });
    if (!small && !reduce) {
      const row = $(".moments__row");
      gsap.to(row, { x: () => -Math.max(0, row.scrollWidth - row.clientWidth), ease: "none",
        scrollTrigger: { trigger: ".moments", start: "top 80%", end: "bottom 10%", scrub: 0.8, invalidateOnRefresh: true } });
    }
    // service cards come up with a slight 3D lean
    gsap.set(".card", { transformPerspective: 1000 });
    ScrollTrigger.refresh();
  });
})();
