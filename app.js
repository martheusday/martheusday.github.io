// ==========================================================================
// MARTHEUSDAY — 35MM FOCUS RITUAL & ARCHIVAL TYPEWRITER ZINE ENGINE
// Pure vanilla HTML/CSS/JS · Stockfish 10 · YouTube Music · Live 88x31 Toys
// ==========================================================================

(function () {
  "use strict";

  const CFG = window.SITE_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const esc = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(Math.floor(sec % 60)).padStart(2, "0");
  }

  function sizeHiDPICanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  let musicIsPlaying = false;
  let requestMusicStart = () => {};

  // ---------- SYNTHESIZED MECHANICAL 35MM SLR SHUTTER CLICK ----------
  function playShutterSound() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;

      // Two crisp mechanical curtain snaps (1st + 2nd curtain, ~35ms apart)
      [0, 0.038].forEach((offset, i) => {
        const len = Math.floor(ctx.sampleRate * 0.025);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let j = 0; j < len; j++) {
          data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (len * 0.22));
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;

        const filt = ctx.createBiquadFilter();
        filt.type = "bandpass";
        filt.frequency.value = i === 0 ? 2200 : 1450;
        filt.Q.value = 1.4;

        const gain = ctx.createGain();
        gain.gain.value = i === 0 ? 0.35 : 0.24;

        src.connect(filt);
        filt.connect(gain);
        gain.connect(ctx.destination);
        src.start(now + offset);
      });
    } catch (_) {}
  }

  // ---------- 1. 35MM MANUAL FOCUS VIEWFINDER ENTRY RITUAL ----------
  function drawMoodyWindowScene(canvas) {
    const { ctx, w, h } = sizeHiDPICanvas(canvas);
    // Warm tungsten-lit late dusk cityscape & window frame
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#101520");
    bg.addColorStop(0.55, "#26232a");
    bg.addColorStop(0.85, "#4e3326");
    bg.addColorStop(1, "#1a1412");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Warm golden bokeh streetlights
    [
      [0.16, 0.54, 42, "rgba(232, 162, 74, 0.34)"],
      [0.31, 0.44, 24, "rgba(198, 88, 62, 0.3)"],
      [0.68, 0.48, 48, "rgba(242, 186, 98, 0.36)"],
      [0.82, 0.58, 28, "rgba(128, 162, 186, 0.24)"],
      [0.5, 0.62, 34, "rgba(218, 134, 58, 0.28)"]
    ].forEach(([lx, ly, r, col]) => {
      const g = ctx.createRadialGradient(w * lx, h * ly, 2, w * lx, h * ly, r);
      g.addColorStop(0, col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w * lx, h * ly, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Architectural roofline silhouettes + glowing desk window
    ctx.fillStyle = "#110f0e";
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.fillRect(w * 0.08, h * 0.46, w * 0.16, h * 0.3);
    ctx.fillRect(w * 0.74, h * 0.38, w * 0.19, h * 0.36);
    ctx.fillStyle = "rgba(246, 198, 118, 0.85)";
    ctx.fillRect(w * 0.8, h * 0.48, w * 0.028, h * 0.065);
    ctx.fillRect(w * 0.84, h * 0.48, w * 0.028, h * 0.065);

    // Subtle film vignette
    const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.58)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  function initFocusGate() {
    const gate = $("focusGate");
    const slider = $("focusSlider");
    const sceneLayer = $("vfSceneLayer");
    const prism = $("splitPrism");
    const pTop = $("prismTop");
    const pBot = $("prismBot");
    const distEl = $("vfDistReadout");
    const stateEl = $("focusStateLabel");
    const shutterBtn = $("btnShutter");
    const flash = $("shutterFlash");
    const vfCv = $("vfCanvas");

    $("vfTitle").textContent = CFG.alias || "martheusday";
    $("vfCaption").textContent = CFG.entryCaption || "";

    const TARGET = 62; // Sweet spot around 2.4m

    function updateOptics() {
      const val = Number(slider.value);
      const diff = val - TARGET;
      const absDiff = Math.abs(diff);
      const inFocus = absDiff <= 8;

      const blurPx = inFocus ? 0 : Math.min(13, (absDiff - 6) * 0.24);
      sceneLayer.style.filter = `blur(${blurPx.toFixed(1)}px)`;

      // Physical split-prism half alignment
      const shift = inFocus ? 0 : Math.max(-18, Math.min(18, diff * 0.35));
      pTop.style.transform = `translateX(${shift.toFixed(1)}px)`;
      pBot.style.transform = `translateX(${(-shift).toFixed(1)}px)`;
      prism.classList.toggle("in-focus", inFocus);

      // Distance readout
      const distLabel =
        val < 18 ? "0.6m" :
        val < 40 ? "1.3m" :
        inFocus ? "2.4m" :
        val < 86 ? "5.2m" : "∞";
      distEl.textContent = inFocus ? `DIST: ${distLabel} [IN FOCUS]` : `DIST: ${distLabel} (SOFT)`;
      stateEl.textContent = inFocus ? "sharp — ready to shoot" : absDiff < 20 ? "almost there..." : "out of focus";
      shutterBtn.classList.toggle("ready", inFocus);
    }

    function openSite(withMusic) {
      playShutterSound();
      flash.classList.add("blink");
      setTimeout(() => {
        gate.classList.add("hidden");
        flash.classList.remove("blink");
        if (withMusic) requestMusicStart();
      }, 95);
    }

    drawMoodyWindowScene(vfCv);
    window.addEventListener("resize", () => {
      if (!gate.classList.contains("hidden")) drawMoodyWindowScene(vfCv);
    });

    slider.addEventListener("input", updateOptics);
    updateOptics();

    shutterBtn.addEventListener("click", () => openSite(true));
    $("btnEnterQuiet").addEventListener("click", () => {
      gate.classList.add("hidden");
    });
    $("btnRefocus").addEventListener("click", () => {
      slider.value = "18";
      updateOptics();
      gate.classList.remove("hidden");
      requestAnimationFrame(() => drawMoodyWindowScene(vfCv));
    });
  }

  // ---------- 2. HYDRATE ARCHIVAL PAPER CONTENT & INTERACTIVE TOYS ----------
  function formatWithRedactions(rawText) {
    return esc(rawText).replace(
      /\[\[([^\]]+)\]\]/g,
      '<span class="redacted" title="hover or tap to reveal">$1</span>'
    );
  }

  function drawRorschachInkblot(plateNum) {
    const cv = $("inkblotCanvas");
    if (!cv) return;
    const { ctx, w, h } = sizeHiDPICanvas(cv);
    ctx.clearRect(0, 0, w, h);

    // Subtle paper wash
    ctx.fillStyle = "#f4efe2";
    ctx.fillRect(0, 0, w, h);

    // Center fold crease
    ctx.strokeStyle = "rgba(34, 30, 25, 0.08)";
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();

    // Organic symmetrical India-ink blot layers
    const cx = w / 2;
    const blobs = 26 + Math.floor(Math.random() * 16);
    for (let i = 0; i < blobs; i++) {
      const spreadX = Math.pow(Math.random(), 1.35) * (w * 0.34);
      const y = h * 0.18 + Math.random() * (h * 0.64);
      const rx = 4 + Math.random() * (w * 0.075);
      const ry = 4 + Math.random() * (h * 0.095);
      const rot = Math.random() * Math.PI;
      const alpha = i % 5 === 0 ? 0.38 : 0.88;
      ctx.fillStyle = i % 9 === 0 ? `rgba(159, 57, 42, ${alpha * 0.72})` : `rgba(28, 25, 21, ${alpha})`;

      [cx - spreadX, cx + spreadX].forEach((bx, side) => {
        ctx.beginPath();
        ctx.ellipse(bx, y, rx, ry, side === 0 ? rot : -rot, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Tiny ink droplets around edges
    for (let d = 0; d < 28; d++) {
      const dx = Math.random() * (w * 0.4);
      const dy = h * 0.14 + Math.random() * (h * 0.72);
      const r = 0.8 + Math.random() * 1.8;
      ctx.fillStyle = "rgba(28, 25, 21, 0.55)";
      ctx.beginPath(); ctx.arc(cx - dx, dy, r, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }

    const romans = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
    $("blotPlateId").textContent = `PLATE ${romans[(plateNum - 1) % romans.length]}`;
  }

  function initPeekingMascotAndReel() {
    const mascotCv = $("peekingMascot");
    const reelCv = $("reelSprite");
    let frame = 0;

    function tick() {
      frame++;

      // Perched animated pixel desk camera/monitor mascot peeking over right sheet!
      if (mascotCv) {
        const ctx = mascotCv.getContext("2d");
        ctx.clearRect(0, 0, 48, 38);
        const bob = frame % 4 < 2 ? 0 : 1;
        const blink = frame % 14 === 0;

        // Antennae
        ctx.fillStyle = "#8a8070";
        ctx.fillRect(15, 3 + bob, 1, 5);
        ctx.fillRect(32, 3 + bob, 1, 5);
        ctx.fillStyle = "#9f392a";
        ctx.fillRect(14, 2 + bob, 3, 2);
        ctx.fillRect(31, 2 + bob, 3, 2);

        // Retro body
        ctx.fillStyle = "#221e19";
        ctx.fillRect(9, 8 + bob, 30, 23);
        ctx.fillStyle = "#dfd6c3";
        ctx.fillRect(10, 9 + bob, 28, 21);

        // Screen
        ctx.fillStyle = "#221e19";
        ctx.fillRect(12, 11 + bob, 19, 14);
        ctx.fillStyle = musicIsPlaying ? "#f6efe0" : "#e5dfd0";
        ctx.fillRect(13, 12 + bob, 17, 12);

        // Blinking eyes + rosy cheeks
        ctx.fillStyle = "#221e19";
        if (blink) {
          ctx.fillRect(16, 18 + bob, 3, 1);
          ctx.fillRect(24, 18 + bob, 3, 1);
        } else {
          ctx.fillRect(17, 17 + bob, 2, 2);
          ctx.fillRect(24, 17 + bob, 2, 2);
        }
        ctx.fillStyle = "#c86d5c";
        ctx.fillRect(15, 20 + bob, 2, 1);
        ctx.fillRect(26, 20 + bob, 2, 1);
        ctx.fillStyle = "#221e19";
        ctx.fillRect(20, 20 + bob, 3, 1);

        // Side knobs
        ctx.fillStyle = "#9f392a";
        ctx.fillRect(33, 12 + bob, 3, 3);
        ctx.fillStyle = "#4a6650";
        ctx.fillRect(33, 17 + bob, 3, 3);

        // Little pixel paws gripping the top border of the paper sheet!
        ctx.fillStyle = "#221e19";
        ctx.fillRect(12, 31, 6, 4);
        ctx.fillRect(30, 31, 6, 4);
        ctx.fillStyle = "#ece5d5";
        ctx.fillRect(13, 32, 4, 2);
        ctx.fillRect(31, 32, 4, 2);

        // Floating music note when YT Music is playing
        if (musicIsPlaying) {
          const ny = 8 - (frame % 4);
          ctx.fillStyle = "#e8a751";
          ctx.fillRect(42, ny, 2, 5);
          ctx.fillRect(43, ny, 3, 1);
          ctx.fillRect(40, ny + 4, 3, 2);
        }
      }

      // Spinning pixel reel inside the slide-out audio drawer
      if (reelCv) {
        const ctx = reelCv.getContext("2d");
        ctx.clearRect(0, 0, 16, 16);
        ctx.fillStyle = "#e6dfd0";
        ctx.fillRect(3, 1, 10, 14);
        ctx.fillRect(1, 3, 14, 10);
        ctx.fillStyle = "#9f392a";
        ctx.fillRect(6, 6, 4, 4);
        const step = musicIsPlaying ? frame % 4 : 0;
        ctx.fillStyle = "#161513";
        if (step % 2 === 0) {
          ctx.fillRect(7, 3, 2, 2); ctx.fillRect(7, 11, 2, 2);
          ctx.fillRect(3, 7, 2, 2); ctx.fillRect(11, 7, 2, 2);
        } else {
          ctx.fillRect(4, 4, 2, 2); ctx.fillRect(10, 4, 2, 2);
          ctx.fillRect(4, 10, 2, 2); ctx.fillRect(10, 10, 2, 2);
        }
      }
    }
    tick();
    setInterval(tick, 240);
  }

  function initPaperContent() {
    document.title = CFG.alias || "martheusday";
    $("topDomain").textContent = `${CFG.domainLabel || "martheusday.github.io"} // archival zine`;
    $("mastheadTitle").textContent = CFG.spacedTitle || "m a r t h e u s d a y";
    $("welcomeTitle").textContent = CFG.welcomeTitle || "Field Manuscript No. 021";
    $("feelingSub").textContent = `feeling: ${CFG.feeling || "quiet & curious"}`;
    $("statusNote").textContent = CFG.statusNote || "";

    // Welcome prose with hover/tap redactions
    $("welcomeProse").innerHTML = (CFG.welcomeParagraphs || [])
      .map((p) => `<p>${formatWithRedactions(p)}</p>`)
      .join("");
    $("welcomeProse").querySelectorAll(".redacted").forEach((el) => {
      el.addEventListener("click", () => el.classList.toggle("revealed"));
    });

    // Home featured 35mm contact strip
    if (CFG.featuredStill) {
      $("homeStillWrap").innerHTML = `<img src="${esc(CFG.featuredStill)}" alt="Featured still" />`;
    } else {
      const drawHomeStill = () => {
        const cv = $("homeStillCanvas");
        if (cv && cv.getBoundingClientRect().width > 0) drawMoodyWindowScene(cv);
      };
      drawHomeStill();
      window.addEventListener("resize", drawHomeStill);
    }

    // Library / Film Slips (with optional classic blue word nod)
    $("libraryTray").innerHTML = (CFG.library || [])
      .map((item) => {
        let titleHtml = esc(item.title);
        if (item.blueWord) {
          const bw = esc(item.blueWord);
          titleHtml = titleHtml.replace(bw, `<span class="blue-nod">${bw}</span>`);
        }
        return `<div class="index-slip"><span class="slip-title">${titleHtml}</span><span class="slip-sub">${esc(item.sub)}</span></div>`;
      })
      .join("");

    // FAQ
    $("faqList").innerHTML = (CFG.faq || [])
      .map((f) => `<div class="faq-item"><p class="faq-q">Q: ${esc(f.q)}</p><p class="faq-a">${esc(f.a)}</p></div>`)
      .join("");

    // Changelog
    $("changelogList").innerHTML = (CFG.changelog || [])
      .map((c) => `<li><span class="log-date">${esc(c.date)}</span>${esc(c.text)}</li>`)
      .join("");

    // Quotes
    const quotes = CFG.quotes || [];
    let qIdx = 0;
    function showQuote() {
      if (!quotes.length) return;
      const q = quotes[qIdx % quotes.length];
      $("quoteText").textContent = `"${q.text}"`;
      $("quoteAuthor").textContent = `— ${q.author}`;
    }
    $("btnNextQuote").addEventListener("click", () => { qIdx = (qIdx + 1) % Math.max(1, quotes.length); showQuote(); });
    showQuote();

    // Inkblot lab
    let plate = 1;
    drawRorschachInkblot(plate);
    $("btnNewBlot").addEventListener("click", () => { plate++; drawRorschachInkblot(plate); });
    window.addEventListener("resize", () => drawRorschachInkblot(plate));

    // Dither toggle
    $("btnToggleDither").addEventListener("click", () => {
      const off = document.body.classList.toggle("dither-off");
      $("btnToggleDither").textContent = off ? "dither: off" : "dither: on";
    });

    // Live UTC+8 clock
    function tickClock() {
      const now = new Date();
      const ph = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 8 * 3600000);
      $("localClock").textContent = `${String(ph.getHours()).padStart(2, "0")}:${String(ph.getMinutes()).padStart(2, "0")} UTC+8`;
    }
    tickClock();
    setInterval(tickClock, 15000);
  }

  // ---------- 3. INTERACTIVE 88x31 LIVE MICRO-CANVAS WALL + WAVE RIPPLE ----------
  function initButtonWall() {
    const wall = $("buttonWall");
    if (!wall) return;

    function makeCanvasBtn(title) {
      const cv = document.createElement("canvas");
      cv.width = 88;
      cv.height = 31;
      cv.className = "wall-btn";
      cv.title = title;
      wall.appendChild(cv);
      return cv;
    }

    // LIVE 1: Conway's Game of Life (44x15 cells)
    const golCv = makeCanvasBtn("Live Conway's Game of Life (click to re-seed)");
    const golW = 44, golH = 15;
    let gol = Array.from({ length: golH }, () => Array.from({ length: golW }, () => (Math.random() < 0.34 ? 1 : 0)));
    function seedGol() {
      gol = Array.from({ length: golH }, () => Array.from({ length: golW }, () => (Math.random() < 0.36 ? 1 : 0)));
    }
    golCv.addEventListener("click", seedGol);
    setInterval(() => {
      const next = Array.from({ length: golH }, () => Array(golW).fill(0));
      let alive = 0;
      for (let y = 0; y < golH; y++) for (let x = 0; x < golW; x++) {
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (dx || dy) n += gol[(y + dy + golH) % golH][(x + dx + golW) % golW];
        }
        next[y][x] = gol[y][x] ? (n === 2 || n === 3 ? 1 : 0) : (n === 3 ? 1 : 0);
        alive += next[y][x];
      }
      gol = alive < 12 ? Array.from({ length: golH }, () => Array.from({ length: golW }, () => (Math.random() < 0.35 ? 1 : 0))) : next;
      const ctx = golCv.getContext("2d");
      ctx.fillStyle = "#141311"; ctx.fillRect(0, 0, 88, 31);
      for (let y = 0; y < golH; y++) for (let x = 0; x < golW; x++) {
        if (gol[y][x]) { ctx.fillStyle = (x + y) % 5 === 0 ? "#d98c3a" : "#ece5d5"; ctx.fillRect(x * 2, y * 2 + 1, 2, 2); }
      }
    }, 220);

    // LIVE 2: Procedural Maze Carver (click to restart)
    const mazeCv = makeCanvasBtn("Live Procedural Maze Generator (click to restart)");
    const mw = 21, mh = 7;
    let maze, stack;
    function resetMaze() {
      maze = Array.from({ length: mh }, () => Array(mw).fill(0));
      maze[1][1] = 1;
      stack = [[1, 1]];
    }
    resetMaze();
    mazeCv.addEventListener("click", resetMaze);
    setInterval(() => {
      if (!stack.length) resetMaze();
      const [cx, cy] = stack[stack.length - 1];
      const dirs = [[0,-2],[0,2],[-2,0],[2,0]].filter(([dx, dy]) => {
        const nx = cx + dx, ny = cy + dy;
        return nx > 0 && nx < mw - 1 && ny > 0 && ny < mh - 1 && maze[ny][nx] === 0;
      });
      if (dirs.length) {
        const [dx, dy] = dirs[Math.floor(Math.random() * dirs.length)];
        maze[cy + dy / 2][cx + dx / 2] = 1;
        maze[cy + dy][cx + dx] = 1;
        stack.push([cx + dx, cy + dy]);
      } else {
        stack.pop();
      }
      const ctx = mazeCv.getContext("2d");
      ctx.fillStyle = "#191714"; ctx.fillRect(0, 0, 88, 31);
      for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
        if (maze[y][x]) { ctx.fillStyle = "#ece5d5"; ctx.fillRect(x * 4 + 2, y * 4 + 2, 4, 4); }
      }
      if (stack.length) {
        const [hx, hy] = stack[stack.length - 1];
        ctx.fillStyle = "#9f392a";
        ctx.fillRect(hx * 4 + 2, hy * 4 + 2, 4, 4);
      }
    }, 110);

    // LIVE 3: Scrolling 35mm Film Strip
    const filmCv = makeCanvasBtn("35mm · 24fps film strip");
    let filmOffset = 0;
    setInterval(() => {
      filmOffset = (filmOffset + 2) % 22;
      const ctx = filmCv.getContext("2d");
      ctx.fillStyle = "#141210"; ctx.fillRect(0, 0, 88, 31);
      for (let x = -filmOffset; x < 96; x += 22) {
        ctx.fillStyle = "#d98c3a";
        ctx.fillRect(x + 2, 2, 4, 3); ctx.fillRect(x + 12, 2, 4, 3);
        ctx.fillRect(x + 2, 26, 4, 3); ctx.fillRect(x + 12, 26, 4, 3);
        ctx.fillStyle = "#2c261f";
        ctx.fillRect(x + 2, 7, 18, 17);
        ctx.fillStyle = "rgba(236, 229, 213, 0.28)";
        ctx.fillRect(x + 5, 11, 12, 9);
      }
    }, 90);

    // LIVE 4: Falling Pixel Rain
    const rainCv = makeCanvasBtn("Late-night pixel rain");
    const drops = Array.from({ length: 18 }, () => ({ x: Math.random() * 88, y: Math.random() * 31, s: 1.5 + Math.random() * 2 }));
    setInterval(() => {
      const ctx = rainCv.getContext("2d");
      ctx.fillStyle = "rgba(18, 22, 28, 0.45)"; ctx.fillRect(0, 0, 88, 31);
      ctx.fillStyle = "#c9d4dc";
      drops.forEach((d) => {
        d.y += d.s; d.x -= 0.4;
        if (d.y > 31) { d.y = -4; d.x = Math.random() * 94; }
        ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 4);
      });
    }, 75);

    // 4 Hand-Crafted Vintage Static Stamps
    [
      { bg: "#9f392a", fg: "#f8f3e8", sub: "#f2c694", top: "MARTHEUS", bot: "DAY // 21" },
      { bg: "#25211c", fg: "#ece5d5", sub: "#7fb385", top: "BOOTLOADER", bot: "UNLOCKED" },
      { bg: "#dfd6c3", fg: "#221e19", sub: "#9f392a", top: "CHESS", bot: "~1700 ELO" },
      { bg: "#3a4d3f", fg: "#f4efe2", sub: "#d7e6cf", top: "NO AI", bot: "SLOP HERE" }
    ].forEach((b) => {
      const cv = makeCanvasBtn(`${b.top} ${b.bot}`);
      const ctx = cv.getContext("2d");
      ctx.fillStyle = b.bg; ctx.fillRect(0, 0, 88, 31);
      ctx.strokeStyle = "rgba(255,255,255,0.22)"; ctx.strokeRect(1.5, 1.5, 85, 28);
      ctx.font = "bold 8px 'Courier Prime', monospace"; ctx.textBaseline = "top";
      ctx.fillStyle = b.fg; ctx.fillText(b.top, 8, 7);
      ctx.font = "7px 'Courier Prime', monospace";
      ctx.fillStyle = b.sub; ctx.fillText(b.bot, 8, 18);
    });

    // Trailing Cursor Wave Ripple (pure vanilla JS!)
    wall.querySelectorAll(".wall-btn").forEach((btn) => {
      let timer = null;
      btn.addEventListener("mouseenter", () => {
        clearTimeout(timer);
        btn.classList.add("btn-wave");
      });
      btn.addEventListener("mouseleave", () => {
        timer = setTimeout(() => btn.classList.remove("btn-wave"), 170);
      });
    });
  }

  // ---------- 4. PAGE ROUTER ----------
  let onCinemaShown = () => {};
  function initRouter() {
    const pages = ["home", "cinema", "devices", "notes", "chess", "guestbook"];
    function showPage(name, pushHash) {
      const p = pages.includes(name) ? name : "home";
      document.querySelectorAll(".page-pane").forEach((el) => el.classList.toggle("active", el.id === `page-${p}`));
      document.querySelectorAll("[data-page]").forEach((btn) => {
        const active = btn.getAttribute("data-page") === p;
        btn.classList.toggle("active", active);
        const arrow = btn.querySelector(".arrow");
        if (arrow) arrow.textContent = active ? ">" : "·";
      });
      if (pushHash && location.hash !== `#${p}`) history.replaceState(null, "", `#${p}`);
      if (p === "cinema") requestAnimationFrame(() => onCinemaShown());
    }
    document.querySelectorAll("[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => showPage(btn.getAttribute("data-page"), true));
    });
    window.addEventListener("hashchange", () => {
      const h = location.hash.replace(/^#/, "");
      if (pages.includes(h)) showPage(h, false);
    });
    const initHash = location.hash.replace(/^#/, "");
    showPage(pages.includes(initHash) ? initHash : "home", false);
  }

  // ---------- 5. SLIDE-OUT YOUTUBE MUSIC DRAWER ----------
  const PLAY_SVG = '<path d="M4 2.5l9.5 5.5L4 13.5V2.5z"/>';
  const PAUSE_SVG = '<path d="M3.5 2.5h3v11h-3v-11zm6 0h3v11h-3v-11z"/>';

  function extractPlaylistId(urlOrId) {
    if (!urlOrId) return "";
    const m = String(urlOrId).match(/[?&]list=([a-zA-Z0-9_-]+)/);
    return m ? m[1] : String(urlOrId).trim();
  }

  function initMusicDrawer() {
    const musicCfg = CFG.music || {};
    const playlistId = extractPlaylistId(musicCfg.playlistUrl || "");

    const drawer = $("musicDrawer");
    const tabBtn = $("btnDrawerToggle");
    const ledEl = $("deckLed");
    const titleEl = $("trackTitle");
    const artistEl = $("trackArtist");
    const curEl = $("timeCurrent");
    const totEl = $("timeTotal");
    const scrubEl = $("scrubBar");
    const volEl = $("volumeBar");
    const listEl = $("tracklist");
    const extLink = $("ytExternalLink");
    const shuffleBtn = $("btnShuffle");

    if (extLink && playlistId) extLink.href = `https://music.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`;

    tabBtn.addEventListener("click", () => {
      const min = drawer.classList.toggle("minimized");
      tabBtn.textContent = min ? "♪" : "–";
    });
    $("btnQueueToggle").addEventListener("click", () => {
      $("drawerQueue").classList.toggle("open");
    });

    let ytPlayer = null, ytReady = false, pendingAutoPlay = false;
    let isPlaying = false, isShuffled = false, isScrubbing = false;
    let videoIds = [], currentIdx = 0, consecutiveErrors = 0;
    const titleCache = {};

    requestMusicStart = () => {
      pendingAutoPlay = true;
      if (ytReady && ytPlayer) {
        try { ytPlayer.playVideo(); } catch (_) {}
      }
    };

    function updatePlayUI() {
      musicIsPlaying = isPlaying;
      $("playIcon").innerHTML = isPlaying ? PAUSE_SVG : PLAY_SVG;
      drawer.classList.toggle("is-playing", isPlaying);
    }

    function setTrackReadout(title, artist) {
      titleEl.textContent = title || "YouTube Music";
      artistEl.textContent = artist || "press play";
    }

    function renderTracklist() {
      if (!videoIds.length) {
        listEl.innerHTML = `<li class="track-item"><span class="track-item-name">press play to load queue</span></li>`;
        return;
      }
      listEl.innerHTML = videoIds
        .map((vid, i) => {
          const c = titleCache[vid];
          const lbl = c ? c.title : `Track ${String(i + 1).padStart(2, "0")}`;
          return `<li class="track-item ${i === currentIdx ? "active" : ""}" data-idx="${i}"><span class="track-item-name">${String(i + 1).padStart(2, "0")}. ${esc(lbl)}</span><span>${i === currentIdx && isPlaying ? "▶" : ""}</span></li>`;
        })
        .join("");
      listEl.querySelectorAll(".track-item").forEach((item) => {
        item.addEventListener("click", () => {
          const idx = Number(item.getAttribute("data-idx"));
          if (ytReady && ytPlayer && Number.isFinite(idx)) { consecutiveErrors = 0; ytPlayer.playVideoAt(idx); }
        });
      });
    }

    let metaFetched = false;
    function enrichQueueTitles() {
      if (metaFetched || !videoIds.length) return;
      metaFetched = true;
      videoIds.slice(0, 35).forEach((vid, idx) => {
        if (titleCache[vid]) return;
        setTimeout(() => {
          fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${encodeURIComponent(vid)}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
              if (data && data.title) {
                const author = (data.author_name || "").replace(/\s*-\s*Topic$/i, "");
                titleCache[vid] = { title: data.title, author };
                if (videoIds[currentIdx] === vid && titleEl.textContent.startsWith("Track ")) setTrackReadout(data.title, author || "YouTube Music");
                renderTracklist();
              }
            })
            .catch(() => {});
        }, idx * 80);
      });
    }

    function syncVideoMeta() {
      if (!ytPlayer || !ytReady) return;
      try {
        const list = ytPlayer.getPlaylist();
        if (Array.isArray(list) && list.length) {
          const changed = list.length !== videoIds.length;
          videoIds = list;
          if (changed) enrichQueueTitles();
        }
        const idx = ytPlayer.getPlaylistIndex();
        if (typeof idx === "number" && idx >= 0) currentIdx = idx;
        const data = ytPlayer.getVideoData ? ytPlayer.getVideoData() : null;
        if (data && data.video_id) {
          const author = (data.author || "").replace(/\s*-\s*Topic$/i, "");
          if (data.title) {
            titleCache[data.video_id] = { title: data.title, author };
            setTrackReadout(data.title, author || "YouTube Music");
          }
          if (extLink) extLink.href = `https://music.youtube.com/watch?v=${encodeURIComponent(data.video_id)}&list=${encodeURIComponent(playlistId)}`;
        }
        renderTracklist();
      } catch (_) {}
    }

    function mountYT() {
      if (!playlistId) { ledEl.textContent = "NONE"; setTrackReadout("No playlist", "Add playlistUrl in config.js"); return; }
      if (location.protocol === "file:") { ledEl.textContent = "HTTPS"; setTrackReadout("YouTube Music", "Plays live on martheusday.github.io"); renderTracklist(); return; }

      const boot = () => {
        const pv = { listType: "playlist", list: playlistId, autoplay: 0, controls: 0, disablekb: 1, fs: 0, modestbranding: 1, playsinline: 1, rel: 0 };
        if (location.origin && location.origin !== "null") pv.origin = location.origin;
        ytPlayer = new window.YT.Player("ytPlayerMount", {
          height: "200", width: "200", playerVars: pv,
          events: {
            onReady: (ev) => {
              ytReady = true;
              ev.target.setVolume(Number(volEl.value) || 70);
              ledEl.textContent = "READY";
              setTrackReadout("YouTube Music ready", "press play");
              syncVideoMeta();
              setTimeout(syncVideoMeta, 800);
              if (pendingAutoPlay) { try { ev.target.playVideo(); } catch (_) {} }
            },
            onStateChange: (ev) => {
              const S = window.YT.PlayerState;
              if (ev.data === S.PLAYING) { isPlaying = true; consecutiveErrors = 0; ledEl.textContent = "PLAY"; syncVideoMeta(); }
              else if (ev.data === S.PAUSED) { isPlaying = false; ledEl.textContent = "PAUSE"; }
              else if (ev.data === S.BUFFERING) { ledEl.textContent = "LOAD"; syncVideoMeta(); }
              else if (ev.data === S.CUED) { isPlaying = false; ledEl.textContent = "READY"; syncVideoMeta(); }
              else if (ev.data === S.ENDED) { isPlaying = false; ledEl.textContent = "END"; }
              updatePlayUI(); renderTracklist();
            },
            onError: () => {
              consecutiveErrors++;
              if (consecutiveErrors <= 8 && ytPlayer) {
                artistEl.textContent = "skipping restricted…";
                setTimeout(() => { try { ytPlayer.nextVideo(); } catch (_) {} }, 450);
              } else { isPlaying = false; ledEl.textContent = "LOCKED"; updatePlayUI(); }
            }
          }
        });
      };

      if (window.YT && window.YT.Player) boot();
      else {
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => { if (typeof prev === "function") prev(); boot(); };
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api"; tag.async = true;
        document.head.appendChild(tag);
      }
    }

    $("btnPlay").addEventListener("click", () => {
      if (!ytReady || !ytPlayer) return;
      consecutiveErrors = 0;
      if (isPlaying) ytPlayer.pauseVideo(); else ytPlayer.playVideo();
    });
    $("btnPrev").addEventListener("click", () => { if (ytReady && ytPlayer) { consecutiveErrors = 0; ytPlayer.previousVideo(); } });
    $("btnNext").addEventListener("click", () => { if (ytReady && ytPlayer) { consecutiveErrors = 0; ytPlayer.nextVideo(); } });
    shuffleBtn.addEventListener("click", () => {
      isShuffled = !isShuffled; shuffleBtn.classList.toggle("toggled", isShuffled);
      if (ytReady && ytPlayer && ytPlayer.setShuffle) ytPlayer.setShuffle(isShuffled);
    });
    volEl.addEventListener("input", () => { if (ytReady && ytPlayer) ytPlayer.setVolume(Number(volEl.value)); });
    scrubEl.addEventListener("pointerdown", () => { isScrubbing = true; });
    scrubEl.addEventListener("pointerup", () => { isScrubbing = false; });
    scrubEl.addEventListener("change", () => {
      isScrubbing = false;
      if (!ytReady || !ytPlayer) return;
      const dur = ytPlayer.getDuration ? ytPlayer.getDuration() : 0;
      if (dur > 0) ytPlayer.seekTo((parseFloat(scrubEl.value) / 100) * dur, true);
    });

    setInterval(() => {
      if (!ytReady || !ytPlayer || isScrubbing) return;
      try {
        const cur = ytPlayer.getCurrentTime ? ytPlayer.getCurrentTime() : 0;
        const dur = ytPlayer.getDuration ? ytPlayer.getDuration() : 0;
        if (dur > 0) {
          curEl.textContent = formatTime(cur);
          totEl.textContent = formatTime(dur);
          scrubEl.value = String(Math.min(100, (cur / dur) * 100));
        }
      } catch (_) {}
    }, 350);

    renderTracklist();
    mountYT();
  }

  // ---------- 6. CINEMA, DEVICES & NOTES ----------
  function renderProceduralScene(canvas, scene) {
    const { ctx, w, h } = sizeHiDPICanvas(canvas);
    ctx.clearRect(0, 0, w, h);
    if (scene === "tungsten-window") {
      ctx.fillStyle = "#0b0b0a"; ctx.fillRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w * 0.72, h * 0.34, 4, w * 0.72, h * 0.34, w * 0.68);
      g.addColorStop(0, "rgba(242, 182, 99, 0.85)"); g.addColorStop(0.3, "rgba(196, 114, 42, 0.34)"); g.addColorStop(1, "rgba(10,10,9,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(9, 9, 8, 0.72)"; ctx.fillRect(w * 0.12, h * 0.68, w * 0.76, h * 0.32);
    } else if (scene === "rain-bokeh") {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#0c1014"); bg.addColorStop(1, "#141210");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      [[0.18, 0.42, 26, "rgba(226, 146, 58, 0.35)"], [0.38, 0.5, 16, "rgba(205, 76, 62, 0.3)"], [0.62, 0.38, 32, "rgba(238, 176, 94, 0.28)"], [0.8, 0.46, 20, "rgba(124, 165, 186, 0.25)"]].forEach(([lx, ly, r, col]) => {
        const rg = ctx.createRadialGradient(w * lx, h * ly, 1, w * lx, h * ly, r);
        rg.addColorStop(0, col); rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(w * lx, h * ly, r * 0.75, r * 1.25, 0, 0, Math.PI * 2); ctx.fill();
      });
    } else if (scene === "corridor") {
      ctx.fillStyle = "#0e0e0e"; ctx.fillRect(0, 0, w, h);
      const dw = w * 0.26, dh = h * 0.68, dx = w * 0.56, dy = h * 0.16;
      const dg = ctx.createLinearGradient(dx, dy, dx, dy + dh);
      dg.addColorStop(0, "#d6d3cb"); dg.addColorStop(1, "#6f6d67");
      ctx.fillStyle = dg; ctx.fillRect(dx, dy, dw, dh);
      ctx.fillStyle = "#121212";
      ctx.beginPath(); ctx.arc(dx + dw * 0.38, dy + dh * 0.56, Math.max(4, h * 0.045), 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(dx + dw * 0.31, dy + dh * 0.62, dw * 0.15, dh * 0.38);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      sky.addColorStop(0, "#101a26"); sky.addColorStop(0.65, "#233649"); sky.addColorStop(1, "#4e565e");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h * 0.72);
      ctx.fillStyle = "#0c0d0e"; ctx.fillRect(0, h * 0.68, w, h * 0.32);
      ctx.fillStyle = "#121314"; ctx.fillRect(w * 0.14, h * 0.44, w * 0.24, h * 0.28);
      ctx.fillStyle = "rgba(232, 160, 74, 0.85)"; ctx.fillRect(w * 0.22, h * 0.54, w * 0.032, h * 0.065);
    }
  }

  function initSubpages() {
    const frames = CFG.frames || [];
    const grid = $("framesGrid");
    grid.innerHTML = frames
      .map(
        (f, i) => `
        <article class="frame-card" data-frame="${i}" tabindex="0" role="button">
          <div class="frame-media">${f.image ? `<img src="${esc(f.image)}" alt="${esc(f.title)}" loading="lazy" />` : `<canvas data-scene="${esc(f.scene)}"></canvas>`}</div>
          <div class="frame-title">${esc(f.title)}</div>
          <span class="frame-spec">${esc(f.id)} · ${esc(f.spec)}</span>
          <p class="frame-note">${esc(f.note)}</p>
        </article>`
      )
      .join("");

    function drawAllFrames() {
      grid.querySelectorAll("canvas[data-scene]").forEach((cv) => {
        if (cv.getBoundingClientRect().width > 0) renderProceduralScene(cv, cv.getAttribute("data-scene"));
      });
    }
    onCinemaShown = drawAllFrames;
    drawAllFrames();
    window.addEventListener("resize", drawAllFrames);

    $("cinemaStudy").innerHTML = (CFG.cinemaStudy || [])
      .map((s) => `<div><div class="study-name">${esc(s.name)}</div><p class="study-detail">${esc(s.detail)}</p></div>`)
      .join("");

    const lb = $("lightbox"), lbStage = $("lbStage");
    function openLB(idx) {
      const f = frames[idx]; if (!f) return;
      $("lbMeta").textContent = `${f.id} // ${f.title} — ${f.spec}`;
      $("lbCaption").textContent = f.note;
      lbStage.innerHTML = f.image ? `<img src="${esc(f.image)}" alt="${esc(f.title)}" />` : `<canvas id="lbCanvas"></canvas>`;
      lb.classList.add("open");
      if (!f.image) requestAnimationFrame(() => { const cv = $("lbCanvas"); if (cv) renderProceduralScene(cv, f.scene); });
    }
    grid.querySelectorAll(".frame-card").forEach((c) => c.addEventListener("click", () => openLB(Number(c.getAttribute("data-frame")))));
    $("lbClose").addEventListener("click", () => lb.classList.remove("open"));
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.classList.remove("open"); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") lb.classList.remove("open"); });

    $("deviceList").innerHTML = (CFG.devices || [])
      .map((d) => `<div class="dev-item"><div class="dev-top"><span class="dev-name">${esc(d.device)}</span><span class="dev-state">${esc(d.state)}</span></div><div class="dev-build">${esc(d.build)}</div><p class="dev-note">${esc(d.note)}</p></div>`)
      .join("");

    const notesEl = $("notesList");
    notesEl.innerHTML = (CFG.notes || [])
      .map(
        (n, i) => `
        <article class="note-entry ${i === 0 ? "open" : ""}">
          <button type="button" class="note-trigger" aria-expanded="${i === 0 ? "true" : "false"}">
            <div><span class="note-title">${esc(n.title)}</span><span class="note-topic">${esc(n.date)} · ${esc(n.topic)}</span></div>
            <span class="note-plus">${i === 0 ? "−" : "+"}</span>
          </button>
          <div class="note-body">${esc(n.body)}</div>
        </article>`
      )
      .join("");
    notesEl.querySelectorAll(".note-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const entry = btn.closest(".note-entry");
        const open = entry.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(open));
        btn.querySelector(".note-plus").textContent = open ? "−" : "+";
      });
    });
  }

  // ---------- 7. CHESS (STOCKFISH 10 + NEO SVG + DRAG-AND-DROP) ----------
  function initChess() {
    const chessCfg = CFG.chess || {};
    $("chessBlurb").textContent = chessCfg.blurb || "";
    if (chessCfg.profileUrl) {
      const link = $("chessProfileLink");
      link.href = chessCfg.profileUrl;
      link.textContent = `${chessCfg.profileLabel || "chess profile"} ↗`;
      link.style.display = "inline-flex";
    }

    function pieceSVG(code) {
      const isW = code[0] === "w", t = code[1];
      const fill = isW ? "#f8f7f3" : "#2f2d2b";
      const shade = isW ? "rgba(0,0,0,0.11)" : "rgba(0,0,0,0.28)";
      const stroke = isW ? "#262421" : "#151413";
      const detail = isW ? "#262421" : "#d6d1c7";
      const shapes = {
        P: `<path d="M22.5 9.2c-2.6 0-4.7 2.1-4.7 4.7 0 1.4.6 2.7 1.6 3.5-2.1 1-3.3 2.5-3.3 4.2 0 1 .4 1.9 1.1 2.5-3.3 2.3-5.3 6.1-5.7 11.4 0 .8.6 1.5 1.5 1.5h19c.9 0 1.5-.7 1.5-1.5-.4-5.3-2.4-9.1-5.7-11.4.7-.6 1.1-1.5 1.1-2.5 0-1.7-1.2-3.2-3.3-4.2 1-.8 1.6-2.1 1.6-3.5 0-2.6-2.1-4.7-4.7-4.7z" fill="${fill}" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"/><path d="M22.5 9.8c2.2 0 4 1.8 4 4.1 0 1.4-.7 2.5-1.6 3.3 1.9.9 3 2.2 3 3.9 0 1-.4 1.8-1 2.4 3 2.1 4.9 5.7 5.3 10.8 0 .5-.3.9-.8.9h-4.6c-.4-5.2-1.8-9.2-4.3-11.5v-13.9z" fill="${shade}"/><path d="M16.2 24.1h12.6" stroke="${detail}" stroke-width="1.2" stroke-linecap="round" opacity="0.65"/>`,
        R: `<path d="M12.5 10h4.5v3.5h3.2V10h4.6v3.5H28V10h4.5v7.5l-3.2 2.8v10.2l3.7 3.2V37H12v-3.3l3.7-3.2V20.3l-3.2-2.8V10z" fill="${fill}" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"/><path d="M25.5 10h7v7.5l-3.2 2.8v10.2l3.7 3.2V37h-6.5v-3.3l-1-3.2V20.3l0-10.3z" fill="${shade}"/><path d="M15.7 20.3h13.6M15.7 30.5h13.6M13.5 33.7h18" stroke="${detail}" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>`,
        N: `<path d="M12 37v-3.2c0-.7.4-1.3 1-1.6 1.8-.9 3.6-3.4 4.1-6.5.2-1.2.1-2.5-.4-3.7-1.7.7-3.4 1.8-4.8 2.4-1 .4-2.1-.1-2.5-1.1l-.7-1.9c-.3-.8 0-1.7.7-2.2 2.9-2.2 5.4-5.5 7.4-8.4.4-.6 1.1-1 1.8-1h.8l1.2-2.5c.3-.6 1.1-.7 1.5-.2l1.8 2.2c5.4.5 9.8 4.4 10.6 10.6.6 4.7-.6 9.8-2.6 13.7.7.4 1.1 1 1.1 1.8V37H12z" fill="${fill}" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"/><path d="M24 10.8c4.8.7 8.4 4.3 9.1 9.8.5 4.4-.5 9.2-2.4 12.8l.9 1.1V37h-5.8c2-4 3.4-9.2 2.8-14.5-.5-4.3-2.2-8.2-4.6-11.7z" fill="${shade}"/><circle cx="17.8" cy="15.8" r="1.25" fill="${detail}"/><path d="M12.6 20.8c.5-.3 1-.3 1.4 0M14.5 33.4h16.2" stroke="${detail}" stroke-width="1.25" stroke-linecap="round" opacity="0.75"/>`,
        B: `<circle cx="22.5" cy="8.6" r="2.6" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/><path d="M22.5 11.4c-5.4 3.4-8.2 8.2-7.1 14.3.3 1.7 1.3 3.1 2.7 3.9l-2.3 2.9c-.4.5-.3 1.2.1 1.6L12 37h21l-3.9-2.9c.4-.4.5-1.1.1-1.6l-2.3-2.9c1.4-.8 2.4-2.2 2.7-3.9 1.1-6.1-1.7-10.9-7.1-14.3z" fill="${fill}" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"/><path d="M22.5 12c4.7 3.2 7.2 7.8 6.3 13.4-.3 1.6-1.2 2.8-2.5 3.6l2.2 2.8 3.6 4.4h-6.8l-2.8-5.5V12z" fill="${shade}"/><path d="M20.2 18.2l5.4-5.4" stroke="${stroke}" stroke-width="2.1" stroke-linecap="round"/><path d="M17.5 29.4h10M15.8 33.4h13.4" stroke="${detail}" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>`,
        Q: `<path d="M12.2 37l1.3-4.2L8.5 16.5l5.8 6.3 1.4-9.1 4.8 7.5 2-9.6 2 9.6 4.8-7.5 1.4 9.1 5.8-6.3-5 16.3L32.8 37H12.2z" fill="${fill}" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"/><path d="M22.5 11.6l2 9.6 4.8-7.5 1.4 9.1 5.8-6.3-5 16.3L32.8 37h-6.6l1-4.2-4.7-21.2z" fill="${shade}"/><circle cx="8.3" cy="14.6" r="2.1" fill="${fill}" stroke="${stroke}" stroke-width="1.45"/><circle cx="15.5" cy="11.8" r="2.1" fill="${fill}" stroke="${stroke}" stroke-width="1.45"/><circle cx="22.5" cy="9.8" r="2.2" fill="${fill}" stroke="${stroke}" stroke-width="1.45"/><circle cx="29.5" cy="11.8" r="2.1" fill="${fill}" stroke="${stroke}" stroke-width="1.45"/><circle cx="36.7" cy="14.6" r="2.1" fill="${fill}" stroke="${stroke}" stroke-width="1.45"/><path d="M14.2 32.5h16.6M13.2 35h18.6" stroke="${detail}" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>`,
        K: `<path d="M22.5 5.8v7.6M19.2 8.9h6.6" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/><path d="M22.5 6.4v6.4M19.8 8.9h5.4" stroke="${isW ? "#f8f7f3" : "#d6d1c7"}" stroke-width="1" stroke-linecap="round" opacity="0.45"/><path d="M12.8 37l1.2-3.8c-4.7-3.4-6.3-10.2-3.4-14.5 2.4-3.5 7.4-3.6 10.4-.6l1.5 1.5 1.5-1.5c3-3 8-2.9 10.4.6 2.9 4.3 1.3 11.1-3.4 14.5L32.2 37H12.8z" fill="${fill}" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"/><path d="M22.5 19.6l1.5-1.5c3-3 8-2.9 10.4.6 2.9 4.3 1.3 11.1-3.4 14.5L32.2 37h-6.8l.9-3.8c2.6-2.8 3.6-7.8 1.5-11.2-.8-1.4-2.8-2.4-5.3-2.4z" fill="${shade}"/><path d="M22.5 19.8v11.8M14.4 33h16.2M13.6 35.2h17.8" stroke="${detail}" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>`
      };
      return `<svg class="chess-piece" viewBox="0 0 45 45" aria-hidden="true">${shapes[t] || ""}</svg>`;
    }

    const PIECE_VAL = { P: 100, N: 310, B: 325, R: 500, Q: 900, K: 10000 };
    const FILES = "abcdefgh";
    const COMMENTS = {
      opening: ["Solid opening.", "Let's see how the center develops.", "Clean move."],
      capture: ["Fair trade.", "Sharp line.", "Material off the board."],
      check: ["Check.", "Keeping the king honest."],
      quiet: ["Quiet positional move.", "Improving the pieces.", "Slowly building."]
    };
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

    let board = [], turn = "w", selected = null, legalTargets = [], flipped = false;
    let lastMove = null, moveHistory = [], castling = {}, enPassant = null, gameOver = false, snapshots = [];

    function resetGame() {
      const back = ["R", "N", "B", "Q", "K", "B", "N", "R"];
      board = Array.from({ length: 8 }, () => Array(8).fill(null));
      for (let c = 0; c < 8; c++) { board[0][c] = "b" + back[c]; board[1][c] = "bP"; board[6][c] = "wP"; board[7][c] = "w" + back[c]; }
      turn = "w"; selected = null; legalTargets = []; lastMove = null; moveHistory = [];
      castling = { wK: true, wQ: true, bK: true, bQ: true }; enPassant = null; gameOver = false; snapshots = [];
      $("chessStatus").textContent = "White to move";
      $("chessComment").textContent = '"Drag or click a piece whenever."';
      $("chessMoves").textContent = "No moves played yet.";
      renderBoard();
    }

    const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
    const colorOf = (p) => (p ? p[0] : null);
    const typeOf = (p) => (p ? p[1] : null);
    const cloneState = (b, cast, ep) => ({ b: b.map((r) => r.slice()), cast: { ...cast }, ep: ep ? { ...ep } : null });

    function isSquareAttacked(b, tr, tc, byColor) {
      const pr = byColor === "w" ? tr + 1 : tr - 1;
      for (const dc of [-1, 1]) if (inBounds(pr, tc + dc) && b[pr][tc + dc] === byColor + "P") return true;
      for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) if (inBounds(tr + dr, tc + dc) && b[tr + dr][tc + dc] === byColor + "N") return true;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ((dr || dc) && inBounds(tr + dr, tc + dc) && b[tr + dr][tc + dc] === byColor + "K") return true;
      for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        let r = tr + dr, c = tc + dc;
        while (inBounds(r, c)) { const p = b[r][c]; if (p) { if (p === byColor + "R" || p === byColor + "Q") return true; break; } r += dr; c += dc; }
      }
      for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
        let r = tr + dr, c = tc + dc;
        while (inBounds(r, c)) { const p = b[r][c]; if (p) { if (p === byColor + "B" || p === byColor + "Q") return true; break; } r += dr; c += dc; }
      }
      return false;
    }

    function inCheck(b, color) {
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c] === color + "K") return isSquareAttacked(b, r, c, color === "w" ? "b" : "w");
      return false;
    }

    function applyMoveOn(state, m) {
      const { b, cast } = state;
      const piece = b[m.fr][m.fc], color = colorOf(piece), type = typeOf(piece);
      b[m.tr][m.tc] = piece; b[m.fr][m.fc] = null;
      if (m.epCapture) b[m.fr][m.tc] = null;
      if (type === "P" && (m.tr === 0 || m.tr === 7)) b[m.tr][m.tc] = color + (m.promo || "Q");
      if (m.castle === "K") { b[m.tr][5] = b[m.tr][7]; b[m.tr][7] = null; }
      else if (m.castle === "Q") { b[m.tr][3] = b[m.tr][0]; b[m.tr][0] = null; }
      if (piece === "wK") { cast.wK = false; cast.wQ = false; }
      if (piece === "bK") { cast.bK = false; cast.bQ = false; }
      if ((m.fr === 7 && m.fc === 0) || (m.tr === 7 && m.tc === 0)) cast.wQ = false;
      if ((m.fr === 7 && m.fc === 7) || (m.tr === 7 && m.tc === 7)) cast.wK = false;
      if ((m.fr === 0 && m.fc === 0) || (m.tr === 0 && m.tc === 0)) cast.bQ = false;
      if ((m.fr === 0 && m.fc === 7) || (m.tr === 0 && m.tc === 7)) cast.bK = false;
      state.ep = type === "P" && Math.abs(m.tr - m.fr) === 2 ? { r: (m.tr + m.fr) / 2, c: m.fc } : null;
    }

    function pseudoMovesFor(b, cast, ep, r, c) {
      const p = b[r][c]; if (!p) return [];
      const color = colorOf(p), opp = color === "w" ? "b" : "w", type = typeOf(p), out = [];
      if (type === "P") {
        const dir = color === "w" ? -1 : 1, sr = color === "w" ? 6 : 1;
        if (inBounds(r + dir, c) && !b[r + dir][c]) {
          out.push({ fr: r, fc: c, tr: r + dir, tc: c });
          if (r === sr && !b[r + dir * 2][c]) out.push({ fr: r, fc: c, tr: r + dir * 2, tc: c });
        }
        for (const dc of [-1, 1]) {
          const nr = r + dir, nc = c + dc;
          if (!inBounds(nr, nc)) continue;
          if (b[nr][nc] && colorOf(b[nr][nc]) === opp) out.push({ fr: r, fc: c, tr: nr, tc: nc, capture: true });
          else if (ep && ep.r === nr && ep.c === nc) out.push({ fr: r, fc: c, tr: nr, tc: nc, capture: true, epCapture: true });
        }
      } else if (type === "N") {
        for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
          const nr = r + dr, nc = c + dc;
          if (inBounds(nr, nc) && colorOf(b[nr][nc]) !== color) out.push({ fr: r, fc: c, tr: nr, tc: nc, capture: Boolean(b[nr][nc]) });
        }
      } else if (type === "B" || type === "R" || type === "Q") {
        const dirs = [];
        if (type !== "B") dirs.push([-1,0],[1,0],[0,-1],[0,1]);
        if (type !== "R") dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
        for (const [dr, dc] of dirs) {
          let nr = r + dr, nc = c + dc;
          while (inBounds(nr, nc)) {
            if (!b[nr][nc]) out.push({ fr: r, fc: c, tr: nr, tc: nc });
            else { if (colorOf(b[nr][nc]) === opp) out.push({ fr: r, fc: c, tr: nr, tc: nc, capture: true }); break; }
            nr += dr; nc += dc;
          }
        }
      } else if (type === "K") {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          const nr = r + dr, nc = c + dc;
          if (inBounds(nr, nc) && colorOf(b[nr][nc]) !== color) out.push({ fr: r, fc: c, tr: nr, tc: nc, capture: Boolean(b[nr][nc]) });
        }
        const home = color === "w" ? 7 : 0;
        if (r === home && c === 4 && !isSquareAttacked(b, home, 4, opp)) {
          if (cast[color + "K"] && !b[home][5] && !b[home][6] && b[home][7] === color + "R" && !isSquareAttacked(b, home, 5, opp) && !isSquareAttacked(b, home, 6, opp)) out.push({ fr: r, fc: c, tr: home, tc: 6, castle: "K" });
          if (cast[color + "Q"] && !b[home][1] && !b[home][2] && !b[home][3] && b[home][0] === color + "R" && !isSquareAttacked(b, home, 3, opp) && !isSquareAttacked(b, home, 2, opp)) out.push({ fr: r, fc: c, tr: home, tc: 2, castle: "Q" });
        }
      }
      return out;
    }

    function legalMovesForColor(b, cast, ep, color) {
      const legal = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        if (colorOf(b[r][c]) !== color) continue;
        for (const m of pseudoMovesFor(b, cast, ep, r, c)) {
          const sim = cloneState(b, cast, ep); applyMoveOn(sim, m);
          if (!inCheck(sim.b, color)) legal.push(m);
        }
      }
      return legal;
    }

    function notationFor(m, piece, gaveCheck) {
      if (m.castle === "K") return "O-O" + (gaveCheck ? "+" : "");
      if (m.castle === "Q") return "O-O-O" + (gaveCheck ? "+" : "");
      const t = typeOf(piece), dest = FILES[m.tc] + (8 - m.tr), cap = m.capture ? "x" : "";
      const prefix = t === "P" ? (m.capture ? FILES[m.fc] : "") : t;
      return prefix + cap + dest + (gaveCheck ? "+" : "");
    }

    function updateMoveListUI() {
      if (!moveHistory.length) { $("chessMoves").textContent = "No moves played yet."; return; }
      const pairs = [];
      for (let i = 0; i < moveHistory.length; i += 2) pairs.push(`${Math.floor(i / 2) + 1}. ${moveHistory[i]}${moveHistory[i + 1] ? " " + moveHistory[i + 1] : ""}`);
      $("chessMoves").textContent = pairs.join("   ");
      $("chessMoves").scrollTop = $("chessMoves").scrollHeight;
    }

    function executeMove(m) {
      const piece = board[m.fr][m.fc];
      const state = { b: board, cast: castling, ep: enPassant };
      applyMoveOn(state, m);
      castling = state.cast; enPassant = state.ep; lastMove = m;
      const nextTurn = turn === "w" ? "b" : "w";
      const oppInCheck = inCheck(board, nextTurn);
      const oppLegal = legalMovesForColor(board, castling, enPassant, nextTurn);
      moveHistory.push(notationFor(m, piece, oppInCheck));
      updateMoveListUI();
      turn = nextTurn; selected = null; legalTargets = [];
      if (oppLegal.length === 0) {
        gameOver = true;
        if (oppInCheck) {
          const winner = turn === "b" ? "White" : "Black";
          $("chessStatus").textContent = `Checkmate — ${winner} wins`;
          $("chessComment").textContent = winner === "White" ? '"Well played."' : '"Checkmate. Rematch?"';
        } else { $("chessStatus").textContent = "Stalemate — Draw"; $("chessComment").textContent = '"Stalemate."'; }
      } else {
        $("chessStatus").textContent = (turn === "w" ? "White to move" : "Thinking...") + (oppInCheck ? " · Check" : "");
      }
      renderBoard();
      return { oppInCheck, capture: Boolean(m.capture) };
    }

    function makeLocalBotMove() {
      if (gameOver || turn !== "b") return;
      const moves = legalMovesForColor(board, castling, enPassant, "b");
      if (!moves.length) return;
      let best = -Infinity, chosen = moves[0];
      for (const m of moves) {
        const sim = cloneState(board, castling, enPassant); applyMoveOn(sim, m);
        let sc = (Math.random() - 0.5) * 15;
        if (m.capture) sc += (board[m.tr][m.tc] ? PIECE_VAL[typeOf(board[m.tr][m.tc])] : 100);
        if (isSquareAttacked(sim.b, m.tr, m.tc, "w")) sc -= (PIECE_VAL[typeOf(sim.b[m.tr][m.tc])] || 100) * 0.8;
        if (sc > best) { best = sc; chosen = m; }
      }
      executeMove(chosen);
    }

    const LEVELS = {
      chill:   { skill: 4,  depth: 6,  movetime: 240, label: "stockfish · chill" },
      comfort: { skill: 9,  depth: 10, movetime: 420, label: "stockfish · ~1700" },
      sharp:   { skill: 16, depth: 13, movetime: 680, label: "stockfish · sharp" }
    };
    let activeLevel = "comfort", sfWorker = null, sfReady = false, sfPendingTimer = null;

    function updateEngineTag(text) {
      const tag = $("chessEngineTag");
      if (tag) tag.textContent = `you play white · ${text}`;
    }

    function boardToFEN(b, cast, ep, side) {
      const rows = [];
      for (let r = 0; r < 8; r++) {
        let empty = 0, line = "";
        for (let c = 0; c < 8; c++) {
          const p = b[r][c];
          if (!p) empty++;
          else { if (empty) { line += empty; empty = 0; } line += p[0] === "w" ? p[1] : p[1].toLowerCase(); }
        }
        if (empty) line += empty;
        rows.push(line);
      }
      const cs = (cast.wK ? "K" : "") + (cast.wQ ? "Q" : "") + (cast.bK ? "k" : "") + (cast.bQ ? "q" : "") || "-";
      const eps = ep ? FILES[ep.c] + (8 - ep.r) : "-";
      return `${rows.join("/")} ${side} ${cs} ${eps} 0 ${Math.floor(moveHistory.length / 2) + 1}`;
    }

    function applyStockfishMove(uci) {
      if (gameOver || turn !== "b") return;
      const legal = legalMovesForColor(board, castling, enPassant, "b");
      const fc = FILES.indexOf(uci[0]), fr = 8 - Number(uci[1]);
      const tc = FILES.indexOf(uci[2]), tr = 8 - Number(uci[3]);
      const promo = uci[4] ? uci[4].toUpperCase() : null;
      let chosen = legal.find((m) => m.fr === fr && m.fc === fc && m.tr === tr && m.tc === tc);
      if (!chosen) { makeLocalBotMove(); return; }
      if (promo) chosen = { ...chosen, promo };
      const info = executeMove(chosen);
      if (!gameOver) {
        if (info.oppInCheck) $("chessComment").textContent = `"${pick(COMMENTS.check)}"`;
        else if (info.capture) $("chessComment").textContent = `"${pick(COMMENTS.capture)}"`;
        else if (moveHistory.length <= 6) $("chessComment").textContent = `"${pick(COMMENTS.opening)}"`;
        else $("chessComment").textContent = `"${pick(COMMENTS.quiet)}"`;
      }
    }

    function initStockfish() {
      if (typeof Worker === "undefined" || location.protocol === "file:") { updateEngineTag("offline engine"); return; }
      fetch("https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js")
        .then((r) => { if (!r.ok) throw new Error(); return r.blob(); })
        .then((blob) => {
          sfWorker = new Worker(URL.createObjectURL(blob));
          sfWorker.onmessage = (ev) => {
            const line = String(ev.data || "");
            if (line === "uciok") {
              sfReady = true;
              sfWorker.postMessage(`setoption name Skill Level value ${LEVELS[activeLevel].skill}`);
              sfWorker.postMessage("isready");
              updateEngineTag(LEVELS[activeLevel].label);
            } else if (line.startsWith("bestmove ")) {
              clearTimeout(sfPendingTimer);
              const uci = line.split(/\s+/)[1];
              if (uci && uci !== "(none)") applyStockfishMove(uci);
            }
          };
          sfWorker.onerror = () => { sfReady = false; updateEngineTag("offline engine"); };
          sfWorker.postMessage("uci");
        })
        .catch(() => { sfReady = false; updateEngineTag("offline engine"); });
    }

    document.querySelectorAll(".lvl-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lvl = btn.getAttribute("data-level");
        if (!LEVELS[lvl]) return;
        activeLevel = lvl;
        document.querySelectorAll(".lvl-btn").forEach((b) => b.classList.toggle("active", b === btn));
        if (sfReady && sfWorker) {
          sfWorker.postMessage(`setoption name Skill Level value ${LEVELS[activeLevel].skill}`);
          updateEngineTag(LEVELS[activeLevel].label);
        }
      });
    });

    function makeBotMove() {
      if (gameOver || turn !== "b") return;
      if (sfReady && sfWorker) {
        const cfg = LEVELS[activeLevel];
        clearTimeout(sfPendingTimer);
        sfWorker.postMessage(`position fen ${boardToFEN(board, castling, enPassant, "b")}`);
        sfWorker.postMessage(`go depth ${cfg.depth} movetime ${cfg.movetime}`);
        sfPendingTimer = setTimeout(() => { if (!gameOver && turn === "b") makeLocalBotMove(); }, 3000);
      } else { makeLocalBotMove(); }
    }

    const boardEl = $("chessBoard");
    let dragState = null;

    function commitPlayerMove(move) {
      snapshots.push({
        board: board.map((r) => r.slice()), castling: { ...castling },
        enPassant: enPassant ? { ...enPassant } : null, lastMove: lastMove ? { ...lastMove } : null,
        moveHistory: moveHistory.slice()
      });
      executeMove(move);
      if (!gameOver) setTimeout(makeBotMove, 140);
    }

    function squareFromPoint(cx, cy) {
      const rect = boardEl.getBoundingClientRect();
      if (cx < rect.left || cx > rect.right || cy < rect.top || cy > rect.bottom) return null;
      const vc = Math.min(7, Math.max(0, Math.floor(((cx - rect.left) / rect.width) * 8)));
      const vr = Math.min(7, Math.max(0, Math.floor(((cy - rect.top) / rect.height) * 8)));
      return { r: flipped ? 7 - vr : vr, c: flipped ? 7 - vc : vc };
    }

    function updateSelectionUI() {
      boardEl.querySelectorAll(".sq").forEach((sq) => {
        const r = Number(sq.dataset.r), c = Number(sq.dataset.c);
        sq.classList.toggle("selected", Boolean(selected && selected.r === r && selected.c === c));
        const lm = legalTargets.find((m) => m.tr === r && m.tc === c);
        sq.classList.toggle("legal-move", Boolean(lm && !lm.capture));
        sq.classList.toggle("legal-capture", Boolean(lm && lm.capture));
      });
    }

    function cleanupDrag() {
      if (!dragState) return;
      if (dragState.ghost) dragState.ghost.remove();
      try { boardEl.releasePointerCapture(dragState.pointerId); } catch (_) {}
      boardEl.querySelectorAll(".sq.drag-over, .sq.dragging-src").forEach((el) => el.classList.remove("drag-over", "dragging-src"));
      dragState = null;
    }

    boardEl.addEventListener("dragstart", (e) => e.preventDefault());
    boardEl.addEventListener("pointerdown", (e) => {
      if (gameOver || turn !== "w") return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const hit = squareFromPoint(e.clientX, e.clientY);
      if (!hit) return;
      const { r, c } = hit;
      const targetMove = legalTargets.find((m) => m.tr === r && m.tc === c);
      if (targetMove) { e.preventDefault(); cleanupDrag(); commitPlayerMove(targetMove); return; }

      if (colorOf(board[r][c]) === "w") {
        e.preventDefault();
        selected = { r, c };
        legalTargets = legalMovesForColor(board, castling, enPassant, "w").filter((m) => m.fr === r && m.fc === c);
        updateSelectionUI();
        dragState = { pointerId: e.pointerId, r, c, piece: board[r][c], startX: e.clientX, startY: e.clientY, active: false, ghost: null };
        try { boardEl.setPointerCapture(e.pointerId); } catch (_) {}
      } else { selected = null; legalTargets = []; updateSelectionUI(); }
    });

    boardEl.addEventListener("pointermove", (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      if (!dragState.active && Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) < 3) return;
      if (!dragState.active) {
        dragState.active = true;
        const srcEl = boardEl.querySelector(`[data-r="${dragState.r}"][data-c="${dragState.c}"]`);
        if (srcEl) srcEl.classList.add("dragging-src");
        const ghost = document.createElement("div");
        ghost.className = "drag-ghost";
        const sz = boardEl.getBoundingClientRect().width / 8;
        ghost.style.width = `${sz * 1.12}px`; ghost.style.height = `${sz * 1.12}px`;
        ghost.innerHTML = pieceSVG(dragState.piece);
        document.body.appendChild(ghost);
        dragState.ghost = ghost;
      }
      dragState.ghost.style.left = `${e.clientX}px`; dragState.ghost.style.top = `${e.clientY}px`;
      boardEl.querySelectorAll(".sq.drag-over").forEach((el) => el.classList.remove("drag-over"));
      const hover = squareFromPoint(e.clientX, e.clientY);
      if (hover && legalTargets.some((m) => m.tr === hover.r && m.tc === hover.c)) {
        const hoverEl = boardEl.querySelector(`[data-r="${hover.r}"][data-c="${hover.c}"]`);
        if (hoverEl) hoverEl.classList.add("drag-over");
      }
    });

    function finishPointer(e) {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const wasDragging = dragState.active, oR = dragState.r, oC = dragState.c;
      cleanupDrag();
      if (wasDragging) {
        const drop = squareFromPoint(e.clientX, e.clientY);
        if (drop) {
          const move = legalTargets.find((m) => m.tr === drop.r && m.tc === drop.c);
          if (move) { commitPlayerMove(move); return; }
          if (drop.r === oR && drop.c === oC) return;
        }
        selected = null; legalTargets = []; updateSelectionUI();
      }
    }
    boardEl.addEventListener("pointerup", finishPointer);
    boardEl.addEventListener("pointercancel", finishPointer);

    function renderBoard() {
      boardEl.innerHTML = "";
      for (let vr = 0; vr < 8; vr++) for (let vc = 0; vc < 8; vc++) {
        const r = flipped ? 7 - vr : vr, c = flipped ? 7 - vc : vc;
        const sq = document.createElement("div");
        sq.className = "sq " + ((r + c) % 2 === 0 ? "light" : "dark");
        sq.dataset.r = String(r); sq.dataset.c = String(c);
        const piece = board[r][c];
        if (piece) { sq.innerHTML = pieceSVG(piece); if (piece[0] === "w") sq.classList.add("has-white"); }
        if (selected && selected.r === r && selected.c === c) sq.classList.add("selected");
        if (lastMove && ((lastMove.fr === r && lastMove.fc === c) || (lastMove.tr === r && lastMove.tc === c))) sq.classList.add("last-move");
        const lm = legalTargets.find((m) => m.tr === r && m.tc === c);
        if (lm) sq.classList.add(lm.capture ? "legal-capture" : "legal-move");
        if (vc === 0) { const rk = document.createElement("span"); rk.className = "sq-coord rank"; rk.textContent = String(8 - r); sq.appendChild(rk); }
        if (vr === 7) { const fl = document.createElement("span"); fl.className = "sq-coord file"; fl.textContent = FILES[c]; sq.appendChild(fl); }
        boardEl.appendChild(sq);
      }
    }

    $("btnResetChess").addEventListener("click", () => { clearTimeout(sfPendingTimer); if (sfReady && sfWorker) sfWorker.postMessage("ucinewgame"); resetGame(); });
    $("btnUndoChess").addEventListener("click", () => {
      if (!snapshots.length) return;
      clearTimeout(sfPendingTimer);
      const snap = snapshots.pop();
      board = snap.board; castling = snap.castling; enPassant = snap.enPassant; lastMove = snap.lastMove; moveHistory = snap.moveHistory;
      turn = "w"; selected = null; legalTargets = []; gameOver = false;
      $("chessStatus").textContent = "White to move"; $("chessComment").textContent = '"Takeback accepted."';
      updateMoveListUI(); renderBoard();
    });
    $("btnFlipChess").addEventListener("click", () => { flipped = !flipped; renderBoard(); });

    initStockfish();
    resetGame();
  }

  // ---------- 8. GUESTBOOK ----------
  function initGuestbook() {
    const KEY = "martheusday_zine_gb_v1";
    let entries = [{ name: CFG.alias || "martheusday", date: "pinned", text: "Leave a film rec, a song, or whatever's on your mind." }];
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (Array.isArray(saved) && saved.length) entries = saved;
    } catch (_) {}

    function render() {
      $("gbList").innerHTML = entries
        .map((e) => `<div class="gb-item"><div class="gb-head"><strong>${esc(e.name)}</strong> · ${esc(e.date)}</div><p class="gb-msg">${esc(e.text)}</p></div>`)
        .join("");
    }
    $("gbForm").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const name = $("gbName").value.trim(), text = $("gbText").value.trim();
      if (!name || !text) return;
      const d = new Date();
      const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      entries.unshift({ name, date: stamp, text });
      entries = entries.slice(0, 30);
      try { localStorage.setItem(KEY, JSON.stringify(entries)); } catch (_) {}
      $("gbName").value = ""; $("gbText").value = "";
      render();
    });
    render();
  }

  // ---------- BOOT ----------
  document.addEventListener("DOMContentLoaded", () => {
    initFocusGate();
    initPaperContent();
    initPeekingMascotAndReel();
    initButtonWall();
    initSubpages();
    initChess();
    initGuestbook();
    initRouter();
    initMusicDrawer();
  });
})();
