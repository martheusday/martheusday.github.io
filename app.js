// ==========================================================================
// MARTHEUSDAY — INTERACTIVE SUITCASE ADVENTURE ENGINE
// ==========================================================================

(function () {
  "use strict";

  const CFG = window.SITE_CONFIG || {};
  const TXT = CFG.text || {};
  const $ = (id) => document.getElementById(id);
  const esc = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));

  // ---------- RETRO PIXEL SOUND ENGINE (WEB AUDIO API) ----------
  let sfxCtx = null;
  function getAudioCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!sfxCtx) sfxCtx = new AC();
    if (sfxCtx.state === "suspended") sfxCtx.resume();
    return sfxCtx;
  }

  const SFX = {
    blip(ch) {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const code = ch ? ch.charCodeAt(0) : 65;
      const freq = 390 + (code % 9) * 18;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      g.gain.setValueAtTime(0.032, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.036);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.04);
    },
    button() {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(740, ctx.currentTime + 0.045);
      g.gain.setValueAtTime(0.06, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.055);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.06);
    },
    pack() {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(115, ctx.currentTime + 0.09);
      g.gain.setValueAtTime(0.11, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.11);
    },
    chessMove() {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(280, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(95, ctx.currentTime + 0.06);
      g.gain.setValueAtTime(0.12, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.075);
    },
    kingFall() {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.28);
      g.gain.setValueAtTime(0.045, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.31);
    },
    victory() {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        g.gain.setValueAtTime(0.04, now + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.22);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.24);
      });
    }
  };

  // Global subtle click animation + retro button sound on .tbtn
  document.addEventListener("click", (e) => {
    const btn = e.target.closest && e.target.closest(".tbtn");
    if (!btn || btn.disabled) return;
    SFX.button();
    btn.classList.add("clicked");
    setTimeout(() => btn.classList.remove("clicked"), 150);
  });

  // ---------- STAGE NAVIGATION WITH SMOOTH FADE-OUT / FADE-IN ----------
  let stageTransitionTimer = null;
  function showStage(name) {
    clearTimeout(stageTransitionTimer);
    const current = document.querySelector(".stage.active");
    const next = $(`stage-${name}`);
    if (!next) return;
    if (current && current !== next) {
      current.classList.add("leaving");
      stageTransitionTimer = setTimeout(() => {
        current.classList.remove("active", "leaving");
        next.classList.add("active");
        window.scrollTo({ top: 0, behavior: "instant" });
      }, 280);
    } else {
      document.querySelectorAll(".stage").forEach((el) => el.classList.remove("active", "leaving"));
      next.classList.add("active");
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  document.querySelectorAll("[data-go]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-go");
      if (target === "entrance") resetEntranceUI();
      if (target === "chess") initChessEncounter(true);
      if (target === "camera") loadInstagramShowcase();
      if (target === "phone") loadYouTubeShowcase();
      showStage(target);
    });
  });

  // ---------- ITEM ARTWORK (NEO PAWN, DISC, ANIMATED SCUBA CAT, CAMERA, PHONE) ----------
  function neoPieceSVG(code) {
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

  const ITEM_ICONS = {
    chess: () => neoPieceSVG("wP"),
    music: () => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="#e5decb" stroke="#231f1a" stroke-width="2.2"/><circle cx="24" cy="24" r="13" fill="none" stroke="#8c8274" stroke-width="1" stroke-dasharray="6 4"/><circle cx="24" cy="24" r="6" fill="#a6402e" stroke="#231f1a" stroke-width="1.8"/><circle cx="24" cy="24" r="2.2" fill="#efe8d8"/></svg>`,
    camera: () => `<svg viewBox="0 0 48 48"><rect x="6" y="14" width="36" height="24" rx="3" fill="#2d2925" stroke="#231f1a" stroke-width="2"/><path d="M16 14l3-5h10l3 5" fill="#d8cfbc" stroke="#231f1a" stroke-width="2"/><rect x="6" y="14" width="36" height="7" fill="#d8cfbc" stroke="#231f1a" stroke-width="2"/><circle cx="24" cy="27" r="8" fill="#181613" stroke="#e8e0cf" stroke-width="2"/><circle cx="24" cy="27" r="4" fill="#4f6d7a"/><circle cx="36" cy="17.5" r="2" fill="#a6402e"/></svg>`,
    phone: () => `<svg viewBox="0 0 48 48"><rect x="13" y="5" width="22" height="38" rx="3.5" fill="#2b2824" stroke="#231f1a" stroke-width="2"/><rect x="16" y="10" width="16" height="26" fill="#4a6650" stroke="#181613" stroke-width="1.2"/><line x1="18" y1="15" x2="29" y2="15" stroke="#d9ebd9" stroke-width="1.5"/><line x1="18" y1="19" x2="26" y2="19" stroke="#d9ebd9" stroke-width="1.5"/><line x1="18" y1="23" x2="28" y2="23" stroke="#d9ebd9" stroke-width="1.5"/><circle cx="24" cy="39.5" r="1.4" fill="#d8cfbc"/></svg>`
  };

  // Animated Pixel Scuba Cat fallback (if user hasn't dropped ./scuba-cat.gif yet)
  const scubaCanvases = [];
  function mountScubaArt(container) {
    if (!container) return;
    if (CFG.scubaCatGif) {
      container.innerHTML = `<img src="${esc(CFG.scubaCatGif)}" alt="scuba cat" />`;
    } else {
      const cv = document.createElement("canvas");
      cv.width = 24;
      cv.height = 24;
      container.innerHTML = "";
      container.appendChild(cv);
      scubaCanvases.push(cv);
    }
  }

  let scubaFrame = 0;
  function tickScubaCats() {
    scubaFrame++;
    const bob = scubaFrame % 4 < 2 ? 0 : 1;
    scubaCanvases.forEach((cv) => {
      const ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, 24, 24);
      // Rising bubbles (transparent background, zero box!)
      ctx.fillStyle = "#bfeaf7";
      const by = (scubaFrame * 2) % 8;
      ctx.fillRect(19, 8 - by, 2, 2);
      ctx.fillRect(3, 11 - ((by + 3) % 8), 2, 2);
      // Snorkel tube
      ctx.fillStyle = "#e0b64e";
      ctx.fillRect(17, 4 + bob, 2, 10);
      ctx.fillRect(14, 13 + bob, 4, 2);
      // Cat ears & head
      ctx.fillStyle = "#231f1a";
      ctx.fillRect(5, 6 + bob, 4, 4);
      ctx.fillRect(13, 6 + bob, 4, 4);
      ctx.fillStyle = "#e89a4c";
      ctx.fillRect(6, 9 + bob, 10, 9);
      ctx.fillRect(6, 7 + bob, 2, 2);
      ctx.fillRect(14, 7 + bob, 2, 2);
      // Diving goggles!
      ctx.fillStyle = "#231f1a";
      ctx.fillRect(4, 11 + bob, 14, 4);
      ctx.fillStyle = "#9be2f5";
      ctx.fillRect(5, 12 + bob, 5, 2);
      ctx.fillRect(12, 12 + bob, 5, 2);
      // Little wetsuit / body
      ctx.fillStyle = "#a6402e";
      ctx.fillRect(6, 18 + bob, 10, 4);
    });
  }

  function renderItemArt(itemKey, container) {
    if (!container) return;
    if (itemKey === "scuba") mountScubaArt(container);
    else if (ITEM_ICONS[itemKey]) container.innerHTML = ITEM_ICONS[itemKey]();
  }

  // ---------- 1. YOUTUBE MUSIC PLAYER (BEHIND DISC & MINIMIZED ARROW DRAWER) ----------
  const playlistId = (function () {
    const m = String(CFG.musicPlaylistUrl || "").match(/[?&]list=([a-zA-Z0-9_-]+)/);
    return m ? m[1] : "";
  })();

  let ytPlayer = null, ytReady = false, pendingYTPlay = false;
  let ytPlaying = false, ytShuffled = false;
  let ytIds = [], ytIdx = 0, ytErrors = 0;
  const ytTitleCache = {};

  function triggerMusicPlayback() {
    pendingYTPlay = true;
    if (ytReady && ytPlayer) {
      try { ytPlayer.playVideo(); } catch (_) {}
    }
  }

  function renderSideQueue() {
    const q = $("smQueue");
    if (!q) return;
    if (!ytIds.length) {
      q.innerHTML = "<li>loading playlist...</li>";
      return;
    }
    q.innerHTML = ytIds
      .map((vid, i) => {
        const lbl = ytTitleCache[vid] || `Track ${i + 1}`;
        return `<li class="${i === ytIdx ? "active" : ""}" data-qidx="${i}">${i + 1}. ${esc(lbl)}</li>`;
      })
      .join("");
    q.querySelectorAll("li[data-qidx]").forEach((li) => {
      li.addEventListener("click", () => {
        const i = Number(li.getAttribute("data-qidx"));
        if (ytReady && ytPlayer && Number.isFinite(i)) { ytErrors = 0; ytPlayer.playVideoAt(i); }
      });
    });
  }

  let ytMetaLoaded = false;
  function fetchQueueTitles() {
    if (ytMetaLoaded || !ytIds.length) return;
    ytMetaLoaded = true;
    ytIds.slice(0, 35).forEach((vid, i) => {
      setTimeout(() => {
        fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${encodeURIComponent(vid)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (d && d.title) { ytTitleCache[vid] = d.title; renderSideQueue(); }
          })
          .catch(() => {});
      }, i * 90);
    });
  }

  function syncYTMeta() {
    if (!ytReady || !ytPlayer) return;
    try {
      const list = ytPlayer.getPlaylist();
      if (Array.isArray(list) && list.length) {
        const diff = list.length !== ytIds.length;
        ytIds = list;
        if (diff) fetchQueueTitles();
      }
      const idx = ytPlayer.getPlaylistIndex();
      if (typeof idx === "number" && idx >= 0) ytIdx = idx;
      const d = ytPlayer.getVideoData ? ytPlayer.getVideoData() : null;
      if (d && d.video_id && d.title) {
        ytTitleCache[d.video_id] = d.title;
        $("smTitle").textContent = d.title;
        $("smArtist").textContent = (d.author || "YouTube Music").replace(/\s*-\s*Topic$/i, "");
      }
      renderSideQueue();
    } catch (_) {}
  }

  function initYouTubeMusicEngine() {
    const drawer = $("sideMusicDrawer");
    const arrow = $("btnMusicArrow");
    arrow.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      arrow.textContent = open ? "◂" : "▸";
    });

    $("smPlay").addEventListener("click", () => {
      if (!ytReady || !ytPlayer) return;
      ytErrors = 0;
      if (ytPlaying) ytPlayer.pauseVideo();
      else ytPlayer.playVideo();
    });
    $("smPrev").addEventListener("click", () => { if (ytReady && ytPlayer) { ytErrors = 0; ytPlayer.previousVideo(); } });
    $("smNext").addEventListener("click", () => { if (ytReady && ytPlayer) { ytErrors = 0; ytPlayer.nextVideo(); } });
    $("smShuffle").addEventListener("click", () => {
      ytShuffled = !ytShuffled;
      $("smShuffle").classList.toggle("primary", ytShuffled);
      if (ytReady && ytPlayer && ytPlayer.setShuffle) ytPlayer.setShuffle(ytShuffled);
    });
    $("smVol").addEventListener("input", () => {
      if (ytReady && ytPlayer) ytPlayer.setVolume(Number($("smVol").value));
    });

    if (!playlistId || location.protocol === "file:") {
      $("smTitle").textContent = "YouTube Music";
      $("smArtist").textContent = "plays live on https://martheusday.github.io";
      return;
    }

    const mount = () => {
      const pv = { listType: "playlist", list: playlistId, autoplay: 0, controls: 0, disablekb: 1, fs: 0, modestbranding: 1, playsinline: 1, rel: 0 };
      if (location.origin && location.origin !== "null") pv.origin = location.origin;
      ytPlayer = new window.YT.Player("ytPlayerMount", {
        height: "200", width: "200", playerVars: pv,
        events: {
          onReady: (ev) => {
            ytReady = true;
            ev.target.setVolume(70);
            syncYTMeta();
            if (pendingYTPlay) { try { ev.target.playVideo(); } catch (_) {} }
          },
          onStateChange: (ev) => {
            const S = window.YT.PlayerState;
            ytPlaying = ev.data === S.PLAYING;
            $("smPlay").textContent = ytPlaying ? "❚❚" : "▶";
            if (ytPlaying) { ytErrors = 0; syncYTMeta(); }
          },
          onError: () => {
            ytErrors++;
            if (ytErrors <= 8 && ytPlayer) setTimeout(() => { try { ytPlayer.nextVideo(); } catch (_) {} }, 450);
          }
        }
      });
    };

    if (window.YT && window.YT.Player) mount();
    else {
      window.onYouTubeIframeAPIReady = mount;
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      document.head.appendChild(s);
    }
  }

  // ---------- 2. STAGE 0: SUITCASE PACKING + CONFIRMATION + CLOSING ----------
  const ITEM_NAMES = {
    chess: "chess pawn",
    music: "music",
    scuba: "scuba cat",
    camera: "camera",
    phone: "phone"
  };

  let packed = new Set();
  let suitcaseEditMode = false;
  const PACK_TILTS = { chess: "-4deg", music: "5deg", scuba: "-3deg", camera: "4deg", phone: "-5deg" };

  function renderSuitcaseContents() {
    const box = $("suitcaseInterior");
    const items = Array.from(packed);
    box.classList.toggle("edit-mode", suitcaseEditMode);
    $("editModeHint").textContent = suitcaseEditMode && items.length
      ? "edit mode: tap an item inside the suitcase to take it back out"
      : "";

    if (!items.length) {
      box.innerHTML = `<span class="suitcase-empty-hint" id="suitcaseHint">drop items inside the suitcase</span>`;
    } else {
      box.innerHTML = "";
      items.forEach((k) => {
        const obj = document.createElement("div");
        obj.className = "packed-object";
        obj.style.setProperty("--tilt", PACK_TILTS[k] || "0deg");
        obj.title = suitcaseEditMode ? `remove ${ITEM_NAMES[k]}` : ITEM_NAMES[k];
        renderItemArt(k, obj);
        obj.addEventListener("click", () => {
          if (!suitcaseEditMode) return; // Locked inside the suitcase unless editing from confirmation!
          SFX.button();
          packed.delete(k);
          renderSuitcaseContents();
        });
        box.appendChild(obj);
      });
    }
    document.querySelectorAll(".pack-item").forEach((el) => {
      el.classList.toggle("in-case", packed.has(el.getAttribute("data-item")));
    });
  }

  function resetEntranceUI() {
    $("suitcaseZone").classList.remove("closing");
    suitcaseEditMode = false;
    renderSuitcaseContents();
  }

  function initSuitcaseEntrance() {
    ["chess", "music", "scuba", "camera", "phone"].forEach((k) => {
      renderItemArt(k, $(`art-${k}`));
    });

    const dropZone = $("suitcaseDrop");
    let dragItem = null;

    document.querySelectorAll(".pack-item").forEach((card) => {
      const key = card.getAttribute("data-item");

      card.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        e.preventDefault();
        dragItem = {
          key,
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          dragging: false,
          ghost: null
        };
        try { card.setPointerCapture(e.pointerId); } catch (_) {}
      });

      card.addEventListener("pointermove", (e) => {
        if (!dragItem || dragItem.key !== key || e.pointerId !== dragItem.pointerId) return;
        if (!dragItem.dragging && Math.hypot(e.clientX - dragItem.startX, e.clientY - dragItem.startY) > 6) {
          dragItem.dragging = true;
          const ghost = document.createElement("div");
          ghost.className = "drag-ghost";
          ghost.style.width = "88px";
          ghost.style.height = "88px";
          renderItemArt(key, ghost);
          document.body.appendChild(ghost);
          dragItem.ghost = ghost;
        }
        if (dragItem.dragging && dragItem.ghost) {
          dragItem.ghost.style.left = `${e.clientX}px`;
          dragItem.ghost.style.top = `${e.clientY}px`;
          const rect = dropZone.getBoundingClientRect();
          const over = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
          dropZone.classList.toggle("drop-hover", over);
        }
      });

      const endPackDrag = (e) => {
        if (!dragItem || dragItem.key !== key || e.pointerId !== dragItem.pointerId) return;
        const wasDrag = dragItem.dragging;
        if (dragItem.ghost) dragItem.ghost.remove();
        dropZone.classList.remove("drop-hover");
        try { card.releasePointerCapture(e.pointerId); } catch (_) {}

        if (wasDrag) {
          const rect = dropZone.getBoundingClientRect();
          const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
          if (inside && !packed.has(key)) {
            SFX.pack();
            packed.add(key);
            renderSuitcaseContents();
          }
        } else if (!packed.has(key)) {
          // Clicking puts the item firmly into the suitcase (cannot remove directly!)
          SFX.pack();
          packed.add(key);
          renderSuitcaseContents();
        }
        dragItem = null;
      };

      card.addEventListener("pointerup", endPackDrag);
      card.addEventListener("pointercancel", endPackDrag);
    });

    // Confirmation before closing briefcase
    const modal = $("confirmModal");
    $("btnPackDone").addEventListener("click", () => {
      const list = Array.from(packed).map((k) => ITEM_NAMES[k]);
      $("confirmSummary").textContent = list.length
        ? `You put: ${list.join(", ")}. Are you sure you want to bring these before going on the adventure?`
        : "Your suitcase is empty! Are you sure you want to go empty-handed?";
      setTimeout(() => modal.classList.add("open"), 140);
    });

    $("btnConfirmBack").addEventListener("click", () => {
      modal.classList.remove("open");
      suitcaseEditMode = true;
      renderSuitcaseContents();
    });
    $("btnConfirmGo").addEventListener("click", () => {
      suitcaseEditMode = false;
      modal.classList.remove("open");
      setTimeout(() => {
        SFX.pack();
        $("suitcaseZone").classList.add("closing");
        setTimeout(() => beginAdventure(), 920);
      }, 180);
    });
  }

  // ---------- ADVENTURE ROUTER (DEPENDS ON WHAT YOU PACKED) ----------
  function beginAdventure() {
    if (packed.has("music")) {
      startDiscPlayerStage();
    } else {
      proceedAfterMusic();
    }
  }

  function proceedAfterMusic() {
    // Whenever chess pawn was packed, front page / first encounter is ALWAYS the chess board!
    if (packed.has("chess")) {
      initChessEncounter(false);
      showStage("chess");
      return;
    }

    // Otherwise route based on remaining items packed (scuba, camera, phone)
    const dests = ["scuba", "camera", "phone"].filter((k) => packed.has(k));
    if (dests.length > 1) {
      openPrizeSelector(dests, "Open something from your suitcase", "pick one to check out");
    } else if (dests.length === 1) {
      openDestination(dests[0]);
    } else {
      openDestination("scuba");
    }
  }

  function openDestination(dest) {
    if (dest === "camera") {
      loadInstagramShowcase();
      showStage("camera");
    } else if (dest === "phone") {
      loadYouTubeShowcase();
      showStage("phone");
    } else {
      showStage("about");
    }
  }

  // ---------- 3. STAGE 1: DISC INSERTION + CRUMPLED PAPER ----------
  let discInitialized = false;
  function startDiscPlayerStage() {
    const disc = $("draggableDisc");
    const player = $("oldPlayer");
    const well = $("playerWell");
    const interaction = $("discInteraction");
    const paperScene = $("paperNoteScene");
    const sheet = $("crumpledSheet");
    const btnWrap = $("paperBtnWrap");

    disc.classList.remove("inserted");
    well.classList.remove("spinning");
    interaction.classList.remove("slide-gone");
    interaction.style.display = "flex";
    paperScene.classList.remove("visible");
    sheet.classList.remove("unfolding", "tossing");
    btnWrap.classList.remove("ready");
    $("playerStatusText").textContent = "insert disc to play";
    $("musicPaperText").textContent = TXT.musicPaperNote || "";
    $("btnPaperDone").textContent = TXT.musicPaperButton || "okay, I understand!";

    showStage("disc");

    if (discInitialized) return;
    discInitialized = true;

    let discInserted = false;
    function insertDisc() {
      if (discInserted) return;
      discInserted = true;
      disc.classList.add("inserted");
      well.classList.add("spinning");
      $("playerStatusText").textContent = "now playing...";

      // Start YouTube Music playlist right inside the user gesture!
      triggerMusicPlayback();

      // After disc spins up, slide the old player away to the side & enable minimized arrow
      setTimeout(() => {
        interaction.classList.add("slide-gone");
        $("sideMusicDrawer").classList.add("enabled");
      }, 1100);

      // Unfold the crumpled paper note
      setTimeout(() => {
        interaction.style.display = "none";
        paperScene.classList.add("visible");
        sheet.classList.add("unfolding");

        // Gracious reading pause before showing "okay, I understand!"
        setTimeout(() => {
          btnWrap.classList.add("ready");
        }, 2600);
      }, 1750);
    }

    // Drag or tap the disc onto the old player
    let dDrag = null;
    disc.addEventListener("pointerdown", (e) => {
      if (discInserted) return;
      e.preventDefault();
      dDrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, moving: false, ghost: null };
      try { disc.setPointerCapture(e.pointerId); } catch (_) {}
    });
    disc.addEventListener("pointermove", (e) => {
      if (!dDrag || e.pointerId !== dDrag.id) return;
      if (!dDrag.moving && Math.hypot(e.clientX - dDrag.sx, e.clientY - dDrag.sy) > 6) {
        dDrag.moving = true;
        const g = document.createElement("div");
        g.className = "drag-ghost";
        g.style.width = "100px";
        g.style.height = "100px";
        g.innerHTML = ITEM_ICONS.music();
        document.body.appendChild(g);
        dDrag.ghost = g;
      }
      if (dDrag.moving && dDrag.ghost) {
        dDrag.ghost.style.left = `${e.clientX}px`;
        dDrag.ghost.style.top = `${e.clientY}px`;
        const r = player.getBoundingClientRect();
        player.classList.toggle("drop-hover", e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom);
      }
    });
    const endDisc = (e) => {
      if (!dDrag || e.pointerId !== dDrag.id) return;
      const moved = dDrag.moving;
      if (dDrag.ghost) dDrag.ghost.remove();
      player.classList.remove("drop-hover");
      try { disc.releasePointerCapture(e.pointerId); } catch (_) {}
      if (moved) {
        const r = player.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) insertDisc();
      } else {
        insertDisc();
      }
      dDrag = null;
    };
    disc.addEventListener("pointerup", endDisc);
    disc.addEventListener("pointercancel", endDisc);
    player.addEventListener("click", () => { if (!discInserted) insertDisc(); });

    // Crumple & toss paper away when clicking "okay, I understand!"
    $("btnPaperDone").addEventListener("click", () => {
      sheet.classList.remove("unfolding");
      sheet.classList.add("tossing");
      setTimeout(() => {
        discInserted = false;
        proceedAfterMusic();
      }, 860);
    });
  }

  // ---------- 4. STAGE 2: PSYCHOLOGICAL CHESS ENCOUNTER ----------
  const FILES = "abcdefgh";
  let board = [], turn = "w", selected = null, legalTargets = [], lastMove = null;
  let castling = {}, enPassant = null;
  let playerMovesCount = 0, boardLocked = true, kingFallen = false, chessWired = false;
  let dialogueStep = 0;

  const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const colorOf = (p) => (p ? p[0] : null);
  const typeOf = (p) => (p ? p[1] : null);
  const cloneS = (b, cast, ep) => ({ b: b.map((r) => r.slice()), cast: { ...cast }, ep: ep ? { ...ep } : null });

  function isAttacked(b, tr, tc, by) {
    const pr = by === "w" ? tr + 1 : tr - 1;
    for (const dc of [-1, 1]) if (inBounds(pr, tc + dc) && b[pr][tc + dc] === by + "P") return true;
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) if (inBounds(tr + dr, tc + dc) && b[tr + dr][tc + dc] === by + "N") return true;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ((dr || dc) && inBounds(tr + dr, tc + dc) && b[tr + dr][tc + dc] === by + "K") return true;
    for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
      let r = tr + dr, c = tc + dc;
      while (inBounds(r, c)) { const p = b[r][c]; if (p) { if (p === by + "R" || p === by + "Q") return true; break; } r += dr; c += dc; }
    }
    for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
      let r = tr + dr, c = tc + dc;
      while (inBounds(r, c)) { const p = b[r][c]; if (p) { if (p === by + "B" || p === by + "Q") return true; break; } r += dr; c += dc; }
    }
    return false;
  }

  function inCheck(b, color) {
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c] === color + "K") return isAttacked(b, r, c, color === "w" ? "b" : "w");
    return false;
  }

  function applyMoveOn(state, m) {
    const { b, cast } = state;
    const p = b[m.fr][m.fc], color = colorOf(p), type = typeOf(p);
    b[m.tr][m.tc] = p; b[m.fr][m.fc] = null;
    if (m.epCapture) b[m.fr][m.tc] = null;
    if (type === "P" && (m.tr === 0 || m.tr === 7)) b[m.tr][m.tc] = color + "Q";
    if (m.castle === "K") { b[m.tr][5] = b[m.tr][7]; b[m.tr][7] = null; }
    else if (m.castle === "Q") { b[m.tr][3] = b[m.tr][0]; b[m.tr][0] = null; }
    if (p === "wK") { cast.wK = false; cast.wQ = false; }
    if (p === "bK") { cast.bK = false; cast.bQ = false; }
    state.ep = type === "P" && Math.abs(m.tr - m.fr) === 2 ? { r: (m.tr + m.fr) / 2, c: m.fc } : null;
  }

  function pseudoMoves(b, cast, ep, r, c) {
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
    }
    return out;
  }

  function legalMoves(b, cast, ep, color) {
    const out = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      if (colorOf(b[r][c]) !== color) continue;
      for (const m of pseudoMoves(b, cast, ep, r, c)) {
        const sim = cloneS(b, cast, ep); applyMoveOn(sim, m);
        if (!inCheck(sim.b, color)) out.push(m);
      }
    }
    return out;
  }

  // ---------- PIXEL-RPG TYPEWRITER DIALOGUE ENGINE ----------
  let typingTimer = null;
  let activeFullMsg = "";
  let activeOnFinish = null;
  let isCurrentlyTyping = false;

  function finishTypingNow() {
    if (!isCurrentlyTyping) return;
    clearTimeout(typingTimer);
    isCurrentlyTyping = false;
    const textEl = $("dialogueText");
    textEl.textContent = activeFullMsg;
    textEl.classList.remove("typing");
    if (typeof activeOnFinish === "function") {
      const cb = activeOnFinish;
      activeOnFinish = null;
      cb();
    }
  }

  function showDialogue(msg, buttonLabel, onTypedComplete) {
    clearTimeout(typingTimer);
    const box = $("gameDialogue");
    const textEl = $("dialogueText");
    const btn = $("btnDialogueNext");

    activeFullMsg = String(msg || "");
    isCurrentlyTyping = true;
    textEl.textContent = "";
    textEl.classList.add("typing");

    btn.classList.remove("visible");
    if (buttonLabel) {
      btn.style.display = "inline-block";
      btn.textContent = buttonLabel;
    } else {
      btn.style.display = "none";
    }

    activeOnFinish = () => {
      if (buttonLabel) {
        setTimeout(() => btn.classList.add("visible"), 220);
      }
      if (typeof onTypedComplete === "function") onTypedComplete();
    };

    box.classList.remove("hidden-box");

    let idx = 0;
    function step() {
      if (!isCurrentlyTyping) return;
      if (idx >= activeFullMsg.length) {
        finishTypingNow();
        return;
      }
      const ch = activeFullMsg[idx++];
      textEl.textContent += ch;
      if (ch !== " " && idx % 2 === 1) SFX.blip(ch);

      let delay = 38;
      if (ch === "," || ch === ";") delay = 150;
      else if (ch === "." || ch === "?" || ch === "!") delay = 240;
      typingTimer = setTimeout(step, delay);
    }

    // Small cinematic beat after box appears before typing starts
    typingTimer = setTimeout(step, 260);
  }

  function hideDialogue() {
    clearTimeout(typingTimer);
    isCurrentlyTyping = false;
    $("dialogueText").classList.remove("typing");
    $("btnDialogueNext").classList.remove("visible");
    $("gameDialogue").classList.add("hidden-box");
  }

  function initChessEncounter() {
    const back = ["R", "N", "B", "Q", "K", "B", "N", "R"];
    board = Array.from({ length: 8 }, () => Array(8).fill(null));
    for (let c = 0; c < 8; c++) { board[0][c] = "b" + back[c]; board[1][c] = "bP"; board[6][c] = "wP"; board[7][c] = "w" + back[c]; }
    turn = "w"; selected = null; legalTargets = []; lastMove = null;
    castling = { wK: true, wQ: true, bK: true, bQ: true }; enPassant = null;
    playerMovesCount = 0; boardLocked = true; kingFallen = false; dialogueStep = 0;

    renderChessBoard();
    hideDialogue();
    setTimeout(() => {
      showDialogue(TXT.chessIntro1 || "Hello, kamusta ka? Nice to meet you!", "next ▸");
    }, 620);

    if (chessWired) return;
    chessWired = true;

    const boardEl = $("chessBoard");

    // Clicking the dialogue box while typing completes the line smoothly
    $("gameDialogue").addEventListener("click", (e) => {
      if (e.target.closest("#btnDialogueNext")) return;
      if (isCurrentlyTyping) finishTypingNow();
    });

    $("btnDialogueNext").addEventListener("click", () => {
      if (dialogueStep === 0) {
        dialogueStep = 1;
        setTimeout(() => {
          showDialogue(TXT.chessIntro2 || "It's nice that you put the chess board in the case. Chess is one of my favorite hobbies.", "close");
        }, 240);
      } else if (dialogueStep === 1) {
        dialogueStep = 2;
        setTimeout(() => {
          hideDialogue();
          setTimeout(() => { boardLocked = false; }, 320);
        }, 180);
      }
    });

    function commitWhiteMove(m) {
      SFX.chessMove();
      const s = { b: board, cast: castling, ep: enPassant };
      applyMoveOn(s, m);
      castling = s.cast; enPassant = s.ep; lastMove = m;
      selected = null; legalTargets = [];
      playerMovesCount++;
      boardLocked = true;
      renderChessBoard();

      if (playerMovesCount === 1) {
        // Psychological beat #1: give a pause, type out the reaction, wait so they read it, then reply!
        setTimeout(() => {
          showDialogue(
            TXT.chessAfterFirstMove || "Ah nice, moving the chess piece huh? Seems like you want to play...",
            null,
            () => {
              setTimeout(() => {
                const bMoves = legalMoves(board, castling, enPassant, "b");
                const preferred = bMoves.find((bm) => (bm.fr === 1 && bm.fc === 4 && bm.tr === 3 && bm.tc === 4) || (bm.fr === 1 && bm.fc === 3 && bm.tr === 3 && bm.tc === 3)) || bMoves[0];
                if (preferred) {
                  SFX.chessMove();
                  const st = { b: board, cast: castling, ep: enPassant };
                  applyMoveOn(st, preferred);
                  castling = st.cast; enPassant = st.ep; lastMove = preferred;
                  renderChessBoard();
                }
                setTimeout(() => {
                  hideDialogue();
                  setTimeout(() => { boardLocked = false; }, 350);
                }, 1450);
              }, 1150);
            }
          );
        }, 420);
      } else if (playerMovesCount >= 2) {
        // Psychological beat #2: pause -> King falls over -> dialogue types -> hold -> Victory Popup!
        setTimeout(() => {
          kingFallen = true;
          SFX.kingFall();
          renderChessBoard();

          setTimeout(() => {
            showDialogue(
              TXT.chessConcede || "this game is too hard xD",
              null,
              () => {
                setTimeout(() => {
                  $("victoryTitle").textContent = TXT.prizePopupTitle || "Congratulations!";
                  $("victoryBody").textContent = TXT.prizePopupBody || "Congratulations, you just won an iPhone 20 Pro Max Ultra Galaxy Mega";
                  $("btnClaimPrize").textContent = TXT.prizePopupButton || "Click this to claim";
                  SFX.victory();
                  $("victoryModal").classList.add("open");
                }, 1750);
              }
            );
          }, 550);
        }, 520);
      }
    }

    $("btnClaimPrize").addEventListener("click", () => {
      setTimeout(() => {
        $("victoryModal").classList.remove("open");
        openPrizeSelector(["scuba", "camera", "phone"], "Choose your prize", "pick one of the three");
      }, 220);
    });

    // Delegated Pointer Drag-and-Drop + Click-to-Move
    let drag = null;
    function sqFromPt(cx, cy) {
      const r = boardEl.getBoundingClientRect();
      if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return null;
      return {
        r: Math.min(7, Math.max(0, Math.floor(((cy - r.top) / r.height) * 8))),
        c: Math.min(7, Math.max(0, Math.floor(((cx - r.left) / r.width) * 8)))
      };
    }

    function updateSelUI() {
      boardEl.querySelectorAll(".sq").forEach((sq) => {
        const r = Number(sq.dataset.r), c = Number(sq.dataset.c);
        sq.classList.toggle("selected", Boolean(selected && selected.r === r && selected.c === c));
        const lm = legalTargets.find((m) => m.tr === r && m.tc === c);
        sq.classList.toggle("legal-move", Boolean(lm && !lm.capture));
        sq.classList.toggle("legal-capture", Boolean(lm && lm.capture));
      });
    }

    function cleanDrag() {
      if (!drag) return;
      if (drag.ghost) drag.ghost.remove();
      try { boardEl.releasePointerCapture(drag.pid); } catch (_) {}
      boardEl.querySelectorAll(".sq.drag-over, .sq.dragging-src").forEach((el) => el.classList.remove("drag-over", "dragging-src"));
      drag = null;
    }

    boardEl.addEventListener("dragstart", (e) => e.preventDefault());
    boardEl.addEventListener("pointerdown", (e) => {
      if (boardLocked || turn !== "w") return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const hit = sqFromPt(e.clientX, e.clientY);
      if (!hit) return;
      const { r, c } = hit;

      const tMove = legalTargets.find((m) => m.tr === r && m.tc === c);
      if (tMove) { e.preventDefault(); cleanDrag(); commitWhiteMove(tMove); return; }

      if (colorOf(board[r][c]) === "w") {
        e.preventDefault();
        selected = { r, c };
        legalTargets = legalMoves(board, castling, enPassant, "w").filter((m) => m.fr === r && m.fc === c);
        updateSelUI();
        drag = { pid: e.pointerId, r, c, piece: board[r][c], sx: e.clientX, sy: e.clientY, active: false, ghost: null };
        try { boardEl.setPointerCapture(e.pointerId); } catch (_) {}
      } else {
        selected = null; legalTargets = []; updateSelUI();
      }
    });

    boardEl.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.pid) return;
      if (!drag.active && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 3) return;
      if (!drag.active) {
        drag.active = true;
        const src = boardEl.querySelector(`[data-r="${drag.r}"][data-c="${drag.c}"]`);
        if (src) src.classList.add("dragging-src");
        const g = document.createElement("div");
        g.className = "drag-ghost";
        const sz = boardEl.getBoundingClientRect().width / 8;
        g.style.width = `${sz * 1.12}px`; g.style.height = `${sz * 1.12}px`;
        g.innerHTML = neoPieceSVG(drag.piece);
        document.body.appendChild(g);
        drag.ghost = g;
      }
      drag.ghost.style.left = `${e.clientX}px`; drag.ghost.style.top = `${e.clientY}px`;
      boardEl.querySelectorAll(".sq.drag-over").forEach((el) => el.classList.remove("drag-over"));
      const hv = sqFromPt(e.clientX, e.clientY);
      if (hv && legalTargets.some((m) => m.tr === hv.r && m.tc === hv.c)) {
        const el = boardEl.querySelector(`[data-r="${hv.r}"][data-c="${hv.c}"]`);
        if (el) el.classList.add("drag-over");
      }
    });

    const endChessDrag = (e) => {
      if (!drag || e.pointerId !== drag.pid) return;
      const active = drag.active, oR = drag.r, oC = drag.c;
      cleanDrag();
      if (active) {
        const drop = sqFromPt(e.clientX, e.clientY);
        if (drop) {
          const mv = legalTargets.find((m) => m.tr === drop.r && m.tc === drop.c);
          if (mv) { commitWhiteMove(mv); return; }
          if (drop.r === oR && drop.c === oC) return;
        }
        selected = null; legalTargets = []; updateSelUI();
      }
    };
    boardEl.addEventListener("pointerup", endChessDrag);
    boardEl.addEventListener("pointercancel", endChessDrag);
  }

  function renderChessBoard() {
    const boardEl = $("chessBoard");
    boardEl.innerHTML = "";
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const sq = document.createElement("div");
      sq.className = "sq " + ((r + c) % 2 === 0 ? "light" : "dark");
      sq.dataset.r = String(r); sq.dataset.c = String(c);
      const p = board[r][c];
      if (p) {
        sq.innerHTML = neoPieceSVG(p);
        if (p[0] === "w") sq.classList.add("has-white");
        if (p === "bK" && kingFallen) {
          const svg = sq.querySelector(".chess-piece");
          if (svg) svg.classList.add("king-fallen");
        }
      }
      if (lastMove && ((lastMove.fr === r && lastMove.fc === c) || (lastMove.tr === r && lastMove.tc === c))) sq.classList.add("last-move");
      boardEl.appendChild(sq);
    }
  }

  // ---------- 5. PRIZE SELECTOR (SCUBA CAT / CAMERA / PHONE) ----------
  function openPrizeSelector(keys, heading, sub) {
    $("prizeHeading").textContent = heading;
    $("prizeSub").textContent = sub;
    const grid = $("prizeGrid");
    grid.innerHTML = "";
    const labels = { scuba: "scuba cat", camera: "camera", phone: "phone" };

    keys.forEach((k) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "prize-card";
      card.innerHTML = `<div class="prize-art"></div><span class="prize-name">${esc(labels[k] || k)}</span>`;
      renderItemArt(k, card.querySelector(".prize-art"));
      card.addEventListener("click", () => openDestination(k));
      grid.appendChild(card);
    });
    showStage("prizes");
  }

  // ---------- 6. CAMERA (INSTAGRAM) & PHONE (YOUTUBE) AUTO-UPDATING SHOWCASES ----------
  let igLoaded = false;
  function loadInstagramShowcase() {
    const igCfg = CFG.instagram || {};
    $("igHandle").textContent = igCfg.handle || "@czean.martheus";
    $("btnCameraUnderstand").textContent = TXT.showcaseEndButton || "okay, I understand";
    if (igLoaded) return;
    igLoaded = true;

    const stream = $("igStream");
    const notes = igCfg.scrollNotes || [];

    function renderPosts(posts) {
      stream.innerHTML = "";
      posts.forEach((post, idx) => {
        const card = document.createElement("div");
        card.className = "showcase-card";
        const isVideo = post.mediaType === "VIDEO" && post.mediaUrl;
        const imgUrl = post.thumbnailUrl || post.mediaUrl || post.image || "";
        card.innerHTML = `
          <div class="showcase-media-ig">
            ${isVideo
              ? `<video src="${esc(post.mediaUrl)}" poster="${esc(post.thumbnailUrl || "")}" controls playsinline></video>`
              : imgUrl
                ? `<img src="${esc(imgUrl)}" alt="" loading="lazy" />`
                : `<span style="color:#8c8274; font-size:0.74rem; padding:1rem; text-align:center;">post slot ${idx + 1}</span>`
            }
          </div>
          ${post.caption ? `<p class="showcase-item-title">${esc(post.caption)}</p>` : ""}
        `;
        stream.appendChild(card);

        // Interleaved scroll note slot (kept blank until user writes their own!)
        if (idx < notes.length) {
          const noteDiv = document.createElement("div");
          const txt = (notes[idx] || "").trim();
          noteDiv.className = txt ? "scroll-story-slot" : "scroll-story-slot blank-slot";
          noteDiv.textContent = txt || `[ your scroll note ${idx + 1} goes here in config.js ]`;
          stream.appendChild(noteDiv);
        }
      });
    }

    if (igCfg.beholdFeedUrl) {
      stream.innerHTML = `<p style="font-size:0.78rem; color:var(--ink-muted);">loading posts from ${esc(igCfg.handle)}...</p>`;
      fetch(igCfg.beholdFeedUrl)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((data) => {
          const posts = Array.isArray(data) ? data : (data.posts || []);
          renderPosts(posts.slice(0, 9));
        })
        .catch(() => {
          renderPosts(igCfg.manualPosts && igCfg.manualPosts.length ? igCfg.manualPosts : [{}, {}, {}]);
        });
    } else if (igCfg.manualPosts && igCfg.manualPosts.length) {
      renderPosts(igCfg.manualPosts);
    } else {
      // Clean blank showcase slots with setup note
      renderPosts([{}, {}, {}]);
      const hint = document.createElement("p");
      hint.style.cssText = "font-size:0.72rem; color:var(--ink-dim); margin:0;";
      hint.textContent = "To auto-update from @czean.martheus without redirecting, paste a free Behold.so JSON URL into config.js -> instagram.beholdFeedUrl.";
      stream.prepend(hint);
    }
  }

  let ytShowcaseLoaded = false;
  function loadYouTubeShowcase() {
    const ytCfg = CFG.youtube || {};
    $("ytHandle").textContent = ytCfg.handle || "@cmartheus";
    $("btnPhoneUnderstand").textContent = TXT.showcaseEndButton || "okay, I understand";
    if (ytShowcaseLoaded) return;
    ytShowcaseLoaded = true;

    const stream = $("ytStream");
    const notes = ytCfg.scrollNotes || [];

    function renderVideos(videos) {
      stream.innerHTML = "";
      videos.forEach((v, idx) => {
        const card = document.createElement("div");
        card.className = "showcase-card";
        card.innerHTML = `
          <div class="showcase-media-yt">
            ${v.id
              ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}" title="${esc(v.title || "YouTube video")}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`
              : `<div style="height:100%; display:flex; align-items:center; justify-content:center; color:#8c8274; font-size:0.74rem;">video slot ${idx + 1}</div>`
            }
          </div>
          ${v.title ? `<p class="showcase-item-title">${esc(v.title)}</p>` : ""}
        `;
        stream.appendChild(card);

        if (idx < notes.length) {
          const noteDiv = document.createElement("div");
          const txt = (notes[idx] || "").trim();
          noteDiv.className = txt ? "scroll-story-slot" : "scroll-story-slot blank-slot";
          noteDiv.textContent = txt || `[ your scroll note ${idx + 1} goes here in config.js ]`;
          stream.appendChild(noteDiv);
        }
      });
    }

    if (ytCfg.channelId) {
      stream.innerHTML = `<p style="font-size:0.78rem; color:var(--ink-muted);">loading latest uploads from ${esc(ytCfg.handle)}...</p>`;
      const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(ytCfg.channelId)}`;
      fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((data) => {
          const items = (data.items || []).slice(0, 6).map((item) => {
            const m = String(item.link || "").match(/[?&]v=([a-zA-Z0-9_-]+)/);
            return { id: m ? m[1] : "", title: item.title || "" };
          }).filter((v) => v.id);
          if (items.length) renderVideos(items);
          else throw new Error("empty");
        })
        .catch(() => {
          const fallback = (ytCfg.manualVideoIds || []).map((id) => ({ id, title: "" }));
          renderVideos(fallback.length ? fallback : [{}, {}, {}]);
        });
    } else if (ytCfg.manualVideoIds && ytCfg.manualVideoIds.length) {
      renderVideos(ytCfg.manualVideoIds.map((id) => ({ id, title: "" })));
    } else {
      renderVideos([{}, {}, {}]);
      const hint = document.createElement("p");
      hint.style.cssText = "font-size:0.72rem; color:var(--ink-dim); margin:0;";
      hint.textContent = "To auto-update from @cmartheus without redirecting, paste your YouTube Channel ID (UC...) into config.js -> youtube.channelId.";
      stream.prepend(hint);
    }
  }

  // ---------- 7. ABOUT ME (CLEAN & BLANK UNTIL USER FILLS IT) ----------
  function initAboutPage() {
    mountScubaArt($("aboutScubaMount"));
    const aboutCfg = CFG.about || {};
    $("aboutHeading").textContent = aboutCfg.heading || "about me";
    if (Array.isArray(aboutCfg.paragraphs) && aboutCfg.paragraphs.length) {
      $("aboutBody").innerHTML = aboutCfg.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    }

    $("btnCameraUnderstand").addEventListener("click", () => showStage("about"));
    $("btnPhoneUnderstand").addEventListener("click", () => showStage("about"));
  }

  // ---------- BOOT ----------
  document.addEventListener("DOMContentLoaded", () => {
    document.title = CFG.siteTitle || "martheusday";
    initSuitcaseEntrance();
    initYouTubeMusicEngine();
    initAboutPage();
    tickScubaCats();
    setInterval(tickScubaCats, 260);
  });
})();
