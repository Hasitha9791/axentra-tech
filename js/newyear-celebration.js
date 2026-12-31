/**
 * AxentraTech Software Solutions — Live New Year 2027 Celebration Engine
 * Graceful Fireworks Bursts, Champagne Gold Sparkles & Subtle Confetti
 * Performance-tuned: idle-deferred init, zero save/restore in hot loop,
 * cached scroll state, O(1) particle removal & automatic mobile below-fold pause
 */
(function () {
  "use strict";

  function initNewYearCelebration() {
    if (!document.body.classList.contains("newyear-corporate")) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.getElementById("newyear-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let resizeTimer = null;
    let isTabVisible = !document.hidden;
    let lastTimestamp = 0;
    let isMobileScrolling = false;
    let scrollResumeTimer = null;
    let heroInView = true;
    let isCanvasCleared = false;

    const PALETTES = [
      ["#fde047", "#facc15", "#fef9c3", "#f59e0b"],
      ["#38bdf8", "#fde047", "#ffffff", "#0ea5e9"],
      ["#34d399", "#fde047", "#a7f3d0", "#10b981"],
      ["#fda4af", "#fde047", "#fef08a", "#fb7185"]
    ];

    function makeSprite(size, drawFn) {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const s = c.getContext("2d");
      drawFn(s, size * 0.5, size * 0.5, size * 0.4);
      return c;
    }

    const starGoldSprite = makeSprite(28, (s, cx, cy, r) => {
      s.translate(cx, cy);
      s.beginPath();
      s.moveTo(0, -r);
      s.quadraticCurveTo(r * 0.2, -r * 0.2, r, 0);
      s.quadraticCurveTo(r * 0.2, r * 0.2, 0, r);
      s.quadraticCurveTo(-r * 0.2, r * 0.2, -r, 0);
      s.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r);
      s.closePath();
      s.fillStyle = "#facc15";
      s.fill();
      s.beginPath();
      s.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      s.fillStyle = "#ffffff";
      s.fill();
    });

    const bokehGoldSprite = makeSprite(22, (s, cx, cy, r) => {
      const g = s.createRadialGradient(cx, cy, 0, cx, cy, r * 1.15);
      g.addColorStop(0, "rgba(254, 240, 138, 0.95)");
      g.addColorStop(0.55, "rgba(234, 179, 8, 0.45)");
      g.addColorStop(1, "rgba(234, 179, 8, 0)");
      s.beginPath();
      s.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
      s.fillStyle = g;
      s.fill();
    });

    const confettiSprites = ["#eab308", "#0284c7", "#059669", "#f43f5e"].map((hex) =>
      makeSprite(16, (s, cx, cy) => {
        s.translate(cx, cy);
        s.rotate(0.45);
        s.fillStyle = hex;
        s.fillRect(-4.5, -2.2, 9, 4.4);
        s.fillStyle = "rgba(255,255,255,0.35)";
        s.fillRect(-4.5, -2.2, 9, 1.5);
      })
    );

    const rockets = [];
    const sparks = [];
    let ambientItems = [];
    let nextLaunchTimer = 0.5;
    let simTime = 0;

    function isMobile() {
      return width < 768;
    }

    function updateHeroScrollState() {
      heroInView = window.scrollY < Math.min(height * 0.78, 540);
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = isMobile() ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      updateHeroScrollState();
    }

    function getAmbientCount() {
      if (width < 768) return 10;
      if (width < 1024) return 18;
      return 26;
    }

    function createAmbient(initialSpread) {
      const roll = Math.random();
      const kind = roll < 0.45 ? "star" : roll < 0.72 ? "bokeh" : "confetti";
      const sprite =
        kind === "star"
          ? starGoldSprite
          : kind === "bokeh"
          ? bokehGoldSprite
          : confettiSprites[Math.floor(Math.random() * confettiSprites.length)];
      const size =
        kind === "star"
          ? Math.random() * 6 + 9
          : kind === "bokeh"
          ? Math.random() * 6 + 7
          : Math.random() * 4 + 7;

      return {
        kind,
        sprite,
        x: Math.random() * width,
        y: initialSpread ? Math.random() * height : -size - Math.random() * 40,
        size,
        vy: (kind === "confetti" ? 26 : 16) + Math.random() * 18,
        swayAmp: 12 + Math.random() * 18,
        swaySpeed: 0.7 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * (kind === "confetti" ? 2.4 : 0.8),
        alpha: kind === "star" ? 0.5 + Math.random() * 0.3 : 0.35 + Math.random() * 0.28
      };
    }

    function spawnAmbient() {
      const count = getAmbientCount();
      ambientItems = [];
      for (let i = 0; i < count; i++) {
        ambientItems.push(createAmbient(true));
      }
    }

    function launchFirework() {
      // Only launch celebratory rockets while Hero is in view for clean reading below the fold
      if (!heroInView) return;

      const mobile = isMobile();
      const marginX = mobile ? width * 0.14 : width * 0.12;
      let targetX;
      if (Math.random() < 0.72) {
        const leftSide = Math.random() < 0.5;
        targetX = leftSide
          ? marginX + Math.random() * (width * 0.24)
          : width - marginX - Math.random() * (width * 0.24);
      } else {
        targetX = width * 0.32 + Math.random() * (width * 0.36);
      }

      const topBound = mobile ? 92 : 108;
      const bottomBound = mobile ? Math.min(250, height * 0.36) : Math.min(310, height * 0.42);
      const targetY = topBound + Math.random() * Math.max(40, bottomBound - topBound);

      const startY = Math.min(height * (mobile ? 0.62 : 0.78), targetY + (mobile ? 170 : 240));
      const travelSec = 0.58 + Math.random() * 0.22;

      rockets.push({
        x: targetX + (Math.random() - 0.5) * 32,
        y: startY,
        vx: ((Math.random() - 0.5) * 28) / travelSec,
        vy: (targetY - startY) / travelSec,
        targetY,
        life: 0,
        maxLife: travelSec,
        palette: PALETTES[Math.floor(Math.random() * PALETTES.length)],
        overDarkHero: heroInView
      });
    }

    function burstFirework(x, y, palette, overDarkHero) {
      const mobile = isMobile();
      const count = mobile ? 20 : 34;
      const maxSparks = mobile ? 75 : 200;
      if (sparks.length > maxSparks) return;

      const baseSpeed = mobile ? 74 : 112;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const ringFactor = i % 3 === 0 ? 0.58 : 0.85 + Math.random() * 0.32;
        const speed = baseSpeed * ringFactor;
        sparks.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[i % palette.length],
          size: mobile ? 1.7 + Math.random() * 1.0 : 1.9 + Math.random() * 1.4,
          life: 0,
          maxLife: 0.85 + Math.random() * 0.42,
          twinkle: Math.random() * Math.PI * 2,
          alphaScale: overDarkHero ? 0.92 : 0.48
        });
      }
    }

    function ensureRunning() {
      if (isTabVisible && rafId === null) {
        lastTimestamp = 0;
        rafId = requestAnimationFrame(frame);
      }
    }

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function frame(ts) {
      if (!isTabVisible) {
        rafId = null;
        return;
      }

      const mobile = isMobile();

      // On mobile, completely suspend canvas GPU work once user scrolls past Hero
      if (mobile && !heroInView && rockets.length === 0 && sparks.length === 0) {
        if (!isCanvasCleared) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, width, height);
          isCanvasCleared = true;
        }
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(frame);

      if (isMobileScrolling) return;

      // Adaptive frame pacing: 60fps desktop hero, 28fps desktop reading, 26fps mobile hero
      const minStepMs = mobile ? 38 : heroInView ? 16 : 36;
      if (lastTimestamp && ts - lastTimestamp < minStepMs) return;

      const dt = lastTimestamp ? Math.min(0.06, Math.max(0.008, (ts - lastTimestamp) / 1000)) : 0.016;
      lastTimestamp = ts;
      simTime += dt;
      isCanvasCleared = false;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Drifting Champagne Gold Sparkles & Subtle Confetti (Zero save/restore!)
      const ambientAlphaFactor = heroInView ? 0.92 : 0.45;
      for (let i = 0; i < ambientItems.length; i++) {
        const a = ambientItems[i];
        a.phase += a.swaySpeed * dt;
        a.rot += a.rotSpeed * dt;
        a.x += Math.sin(a.phase) * a.swayAmp * dt;
        a.y += a.vy * dt;

        if (a.y > height + a.size) {
          ambientItems[i] = createAmbient(false);
          continue;
        }
        if (a.x < -a.size) a.x = width + a.size;
        if (a.x > width + a.size) a.x = -a.size;

        const half = a.size * 0.5;
        const twinkle = a.kind === "star" ? 0.65 + 0.35 * Math.sin(simTime * 4.5 + a.phase) : 1;
        ctx.globalAlpha = a.alpha * ambientAlphaFactor * twinkle;
        if (a.kind === "bokeh") {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.drawImage(a.sprite, a.x - half, a.y - half, a.size, a.size);
        } else {
          const cos = Math.cos(a.rot) * dpr;
          const sin = Math.sin(a.rot) * dpr;
          ctx.setTransform(cos, sin, -sin, cos, a.x * dpr, a.y * dpr);
          ctx.drawImage(a.sprite, -half, -half, a.size, a.size);
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;

      // 2. Periodic Celebratory Fireworks Launch Timer (Hero only)
      if (heroInView) {
        nextLaunchTimer -= dt;
        if (nextLaunchTimer <= 0) {
          launchFirework();
          if (!mobile && Math.random() < 0.35) {
            setTimeout(() => {
              if (isTabVisible && heroInView) launchFirework();
            }, 260);
          }
          nextLaunchTimer = mobile ? 2.8 + Math.random() * 1.8 : 1.85 + Math.random() * 1.4;
        }
      }

      // 3. Rising Rocket Trails (O(1) swap-and-pop removal)
      ctx.lineCap = "round";
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        const prevX = r.x;
        const prevY = r.y;
        r.life += dt;
        r.x += r.vx * dt;
        r.y += r.vy * dt;

        ctx.strokeStyle = r.overDarkHero ? "rgba(254, 240, 138, 0.85)" : "rgba(217, 164, 32, 0.52)";
        ctx.lineWidth = mobile ? 1.8 : 2.1;
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(r.x, r.y, mobile ? 1.8 : 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (r.life >= r.maxLife || r.y <= r.targetY) {
          burstFirework(r.x, r.y, r.palette, r.overDarkHero);
          rockets[i] = rockets[rockets.length - 1];
          rockets.pop();
        }
      }

      // 4. Blooming Firework Sparks with Gravity & Shimmer Tails (O(1) swap-and-pop)
      const drag = Math.pow(0.16, dt);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          sparks[i] = sparks[sparks.length - 1];
          sparks.pop();
          continue;
        }
        p.px = p.x;
        p.py = p.y;
        p.vx *= drag;
        p.vy = p.vy * drag + 58 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const progress = p.life / p.maxLife;
        const fade = progress < 0.12 ? progress / 0.12 : Math.pow(1 - (progress - 0.12) / 0.88, 1.35);
        const twinkle = progress > 0.5 ? 0.55 + 0.45 * Math.sin(simTime * 22 + p.twinkle) : 1;
        const alpha = Math.max(0, fade * twinkle * p.alphaScale);

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        if (!mobile && progress < 0.65) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    window.addEventListener("scroll", () => {
      const wasHeroInView = heroInView;
      updateHeroScrollState();
      if (heroInView && !wasHeroInView) {
        ensureRunning();
      }
      if (!isMobile()) return;
      isMobileScrolling = true;
      clearTimeout(scrollResumeTimer);
      scrollResumeTimer = setTimeout(() => {
        isMobileScrolling = false;
        lastTimestamp = 0;
        if (heroInView) ensureRunning();
      }, 140);
    }, { passive: true });

    let prevWidth = window.innerWidth;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const wChanged = Math.abs(window.innerWidth - prevWidth) > 10;
        prevWidth = window.innerWidth;
        resize();
        if (wChanged) spawnAmbient();
        if (heroInView || !isMobile()) ensureRunning();
      }, 180);
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        isTabVisible = false;
        stopLoop();
      } else {
        isTabVisible = true;
        if (heroInView || !isMobile()) ensureRunning();
      }
    });

    resize();
    spawnAmbient();
    setTimeout(() => {
      if (isTabVisible && heroInView) launchFirework();
    }, 320);
    ensureRunning();
  }

  function scheduleStart() {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(initNewYearCelebration, { timeout: 350 });
    } else {
      setTimeout(initNewYearCelebration, 160);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleStart);
  } else {
    scheduleStart();
  }
})();
