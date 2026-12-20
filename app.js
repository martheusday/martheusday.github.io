// ==========================================================================
// PERSONAL ARCHIVE — INTERACTIVE ENGINE
// Pure vanilla JS. Works offline (file://) and on Neocities.
// ==========================================================================

(function () {
  "use strict";

  const CFG = window.SITE_CONFIG || {};

  // ---------- HELPERS ----------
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

  // ---------- 1. HYDRATE IDENTITY & ACCENT ----------
  function initIdentity() {
    document.title = CFG.alias ? `${CFG.alias}` : "archive";
    $("brandAlias").textContent = CFG.alias || "archive";
    $("footerAlias").textContent = `${CFG.alias || "archive"} · ${CFG.tagline || ""}`;
    $("heroLocation").textContent = CFG.location || "";
    $("heroStatus").textContent = CFG.status || "";
    $("heroHeadline").textContent = CFG.headline || "";

    $("bioStack").innerHTML = (CFG.bio || [])
      .map((p) => `<p>${esc(p)}</p>`)
      .join("");

    $("metaStrip").innerHTML = (CFG.meta || [])
      .map(
        (m) => `
        <div class="meta-cell">
          <span class="meta-label">${esc(m.label)}</span>
          <span class="meta-value">${esc(m.value)}</span>
        </div>`
      )
      .join("");

    // Accent preset
    const savedAccent = localStorage.getItem("archive_accent") || CFG.accentPreset || "amber";
    applyAccent(savedAccent);

    document.querySelectorAll("[data-set-accent]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-set-accent");
        applyAccent(val);
        localStorage.setItem("archive_accent", val);
      });
    });
  }

  function applyAccent(preset) {
    document.documentElement.setAttribute("data-accent", preset);
    document.querySelectorAll("[data-set-accent]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-set-accent") === preset);
    });
  }

  // ---------- 2. YOUTUBE MUSIC FIELD-RECORDER AUDIO DECK ----------
  const PLAY_SVG = '<path d="M4 2.5l9.5 5.5L4 13.5V2.5z"/>';
  const PAUSE_SVG = '<path d="M3.5 2.5h3v11h-3v-11zm6 0h3v11h-3v-11z"/>';

  function extractPlaylistId(urlOrId) {
    if (!urlOrId) return "";
    const match = String(urlOrId).match(/[?&]list=([a-zA-Z0-9_-]+)/);
    return match ? match[1] : String(urlOrId).trim();
  }

  function initAudioDeck() {
    const musicCfg = CFG.music || {};
    const playlistUrl = musicCfg.playlistUrl || "";
    const playlistId = extractPlaylistId(playlistUrl);

    const deckEl = $("audioDeck");
    const ledEl = $("deckLed");
    const titleEl = $("trackTitle");
    const artistEl = $("trackArtist");
    const curEl = $("timeCurrent");
    const totEl = $("timeTotal");
    const scrubEl = $("scrubBar");
    const volEl = $("volumeBar");
    const listEl = $("tracklist");
    const meterCanvas = $("audioMeter");
    const countEl = $("playlistCount");
    const extLink = $("ytExternalLink");
    const shuffleBtn = $("btnShuffle");

    const dockEl = $("miniDock");
    const dockTitle = $("dockTitle");
    const dockTime = $("dockTime");

    if (musicCfg.label) $("deckSourceLabel").textContent = musicCfg.label;
    if (extLink && playlistId) {
      extLink.href = `https://music.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`;
    }

    let ytPlayer = null;
    let ytReady = false;
    let isPlaying = false;
    let isShuffled = false;
    let isScrubbing = false;
    let videoIds = [];
    let currentIdx = 0;
    let consecutiveErrors = 0;
    const titleCache = {};

    function updatePlayIcons() {
      const markup = isPlaying ? PAUSE_SVG : PLAY_SVG;
      $("playIcon").innerHTML = markup;
      $("dockPlayIcon").innerHTML = markup;
      deckEl.classList.toggle("is-playing", isPlaying);
    }

    function setTrackReadout(title, artist) {
      const cleanTitle = title || "YouTube Music Playlist";
      const cleanArtist = artist || "Press play to start";
      titleEl.textContent = cleanTitle;
      artistEl.textContent = cleanArtist;
      dockTitle.textContent = cleanTitle;
    }

    function renderTracklist() {
      if (!videoIds.length) {
        listEl.innerHTML = `<li class="track-item"><span class="track-item-name">Press play to load queue from YouTube Music</span><span class="track-item-dur">YT</span></li>`;
        countEl.textContent = "QUEUE";
        return;
      }
      countEl.textContent = `QUEUE (${videoIds.length})`;
      listEl.innerHTML = videoIds
        .map((vid, i) => {
          const cached = titleCache[vid];
          const label = cached ? cached.title : `Track ${String(i + 1).padStart(2, "0")}`;
          return `
          <li class="track-item ${i === currentIdx ? "active" : ""}" data-idx="${i}">
            <span class="track-item-name">${String(i + 1).padStart(2, "0")} · ${esc(label)}</span>
            <span class="track-item-dur">${i === currentIdx && isPlaying ? "▶" : "—"}</span>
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

    // Lazily fetch real titles for the visible queue via CORS-friendly noembed
    let metaFetched = false;
    function enrichQueueTitles() {
      if (metaFetched || !videoIds.length) return;
      metaFetched = true;
      const batch = videoIds.slice(0, 35);
      batch.forEach((vid, idx) => {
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
        ledEl.textContent = "NO PLAYLIST";
        setTrackReadout("No playlist configured", "Add playlistUrl in config.js");
        return;
      }

      if (location.protocol === "file:") {
        ledEl.textContent = "HTTPS ONLY";
        setTrackReadout("YouTube Music deck", "Live playback requires https://martheusday.github.io");
        renderTracklist();
        return;
      }

      const initYT = () => {
        const playerVars = {
          listType: "playlist",
          list: playlistId,
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0
        };
        if (location.origin && location.origin !== "null") {
          playerVars.origin = location.origin;
        }

        ytPlayer = new window.YT.Player("ytPlayerMount", {
          height: "200",
          width: "200",
          playerVars,
          events: {
            onReady: (ev) => {
              ytReady = true;
              ev.target.setVolume(Number(volEl.value) || 70);
              ledEl.textContent = "STANDBY";
              setTrackReadout("Ready — YouTube Music", "Press play to start playlist");
              syncVideoMeta();
              setTimeout(syncVideoMeta, 900);
            },
            onStateChange: (ev) => {
              const S = window.YT.PlayerState;
              if (ev.data === S.PLAYING) {
                isPlaying = true;
                consecutiveErrors = 0;
                ledEl.textContent = "PLAYING";
                syncVideoMeta();
              } else if (ev.data === S.PAUSED) {
                isPlaying = false;
                ledEl.textContent = "PAUSED";
              } else if (ev.data === S.BUFFERING) {
                ledEl.textContent = "BUFFERING";
                syncVideoMeta();
              } else if (ev.data === S.CUED) {
                isPlaying = false;
                ledEl.textContent = "STANDBY";
                syncVideoMeta();
              } else if (ev.data === S.ENDED) {
                isPlaying = false;
                ledEl.textContent = "ENDED";
              }
              updatePlayIcons();
              renderTracklist();
            },
            onError: () => {
              // Auto-skip tracks where record labels disable external website playback
              consecutiveErrors++;
              if (consecutiveErrors <= 8 && ytPlayer) {
                artistEl.textContent = "Skipping restricted track…";
                setTimeout(() => {
                  try { ytPlayer.nextVideo(); } catch (_) {}
                }, 450);
              } else {
                isPlaying = false;
                ledEl.textContent = "RESTRICTED";
                artistEl.textContent = "Open in YT Music ↗ if tracks are label-locked";
                updatePlayIcons();
              }
            }
          }
        });
      };

      if (window.YT && window.YT.Player) {
        initYT();
      } else {
        const prevReady = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          if (typeof prevReady === "function") prevReady();
          initYT();
        };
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
    $("btnPrev").addEventListener("click", () => {
      if (!ytReady || !ytPlayer) return;
      consecutiveErrors = 0;
      ytPlayer.previousVideo();
    });
    $("dockPrev").addEventListener("click", () => {
      if (!ytReady || !ytPlayer) return;
      consecutiveErrors = 0;
      ytPlayer.previousVideo();
    });
    $("btnNext").addEventListener("click", () => {
      if (!ytReady || !ytPlayer) return;
      consecutiveErrors = 0;
      ytPlayer.nextVideo();
    });
    $("dockNext").addEventListener("click", () => {
      if (!ytReady || !ytPlayer) return;
      consecutiveErrors = 0;
      ytPlayer.nextVideo();
    });

    if (shuffleBtn) {
      shuffleBtn.addEventListener("click", () => {
        isShuffled = !isShuffled;
        shuffleBtn.classList.toggle("toggled", isShuffled);
        if (ytReady && ytPlayer && ytPlayer.setShuffle) {
          ytPlayer.setShuffle(isShuffled);
        }
      });
    }

    volEl.addEventListener("input", () => {
      if (ytReady && ytPlayer) ytPlayer.setVolume(Number(volEl.value));
    });

    scrubEl.addEventListener("pointerdown", () => { isScrubbing = true; });
    scrubEl.addEventListener("pointerup", () => { isScrubbing = false; });
    scrubEl.addEventListener("change", () => {
      isScrubbing = false;
      if (!ytReady || !ytPlayer) return;
      const dur = ytPlayer.getDuration ? ytPlayer.getDuration() : 0;
      if (dur > 0) {
        ytPlayer.seekTo((parseFloat(scrubEl.value) / 100) * dur, true);
      }
    });

    // Show docked mini-player when scrolling past the hero audio deck
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          dockEl.classList.toggle("visible", !entries[0].isIntersecting);
        },
        { threshold: 0.1 }
      );
      io.observe(deckEl);
    }

    // Live HiDPI VU meter + playback clock poller
    const barCount = 28;
    const smoothBars = new Array(barCount).fill(0.06);

    function drawMeter(now) {
      if (ytReady && ytPlayer && !isScrubbing) {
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
      }

      const { ctx, w, h } = sizeHiDPICanvas(meterCanvas);
      ctx.clearRect(0, 0, w, h);

      const accentColor =
        getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#d48a3b";

      const gap = 3;
      const barW = Math.max(2, (w - gap * (barCount - 1)) / barCount);

      for (let i = 0; i < barCount; i++) {
        let target = 0.06;
        if (isPlaying) {
          const t = now * 0.0042;
          const wave =
            0.42 +
            0.27 * Math.sin(t + i * 0.48) +
            0.22 * Math.cos(t * 1.65 - i * 0.27);
          const env = 1 - Math.abs(i / barCount - 0.36) * 0.68;
          target = Math.max(0.1, Math.min(0.95, wave * env));
        }
        smoothBars[i] += (target - smoothBars[i]) * 0.16;
        const barH = Math.max(2, smoothBars[i] * (h - 4));
        const x = i * (barW + gap);
        const y = h - barH;

        ctx.fillStyle = isPlaying
          ? smoothBars[i] > 0.65
            ? accentColor
            : "rgba(231, 227, 217, 0.42)"
          : "rgba(99, 95, 87, 0.35)";
        ctx.fillRect(x, y, barW, barH);
      }

      requestAnimationFrame(drawMeter);
    }

    renderTracklist();
    mountYouTubePlayer();
    requestAnimationFrame(drawMeter);
  }

  // ---------- 3. CINEMA FRAMES (PROCEDURAL STUDIES + LIGHTBOX) ----------
  function renderProceduralScene(canvas, scene) {
    const { ctx, w, h } = sizeHiDPICanvas(canvas);
    ctx.clearRect(0, 0, w, h);

    if (scene === "tungsten-window") {
      // Dark interior with single warm tungsten practical beam
      ctx.fillStyle = "#0b0b0a";
      ctx.fillRect(0, 0, w, h);

      const g = ctx.createRadialGradient(w * 0.72, h * 0.34, 4, w * 0.72, h * 0.34, w * 0.68);
      g.addColorStop(0, "rgba(242, 182, 99, 0.85)");
      g.addColorStop(0.28, "rgba(196, 114, 42, 0.34)");
      g.addColorStop(0.65, "rgba(56, 34, 18, 0.12)");
      g.addColorStop(1, "rgba(10, 10, 9, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Subtle window mullion shadow & chair silhouette
      ctx.fillStyle = "rgba(9, 9, 8, 0.72)";
      ctx.fillRect(w * 0.12, h * 0.68, w * 0.76, h * 0.32);
      ctx.fillStyle = "rgba(238, 174, 92, 0.16)";
      ctx.beginPath();
      ctx.moveTo(w * 0.62, h * 0.16);
      ctx.lineTo(w * 0.84, h * 0.16);
      ctx.lineTo(w * 0.66, h * 0.76);
      ctx.lineTo(w * 0.36, h * 0.76);
      ctx.closePath();
      ctx.fill();
    } else if (scene === "rain-bokeh") {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#0c1014");
      bg.addColorStop(1, "#141210");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const lights = [
        [0.18, 0.42, 26, "rgba(226, 146, 58, 0.32)"],
        [0.34, 0.52, 16, "rgba(205, 76, 62, 0.28)"],
        [0.58, 0.38, 34, "rgba(238, 176, 94, 0.25)"],
        [0.74, 0.48, 22, "rgba(124, 165, 186, 0.22)"],
        [0.85, 0.44, 14, "rgba(220, 92, 68, 0.3)"]
      ];
      lights.forEach(([lx, ly, r, col]) => {
        const rg = ctx.createRadialGradient(w * lx, h * ly, 1, w * lx, h * ly, r);
        rg.addColorStop(0, col);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.ellipse(w * lx, h * ly, r * 0.75, r * 1.25, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Rain streaks
      ctx.strokeStyle = "rgba(231, 227, 217, 0.12)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 36; i++) {
        const x = ((i * 73) % 100) / 100 * w;
        const y = ((i * 41) % 85) / 100 * h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 3, y + 14 + (i % 4) * 5);
        ctx.stroke();
      }
    } else if (scene === "corridor") {
      ctx.fillStyle = "#0e0e0e";
      ctx.fillRect(0, 0, w, h);
      // Framed doorway in monochrome
      const doorW = w * 0.26;
      const doorH = h * 0.68;
      const dx = w * 0.56;
      const dy = h * 0.16;
      const dg = ctx.createLinearGradient(dx, dy, dx, dy + doorH);
      dg.addColorStop(0, "#d6d3cb");
      dg.addColorStop(1, "#6f6d67");
      ctx.fillStyle = dg;
      ctx.fillRect(dx, dy, doorW, doorH);

      // Long floor light spill
      ctx.fillStyle = "rgba(218, 215, 206, 0.14)";
      ctx.beginPath();
      ctx.moveTo(dx, dy + doorH);
      ctx.lineTo(dx + doorW, dy + doorH);
      ctx.lineTo(dx + doorW * 1.4, h);
      ctx.lineTo(dx - doorW * 0.9, h);
      ctx.closePath();
      ctx.fill();

      // Quiet lone silhouette
      ctx.fillStyle = "#121212";
      ctx.beginPath();
      ctx.arc(dx + doorW * 0.38, dy + doorH * 0.56, Math.max(4, h * 0.045), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(dx + doorW * 0.31, dy + doorH * 0.62, doorW * 0.15, doorH * 0.38);
    } else {
      // Blue hour horizon + warm interior window dot
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      sky.addColorStop(0, "#101a26");
      sky.addColorStop(0.65, "#233649");
      sky.addColorStop(1, "#4e565e");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h * 0.72);

      ctx.fillStyle = "#0c0d0e";
      ctx.fillRect(0, h * 0.68, w, h * 0.32);

      // Building block + single warm window
      ctx.fillStyle = "#121314";
      ctx.fillRect(w * 0.14, h * 0.44, w * 0.24, h * 0.28);
      ctx.fillStyle = "rgba(232, 160, 74, 0.85)";
      ctx.fillRect(w * 0.22, h * 0.54, w * 0.032, h * 0.065);
    }

    // Subtle 2.39:1 / cinema vignette
    const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.75);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.48)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  function initCinema() {
    const frames = CFG.frames || [];
    const grid = $("framesGrid");
    grid.innerHTML = frames
      .map(
        (f, i) => `
        <article class="frame-card" data-frame="${i}" tabindex="0" role="button" aria-label="Inspect ${esc(f.title)}">
          <div class="frame-media">
            ${f.image ? `<img src="${esc(f.image)}" alt="${esc(f.title)}" loading="lazy" />` : `<canvas data-scene="${esc(f.scene)}"></canvas>`}
          </div>
          <div class="frame-meta">
            <span class="frame-title">${esc(f.title)}</span>
            <span class="frame-spec">${esc(f.id)} · ${esc(f.spec)}</span>
          </div>
          <p class="frame-note">${esc(f.note)}</p>
        </article>`
      )
      .join("");

    function drawAllFrames() {
      grid.querySelectorAll("canvas[data-scene]").forEach((cv) => {
        renderProceduralScene(cv, cv.getAttribute("data-scene"));
      });
    }
    drawAllFrames();
    window.addEventListener("resize", drawAllFrames);

    // Study list
    $("cinemaStudy").innerHTML = (CFG.cinemaStudy || [])
      .map(
        (s) => `
        <div class="study-item">
          <div class="study-name">${esc(s.name)}</div>
          <p class="study-detail">${esc(s.detail)}</p>
        </div>`
      )
      .join("");

    // Lightbox
    const lb = $("lightbox");
    const lbStage = $("lbStage");
    const lbMeta = $("lbMeta");
    const lbCaption = $("lbCaption");

    function openLightbox(idx) {
      const f = frames[idx];
      if (!f) return;
      lbMeta.textContent = `${f.id} // ${f.title} — ${f.spec}`;
      lbCaption.textContent = f.note;
      if (f.image) {
        lbStage.innerHTML = `<img src="${esc(f.image)}" alt="${esc(f.title)}" />`;
      } else {
        lbStage.innerHTML = `<canvas id="lbCanvas"></canvas>`;
      }
      lb.classList.add("open");
      if (!f.image) {
        requestAnimationFrame(() => {
          const cv = $("lbCanvas");
          if (cv) renderProceduralScene(cv, f.scene);
        });
      }
    }

    function closeLightbox() {
      lb.classList.remove("open");
    }

    grid.querySelectorAll(".frame-card").forEach((card) => {
      const idx = Number(card.getAttribute("data-frame"));
      card.addEventListener("click", () => openLightbox(idx));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(idx);
        }
      });
    });

    $("lbClose").addEventListener("click", closeLightbox);
    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lb.classList.contains("open")) closeLightbox();
    });
  }

  // ---------- 4. DEVICES & MODDING LOG ----------
  function initDevices() {
    $("deviceList").innerHTML = (CFG.devices || [])
      .map(
        (d) => `
        <div class="device-row">
          <div>
            <div class="dev-name">${esc(d.device)}</div>
            <span class="dev-state">${esc(d.state)}</span>
          </div>
          <div class="dev-build">${esc(d.build)}</div>
          <p class="dev-note">${esc(d.note)}</p>
        </div>`
      )
      .join("");
  }

  // ---------- 5. PSYCHOLOGY & PHILOSOPHY NOTES ----------
  function initNotes() {
    const list = $("notesList");
    list.innerHTML = (CFG.notes || [])
      .map(
        (n, i) => `
        <article class="note-entry ${i === 0 ? "open" : ""}">
          <button type="button" class="note-trigger" aria-expanded="${i === 0 ? "true" : "false"}">
            <span class="note-num">${esc(n.date)}</span>
            <span class="note-head-main">
              <span class="note-title">${esc(n.title)}</span>
              <span class="note-topic">${esc(n.topic)}</span>
            </span>
            <span class="note-plus">${i === 0 ? "−" : "+"}</span>
          </button>
          <div class="note-body">${esc(n.body)}</div>
        </article>`
      )
      .join("");

    list.querySelectorAll(".note-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const entry = btn.closest(".note-entry");
        const isOpen = entry.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
        btn.querySelector(".note-plus").textContent = isOpen ? "−" : "+";
      });
    });
  }

  // ---------- 6. LEGAL PLAYABLE CHESS ENGINE ----------
  function initChess() {
    const chessCfg = CFG.chess || {};
    $("chessBlurb").textContent = chessCfg.blurb || "";
    if (chessCfg.profileUrl) {
      const link = $("chessProfileLink");
      link.href = chessCfg.profileUrl;
      link.textContent = `${chessCfg.profileLabel || "chess profile"} ↗`;
      link.style.display = "inline-flex";
    }

    // Neo-inspired modern Staunton vector pieces (bold silhouettes, subtle 2D shading, crisp contrast)
    function pieceSVG(code) {
      const isW = code[0] === "w";
      const t = code[1];
      const fill = isW ? "#f8f7f3" : "#2f2d2b";
      const shade = isW ? "rgba(0,0,0,0.11)" : "rgba(0,0,0,0.28)";
      const stroke = isW ? "#262421" : "#151413";
      const detail = isW ? "#262421" : "#d6d1c7";
      const shapes = {
        P: `
          <path d="M22.5 9.2c-2.6 0-4.7 2.1-4.7 4.7 0 1.4.6 2.7 1.6 3.5-2.1 1-3.3 2.5-3.3 4.2 0 1 .4 1.9 1.1 2.5-3.3 2.3-5.3 6.1-5.7 11.4 0 .8.6 1.5 1.5 1.5h19c.9 0 1.5-.7 1.5-1.5-.4-5.3-2.4-9.1-5.7-11.4.7-.6 1.1-1.5 1.1-2.5 0-1.7-1.2-3.2-3.3-4.2 1-.8 1.6-2.1 1.6-3.5 0-2.6-2.1-4.7-4.7-4.7z" fill="${fill}" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M22.5 9.8c2.2 0 4 1.8 4 4.1 0 1.4-.7 2.5-1.6 3.3 1.9.9 3 2.2 3 3.9 0 1-.4 1.8-1 2.4 3 2.1 4.9 5.7 5.3 10.8 0 .5-.3.9-.8.9h-4.6c-.4-5.2-1.8-9.2-4.3-11.5v-13.9z" fill="${shade}"/>
          <path d="M16.2 24.1h12.6" stroke="${detail}" stroke-width="1.2" stroke-linecap="round" opacity="0.65"/>
        `,
        R: `
          <path d="M12.5 10h4.5v3.5h3.2V10h4.6v3.5H28V10h4.5v7.5l-3.2 2.8v10.2l3.7 3.2V37H12v-3.3l3.7-3.2V20.3l-3.2-2.8V10z" fill="${fill}" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M25.5 10h7v7.5l-3.2 2.8v10.2l3.7 3.2V37h-6.5v-3.3l-1-3.2V20.3l0-10.3z" fill="${shade}"/>
          <path d="M15.7 20.3h13.6M15.7 30.5h13.6M13.5 33.7h18" stroke="${detail}" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>
        `,
        N: `
          <path d="M12 37v-3.2c0-.7.4-1.3 1-1.6 1.8-.9 3.6-3.4 4.1-6.5.2-1.2.1-2.5-.4-3.7-1.7.7-3.4 1.8-4.8 2.4-1 .4-2.1-.1-2.5-1.1l-.7-1.9c-.3-.8 0-1.7.7-2.2 2.9-2.2 5.4-5.5 7.4-8.4.4-.6 1.1-1 1.8-1h.8l1.2-2.5c.3-.6 1.1-.7 1.5-.2l1.8 2.2c5.4.5 9.8 4.4 10.6 10.6.6 4.7-.6 9.8-2.6 13.7.7.4 1.1 1 1.1 1.8V37H12z" fill="${fill}" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M24 10.8c4.8.7 8.4 4.3 9.1 9.8.5 4.4-.5 9.2-2.4 12.8l.9 1.1V37h-5.8c2-4 3.4-9.2 2.8-14.5-.5-4.3-2.2-8.2-4.6-11.7z" fill="${shade}"/>
          <circle cx="17.8" cy="15.8" r="1.25" fill="${detail}"/>
          <path d="M12.6 20.8c.5-.3 1-.3 1.4 0M14.5 33.4h16.2" stroke="${detail}" stroke-width="1.25" stroke-linecap="round" opacity="0.75"/>
        `,
        B: `
          <circle cx="22.5" cy="8.6" r="2.6" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>
          <path d="M22.5 11.4c-5.4 3.4-8.2 8.2-7.1 14.3.3 1.7 1.3 3.1 2.7 3.9l-2.3 2.9c-.4.5-.3 1.2.1 1.6L12 37h21l-3.9-2.9c.4-.4.5-1.1.1-1.6l-2.3-2.9c1.4-.8 2.4-2.2 2.7-3.9 1.1-6.1-1.7-10.9-7.1-14.3z" fill="${fill}" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M22.5 12c4.7 3.2 7.2 7.8 6.3 13.4-.3 1.6-1.2 2.8-2.5 3.6l2.2 2.8 3.6 4.4h-6.8l-2.8-5.5V12z" fill="${shade}"/>
          <path d="M20.2 18.2l5.4-5.4" stroke="${stroke}" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M17.5 29.4h10M15.8 33.4h13.4" stroke="${detail}" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>
        `,
        Q: `
          <path d="M12.2 37l1.3-4.2L8.5 16.5l5.8 6.3 1.4-9.1 4.8 7.5 2-9.6 2 9.6 4.8-7.5 1.4 9.1 5.8-6.3-5 16.3L32.8 37H12.2z" fill="${fill}" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M22.5 11.6l2 9.6 4.8-7.5 1.4 9.1 5.8-6.3-5 16.3L32.8 37h-6.6l1-4.2-4.7-21.2z" fill="${shade}"/>
          <circle cx="8.3" cy="14.6" r="2.1" fill="${fill}" stroke="${stroke}" stroke-width="1.45"/>
          <circle cx="15.5" cy="11.8" r="2.1" fill="${fill}" stroke="${stroke}" stroke-width="1.45"/>
          <circle cx="22.5" cy="9.8" r="2.2" fill="${fill}" stroke="${stroke}" stroke-width="1.45"/>
          <circle cx="29.5" cy="11.8" r="2.1" fill="${fill}" stroke="${stroke}" stroke-width="1.45"/>
          <circle cx="36.7" cy="14.6" r="2.1" fill="${fill}" stroke="${stroke}" stroke-width="1.45"/>
          <path d="M14.2 32.5h16.6M13.2 35h18.6" stroke="${detail}" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>
        `,
        K: `
          <path d="M22.5 5.8v7.6M19.2 8.9h6.6" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M22.5 6.4v6.4M19.8 8.9h5.4" stroke="${isW ? "#f8f7f3" : "#d6d1c7"}" stroke-width="1" stroke-linecap="round" opacity="0.45"/>
          <path d="M12.8 37l1.2-3.8c-4.7-3.4-6.3-10.2-3.4-14.5 2.4-3.5 7.4-3.6 10.4-.6l1.5 1.5 1.5-1.5c3-3 8-2.9 10.4.6 2.9 4.3 1.3 11.1-3.4 14.5L32.2 37H12.8z" fill="${fill}" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M22.5 19.6l1.5-1.5c3-3 8-2.9 10.4.6 2.9 4.3 1.3 11.1-3.4 14.5L32.2 37h-6.8l.9-3.8c2.6-2.8 3.6-7.8 1.5-11.2-.8-1.4-2.8-2.4-5.3-2.4z" fill="${shade}"/>
          <path d="M22.5 19.8v11.8M14.4 33h16.2M13.6 35.2h17.8" stroke="${detail}" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>
        `
      };
      return `<svg class="chess-piece" viewBox="0 0 45 45" aria-hidden="true">${shapes[t] || ""}</svg>`;
    }
    const PIECE_VAL = { P: 100, N: 310, B: 325, R: 500, Q: 900, K: 10000 };
    const FILES = "abcdefgh";

    const COMMENTS = {
      opening: [
        "Standard enough. Let's not hang a piece before move 10.",
        "Reasonable move. I'm mostly playing by feel from here.",
        "Interesting choice—let's see what happens in the center."
      ],
      capture: [
        "Fair trade. Trying not to miss a hidden fork.",
        "I'll take that and hope there isn't a tactic I didn't see.",
        "Material off the board. Things are getting sharper."
      ],
      check: [
        "Check. Always annoying when the king has to move.",
        "Check—let's keep the position honest."
      ],
      quiet: [
        "Quiet move. Setting up something, or just stalling.",
        "Developing slowly and pretending I know endgame theory.",
        "Trying to keep the structure intact."
      ]
    };
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

    let board = [];
    let turn = "w";
    let selected = null;
    let legalTargets = [];
    let flipped = false;
    let lastMove = null;
    let moveHistory = [];
    let castling = { wK: true, wQ: true, bK: true, bQ: true };
    let enPassant = null;
    let gameOver = false;
    let snapshots = [];

    function resetGame() {
      const back = ["R", "N", "B", "Q", "K", "B", "N", "R"];
      board = Array.from({ length: 8 }, () => Array(8).fill(null));
      for (let c = 0; c < 8; c++) {
        board[0][c] = "b" + back[c];
        board[1][c] = "bP";
        board[6][c] = "wP";
        board[7][c] = "w" + back[c];
      }
      turn = "w";
      selected = null;
      legalTargets = [];
      lastMove = null;
      moveHistory = [];
      castling = { wK: true, wQ: true, bK: true, bQ: true };
      enPassant = null;
      gameOver = false;
      snapshots = [];
      $("chessStatus").textContent = "White to move";
      $("chessComment").textContent = '"Let\'s just see where the middlegame goes."';
      $("chessMoves").textContent = "No moves played yet.";
      renderBoard();
    }

    const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
    const colorOf = (p) => (p ? p[0] : null);
    const typeOf = (p) => (p ? p[1] : null);

    function cloneState(b, cast, ep) {
      return {
        b: b.map((row) => row.slice()),
        cast: { ...cast },
        ep: ep ? { ...ep } : null
      };
    }

    function isSquareAttacked(b, tr, tc, byColor) {
      // Pawns
      const pawnRow = byColor === "w" ? tr + 1 : tr - 1;
      for (const dc of [-1, 1]) {
        if (inBounds(pawnRow, tc + dc) && b[pawnRow][tc + dc] === byColor + "P") return true;
      }
      // Knights
      const kn = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
      for (const [dr, dc] of kn) {
        if (inBounds(tr + dr, tc + dc) && b[tr + dr][tc + dc] === byColor + "N") return true;
      }
      // King
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if ((dr || dc) && inBounds(tr + dr, tc + dc) && b[tr + dr][tc + dc] === byColor + "K") return true;
        }
      }
      // Sliders (R/Q and B/Q)
      const ortho = [[-1,0],[1,0],[0,-1],[0,1]];
      for (const [dr, dc] of ortho) {
        let r = tr + dr, c = tc + dc;
        while (inBounds(r, c)) {
          const p = b[r][c];
          if (p) {
            if (p === byColor + "R" || p === byColor + "Q") return true;
            break;
          }
          r += dr; c += dc;
        }
      }
      const diag = [[-1,-1],[-1,1],[1,-1],[1,1]];
      for (const [dr, dc] of diag) {
        let r = tr + dr, c = tc + dc;
        while (inBounds(r, c)) {
          const p = b[r][c];
          if (p) {
            if (p === byColor + "B" || p === byColor + "Q") return true;
            break;
          }
          r += dr; c += dc;
        }
      }
      return false;
    }

    function findKing(b, color) {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (b[r][c] === color + "K") return { r, c };
        }
      }
      return null;
    }

    function inCheck(b, color) {
      const k = findKing(b, color);
      if (!k) return false;
      return isSquareAttacked(b, k.r, k.c, color === "w" ? "b" : "w");
    }

    function applyMoveOn(state, m) {
      const { b, cast } = state;
      const piece = b[m.fr][m.fc];
      const color = colorOf(piece);
      const type = typeOf(piece);

      b[m.tr][m.tc] = piece;
      b[m.fr][m.fc] = null;

      // En passant capture
      if (m.epCapture) {
        b[m.fr][m.tc] = null;
      }
      // Promotion (respects engine underpromotion, defaults to queen)
      if (type === "P" && (m.tr === 0 || m.tr === 7)) {
        b[m.tr][m.tc] = color + (m.promo || "Q");
      }
      // Castling rook shift
      if (m.castle === "K") {
        b[m.tr][5] = b[m.tr][7];
        b[m.tr][7] = null;
      } else if (m.castle === "Q") {
        b[m.tr][3] = b[m.tr][0];
        b[m.tr][0] = null;
      }

      // Update castling rights
      if (piece === "wK") { cast.wK = false; cast.wQ = false; }
      if (piece === "bK") { cast.bK = false; cast.bQ = false; }
      if ((m.fr === 7 && m.fc === 0) || (m.tr === 7 && m.tc === 0)) cast.wQ = false;
      if ((m.fr === 7 && m.fc === 7) || (m.tr === 7 && m.tc === 7)) cast.wK = false;
      if ((m.fr === 0 && m.fc === 0) || (m.tr === 0 && m.tc === 0)) cast.bQ = false;
      if ((m.fr === 0 && m.fc === 7) || (m.tr === 0 && m.tc === 7)) cast.bK = false;

      // New en passant square
      state.ep =
        type === "P" && Math.abs(m.tr - m.fr) === 2
          ? { r: (m.tr + m.fr) / 2, c: m.fc }
          : null;
    }

    function pseudoMovesFor(b, cast, ep, r, c) {
      const p = b[r][c];
      if (!p) return [];
      const color = colorOf(p);
      const opp = color === "w" ? "b" : "w";
      const type = typeOf(p);
      const out = [];

      if (type === "P") {
        const dir = color === "w" ? -1 : 1;
        const startRow = color === "w" ? 6 : 1;
        if (inBounds(r + dir, c) && !b[r + dir][c]) {
          out.push({ fr: r, fc: c, tr: r + dir, tc: c });
          if (r === startRow && !b[r + dir * 2][c]) {
            out.push({ fr: r, fc: c, tr: r + dir * 2, tc: c });
          }
        }
        for (const dc of [-1, 1]) {
          const nr = r + dir, nc = c + dc;
          if (!inBounds(nr, nc)) continue;
          if (b[nr][nc] && colorOf(b[nr][nc]) === opp) {
            out.push({ fr: r, fc: c, tr: nr, tc: nc, capture: true });
          } else if (ep && ep.r === nr && ep.c === nc) {
            out.push({ fr: r, fc: c, tr: nr, tc: nc, capture: true, epCapture: true });
          }
        }
      } else if (type === "N") {
        const jumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
        for (const [dr, dc] of jumps) {
          const nr = r + dr, nc = c + dc;
          if (inBounds(nr, nc) && colorOf(b[nr][nc]) !== color) {
            out.push({ fr: r, fc: c, tr: nr, tc: nc, capture: Boolean(b[nr][nc]) });
          }
        }
      } else if (type === "B" || type === "R" || type === "Q") {
        const dirs = [];
        if (type !== "B") dirs.push([-1,0],[1,0],[0,-1],[0,1]);
        if (type !== "R") dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
        for (const [dr, dc] of dirs) {
          let nr = r + dr, nc = c + dc;
          while (inBounds(nr, nc)) {
            if (!b[nr][nc]) {
              out.push({ fr: r, fc: c, tr: nr, tc: nc });
            } else {
              if (colorOf(b[nr][nc]) === opp) {
                out.push({ fr: r, fc: c, tr: nr, tc: nc, capture: true });
              }
              break;
            }
            nr += dr; nc += dc;
          }
        }
      } else if (type === "K") {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (!dr && !dc) continue;
            const nr = r + dr, nc = c + dc;
            if (inBounds(nr, nc) && colorOf(b[nr][nc]) !== color) {
              out.push({ fr: r, fc: c, tr: nr, tc: nc, capture: Boolean(b[nr][nc]) });
            }
          }
        }
        // Castling
        const home = color === "w" ? 7 : 0;
        if (r === home && c === 4 && !isSquareAttacked(b, home, 4, opp)) {
          if (cast[color + "K"] && !b[home][5] && !b[home][6] && b[home][7] === color + "R" &&
              !isSquareAttacked(b, home, 5, opp) && !isSquareAttacked(b, home, 6, opp)) {
            out.push({ fr: r, fc: c, tr: home, tc: 6, castle: "K" });
          }
          if (cast[color + "Q"] && !b[home][1] && !b[home][2] && !b[home][3] && b[home][0] === color + "R" &&
              !isSquareAttacked(b, home, 3, opp) && !isSquareAttacked(b, home, 2, opp)) {
            out.push({ fr: r, fc: c, tr: home, tc: 2, castle: "Q" });
          }
        }
      }
      return out;
    }

    function legalMovesForColor(b, cast, ep, color) {
      const legal = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (colorOf(b[r][c]) !== color) continue;
          const pseudos = pseudoMovesFor(b, cast, ep, r, c);
          for (const m of pseudos) {
            const sim = cloneState(b, cast, ep);
            applyMoveOn(sim, m);
            if (!inCheck(sim.b, color)) legal.push(m);
          }
        }
      }
      return legal;
    }

    function notationFor(m, piece, gaveCheck) {
      if (m.castle === "K") return "O-O" + (gaveCheck ? "+" : "");
      if (m.castle === "Q") return "O-O-O" + (gaveCheck ? "+" : "");
      const t = typeOf(piece);
      const dest = FILES[m.tc] + (8 - m.tr);
      const cap = m.capture ? "x" : "";
      const prefix = t === "P" ? (m.capture ? FILES[m.fc] : "") : t;
      return prefix + cap + dest + (gaveCheck ? "+" : "");
    }

    function updateMoveListUI() {
      if (!moveHistory.length) {
        $("chessMoves").textContent = "No moves played yet.";
        return;
      }
      const pairs = [];
      for (let i = 0; i < moveHistory.length; i += 2) {
        const num = Math.floor(i / 2) + 1;
        pairs.push(`${num}. ${moveHistory[i]}${moveHistory[i + 1] ? " " + moveHistory[i + 1] : ""}`);
      }
      $("chessMoves").textContent = pairs.join("   ");
      $("chessMoves").scrollTop = $("chessMoves").scrollHeight;
    }

    function executeMove(m) {
      const piece = board[m.fr][m.fc];
      const state = { b: board, cast: castling, ep: enPassant };
      applyMoveOn(state, m);
      castling = state.cast;
      enPassant = state.ep;
      lastMove = m;

      const nextTurn = turn === "w" ? "b" : "w";
      const oppInCheck = inCheck(board, nextTurn);
      const oppLegal = legalMovesForColor(board, castling, enPassant, nextTurn);

      moveHistory.push(notationFor(m, piece, oppInCheck));
      updateMoveListUI();

      turn = nextTurn;
      selected = null;
      legalTargets = [];

      if (oppLegal.length === 0) {
        gameOver = true;
        if (oppInCheck) {
          const winner = turn === "b" ? "White" : "Black";
          $("chessStatus").textContent = `Checkmate — ${winner} wins`;
          $("chessComment").textContent =
            winner === "White"
              ? '"Well played. Missed that mate completely."'
              : '"Checkmate. Good game—want a rematch?"';
        } else {
          $("chessStatus").textContent = "Stalemate — Draw";
          $("chessComment").textContent = '"Stalemate. Classic casual endgame."';
        }
      } else {
        $("chessStatus").textContent =
          (turn === "w" ? "White to move" : "Thinking...") + (oppInCheck ? " · Check" : "");
      }

      renderBoard();
      return { oppInCheck, capture: Boolean(m.capture) };
    }

    // Positional Piece-Square Tables (from White's perspective; mirrored for Black)
    const PST = {
      P: [
        [ 0,  0,  0,  0,  0,  0,  0,  0],
        [50, 50, 50, 50, 50, 50, 50, 50],
        [10, 10, 20, 30, 30, 20, 10, 10],
        [ 5,  5, 10, 26, 26, 10,  5,  5],
        [ 0,  0,  4, 22, 22,  4,  0,  0],
        [ 5, -5,-10,  0,  0,-10, -5,  5],
        [ 5, 10, 10,-20,-20, 10, 10,  5],
        [ 0,  0,  0,  0,  0,  0,  0,  0]
      ],
      N: [
        [-45,-35,-25,-25,-25,-25,-35,-45],
        [-35,-15,  0,  5,  5,  0,-15,-35],
        [-25,  5, 12, 16, 16, 12,  5,-25],
        [-25,  5, 16, 22, 22, 16,  5,-25],
        [-25,  0, 16, 22, 22, 16,  0,-25],
        [-25,  5, 12, 16, 16, 12,  5,-25],
        [-35,-15,  0,  5,  5,  0,-15,-35],
        [-45,-35,-25,-25,-25,-25,-35,-45]
      ],
      B: [
        [-20,-10,-10,-10,-10,-10,-10,-20],
        [-10,  0,  0,  0,  0,  0,  0,-10],
        [-10,  0,  8, 12, 12,  8,  0,-10],
        [-10,  5,  8, 14, 14,  8,  5,-10],
        [-10,  0, 12, 14, 14, 12,  0,-10],
        [-10, 10, 10, 10, 10, 10, 10,-10],
        [-10,  6,  0,  0,  0,  0,  6,-10],
        [-20,-10,-10,-10,-10,-10,-10,-20]
      ],
      R: [
        [ 0,  0,  0,  2,  2,  0,  0,  0],
        [ 6, 12, 12, 12, 12, 12, 12,  6],
        [-5,  0,  0,  0,  0,  0,  0, -5],
        [-5,  0,  0,  0,  0,  0,  0, -5],
        [-5,  0,  0,  0,  0,  0,  0, -5],
        [-5,  0,  0,  0,  0,  0,  0, -5],
        [-5,  0,  0,  0,  0,  0,  0, -5],
        [ 0,  0,  4,  8,  8,  4,  0,  0]
      ],
      Q: [
        [-20,-10,-10, -5, -5,-10,-10,-20],
        [-10,  0,  0,  0,  0,  0,  0,-10],
        [-10,  0,  5,  5,  5,  5,  0,-10],
        [ -5,  0,  5,  5,  5,  5,  0, -5],
        [  0,  0,  5,  5,  5,  5,  0, -5],
        [-10,  5,  5,  5,  5,  5,  0,-10],
        [-10,  0,  5,  0,  0,  0,  0,-10],
        [-20,-10,-10, -5, -5,-10,-10,-20]
      ],
      K: [
        [-30,-40,-40,-50,-50,-40,-40,-30],
        [-30,-40,-40,-50,-50,-40,-40,-30],
        [-30,-40,-40,-50,-50,-40,-40,-30],
        [-30,-40,-40,-50,-50,-40,-40,-30],
        [-20,-30,-30,-40,-40,-30,-30,-20],
        [-10,-20,-20,-20,-20,-20,-20,-10],
        [ 18, 20,  0,  0,  0,  0, 20, 18],
        [ 20, 30, 12,  0,  0, 12, 30, 20]
      ]
    };

    // Static evaluation from Black's perspective (+ = good for Black)
    function evaluateBoard(b) {
      let score = 0;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = b[r][c];
          if (!p) continue;
          const color = p[0];
          const t = p[1];
          const pstVal = color === "w" ? PST[t][r][c] : PST[t][7 - r][c];
          const val = PIECE_VAL[t] + pstVal;
          score += color === "b" ? val : -val;
        }
      }
      return score;
    }

    function orderMoves(b, moves) {
      return moves.sort((a, z) => {
        const scoreOf = (m) => {
          let s = 0;
          if (m.capture) {
            const victim = b[m.tr][m.tc] ? PIECE_VAL[typeOf(b[m.tr][m.tc])] : 100;
            const attacker = b[m.fr][m.fc] ? PIECE_VAL[typeOf(b[m.fr][m.fc])] : 100;
            s += 1000 + victim * 10 - attacker;
          }
          if (m.castle) s += 80;
          return s;
        };
        return scoreOf(z) - scoreOf(a);
      });
    }

    // Quiescence search on captures so the bot doesn't hang pieces at search horizon
    function quiesce(b, cast, ep, alpha, beta, maximizingBlack, qDepth) {
      const standPat = evaluateBoard(b);
      if (qDepth <= 0) return standPat;

      if (maximizingBlack) {
        if (standPat >= beta) return beta;
        if (standPat > alpha) alpha = standPat;
        const caps = orderMoves(
          b,
          legalMovesForColor(b, cast, ep, "b").filter((m) => m.capture)
        );
        for (const m of caps) {
          const sim = cloneState(b, cast, ep);
          applyMoveOn(sim, m);
          const sc = quiesce(sim.b, sim.cast, sim.ep, alpha, beta, false, qDepth - 1);
          if (sc >= beta) return beta;
          if (sc > alpha) alpha = sc;
        }
        return alpha;
      } else {
        if (standPat <= alpha) return alpha;
        if (standPat < beta) beta = standPat;
        const caps = orderMoves(
          b,
          legalMovesForColor(b, cast, ep, "w").filter((m) => m.capture)
        );
        for (const m of caps) {
          const sim = cloneState(b, cast, ep);
          applyMoveOn(sim, m);
          const sc = quiesce(sim.b, sim.cast, sim.ep, alpha, beta, true, qDepth - 1);
          if (sc <= alpha) return alpha;
          if (sc < beta) beta = sc;
        }
        return beta;
      }
    }

    function alphaBeta(b, cast, ep, depth, alpha, beta, maximizingBlack) {
      if (depth === 0) {
        return quiesce(b, cast, ep, alpha, beta, maximizingBlack, 2);
      }

      const color = maximizingBlack ? "b" : "w";
      const moves = orderMoves(b, legalMovesForColor(b, cast, ep, color));

      if (moves.length === 0) {
        if (inCheck(b, color)) {
          return maximizingBlack ? -90000 - depth : 90000 + depth;
        }
        return 0; // stalemate
      }

      if (maximizingBlack) {
        let best = -Infinity;
        for (const m of moves) {
          const sim = cloneState(b, cast, ep);
          applyMoveOn(sim, m);
          const val = alphaBeta(sim.b, sim.cast, sim.ep, depth - 1, alpha, beta, false);
          if (val > best) best = val;
          if (best > alpha) alpha = best;
          if (beta <= alpha) break;
        }
        return best;
      } else {
        let best = Infinity;
        for (const m of moves) {
          const sim = cloneState(b, cast, ep);
          applyMoveOn(sim, m);
          const val = alphaBeta(sim.b, sim.cast, sim.ep, depth - 1, alpha, beta, true);
          if (val < best) best = val;
          if (best < beta) beta = best;
          if (beta <= alpha) break;
        }
        return best;
      }
    }

    // ---------- STOCKFISH 10 WEB WORKER (WITH AUTOMATIC OFFLINE FALLBACK) ----------
    const LEVELS = {
      chill:   { skill: 4,  depth: 6,  movetime: 240, label: "stockfish · chill" },
      comfort: { skill: 9,  depth: 10, movetime: 420, label: "stockfish · ~1700" },
      sharp:   { skill: 16, depth: 13, movetime: 680, label: "stockfish · sharp" }
    };
    let activeLevel = "comfort";
    let sfWorker = null;
    let sfReady = false;
    let sfPendingTimer = null;

    function updateEngineTag(text) {
      const tag = $("chessEngineTag");
      if (tag) tag.textContent = `you play white · ${text}`;
    }

    function boardToFEN(b, cast, ep, sideToMove) {
      const rows = [];
      for (let r = 0; r < 8; r++) {
        let empty = 0;
        let line = "";
        for (let c = 0; c < 8; c++) {
          const p = b[r][c];
          if (!p) {
            empty++;
          } else {
            if (empty) { line += String(empty); empty = 0; }
            line += p[0] === "w" ? p[1] : p[1].toLowerCase();
          }
        }
        if (empty) line += String(empty);
        rows.push(line);
      }
      const castStr =
        (cast.wK ? "K" : "") + (cast.wQ ? "Q" : "") + (cast.bK ? "k" : "") + (cast.bQ ? "q" : "") || "-";
      const epStr = ep ? FILES[ep.c] + (8 - ep.r) : "-";
      const fullmove = Math.floor(moveHistory.length / 2) + 1;
      return `${rows.join("/")} ${sideToMove} ${castStr} ${epStr} 0 ${fullmove}`;
    }

    function applyStockfishMove(uci) {
      if (gameOver || turn !== "b") return;
      const legal = legalMovesForColor(board, castling, enPassant, "b");
      if (!legal.length) return;

      const fc = FILES.indexOf(uci[0]);
      const fr = 8 - Number(uci[1]);
      const tc = FILES.indexOf(uci[2]);
      const tr = 8 - Number(uci[3]);
      const promo = uci[4] ? uci[4].toUpperCase() : null;

      let chosen = legal.find((m) => m.fr === fr && m.fc === fc && m.tr === tr && m.tc === tc);
      if (!chosen) {
        makeLocalBotMove();
        return;
      }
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
      const CDN_URL = "https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js";
      fetch(CDN_URL)
        .then((res) => {
          if (!res.ok) throw new Error("CDN unavailable");
          return res.blob();
        })
        .then((blob) => {
          const workerUrl = URL.createObjectURL(blob);
          sfWorker = new Worker(workerUrl);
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
              if (uci && uci !== "(none)") {
                applyStockfishMove(uci);
              }
            }
          };
          sfWorker.onerror = () => {
            sfReady = false;
            updateEngineTag("offline engine");
          };
          sfWorker.postMessage("uci");
        })
        .catch(() => {
          sfReady = false;
          updateEngineTag("offline engine");
        });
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

    function makeLocalBotMove() {
      if (gameOver || turn !== "b") return;
      const moves = orderMoves(board, legalMovesForColor(board, castling, enPassant, "b"));
      if (!moves.length) return;

      // Tiny natural opening book for move 1 when offline
      if (moveHistory.length === 1) {
        const bookMap = {
          e4: ["e5", "c5", "e6", "c6"],
          d4: ["d5", "Nf6", "e6"],
          Nf3: ["d5", "Nf6", "c5"],
          c4: ["e5", "Nf6", "c5"]
        };
        const replies = bookMap[moveHistory[0]];
        if (replies) {
          const wanted = pick(replies);
          const bookMove = moves.find((m) => notationFor(m, board[m.fr][m.fc], false) === wanted);
          if (bookMove) {
            executeMove(bookMove);
            $("chessComment").textContent = `"${pick(COMMENTS.opening)}"`;
            return;
          }
        }
      }

      let bestScore = -Infinity;
      const scored = [];
      for (const m of moves) {
        const sim = cloneState(board, castling, enPassant);
        applyMoveOn(sim, m);
        const searchAlpha = bestScore === -Infinity ? -Infinity : bestScore - 18;
        const score = alphaBeta(sim.b, sim.cast, sim.ep, 2, searchAlpha, Infinity, false);
        if (score > bestScore) bestScore = score;
        scored.push({ m, score });
      }
      const topChoices = scored.filter((item) => item.score >= bestScore - 12);
      const bestMove = pick(topChoices).m;

      const info = executeMove(bestMove);
      if (!gameOver) {
        if (info.oppInCheck) $("chessComment").textContent = `"${pick(COMMENTS.check)}"`;
        else if (info.capture) $("chessComment").textContent = `"${pick(COMMENTS.capture)}"`;
        else if (moveHistory.length <= 6) $("chessComment").textContent = `"${pick(COMMENTS.opening)}"`;
        else $("chessComment").textContent = `"${pick(COMMENTS.quiet)}"`;
      }
    }

    function makeBotMove() {
      if (gameOver || turn !== "b") return;
      if (sfReady && sfWorker) {
        const cfg = LEVELS[activeLevel];
        const fen = boardToFEN(board, castling, enPassant, "b");
        clearTimeout(sfPendingTimer);
        sfWorker.postMessage(`position fen ${fen}`);
        sfWorker.postMessage(`go depth ${cfg.depth} movetime ${cfg.movetime}`);
        // Safety fallback if worker stalls
        sfPendingTimer = setTimeout(() => {
          if (!gameOver && turn === "b") makeLocalBotMove();
        }, 3000);
      } else {
        makeLocalBotMove();
      }
    }

    // ---------- POINTER DRAG-AND-DROP + CLICK-TO-MOVE (DELEGATED, NO MID-DRAG DOM REBUILD) ----------
    const boardEl = $("chessBoard");
    let dragState = null;

    function commitPlayerMove(move) {
      snapshots.push({
        board: board.map((row) => row.slice()),
        castling: { ...castling },
        enPassant: enPassant ? { ...enPassant } : null,
        lastMove: lastMove ? { ...lastMove } : null,
        moveHistory: moveHistory.slice()
      });
      executeMove(move);
      if (!gameOver) setTimeout(makeBotMove, 140);
    }

    function squareFromPoint(clientX, clientY) {
      const rect = boardEl.getBoundingClientRect();
      if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
        return null;
      }
      const vc = Math.min(7, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * 8)));
      const vr = Math.min(7, Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * 8)));
      return { r: flipped ? 7 - vr : vr, c: flipped ? 7 - vc : vc };
    }

    // Updates selection & legal-move highlights IN PLACE without destroying squares mid-drag
    function updateSelectionUI() {
      boardEl.querySelectorAll(".sq").forEach((sq) => {
        const r = Number(sq.dataset.r);
        const c = Number(sq.dataset.c);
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
      boardEl.querySelectorAll(".sq.drag-over, .sq.dragging-src").forEach((el) => {
        el.classList.remove("drag-over", "dragging-src");
      });
      dragState = null;
    }

    boardEl.addEventListener("dragstart", (e) => e.preventDefault());

    boardEl.addEventListener("pointerdown", (e) => {
      if (gameOver || turn !== "w") return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      const hit = squareFromPoint(e.clientX, e.clientY);
      if (!hit) return;
      const { r, c } = hit;

      // Click-to-move: if tapping a legal destination of already-selected piece, commit immediately
      const targetMove = legalTargets.find((m) => m.tr === r && m.tc === c);
      if (targetMove) {
        e.preventDefault();
        cleanupDrag();
        commitPlayerMove(targetMove);
        return;
      }

      if (colorOf(board[r][c]) === "w") {
        e.preventDefault();
        selected = { r, c };
        const allWhite = legalMovesForColor(board, castling, enPassant, "w");
        legalTargets = allWhite.filter((m) => m.fr === r && m.fc === c);
        updateSelectionUI();

        dragState = {
          pointerId: e.pointerId,
          r,
          c,
          piece: board[r][c],
          startX: e.clientX,
          startY: e.clientY,
          active: false,
          ghost: null
        };
        try { boardEl.setPointerCapture(e.pointerId); } catch (_) {}
      } else {
        selected = null;
        legalTargets = [];
        updateSelectionUI();
      }
    });

    boardEl.addEventListener("pointermove", (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      if (!dragState.active && Math.hypot(dx, dy) < 3) return;

      if (!dragState.active) {
        dragState.active = true;
        const srcEl = boardEl.querySelector(`[data-r="${dragState.r}"][data-c="${dragState.c}"]`);
        if (srcEl) srcEl.classList.add("dragging-src");

        const ghost = document.createElement("div");
        ghost.className = "drag-ghost";
        const sqSize = boardEl.getBoundingClientRect().width / 8;
        ghost.style.width = `${sqSize * 1.12}px`;
        ghost.style.height = `${sqSize * 1.12}px`;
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
      const wasDragging = dragState.active;
      const originR = dragState.r;
      const originC = dragState.c;
      cleanupDrag();

      if (wasDragging) {
        const drop = squareFromPoint(e.clientX, e.clientY);
        if (drop) {
          const move = legalTargets.find((m) => m.tr === drop.r && m.tc === drop.c);
          if (move) {
            commitPlayerMove(move);
            return;
          }
          if (drop.r === originR && drop.c === originC) {
            return; // Dropped back on origin — keep selected for click-to-move
          }
        }
        selected = null;
        legalTargets = [];
        updateSelectionUI();
      }
    }

    boardEl.addEventListener("pointerup", finishPointer);
    boardEl.addEventListener("pointercancel", finishPointer);

    function renderBoard() {
      boardEl.innerHTML = "";
      for (let vr = 0; vr < 8; vr++) {
        for (let vc = 0; vc < 8; vc++) {
          const r = flipped ? 7 - vr : vr;
          const c = flipped ? 7 - vc : vc;
          const sq = document.createElement("div");
          const isLight = (r + c) % 2 === 0;
          sq.className = "sq " + (isLight ? "light" : "dark");
          sq.dataset.r = String(r);
          sq.dataset.c = String(c);

          const piece = board[r][c];
          if (piece) {
            sq.innerHTML = pieceSVG(piece);
            if (piece[0] === "w") sq.classList.add("has-white");
          }

          if (selected && selected.r === r && selected.c === c) sq.classList.add("selected");
          if (lastMove && ((lastMove.fr === r && lastMove.fc === c) || (lastMove.tr === r && lastMove.tc === c))) {
            sq.classList.add("last-move");
          }

          const lm = legalTargets.find((m) => m.tr === r && m.tc === c);
          if (lm) sq.classList.add(lm.capture ? "legal-capture" : "legal-move");

          if (vc === 0) {
            const rk = document.createElement("span");
            rk.className = "sq-coord rank";
            rk.textContent = String(8 - r);
            sq.appendChild(rk);
          }
          if (vr === 7) {
            const fl = document.createElement("span");
            fl.className = "sq-coord file";
            fl.textContent = FILES[c];
            sq.appendChild(fl);
          }

          boardEl.appendChild(sq);
        }
      }
    }

    $("btnResetChess").addEventListener("click", () => {
      clearTimeout(sfPendingTimer);
      if (sfReady && sfWorker) sfWorker.postMessage("ucinewgame");
      resetGame();
    });
    $("btnUndoChess").addEventListener("click", () => {
      if (!snapshots.length) return;
      clearTimeout(sfPendingTimer);
      const snap = snapshots.pop();
      board = snap.board;
      castling = snap.castling;
      enPassant = snap.enPassant;
      lastMove = snap.lastMove;
      moveHistory = snap.moveHistory;
      turn = "w";
      selected = null;
      legalTargets = [];
      gameOver = false;
      $("chessStatus").textContent = "White to move";
      $("chessComment").textContent = '"Takeback accepted."';
      updateMoveListUI();
      renderBoard();
    });
    $("btnFlipChess").addEventListener("click", () => {
      flipped = !flipped;
      renderBoard();
    });

    initStockfish();
    resetGame();
  }

  // ---------- 7. GUESTBOOK (LOCAL STORAGE DEMO + NEOCITIES READY) ----------
  // NOTE: On Neocities static hosting, localStorage only saves per visitor's browser.
  // For a shared live guestbook across all visitors, swap this form with a free
  // Neocities-friendly service like Atabook (atabook.org) or Cbox.
  function initGuestbook() {
    const KEY = "archive_guestbook_v1";
    const defaults = [
      { name: CFG.alias || "martheusday", date: "pinned", text: "Leave a film recommendation, a track, or whatever you're thinking about." }
    ];

    let entries = defaults;
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (Array.isArray(saved) && saved.length) entries = saved;
    } catch (_) {}

    function render() {
      $("gbList").innerHTML = entries
        .map(
          (e) => `
          <div class="gb-item">
            <div class="gb-head"><strong>${esc(e.name)}</strong> · ${esc(e.date)}</div>
            <p class="gb-msg">${esc(e.text)}</p>
          </div>`
        )
        .join("");
    }

    $("gbForm").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const name = $("gbName").value.trim();
      const text = $("gbText").value.trim();
      if (!name || !text) return;
      const now = new Date();
      const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      entries.unshift({ name, date: stamp, text });
      entries = entries.slice(0, 30);
      try { localStorage.setItem(KEY, JSON.stringify(entries)); } catch (_) {}
      $("gbName").value = "";
      $("gbText").value = "";
      render();
    });

    render();
  }

  // ---------- 8. ACTIVE TOPNAV HIGHLIGHT ----------
  function initNavHighlight() {
    const links = Array.from(document.querySelectorAll(".topnav a"));
    const sections = links
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );
    sections.forEach((s) => io.observe(s));
  }

  // ---------- BOOT ----------
  document.addEventListener("DOMContentLoaded", () => {
    initIdentity();
    initAudioDeck();
    initCinema();
    initDevices();
    initNotes();
    initChess();
    initGuestbook();
    initNavHighlight();
  });
})();
