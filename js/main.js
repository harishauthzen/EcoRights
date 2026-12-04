(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
  if (isTouch) document.body.classList.add("is-touch");

  /* Boot */
  const boot = document.getElementById("boot");
  const bootDelay = reduceMotion ? 0 : 1750;
  window.setTimeout(() => {
    boot?.classList.add("is-done");
    document.body.classList.add("is-ready");
  }, bootDelay);

  /* Year + clock */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const clock = document.getElementById("clock");
  const tickClock = () => {
    if (!clock) return;
    const now = new Date();
    clock.textContent = now.toTimeString().slice(0, 8);
  };
  tickClock();
  window.setInterval(tickClock, 1000);

  /* Header + nav */
  const header = document.getElementById("header");
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");

  const onScrollHeader = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 20);
  };
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  navToggle?.addEventListener("click", () => {
    const open = nav?.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  });

  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      navToggle?.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    });
  });

  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth > 760 && nav?.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        navToggle?.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      }
    },
    { passive: true }
  );

  /* Custom cursor */
  const cursor = document.getElementById("cursor");
  const cursorRing = document.getElementById("cursorRing");
  let cx = window.innerWidth / 2;
  let cy = window.innerHeight / 2;
  let rx = cx;
  let ry = cy;

  if (!isTouch && cursor && cursorRing) {
    window.addEventListener(
      "pointermove",
      (e) => {
        cx = e.clientX;
        cy = e.clientY;
        cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      },
      { passive: true }
    );

    const renderCursor = () => {
      rx += (cx - rx) * 0.18;
      ry += (cy - ry) * 0.18;
      cursorRing.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(renderCursor);
    };
    renderCursor();

    document.querySelectorAll("a, button, input, textarea, .pillar, .cap").forEach((el) => {
      el.addEventListener("pointerenter", () => cursorRing.classList.add("is-hot"));
      el.addEventListener("pointerleave", () => cursorRing.classList.remove("is-hot"));
    });
  }

  /* Magnetic buttons */
  if (!isTouch && !reduceMotion) {
    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.22}px, ${y * 0.28}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });

    document.querySelectorAll("[data-magnetic-soft]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `translate(${x * 10}px, ${y * 8}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* Hero parallax */
  const heroVisual = document.getElementById("heroVisual");
  const heroLogo = document.getElementById("heroLogo");
  if (heroVisual && heroLogo && !reduceMotion && !isTouch) {
    heroVisual.addEventListener(
      "pointermove",
      (e) => {
        const rect = heroVisual.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 24;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * 18;
        heroLogo.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      },
      { passive: true }
    );
    heroVisual.addEventListener("pointerleave", () => {
      heroLogo.style.transform = "";
    });
  }

  /* Live telemetry */
  const teleLat = document.getElementById("teleLat");
  const teleSig = document.getElementById("teleSig");
  const teleVec = document.getElementById("teleVec");
  const vecs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];

  const updateTelemetry = () => {
    if (teleLat) teleLat.textContent = (Math.random() * 90).toFixed(2);
    if (teleSig) teleSig.textContent = `${(96 + Math.random() * 3.5).toFixed(1)}%`;
    if (teleVec) teleVec.textContent = vecs[Math.floor(Math.random() * vecs.length)];
  };
  updateTelemetry();
  window.setInterval(updateTelemetry, 2200);

  /* Pillar cycle */
  const pillars = [...document.querySelectorAll("[data-pillar]")];
  let pillarIndex = 0;
  if (pillars.length) {
    window.setInterval(() => {
      pillars.forEach((p) => p.classList.remove("is-active"));
      pillarIndex = (pillarIndex + 1) % pillars.length;
      pillars[pillarIndex].classList.add("is-active");
    }, 3200);

    pillars.forEach((p, i) => {
      p.addEventListener("pointerenter", () => {
        pillars.forEach((x) => x.classList.remove("is-active"));
        p.classList.add("is-active");
        pillarIndex = i;
      });
    });
  }

  /* Scroll reveal */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -50px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* Metric counters */
  const counters = document.querySelectorAll("[data-count]");
  const animateCount = (el) => {
    const target = parseFloat(el.getAttribute("data-count") || "0");
    const suffix = el.getAttribute("data-suffix") || "";
    const decimals = String(target).includes(".") ? 1 : 0;
    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = target * eased;
      el.textContent = `${value.toFixed(decimals)}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            cio.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => cio.observe(el));
  }

  /* Deep starfield + warp mesh canvas */
  const canvas = document.getElementById("field");
  if (!canvas || reduceMotion) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let stars = [];
  let nodes = [];
  let raf = 0;
  let mouse = { x: 0.5, y: 0.5 };
  let w = 0;
  let h = 0;

  const resize = () => {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * devicePixelRatio);
    canvas.height = Math.floor(h * devicePixelRatio);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    spawn();
  };

  const spawn = () => {
    const starCount = Math.min(180, Math.floor((w * h) / 9000));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: Math.random() * 0.9 + 0.1,
      s: Math.random() * 1.6 + 0.2,
    }));

    const nodeCount = Math.min(55, Math.floor((w * h) / 28000));
    nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
    }));
  };

  const drawHexGrid = (time) => {
    const size = 54;
    const offset = (time * 0.012) % size;
    ctx.save();
    ctx.strokeStyle = "rgba(30, 100, 180, 0.06)";
    ctx.lineWidth = 1;
    for (let y = -size; y < h + size; y += size * 0.86) {
      for (let x = -size; x < w + size; x += size) {
        const ox = x + ((Math.floor(y / (size * 0.86)) % 2) * size) / 2 + offset * 0.2;
        const oy = y + offset * 0.1;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const px = ox + Math.cos(a) * (size * 0.42);
          const py = oy + Math.sin(a) * (size * 0.42);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  const draw = (time) => {
    ctx.clearRect(0, 0, w, h);

    const g = ctx.createRadialGradient(w * mouse.x, h * mouse.y, 0, w * 0.5, h * 0.4, Math.max(w, h) * 0.75);
    g.addColorStop(0, "rgba(26, 111, 212, 0.1)");
    g.addColorStop(0.45, "rgba(140, 190, 235, 0.06)");
    g.addColorStop(1, "rgba(244, 248, 252, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    drawHexGrid(time);

    for (const star of stars) {
      const parallaxX = (mouse.x - 0.5) * 30 * star.z;
      const parallaxY = (mouse.y - 0.5) * 20 * star.z;
      const x = star.x + parallaxX;
      const y = star.y + parallaxY;
      const alpha = 0.15 + star.z * 0.35;
      ctx.beginPath();
      ctx.arc(x, y, star.s * star.z, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(30, 100, 180, ${alpha})`;
      ctx.fill();
    }

    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;

      const mx = mouse.x * w - n.x;
      const my = mouse.y * h - n.y;
      const md = Math.hypot(mx, my);
      if (md < 140) {
        n.x -= (mx / md) * 0.6;
        n.y -= (my / md) * 0.6;
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      ctx.beginPath();
      ctx.arc(a.x, a.y, 1.4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(26, 111, 212, 0.55)";
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(26, 111, 212, ${0.16 * (1 - d / 130)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    raf = requestAnimationFrame(draw);
  };

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener(
    "pointermove",
    (e) => {
      mouse.x = e.clientX / w;
      mouse.y = e.clientY / h;
    },
    { passive: true }
  );

  resize();
  raf = requestAnimationFrame(draw);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else raf = requestAnimationFrame(draw);
  });
})();
