(function () {
  "use strict";

  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;

  const glowCanvas = document.createElement("canvas");
  const glowCtx = glowCanvas.getContext("2d", { alpha: false });
  const wideGlowCanvas = document.createElement("canvas");
  const wideGlowCtx = wideGlowCanvas.getContext("2d", { alpha: false });

  // Original density ramp ordered sparse -> dense
  const RAMP = " .'`:-=+*x#%@";
  const PALETTE = [
    "#4A140B", // Hole Deep
    "#9A2A12", // Hole Crimson
    "#EA580C", // Hole Ember
    "#F59E0B", // Hole Amber
    "#FDE68A", // Hole Core
    "#D4D4D8"  // Star Field
  ];

  const SHADOW_RADIUS = 0.145;
  const DISK_INNER = 1.2 * SHADOW_RADIUS;
  const DISK_OUTER = 5.6 * SHADOW_RADIUS;
  const LOOP_SEC = 36;
  const TWO_PI = Math.PI * 2;
  const MIN_FRAME_MS = 36; // ~27 fps cap

  // Four subtle orbiting ember streaks along Keplerian lanes
  const EMBERS = [
    { rFactor: 1.55, offset: 0.2, speed: 1.15, width: 0.08, tail: 0.85, gain: 0.9 },
    { rFactor: 2.25, offset: 2.1, speed: 0.82, width: 0.09, tail: 1.05, gain: 0.72 },
    { rFactor: 3.15, offset: 4.0, speed: 0.62, width: 0.1, tail: 1.15, gain: 0.58 },
    { rFactor: 4.05, offset: 5.3, speed: 0.48, width: 0.12, tail: 1.2, gain: 0.44 }
  ];

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let cellW = 6;
  let cellH = 10;
  let cols = 0;
  let rows = 0;
  let fontSpec = '10px "Cascadia Code", Consolas, "Liberation Mono", monospace';
  let stars = [];

  let rafId = null;
  let lastRender = 0;
  let elapsed = 0; // t = 0 starts on 3/4 heroic angle
  let lastTick = performance.now();
  let externallyPaused = false;
  let resizeTimer = null;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  function hash2(x, y) {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function wrapAngle(a) {
    let r = (a + Math.PI) % TWO_PI;
    if (r < 0) r += TWO_PI;
    return r - Math.PI;
  }

  function buildStars() {
    stars = [];
    // Generate parallax field slightly larger than viewport grid
    const padCols = Math.ceil(cols * 0.14);
    const padRows = Math.ceil(rows * 0.14);
    for (let r = -padRows; r < rows + padRows; r++) {
      for (let c = -padCols; c < cols + padCols; c++) {
        const h = hash2(c + 37, r + 71);
        if (h > 0.9935) {
          const isNear = h > 0.9972;
          const ch = h > 0.999 ? "+" : h > 0.9974 ? "*" : ".";
          stars.push({
            u: (c + 0.5) / cols,
            v: (r + 0.5) / rows,
            ch,
            depth: isNear ? 0.72 : 0.22,
            phase: h * 628.318,
            base: isNear ? 0.58 + (h - 0.9972) * 140 : 0.26 + (h - 0.9935) * 80
          });
        }
      }
    }
  }

  function configureSize() {
    width = Math.max(window.innerWidth, 320);
    height = Math.max(window.innerHeight, 320);

    canvas.width = width;
    canvas.height = height;

    glowCanvas.width = Math.max(120, Math.floor(width * 0.25));
    glowCanvas.height = Math.max(90, Math.floor(height * 0.25));

    wideGlowCanvas.width = Math.max(80, Math.floor(width * 0.125));
    wideGlowCanvas.height = Math.max(60, Math.floor(height * 0.125));

    if (width < 640) {
      cellW = 7;
      cellH = 11;
      fontSpec = '10px "Cascadia Code", Consolas, "Liberation Mono", monospace';
    } else {
      cellW = 6;
      cellH = 10;
      fontSpec = '10px "Cascadia Code", Consolas, "Liberation Mono", monospace';
    }

    cols = Math.ceil(width / cellW);
    rows = Math.ceil(height / cellH);
    buildStars();
  }

  function sampleCamera(t) {
    const phase = (t / LOOP_SEC) * TWO_PI;

    // Periodic pitch sweep: 3/4 heroic -> high-angle spiral -> edge-on -> under-disk -> 3/4
    const rawPitch = 0.24 + 0.30 * Math.sin(phase) - 0.14 * Math.sin(phase * 2.0);
    const squashMag = Math.max(0.11, Math.abs(rawPitch));
    const pitchSign = rawPitch >= 0 ? 1 : -1;
    const pitchBias = clamp(rawPitch / 0.25, -1, 1);

    // Subtle organic bank roll
    const tilt = -0.18 + 0.24 * Math.sin(phase - 0.65) + 0.08 * Math.cos(phase * 2.0);

    // Dolly scale: wide (0.78x) to heroic close-up (1.16x)
    const zoom = 0.97 + 0.19 * Math.cos(phase - 0.45);

    // Gentle orbital parallax drift
    const panX = 0.036 * Math.sin(phase + 0.4);
    const panY = 0.024 * Math.cos(phase * 2.0 - 0.3);

    return { squashMag, pitchSign, pitchBias, rawPitch, tilt, zoom, panX, panY };
  }

  function tangentGlyph(angle) {
    const deg = (((angle + Math.PI * 0.5) * 180) / Math.PI + 360) % 180;
    if (deg < 22.5 || deg >= 157.5) return "-";
    if (deg < 67.5) return "/";
    if (deg < 112.5) return "|";
    return "\\";
  }

  function samplePlasma(phi, rho, time) {
    const ratio = Math.max(rho / DISK_INNER, 0.25);
    const shear = Math.pow(ratio, -1.32);
    const orbit = phi - time * 0.62 * shear;
    const logR = Math.log(Math.max(rho / SHADOW_RADIUS, 0.18));

    // Spiral filaments + turbulent harmonics
    const armA = Math.sin(logR * 30.0 + Math.sin(orbit * 2.0 + logR * 3.8) * 1.25);
    const armB = Math.sin(logR * 58.0 - orbit * 3.0 + time * 0.48);
    const spiral = Math.sin(orbit * 3.0 - logR * 11.5 + time * 0.25);
    const shimmer = 0.5 + 0.5 * Math.sin(orbit * 2.0 + time * 1.05 - logR * 4.5);

    let wave = 0.5 + 0.26 * armA + 0.14 * armB + 0.15 * spiral + 0.14 * Math.pow(shimmer, 3.0);

    // Orbiting ember streaks (bright head, fading comet tail)
    for (let i = 0; i < EMBERS.length; i++) {
      const e = EMBERS[i];
      const delta = wrapAngle(phi - e.offset - e.speed * time);
      const radial = Math.exp(-Math.pow((logR - Math.log(e.rFactor)) / e.width, 2));
      if (radial < 0.02) continue;
      const tail = delta > 0
        ? Math.exp(-Math.pow(delta / 0.16, 2))
        : Math.exp(delta / e.tail);
      wave += e.gain * radial * tail;
    }

    return Math.max(0, wave);
  }

  function renderFrame(time) {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, height);

    ctx.font = fontSpec;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";

    const cam = sampleCamera(time);
    const cosT = Math.cos(cam.tilt);
    const sinT = Math.sin(cam.tilt);

    const isMobile = width < 640;
    const baseRef = isMobile
      ? Math.max(width * 0.94, height * 0.43)
      : Math.min(width * 0.82, height * 1.15);
    const refSize = baseRef * cam.zoom;

    const baseCx = width * 0.5;
    const baseCy = isMobile ? height * 0.67 : height * 0.57;
    const cx = baseCx + width * cam.panX;
    const cy = baseCy + height * cam.panY;

    const bins = [[], [], [], [], [], []];

    // Two-layer parallax starfield
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const px = (st.u + cam.panX * st.depth * 1.6) * width;
      const py = (st.v + cam.panY * st.depth * 1.6) * height;
      if (px < -cellW || px > width + cellW || py < -cellH || py > height + cellH) continue;

      const nx = (px - cx) / refSize;
      const ny = (py - cy) / refSize;
      const dist = Math.hypot(nx, ny);
      if (dist < SHADOW_RADIUS * 1.07) continue;

      const twinkle = st.base * (0.68 + 0.32 * Math.sin(time * 0.85 + st.phase));
      bins[5].push({ x: px, y: py, ch: st.ch, alpha: clamp01(twinkle * 0.65) });
    }

    const outerCull = 1.12 / Math.min(cam.zoom, 1.0);
    const shadowInner = SHADOW_RADIUS * 0.975;
    const photonPrimaryR = SHADOW_RADIUS * 1.025;
    const photonSecondaryR = SHADOW_RADIUS * 1.135;
    const edgeOnFactor = 1 - smoothstep(0.11, 0.38, cam.squashMag);
    const dopplerStrength = 0.24 + 0.16 * edgeOnFactor;

    // Main ASCII black hole & spacetime field
    for (let r = 0; r < rows; r++) {
      const py = r * cellH + cellH * 0.5;
      const ny = (py - cy) / refSize;
      const ny2 = ny * ny;

      for (let c = 0; c < cols; c++) {
        const px = c * cellW + cellW * 0.5;
        const nx = (px - cx) / refSize;
        const radSq = nx * nx + ny2;
        if (radSq > outerCull * outerCull) continue;

        const rad = Math.sqrt(radSq);
        const ang = Math.atan2(ny, nx);
        const insideHorizon = rad < shadowInner;

        // Rotate into tilted disk frame
        const ux = nx * cosT + ny * sinT;
        const vy = -nx * sinT + ny * cosT;
        const dyDisk = vy / cam.squashMag;
        const rho = Math.hypot(ux, dyDisk);
        const phi = Math.atan2(dyDisk, ux);

        // Multi-zone accretion disk (ISCO hot core + spiral body + outer dust apron)
        const diskFadeIn = smoothstep(DISK_INNER * 0.85, DISK_INNER * 1.1, rho);
        const diskFadeOut = 1 - smoothstep(DISK_OUTER * 0.48, DISK_OUTER, rho);
        const diskMask = diskFadeIn * diskFadeOut;

        let diskHeat = 0;
        if (diskMask > 0.008) {
          const plasma = samplePlasma(phi, rho, time);
          const falloff = Math.pow(DISK_INNER / Math.max(rho, DISK_INNER * 0.72), 1.02);
          const doppler = 1 - dopplerStrength * (ux / Math.max(rho, 0.001));
          const iscoBoost = Math.exp(-Math.pow((rho - DISK_INNER * 1.12) / (SHADOW_RADIUS * 0.16), 2)) * 0.34;
          diskHeat = diskMask * (plasma * falloff + iscoBoost) * doppler * 1.08;
        }

        // Front side crosses in front of the dark event horizon (soft edge across edge-on)
        const frontSigned = vy * cam.pitchSign;
        if (insideHorizon) {
          if (frontSigned > 0 && diskHeat > 0.16) {
            const edgeFade = smoothstep(0, SHADOW_RADIUS * 0.045, frontSigned);
            const frontHeat = diskHeat * (0.35 + 0.65 * edgeFade);
            const alpha = clamp01(0.3 + frontHeat * 0.72);
            const idx = Math.min(RAMP.length - 1, Math.floor(clamp01(frontHeat) * (RAMP.length - 1)));
            const ch = RAMP[idx];
            if (ch !== " ") {
              const colorIdx =
                frontHeat < 0.19 ? 0 :
                frontHeat < 0.35 ? 1 :
                frontHeat < 0.56 ? 2 :
                frontHeat < 0.8 ? 3 : 4;
              bins[colorIdx].push({ x: px, y: py, ch, alpha });
            }
          }
          continue;
        }

        // Double photon ring right outside event horizon
        const p1 = Math.exp(-Math.pow((rad - photonPrimaryR) / (SHADOW_RADIUS * 0.068), 2)) * 1.08;
        const p2 = Math.exp(-Math.pow((rad - photonSecondaryR) / (SHADOW_RADIUS * 0.095), 2)) * 0.42;
        const ring = Math.max(p1, p2);

        // Adaptive gravitational lensing arcs (upper dominant from above, lower from below)
        const sinRel = Math.sin(ang - cam.tilt);
        const verticalFactor = Math.abs(sinRel);
        const upperWeight = 0.5 - 0.5 * sinRel;
        const lowerWeight = 0.5 + 0.5 * sinRel;
        const topBoost = 0.65 + 0.65 * clamp01(0.5 + 0.5 * cam.pitchBias);
        const botBoost = 0.65 + 0.65 * clamp01(0.5 - 0.5 * cam.pitchBias);
        const arcBias = upperWeight * topBoost + lowerWeight * botBoost;

        const haloSpread = SHADOW_RADIUS * (0.20 + 0.28 * verticalFactor + 0.1 * edgeOnFactor);
        const haloBand = Math.exp(-Math.pow((rad - SHADOW_RADIUS * 1.15) / haloSpread, 2));
        const haloFlow = samplePlasma(ang - cam.tilt, DISK_INNER + Math.max(rad - SHADOW_RADIUS, 0) * 2.15, time);
        const halo = haloBand * haloFlow * arcBias * (0.64 + 0.22 * edgeOnFactor);

        // Broad ambient corona & distant galactic dust band
        const coronaBreath = 0.88 + 0.12 * Math.sin(time * 0.6 + ang * 2.0);
        const corona = Math.exp(-Math.max(rad - SHADOW_RADIUS, 0) / (SHADOW_RADIUS * 0.92)) * 0.23 * coronaBreath;

        const dustLane = Math.exp(-Math.pow(vy / (SHADOW_RADIUS * 0.72), 2))
          * (1 - smoothstep(DISK_OUTER * 0.62, DISK_OUTER * 1.25, Math.abs(ux)))
          * smoothstep(SHADOW_RADIUS * 1.35, SHADOW_RADIUS * 2.2, rad);
        const dustGrain = hash2(c * 0.7 + 11, r * 0.9 + 19) > 0.76 ? dustLane * 0.24 : 0;

        let intensity = Math.max(ring, diskHeat, halo);
        intensity = 1 - (1 - clamp01(intensity)) * (1 - clamp01(corona + dustGrain));

        if (intensity < 0.082) continue;

        let ch;
        if (p1 > diskHeat && p1 > halo && p1 > 0.72) {
          ch = tangentGlyph(ang);
        } else if (dustGrain > 0 && dustGrain >= diskHeat && dustGrain >= halo && ring < 0.2) {
          ch = dustGrain > 0.14 ? ":" : ".";
        } else {
          const idx = Math.min(RAMP.length - 1, Math.floor(clamp01(intensity) * (RAMP.length - 1)));
          ch = RAMP[idx];
        }
        if (ch === " ") continue;

        const colorIdx =
          intensity < 0.18 ? 0 :
          intensity < 0.34 ? 1 :
          intensity < 0.56 ? 2 :
          intensity < 0.8 ? 3 : 4;

        const alpha = clamp01(0.28 + intensity * 0.74);
        bins[colorIdx].push({ x: px, y: py, ch, alpha });
      }
    }

    // Batch render glyphs grouped by color bin
    for (let b = 0; b < bins.length; b++) {
      const group = bins[b];
      if (!group.length) continue;
      ctx.fillStyle = PALETTE[b];
      for (let i = 0; i < group.length; i++) {
        const item = group[i];
        ctx.globalAlpha = item.alpha;
        ctx.fillText(item.ch, item.x, item.y);
      }
    }

    ctx.globalAlpha = 1;

    // Dual-layer soft bloom: tight core glow + wide atmospheric halo
    if (glowCtx && wideGlowCtx) {
      glowCtx.globalCompositeOperation = "source-over";
      glowCtx.fillStyle = "#000000";
      glowCtx.fillRect(0, 0, glowCanvas.width, glowCanvas.height);
      glowCtx.drawImage(canvas, 0, 0, glowCanvas.width, glowCanvas.height);

      wideGlowCtx.globalCompositeOperation = "source-over";
      wideGlowCtx.fillStyle = "#000000";
      wideGlowCtx.fillRect(0, 0, wideGlowCanvas.width, wideGlowCanvas.height);
      wideGlowCtx.drawImage(glowCanvas, 0, 0, wideGlowCanvas.width, wideGlowCanvas.height);

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.48;
      if ("filter" in ctx) ctx.filter = "blur(8px)";
      ctx.drawImage(glowCanvas, 0, 0, width, height);

      ctx.globalAlpha = 0.28;
      if ("filter" in ctx) ctx.filter = "blur(18px)";
      ctx.drawImage(wideGlowCanvas, 0, 0, width, height);
      ctx.restore();
    }
  }

  function loop(now) {
    if (externallyPaused || document.hidden || reducedMotion) {
      rafId = null;
      return;
    }

    const dt = Math.min((now - lastTick) / 1000, 0.08);
    lastTick = now;

    if (now - lastRender >= MIN_FRAME_MS) {
      elapsed = (elapsed + dt) % LOOP_SEC;
      renderFrame(elapsed);
      lastRender = now;
    }

    rafId = window.requestAnimationFrame(loop);
  }

  function startLoop() {
    if (reducedMotion) {
      renderFrame(elapsed);
      return;
    }
    if (rafId !== null || externallyPaused || document.hidden) return;
    lastTick = performance.now();
    rafId = window.requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  window.blackHoleBg = {
    pause: function () {
      externallyPaused = true;
      stopLoop();
    },
    resume: function () {
      externallyPaused = false;
      startLoop();
    },
    seek: function (seconds) {
      const value = Number(seconds);
      if (!Number.isFinite(value)) return;
      elapsed = ((value % LOOP_SEC) + LOOP_SEC) % LOOP_SEC;
      const t0 = performance.now();
      renderFrame(elapsed);
      return performance.now() - t0;
    }
  };

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  });

  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      configureSize();
      renderFrame(elapsed);
    }, 120);
  });

  configureSize();
  renderFrame(elapsed);
  startLoop();
})();
