// ==========================================================================
// SITE CONFIGURATION — EDIT EVERYTHING PERSONAL HERE
// Works locally (double-click index.html) and directly on Neocities.
// ==========================================================================

window.SITE_CONFIG = {
  // Header & Identity
  alias: "m. / archive",          // Change to your handle or name
  tagline: "21 · psych · philosophy · cinema · android modding",
  location: "PH · UTC+8",
  mbti: "INTP",
  leaning: "centrist-left",
  status: "quietly tinkering & studying framing",

  // Accent color preset: "amber" | "crimson" | "sage" | "mono"
  accentPreset: "amber",

  // Opening editorial intro (keep it dry, honest, human)
  headline: "Notes on light, the human mind, and things taken apart.",
  bio: [
    "I'm 21, currently studying psychology, with a parallel habit of disappearing into philosophy, cinematography, and whatever sits underneath an unlocked Android bootloader.",
    "I'm learning to shoot and light scenes—mostly obsessed with how shadow, focal length, and framing shift meaning before anyone speaks. On the technical side, I rarely leave a phone stock: custom ROMs, root, kernels, and stripping away bloat just to understand how the machine behaves.",
    "Average chess player, INTP, roughly centrist-left—trying to stay curious, skeptical of loud certainty, and allergic to clutter."
  ],

  // Quick metadata row under bio
  meta: [
    { label: "Age", value: "21" },
    { label: "Studying", value: "Psychology" },
    { label: "Interests", value: "Cinematography · Philosophy · Custom ROMs" },
    { label: "Temperament", value: "INTP · Centrist-left · Average chess" }
  ],

  // ------------------------------------------------------------------------
  // MUSIC PLAYER (YOUR OWN TRACKS)
  // Drop .mp3 / .ogg / .wav files into a ./music/ folder and set `src`.
  // Example: src: "./music/night-drive.mp3"
  // Tracks with `src: null` play a minimal built-in warm tape ambient loop
  // so the player works immediately before you add your own files.
  // You can also load local files directly from the "+ add file" button!
  // ------------------------------------------------------------------------
  playlist: [
    {
      title: "Tape Loop 01 — Late Tungsten",
      artist: "Built-in demo (replace in config.js)",
      duration: "02:40",
      src: null,
      demoProfile: "warm"
    },
    {
      title: "Tape Loop 02 — Rain on Glass",
      artist: "Built-in demo (replace in config.js)",
      duration: "03:12",
      src: null,
      demoProfile: "nocturne"
    },
    {
      title: "Tape Loop 03 — Quiet Study",
      artist: "Built-in demo (replace in config.js)",
      duration: "02:55",
      src: null,
      demoProfile: "minimal"
    }
  ],

  // ------------------------------------------------------------------------
  // CINEMA / FRAMES GALLERY
  // To use your own stills or favorite frames, put images in ./stills/
  // and set `image: "./stills/frame01.jpg"`. Leave `image: null` to display
  // the procedural lighting study placeholders until you swap yours in.
  // ------------------------------------------------------------------------
  frames: [
    {
      id: "01",
      title: "Single Practical Source",
      spec: "35mm · 2.39:1 · 2800K",
      scene: "tungsten-window",
      image: null,
      note: "Letting shadows actually fall off instead of filling every corner. Restraint does half the storytelling."
    },
    {
      id: "02",
      title: "Night Transit Reflections",
      spec: "50mm · f/1.8 · 1/48s",
      scene: "rain-bokeh",
      image: null,
      note: "Sodium streetlamps smearing through wet glass—color contrast without forcing a stylized grade."
    },
    {
      id: "03",
      title: "Doorway Framing",
      spec: "28mm · 1.85:1 · B&W",
      scene: "corridor",
      image: null,
      note: "Negative space as emotional weight. Putting the subject small inside architecture changes the psychology of the shot."
    },
    {
      id: "04",
      title: "Blue Hour Balance",
      spec: "40mm · f/2.0 · 5600K / 3200K",
      scene: "blue-hour",
      image: null,
      note: "The brief window where exterior twilight matches warm interior lamps."
    }
  ],

  // Cinematographers / Films being studied
  cinemaStudy: [
    { name: "Roger Deakins", detail: "Motivated light, quiet discipline, never calling attention to the camera." },
    { name: "Christopher Doyle", detail: "Color, humidity, movement—feeling over clean perfection." },
    { name: "Robby Müller", detail: "Lived-in light and quiet solitude (Paris, Texas; Dead Man)." },
    { name: "Sven Nykvist", detail: "Natural window light as psychological portraiture (Bergman films)." }
  ],

  // ------------------------------------------------------------------------
  // DEVICES & ANDROID MODDING LOG (replace with your actual phones/ROMs)
  // ------------------------------------------------------------------------
  devices: [
    {
      device: "Daily Driver",
      build: "AOSP Custom ROM · Custom Kernel",
      state: "Bootloader unlocked · Rooted (Magisk)",
      note: "Debloated stock firmware on week one. Mostly tuned for battery, clean UI, and owning the hardware I paid for."
    },
    {
      device: "Spare / Test Unit",
      build: "LineageOS / crDroid / GSI tests",
      state: "TWRP · Survived multiple soft-bricks",
      note: "Used for testing partitions, recovery builds, modules, and learning what breaks when you touch system files."
    },
    {
      device: "Toolkit",
      build: "ADB · Fastboot · Magisk · Termux",
      state: "Minimal setup",
      note: "No flashy themes—just stripping away telemetry, bloat, and arbitrary restrictions."
    }
  ],

  // ------------------------------------------------------------------------
  // NOTES — PSYCHOLOGY, PHILOSOPHY & THOUGHTS (expandable inline)
  // ------------------------------------------------------------------------
  notes: [
    {
      date: "NOTE 01",
      topic: "Philosophy · Epistemology",
      title: "Suspicion of neat answers",
      body: "Most people don't actually want to examine an idea; they want a conclusion that lets them stop thinking. Philosophy feels less like collecting beliefs and more like sharpening the tools you use to notice when your own certainty is flimsy."
    },
    {
      date: "NOTE 02",
      topic: "Psychology · Cinema",
      title: "Framing as applied perception",
      body: "Psychology studies how context distorts judgment; cinematography uses that exact mechanism intentionally. Change lens distance or cut from a neutral face to an empty room, and the viewer supplies an entire interior life that isn't literally on screen."
    },
    {
      date: "NOTE 03",
      topic: "Tech · Agency",
      title: "Why unlocking a phone matters to me",
      body: "Modern devices are built like rented glass boxes—you pay for the hardware, then get treated like an untrusted guest on it. Rooting, flashing a ROM, or hand-coding a small personal website is just a quiet insistence on understanding what you use."
    },
    {
      date: "NOTE 04",
      topic: "Worldview",
      title: "Centrist-left, mostly allergic to dogma",
      body: "I care about material fairness, human dignity, and public institutions working for ordinary people—while staying skeptical of ideological purity tests from any direction. Reality is usually messier than slogans."
    }
  ],

  // ------------------------------------------------------------------------
  // CHESS CORNER
  // ------------------------------------------------------------------------
  chess: {
    blurb: "Strictly average player. Not memorizing 20 moves of opening theory—mostly playing for interesting middlegames and trying not to hang a knight on move 19.",
    profileLabel: "lichess / chess.com",
    profileUrl: "" // Optional: paste your Lichess or Chess.com profile URL here
  }
};
