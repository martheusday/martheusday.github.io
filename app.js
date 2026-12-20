// ==========================================================================
// MARTHEUSDAY — WARM PAPER COZY NEOCITIES ENGINE
// Animated Pixel Sprites (GIF-like) · Illustrated Banner · Enter-with-Music
// YouTube Music Playlist Deck · Stockfish 10 + Neo Drag Chess
// ==========================================================================

(function () {
  "use strict";

  const CFG = window.SITE_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const esc = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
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

  // ---------- 1. ANIMATED PIXEL SPRITES & ILLUSTRATED BANNER ----------
  let musicIsPlaying = false;

  // Pixel-art helper: draws a grid of characters mapped to colors
  function drawPixelGrid(ctx, grid, palette, ox, oy, scale) {
    for (let y = 0; y < grid.length; y++) {
      const row = grid[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch !== "." && palette[ch]) {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(ox + x * scale, oy + y * scale, scale, scale);
        }
      }
    }
  }

  function initNavIcons() {
    const pal = {
      K: "#27221c", R: "#a6412f", G: "#5c7862", O: "#c88b3a",
      C: "#f8f4ea", P: "#dfd4be", B: "#5a768a"
    };
    const icons = {
      home: [
        ".......RR.......",
        "......RRRR......",
        ".....RRRRRR.....",
        "....RRRRRRRR....",
        "...RRRRRRRRRR...",
        "..RRRRRRRRRRRR..",
        "...CCCCCCCCCC...",
        "...CCBBCCOOCC...",
        "...CCBBCCOOCC...",
        "...CCCCCCOOCC...",
        "...CCCCCCOOCC...",
        "...KKKKKKKKKK..."
      ],
      cinema: [
        "..KKKKKKKKKKKK..",
        "..KCCKCCKCCKCK..",
        "..KKKKKKKKKKKK..",
        "..KPPPPPPPPPPK..",
        "..KPPRRRRRRPPK..",
        "..KPPCCCCCCPPK..",
        "..KPPCCOOCCPPK..",
        "..KPPCCCCCCPPK..",
        "..KPPPPPPPPPPK..",
        "..KKKKKKKKKKKK.."
      ],
      devices: [
        "....KKKKKKKK....",
        "....KCCCCCCK....",
        "....KCGGGGCK....",
        "....KCGGGGCK....",
        "....KCGCCGCK....",
        "....KCGGGGCK....",
        "....KCCCCCCK....",
        "....KCCKKCCK....",
        "....KKKKKKKK...."
      ],
      notes: [
        "..KKKKK..KKKKK..",
        ".KCCCCCKKCCCCCK.",
        ".KCPPPKRRKPPPCK.",
        ".KCCCCKRRKCCCCK.",
        ".KCPPPKRRKPPPCK.",
        ".KCCCCK..KCCCCK.",
        ".KCPPPK..KPPPCK.",
        ".KCCCCK..KCCCCK.",
        "..KKKKKKKKKKKK.."
      ],
      chess: [
        "......KKKK......",
        ".....KCCCCK.....",
        "....KCKCCCCK....",
        "...KCCCCCCCCK...",
        "...KKKCCCCCK....",
        ".....KCCCCCK....",
        "....KCCCCCCCK...",
        "...KKKKKKKKKK..."
      ],
      guestbook: [
        ".KKKKKKKKKKKKKK.",
        ".KCCCCCCCCCCCCK.",
        ".KCKCCCCCCCCKCK.",
        ".KCCKCCCCCCKCCK.",
        ".KCCCKRRRRKCCCK.",
        ".KCCCCKRRKCCCCK.",
        ".KCCCCCCCCCCCCK.",
        ".KKKKKKKKKKKKKK."
      ]
    };

    document.querySelectorAll(".nav-icon").forEach((cv) => {
      const name = cv.getAttribute("data-icon");
      const g = icons[name];
      if (!g) return;
      const ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, 16, 16);
      const oy = Math.floor((16 - g.length) / 2);
      drawPixelGrid(ctx, g, pal, 0, oy, 1);
    });
  }

  // Animated Pixel Mascot (Cozy little vintage monitor/projector with blinking face & floating notes!)
  function initAnimatedSprites() {
    // 1. Splash screen cassette/reel sprite (32x32 pixelated)
    const splashCv = $("splashSprite");
    const reelCv = $("reelSprite");
    const mascotCv = $("mascotCanvas");

    if (CFG.mascotGif && $("mascotMount")) {
      $("mascotMount").innerHTML = `<img class="mascot-canvas" src="${esc(CFG.mascotGif)}" alt="mascot" />`;
    }

    let frame = 0;
    function tickPixelArt() {
      frame++;

      // A) Splash vintage cassette + twinkling sparkles
      if (splashCv && !$("splashGate").classList.contains("hidden")) {
        const ctx = splashCv.getContext("2d");
        ctx.clearRect(0, 0, 32, 32);
        // Cassette body
        ctx.fillStyle = "#27221c";
        ctx.fillRect(3, 8, 26, 18);
        ctx.fillStyle = "#f4ede0";
        ctx.fillRect(4, 9, 24, 16);
        ctx.fillStyle = "#a6412f";
        ctx.fillRect(5, 10, 22, 4);
        ctx.fillStyle = "#ebe3d3";
        ctx.fillRect(7, 15, 18, 6);
        // Spinning spools
        const rot = frame % 4;
        [11, 21].forEach((cx) => {
          ctx.fillStyle = "#27221c";
          ctx.fillRect(cx - 2, 16, 4, 4);
          ctx.fillStyle = "#f8f4ea";
          if (rot % 2 === 0) {
            ctx.fillRect(cx - 1, 16, 2, 4);
          } else {
            ctx.fillRect(cx - 2, 17, 4, 2);
          }
        });
        // Bottom trap
        ctx.fillStyle = "#655d51";
        ctx.fillRect(9, 22, 14, 3);
        // Twinkling warm sparkles
        ctx.fillStyle = "#c88b3a";
        if (frame % 2 === 0) {
          ctx.fillRect(6, 3, 2, 2);
          ctx.fillRect(26, 4, 1, 3);
          ctx.fillRect(25, 5, 3, 1);
        } else {
          ctx.fillRect(24, 3, 2, 2);
          ctx.fillRect(7, 2, 1, 3);
          ctx.fillRect(6, 3, 3, 1);
        }
      }

      // B) Small spinning tape reel next to track title
      if (reelCv) {
        const ctx = reelCv.getContext("2d");
        ctx.clearRect(0, 0, 16, 16);
        ctx.fillStyle = "#27221c";
        ctx.fillRect(3, 1, 10, 14);
        ctx.fillRect(1, 3, 14, 10);
        ctx.fillStyle = "#dfd7c6";
        ctx.fillRect(4, 2, 8, 12);
        ctx.fillRect(2, 4, 12, 8);
        ctx.fillStyle = "#a6412f";
        ctx.fillRect(6, 6, 4, 4);
        const step = musicIsPlaying ? frame % 4 : 0;
        ctx.fillStyle = "#27221c";
        if (step === 0 || step === 2) {
          ctx.fillRect(7, 3, 2, 2);
          ctx.fillRect(7, 11, 2, 2);
          ctx.fillRect(3, 7, 2, 2);
          ctx.fillRect(11, 7, 2, 2);
        } else {
          ctx.fillRect(4, 4, 2, 2);
          ctx.fillRect(10, 4, 2, 2);
          ctx.fillRect(4, 10, 2, 2);
          ctx.fillRect(10, 10, 2, 2);
        }
      }

      // C) Cozy Right-Sidebar Animated Desk TV / Projector Mascot (48x41)
      if (mascotCv && !CFG.mascotGif) {
        const ctx = mascotCv.getContext("2d");
        ctx.clearRect(0, 0, 48, 41);
        const bob = frame % 4 < 2 ? 0 : 1;
        const blink = frame % 16 === 0;

        // Soft shadow under TV
        ctx.fillStyle = "rgba(39, 34, 28, 0.16)";
        ctx.fillRect(10, 36, 28, 3);

        // Little rabbit-ear antennas
        ctx.fillStyle = "#655d51";
        ctx.fillRect(16, 4 + bob, 1, 5);
        ctx.fillRect(17, 6 + bob, 1, 4);
        ctx.fillRect(31, 4 + bob, 1, 5);
        ctx.fillRect(30, 6 + bob, 1, 4);
        ctx.fillStyle = "#a6412f";
        ctx.fillRect(15, 3 + bob, 2, 2);
        ctx.fillRect(31, 3 + bob, 2, 2);

        // Warm retro TV / cinema monitor body
        ctx.fillStyle = "#27221c";
        ctx.fillRect(8, 10 + bob, 32, 24);
        ctx.fillStyle = "#c88b3a";
        ctx.fillRect(9, 11 + bob, 30, 22);
        ctx.fillStyle = "#e7d9bf";
        ctx.fillRect(10, 12 + bob, 28, 20);

        // Screen bezel
        ctx.fillStyle = "#27221c";
        ctx.fillRect(12, 14 + bob, 19, 15);
        ctx.fillStyle = musicIsPlaying ? "#f6efe0" : "#e5dfd1";
        ctx.fillRect(13, 15 + bob, 17, 13);

        // Cute cozy face on screen
        ctx.fillStyle = "#27221c";
        if (blink) {
          ctx.fillRect(16, 21 + bob, 3, 1);
          ctx.fillRect(24, 21 + bob, 3, 1);
        } else {
          ctx.fillRect(17, 20 + bob, 2, 2);
          ctx.fillRect(24, 20 + bob, 2, 2);
        }
        // Rosy terracotta cheeks
        ctx.fillStyle = "#cf7765";
        ctx.fillRect(15, 23 + bob, 2, 1);
        ctx.fillRect(26, 23 + bob, 2, 1);
        // Tiny smile
        ctx.fillStyle = "#27221c";
        ctx.fillRect(20, 23 + bob, 3, 1);

        // Right-side vintage dials & speaker grille
        ctx.fillStyle = "#a6412f";
        ctx.fillRect(33, 15 + bob, 3, 3);
        ctx.fillStyle = "#5c7862";
        ctx.fillRect(33, 20 + bob, 3, 3);
        ctx.fillStyle = "#655d51";
        ctx.fillRect(33, 25 + bob, 3, 1);
        ctx.fillRect(33, 27 + bob, 3, 1);

        // Little feet
        ctx.fillStyle = "#27221c";
        ctx.fillRect(12, 34 + bob, 4, 2);
        ctx.fillRect(32, 34 + bob, 4, 2);

        // Floating animated music note or sparkle when playing!
        if (musicIsPlaying) {
          const ny = 9 - (frame % 4);
          ctx.fillStyle = "#a6412f";
          ctx.fillRect(41, ny, 2, 5);
          ctx.fillRect(42, ny, 3, 1);
          ctx.fillRect(39, ny + 4, 3, 2);
        } else if (frame % 3 === 0) {
          ctx.fillStyle = "#c88b3a";
          ctx.fillRect(41, 8, 1, 3);
          ctx.fillRect(40, 9, 3, 1);
        }
      }
    }

    tickPixelArt();
    setInterval(tickPixelArt, 260); // ~4 fps nostalgic GIF cadence
  }

  // Warm Illustrated Animated Header Banner (golden dusk window & drifting dust/clouds)
  function initHeaderBanner() {
    if (CFG.bannerImage) {
      const cv = $("bannerCanvas");
      if (cv) {
        const img = document.createElement("img");
        img.src = CFG.bannerImage;
        img.alt = "Banner";
        cv.replaceWith(img);
      }
      return;
    }

    const cv = $("bannerCanvas");
    if (!cv) return;
    const motes = Array.from({ length: 22 }, (_, i) => ({
      x: (i * 47) % 100,
      y: (i * 29) % 100,
      s: 1.2 + (i % 3) * 0.8,
      sp: 0.012 + (i % 4) * 0.006
    }));

    function drawBanner(now) {
      const isNight = document.documentElement.getAttribute("data-theme") === "night";
      const { ctx, w, h } = sizeHiDPICanvas(cv);

      // Warm golden-hour sky (Paper) or moonlit dusk (Night)
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      if (isNight) {
        sky.addColorStop(0, "#151924");
        sky.addColorStop(0.55, "#262533");
        sky.addColorStop(1, "#3b2c25");
      } else {
        sky.addColorStop(0, "#d8c3a5");
        sky.addColorStop(0.48, "#e6c69c");
        sky.addColorStop(0.82, "#dfb082");
        sky.addColorStop(1, "#c88b62");
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Warm sun / moon glow
      const sx = w * 0.78, sy = h * 0.42;
      const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, h * 0.85);
      glow.addColorStop(0, isNight ? "rgba(235, 224, 198, 0.45)" : "rgba(255, 246, 224, 0.85)");
      glow.addColorStop(0.4, isNight ? "rgba(180, 170, 150, 0.12)" : "rgba(238, 178, 108, 0.3)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = isNight ? "#ebe2cc" : "#fff7e5";
      ctx.beginPath();
      ctx.arc(sx, sy, Math.min(w, h) * 0.16, 0, Math.PI * 2);
      ctx.fill();

      // Slow drifting vintage clouds
      const t = now * 0.008;
      ctx.fillStyle = isNight ? "rgba(220, 212, 196, 0.08)" : "rgba(255, 248, 234, 0.36)";
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 290 + t * (1 + i * 0.25)) % (w + 180)) - 90;
        const cy = h * (0.22 + (i % 3) * 0.14);
        ctx.beginPath();
        ctx.ellipse(cx, cy, 58 + i * 10, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft distant layered hills + rooftops silhouette (cozy cinema horizon)
      ctx.fillStyle = isNight ? "#1a1a22" : "#9c7e69";
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.28, h * 0.56, w * 0.58, h * 0.72);
      ctx.quadraticCurveTo(w * 0.82, h * 0.82, w, h * 0.66);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = isNight ? "#121114" : "#5e4c3f";
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.82);
      ctx.quadraticCurveTo(w * 0.38, h * 0.72, w * 0.72, h * 0.84);
      ctx.quadraticCurveTo(w * 0.9, h * 0.9, w, h * 0.78);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Tiny warm lit window on horizon
      ctx.fillStyle = isNight ? "#e6a856" : "#fff1cf";
      ctx.fillRect(w * 0.64, h * 0.81, 4, 5);
      ctx.fillRect(w * 0.652, h * 0.81, 4, 5);

      // Gentle drifting sunlit dust motes / stars
      motes.forEach((m) => {
        const mx = ((m.x + now * m.sp * 0.12) % 100) / 100 * w;
        const my = (m.y / 100) * h * 0.85 + Math.sin(now * 0.001 + m.x) * 3;
        ctx.fillStyle = isNight ? "rgba(244, 236, 214, 0.38)" : "rgba(255, 249, 232, 0.55)";
        ctx.fillRect(mx, my, m.s, m.s);
      });

      requestAnimationFrame(drawBanner);
    }
    requestAnimationFrame(drawBanner);
  }

  // Warm Illustrated Vintage 88x31 Stamps (with subtle animated sparkle!)
  function initWarmStamps() {
    const host = $("stampsRibbon");
    if (!host) return;

    const specs = [
      { bg: "#a6412f", fg: "#fbf6eb", sub: "#f3c79b", top: "MARTHEUS", bot: "DAY · 21", icon: "star" },
      { bg: "#2e2923", fg: "#f5efe1", sub: "#dfb076", top: "35MM FILM", bot: "24 FPS", icon: "film" },
      { bg: "#4e6b54", fg: "#f6f3e8", sub: "#d4e6c8", top: "BOOTLOADER", bot: "UNLOCKED", icon: "chip" },
      { bg: "#c58a3c", fg: "#231d16", sub: "#fff5df", top: "CHESS", bot: "~1700 ELO", icon: "knight" },
      { bg: "#556878", fg: "#f4f1e8", sub: "#c8d9e6", top: "PSYCH +", bot: "PHILOSOPHY", icon: "book" },
      { bg: "#e7decb", fg: "#27221c", sub: "#a6412f", top: "HAND-CODED", bot: "NO AI SLOP", icon: "heart" }
    ];

    const canvases = specs.map((s) => {
      const cv = document.createElement("canvas");
      cv.width = 88;
      cv.height = 31;
      cv.className = "stamp-canvas";
      cv.title = `${s.top} ${s.bot}`;
      host.appendChild(cv);
      return { cv, s };
    });

    let tick = 0;
    function drawStamps() {
      tick++;
      canvases.forEach(({ cv, s }, idx) => {
        const ctx = cv.getContext("2d");
        ctx.fillStyle = s.bg;
        ctx.fillRect(0, 0, 88, 31);

        // Warm postal inner border
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.strokeRect(1.5, 1.5, 85, 28);
        ctx.strokeStyle = "rgba(39,34,28,0.45)";
        ctx.strokeRect(0.5, 0.5, 87, 30);

        // Left pixel emblem
        ctx.fillStyle = s.sub;
        if (s.icon === "film") {
          ctx.fillRect(5, 6, 10, 19);
          ctx.fillStyle = s.bg;
          ctx.fillRect(7, 8, 6, 6);
          ctx.fillRect(7, 17, 6, 6);
        } else if (s.icon === "star") {
          const b = (tick + idx) % 2 === 0;
          ctx.fillRect(9, 8, 2, 14);
          ctx.fillRect(4, 14, 12, 2);
          if (b) { ctx.fillRect(6, 11, 8, 8); }
        } else if (s.icon === "heart") {
          ctx.fillRect(6, 10, 3, 3);
          ctx.fillRect(11, 10, 3, 3);
          ctx.fillRect(5, 12, 10, 4);
          ctx.fillRect(7, 16, 6, 3);
          ctx.fillRect(9, 19, 2, 2);
        } else if (s.icon === "knight") {
          ctx.fillRect(7, 8, 6, 4);
          ctx.fillRect(6, 11, 5, 3);
          ctx.fillRect(8, 14, 5, 5);
          ctx.fillRect(6, 19, 9, 3);
        } else if (s.icon === "book") {
          ctx.fillRect(5, 9, 5, 13);
          ctx.fillRect(11, 9, 5, 13);
        } else {
          ctx.fillRect(6, 9, 8, 13);
          ctx.fillStyle = s.bg;
          ctx.fillRect(8, 11, 4, 7);
        }

        // Crisp text
        ctx.font = "bold 8px 'IBM Plex Mono', monospace";
        ctx.textBaseline = "top";
        ctx.fillStyle = s.fg;
        ctx.fillText(s.top, 20, 7);

        ctx.font = "7px 'IBM Plex Mono', monospace";
        ctx.fillStyle = s.sub;
        ctx.fillText(s.bot, 20, 18);
      });
    }

    drawStamps();
    setInterval(drawStamps, 550);
  }

  // ---------- 2. THEME, IDENTITY, CLOCK, QUOTES & SPLASH GATE ----------
  let requestMusicStart = () => {};

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = $("btnThemeToggle");
    if (btn) btn.textContent = theme === "night" ? "☀ paper mode" : "☾ night mode";
  }

  function initContent() {
    document.title = CFG.alias || "martheusday";
    $("splashTitle").textContent = CFG.alias || "martheusday";
    $("splashLine").textContent = CFG.splashLine || "";
    $("bannerDomain").textContent = CFG.domainLabel || "martheusday.github.io";
    $("bannerName").textContent = CFG.alias || "martheusday";
    $("bannerSub").textContent = CFG.subtitle || "";
    $("welcomeHeading").textContent = CFG.welcomeHeading || "welcome in!";
    $("feelingText").textContent = CFG.feeling || "quiet & curious";
    $("statusBubble").textContent = CFG.statusNote || "";
    $("footerAlias").textContent = `${CFG.alias || "martheusday"} · hand-coded`;

    $("welcomeProse").innerHTML = (CFG.welcomeParagraphs || [])
      .map((p) => `<p>${esc(p)}</p>`)
      .join("");

    $("faqList").innerHTML = (CFG.faq || [])
      .map(
        (f) => `
        <div class="faq-item">
          <p class="faq-q">Q: ${esc(f.q)}</p>
          <p class="faq-a">${esc(f.a)}</p>
        </div>`
      )
      .join("");

    $("changelogList").innerHTML = (CFG.changelog || [])
      .map((c) => `<li><span class="log-date">${esc(c.date)}</span>${esc(c.text)}</li>`)
      .join("");

    $("shelfGrid").innerHTML = (CFG.shelf || [])
      .map(
        (s) => `
        <div class="shelf-item">
          <span class="shelf-cat">${esc(s.category)}</span>
          <div class="shelf-val">${esc(s.items)}</div>
        </div>`
      )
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
    $("btnNextQuote").addEventListener("click", () => {
      qIdx = (qIdx + 1) % Math.max(1, quotes.length);
      showQuote();
    });
    showQuote();

    // Live UTC+8 clock
    function tickClock() {
      const now = new Date();
      const ph = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 8 * 3600000);
      $("localClock").textContent =
        `${String(ph.getHours()).padStart(2, "0")}:${String(ph.getMinutes()).padStart(2, "0")} UTC+8`;
    }
    tickClock();
    setInterval(tickClock, 15000);

    // Day (Paper) / Night toggle
    const savedTheme = localStorage.getItem("martheusday_cozy_theme") || CFG.defaultTheme || "paper";
    applyTheme(savedTheme);
    $("btnThemeToggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      const next = cur === "night" ? "paper" : "night";
      applyTheme(next);
      localStorage.setItem("martheusday_cozy_theme", next);
    });

    // Enter Splash Gate (lets YouTube Music auto-play legally on first click!)
    const gate = $("splashGate");
    $("btnEnterMusic").addEventListener("click", () => {
      gate.classList.add("hidden");
      requestMusicStart();
    });
    $("btnEnterMuted").addEventListener("click", () => {
      gate.classList.add("hidden");
    });
  }

  // ---------- 3. PAGE ROUTER ----------
  let onCinemaShown = () => {};
  function initRouter() {
    const pages = ["home", "cinema", "devices", "notes", "chess", "guestbook"];
    function showPage(name, pushHash) {
      const p = pages.includes(name) ? name : "home";
      document.querySelectorAll(".page-pane").forEach((el) => el.classList.toggle("active", el.id === `page-${p}`));
      document.querySelectorAll("[data-page]").forEach((btn) => btn.classList.toggle("active", btn.getAttribute("data-page") === p));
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

  // ---------- 4. YOUTUBE MUSIC PLAYLIST DECK (AUTO-PLAYS ON ENTER) ----------
  const PLAY_SVG = '<path d="M4 2.5l9.5 5.5L4 13.5V2.5z"/>';
  const PAUSE_SVG = '<path d="M3.5 2.5h3v11h-3v-11zm6 0h3v11h-3v-11z"/>';

  function extractPlaylistId(urlOrId) {
    if (!urlOrId) return "";
    const m = String(urlOrId).match(/[?&]list=([a-zA-Z0-9_-]+)/);
    return m ? m[1] : String(urlOrId).trim();
  }

  function initAudioDeck() {
    const musicCfg = CFG.music || {};
    const playlistId = extractPlaylistId(musicCfg.playlistUrl || "");

    const deckEl = $("audioDeck");
    const ledEl = $("deckLed");
    const titleEl = $("trackTitle");
    const artistEl = $("trackArtist");
    const curEl = $("timeCurrent");
    const totEl = $("timeTotal");
    const scrubEl = $("scrubBar");
    const volEl = $("volumeBar");
    const listEl = $("tracklist");
    const countEl = $("playlistCount");
    const extLink = $("ytExternalLink");
    const shuffleBtn = $("btnShuffle");

    const dockEl = $("miniDock");
    const dockTitle = $("dockTitle");
    const dockTime = $("dockTime");

    if (musicCfg.label) $("deckSourceLabel").textContent = musicCfg.label;
    if (extLink && playlistId) extLink.href = `https://music.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`;

    // Collapsible queue drawer
    $("btnQueueToggle").addEventListener("click", () => {
      const wrap = $("tracklistWrap");
      const open = wrap.classList.toggle("open");
      $("btnQueueToggle").setAttribute("aria-expanded", String(open));
      $("queueArrow").textContent = open ? "▴" : "▾";
    });

    let ytPlayer = null;
    let ytReady = false;
    let pendingAutoPlay = false;
    let isPlaying = false;
    let isShuffled = false;
    let isScrubbing = false;
    let videoIds = [];
    let currentIdx = 0;
    let consecutiveErrors = 0;
    const titleCache = {};

    requestMusicStart = () => {
      pendingAutoPlay = true;
      if (ytReady && ytPlayer) {
        try { ytPlayer.playVideo(); } catch (_) {}
      }
    };

    function updatePlayIcons() {
      musicIsPlaying = isPlaying;
      const markup = isPlaying ? PAUSE_SVG : PLAY_SVG;
      $("playIcon").innerHTML = markup;
      $("dockPlayIcon").innerHTML = markup;
      deckEl.classList.toggle("is-playing", isPlaying);
    }

    function setTrackReadout(title, artist) {
      const t = title || "YouTube Music";
      const a = artist || "press play";
      titleEl.textContent = t;
      artistEl.textContent = a;
      dockTitle.textContent = t;
    }

    function renderTracklist() {
      if (!videoIds.length) {
        listEl.innerHTML = `<li class="track-item"><span class="track-item-name">press play to load queue</span></li>`;
        countEl.textContent = "queue";
        return;
      }
      countEl.textContent = `queue (${videoIds.length})`;
      listEl.innerHTML = videoIds
        .map((vid, i) => {
          const cached = titleCache[vid];
          const label = cached ? cached.title : `Track ${String(i + 1).padStart(2, "0")}`;
          return `
          <li class="track-item ${i === currentIdx ? "active" : ""}" data-idx="${i}">
            <span class="track-item-name">${String(i + 1).padStart(2, "0")}. ${esc(label)}</span>
            <span>${i === currentIdx && isPlaying ? "▶" : ""}</span>
          </li>`;
        })
        .join("");

      listEl.querySelectorAll(".track-item").forEach((item) => {
        item.addEventListener("click", () => {
          const idx = Number(item.getAttribute("data-idx"));
          if (ytReady && ytPlayer && Number.isFinite(idx)) {
            consecutiveErrors = 0;
            ytPlayer.playVideoAt(idx);
          }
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
                if (videoIds[currentIdx] === vid && titleEl.textContent.startsWith("Track ")) {
                  setTrackReadout(data.title, author || "YouTube Music");
                }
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
          const cleanAuthor = (data.author || "").replace(/\s*-\s*Topic$/i, "");
          if (data.title) {
            titleCache[data.video_id] = { title: data.title, author: cleanAuthor };
            setTrackReadout(data.title, cleanAuthor || "YouTube Music");
          }
          if (extLink) {
            extLink.href = `https://music.youtube.com/watch?v=${encodeURIComponent(data.video_id)}&list=${encodeURIComponent(playlistId)}`;
          }
        }
        renderTracklist();
      } catch (_) {}
    }

    function mountYouTubePlayer() {
      if (!playlistId) {
        ledEl.textContent = "none";
        setTrackReadout("No playlist", "Add playlistUrl in config.js");
        return;
      }
      if (location.protocol === "file:") {
        ledEl.textContent = "https";
        setTrackReadout("YouTube Music", "Plays live on martheusday.github.io");
        renderTracklist();
        return;
      }

      const initYT = () => {
        const pv = {
          listType: "playlist", list: playlistId,
          autoplay: 0, controls: 0, disablekb: 1, fs: 0, modestbranding: 1, playsinline: 1, rel: 0
        };
        if (location.origin && location.origin !== "null") pv.origin = location.origin;

        ytPlayer = new window.YT.Player("ytPlayerMount", {
          height: "200", width: "200", playerVars: pv,
          events: {
            onReady: (ev) => {
              ytReady = true;
              ev.target.setVolume(Number(volEl.value) || 70);
              ledEl.textContent = "ready";
              setTrackReadout("YouTube Music ready", "click play");
              syncVideoMeta();
              setTimeout(syncVideoMeta, 800);
              if (pendingAutoPlay) {
                try { ev.target.playVideo(); } catch (_) {}
              }
            },
            onStateChange: (ev) => {
              const S = window.YT.PlayerState;
              if (ev.data === S.PLAYING) {
                isPlaying = true; consecutiveErrors = 0; ledEl.textContent = "playing"; syncVideoMeta();
              } else if (ev.data === S.PAUSED) {
                isPlaying = false; ledEl.textContent = "paused";
              } else if (ev.data === S.BUFFERING) {
                ledEl.textContent = "loading"; syncVideoMeta();
              } else if (ev.data === S.CUED) {
                isPlaying = false; ledEl.textContent = "ready"; syncVideoMeta();
              } else if (ev.data === S.ENDED) {
                isPlaying = false; ledEl.textContent = "ended";
              }
              updatePlayIcons();
              renderTracklist();
            },
            onError: () => {
              consecutiveErrors++;
              if (consecutiveErrors <= 8 && ytPlayer) {
                artistEl.textContent = "skipping restricted…";
                setTimeout(() => { try { ytPlayer.nextVideo(); } catch (_) {} }, 450);
              } else {
                isPlaying = false; ledEl.textContent = "locked";
                updatePlayIcons();
              }
            }
          }
        });
      };

      if (window.YT && window.YT.Player) initYT();
      else {
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => { if (typeof prev === "function") prev(); initYT(); };
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        tag.async = true;
        document.head.appendChild(tag);
      }
    }

    function togglePlay() {
      if (!ytReady || !ytPlayer) return;
      consecutiveErrors = 0;
      if (isPlaying) ytPlayer.pauseVideo();
      else ytPlayer.playVideo();
    }

    $("btnPlay").addEventListener("click", togglePlay);
    $("dockPlay").addEventListener("click", togglePlay);
    $("btnPrev").addEventListener("click", () => { if (ytReady && ytPlayer) { consecutiveErrors = 0; ytPlayer.previousVideo(); } });
    $("dockPrev").addEventListener("click", () => { if (ytReady && ytPlayer) { consecutiveErrors = 0; ytPlayer.previousVideo(); } });
    $("btnNext").addEventListener("click", () => { if (ytReady && ytPlayer) { consecutiveErrors = 0; ytPlayer.nextVideo(); } });
    $("dockNext").addEventListener("click", () => { if (ytReady && ytPlayer) { consecutiveErrors = 0; ytPlayer.nextVideo(); } });

    shuffleBtn.addEventListener("click", () => {
      isShuffled = !isShuffled;
      shuffleBtn.classList.toggle("toggled", isShuffled);
      if (ytReady && ytPlayer && ytPlayer.setShuffle) ytPlayer.setShuffle(isShuffled);
    });

    volEl.addEventListener("input", () => {
      if (ytReady && ytPlayer) ytPlayer.setVolume(Number(volEl.value));
    });

    scrubEl.addEventListener("pointerdown", () => { isScrubbing = true; });
    scrubEl.addEventListener("pointerup", () => { isScrubbing = false; });
    scrubEl.addEventListener("change", () => {
      isScrubbing = false;
      if (!ytReady || !ytPlayer) return;
      const dur = ytPlayer.getDuration ? ytPlayer.getDuration() : 0;
      if (dur > 0) ytPlayer.seekTo((parseFloat(scrubEl.value) / 100) * dur, true);
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        dockEl.classList.toggle("visible", !entries[0].isIntersecting);
      }, { threshold: 0.1 });
      io.observe(deckEl);
    }

    setInterval(() => {
      if (!ytReady || !ytPlayer || isScrubbing) return;
      try {
        const cur = ytPlayer.getCurrentTime ? ytPlayer.getCurrentTime() : 0;
        const dur = ytPlayer.getDuration ? ytPlayer.getDuration() : 0;
        if (dur > 0) {
          curEl.textContent = formatTime(cur);
          totEl.textContent = formatTime(dur);
          dockTime.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
          scrubEl.value = String(Math.min(100, (cur / dur) * 100));
        }
      } catch (_) {}
    }, 350);

    renderTracklist();
    mountYouTubePlayer();
  }

  // ---------- 5. CINEMA FRAMES, DEVICES & NOTES ----------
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

  function initCinemaDevicesNotes() {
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
    grid.querySelectorAll(".frame-card").forEach((c) => {
      const idx = Number(c.getAttribute("data-frame"));
      c.addEventListener("click", () => openLB(idx));
    });
    $("lbClose").addEventListener("click", () => lb.classList.remove("open"));
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.classList.remove("open"); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") lb.classList.remove("open"); });

    $("deviceList").innerHTML = (CFG.devices || [])
      .map(
        (d) => `
        <div class="device-entry">
          <div class="dev-top"><span class="dev-name">${esc(d.device)}</span><span class="dev-state">${esc(d.state)}</span></div>
          <div class="dev-build">${esc(d.build)}</div>
          <p class="dev-note">${esc(d.note)}</p>
        </div>`
      )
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

  // ---------- 6. CHESS (STOCKFISH 10 + NEO SVG + DRAG-AND-DROP) ----------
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
      for (let c = 0; c < 8; c++) {
        board[0][c] = "b" + back[c]; board[1][c] = "bP"; board[6][c] = "wP"; board[7][c] = "w" + back[c];
      }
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
      if (typeof Worker === "undefined" || location.protocol === "file:") {
        updateEngineTag("offline engine");
        return;
      }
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
      } else {
        makeLocalBotMove();
      }
    }

    const boardEl = $("chessBoard");
    let dragState = null;

    function commitPlayerMove(move) {
      snapshots.push({
        board: board.map((r) => r.slice()),
        castling: { ...castling },
        enPassant: enPassant ? { ...enPassant } : null,
        lastMove: lastMove ? { ...lastMove } : null,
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
      } else {
        selected = null; legalTargets = []; updateSelectionUI();
      }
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
        ghost.style.width = `${sz * 1.12}px`;
        ghost.style.height = `${sz * 1.12}px`;
        ghost.innerHTML = pieceSVG(dragState.piece);
        document.body.appendChild(ghost);
        dragState.ghost = ghost;
      }
      dragState.ghost.style.left = `${e.clientX}px`;
      dragState.ghost.style.top = `${e.clientY}px`;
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
        if (piece) {
          sq.innerHTML = pieceSVG(piece);
          if (piece[0] === "w") sq.classList.add("has-white");
        }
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

  // ---------- 7. GUESTBOOK ----------
  function initGuestbook() {
    const KEY = "martheusday_cozy_gb_v1";
    let entries = [{ name: CFG.alias || "martheusday", date: "pinned", text: "Leave a film rec, a song, or just say hi." }];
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
    initContent();
    initNavIcons();
    initHeaderBanner();
    initWarmStamps();
    initAnimatedSprites();
    initCinemaDevicesNotes();
    initChess();
    initGuestbook();
    initRouter();
    initAudioDeck();
  });
})();
