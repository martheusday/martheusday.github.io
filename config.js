// ==========================================================================
// MARTHEUSDAY — 35MM ARCHIVAL PAPER ZINE CONFIG
// Edit anything here to personalize your site. Zero build tools needed.
// ==========================================================================

window.SITE_CONFIG = {
  alias: "martheusday",
  spacedTitle: "m a r t h e u s d a y",
  domainLabel: "martheusday.github.io",
  location: "PH · UTC+8",
  feeling: "quiet & curious",
  statusNote: "studying framing, tinkering under the hood, and playing ~1700 chess with headphones on.",

  // Focus-ring viewfinder entry line
  entryCaption: "notes on light, the mind, and things taken apart.",

  // Optional custom images (drop in ./stills/ and set paths, or leave null for built-in art)
  featuredStill: null,

  // Home archival letter (supports [[redacted text]] hover-to-reveal!)
  welcomeTitle: "Field Manuscript No. 021",
  welcomeParagraphs: [
    "Hey—I'm Martheus (21). Currently studying psychology, spending way too many late nights in philosophy, learning cinematography, and refusing to leave any Android phone on stock firmware.",
    "I'm mostly obsessed with how small, invisible systems shape what we experience: a shift in lens distance or shadow ratio in a film, a kernel governor buried under an unlocked bootloader, or [[the quiet cognitive biases we all pretend we're immune to]].",
    "INTP, roughly centrist-left (allergic to loud dogma from any side), and a ~1700–1800 chess player. Drag the corner music drawer open or tucked away whenever—everything here is hand-coded and meant to be wandered through slowly."
  ],

  // Scrollable Library / Film Index Tray (left column)
  // `highlight` optionally styles a specific word in classic hyperlink blue as an indie-web nod!
  library: [
    { title: "Invisible Cities", sub: "Italo Calvino" },
    { title: "The Myth of Sisyphus", sub: "Albert Camus" },
    { title: "House of Leaves", sub: "Mark Z. Danielewski", blueWord: "House" },
    { title: "Tractatus Logico-Philosophicus", sub: "Wittgenstein" },
    { title: "Thinking, Fast and Slow", sub: "Daniel Kahneman" },
    { title: "Stalker (1979)", sub: "dir. Tarkovsky" },
    { title: "Paris, Texas (1984)", sub: "dp. Robby Müller" },
    { title: "Fallen Angels (1995)", sub: "dp. Christopher Doyle" },
    { title: "Blade Runner 2049", sub: "dp. Roger Deakins" }
  ],

  // Mini Q&A on Home
  faq: [
    {
      q: "why make a site like this?",
      a: "Because modern social platforms feel like rented malls. A small hand-coded page is closer to keeping a physical notebook on a desk."
    },
    {
      q: "what's the android modding hobby?",
      a: "Unlocking bootloaders, flashing AOSP custom ROMs, testing kernels and Magisk modules—mostly to strip away bloat and actually own the hardware."
    },
    {
      q: "chess strength?",
      a: "Around 1700–1800. There's a live Stockfish 10 board in the Chess tab with draggable Neo-style pieces for quiet games while listening to music."
    }
  ],

  // "Show me something new" quote box (right column)
  quotes: [
    { text: "Cinema is a mosaic made of time.", author: "Andrei Tarkovsky" },
    { text: "The limits of my language mean the limits of my world.", author: "Ludwig Wittgenstein" },
    { text: "It's not what you light—it's what you choose not to light.", author: "Cinematography note" },
    { text: "One must imagine Sisyphus happy.", author: "Albert Camus" },
    { text: "There are no facts, only interpretations.", author: "Friedrich Nietzsche" },
    { text: "To pay attention, this is our endless and proper work.", author: "Mary Oliver" }
  ],

  // Mini Site Log
  changelog: [
    { date: "dec 21", text: "built 35mm focus-ring entry, staggered paper collage & live 88x31 canvases" },
    { date: "dec 21", text: "wired yt music corner drawer, stockfish 10 & draggable neo pieces" },
    { date: "dec 21", text: "first deploy on martheusday.github.io" }
  ],

  // YouTube Music Playlist (auto-plays when shutter clicks!)
  music: {
    playlistUrl: "https://music.youtube.com/playlist?list=PL2Zwdup0HCrb-lVWouoZdYz-vsLDEZs9n",
    label: "YT MUSIC"
  },

  // Cinema Frames Gallery
  frames: [
    {
      id: "01A",
      title: "Single Practical Source",
      spec: "35mm · 2.39:1 · 2800K",
      scene: "tungsten-window",
      image: null,
      note: "Letting shadows actually fall off instead of filling every corner. Restraint does half the storytelling."
    },
    {
      id: "02A",
      title: "Night Transit Reflections",
      spec: "50mm · f/1.8 · 1/48s",
      scene: "rain-bokeh",
      image: null,
      note: "Streetlights smearing through wet glass—warm/cool color contrast without forcing a stylized grade."
    },
    {
      id: "03A",
      title: "Doorway Negative Space",
      spec: "28mm · 1.85:1 · B&W",
      scene: "corridor",
      image: null,
      note: "Putting a subject small inside architecture changes the entire psychological weight of a shot."
    },
    {
      id: "04A",
      title: "Blue Hour Balance",
      spec: "40mm · f/2.0 · 5600K / 3200K",
      scene: "blue-hour",
      image: null,
      note: "The brief 15-minute window where twilight matches warm interior practical lamps."
    }
  ],

  cinemaStudy: [
    { name: "Roger Deakins", detail: "Motivated light, quiet discipline, never calling attention to the camera." },
    { name: "Christopher Doyle", detail: "Color, humidity, movement—emotional truth over sterile perfection." },
    { name: "Robby Müller", detail: "Lived-in light and quiet solitude (Paris, Texas; Dead Man)." },
    { name: "Sven Nykvist", detail: "Window light as psychological portraiture (Bergman)." }
  ],

  // Android Modding / Custom ROM Log
  devices: [
    {
      device: "Daily Driver",
      build: "AOSP Custom ROM · Custom Kernel",
      state: "UNLOCKED · ROOTED",
      note: "Debloated stock firmware early. Tuned for battery, clean UI, and owning the hardware I paid for."
    },
    {
      device: "Spare / Test Unit",
      build: "LineageOS / crDroid / GSI tests",
      state: "TWRP · LAB RAT",
      note: "Flashed more times than I can count. Exists for testing partitions, recovery builds, and Magisk modules."
    },
    {
      device: "Toolkit",
      build: "ADB · Fastboot · Magisk · Termux",
      state: "MINIMAL",
      note: "No gimmicks—just stripping away telemetry, bloat, and arbitrary manufacturer locks."
    }
  ],

  // Psychology & Philosophy Notes
  notes: [
    {
      date: "FILE 01",
      topic: "Philosophy · Epistemology",
      title: "Suspicion of neat answers",
      body: "Most people don't actually want to examine an idea; they want a conclusion that lets them stop thinking. Philosophy feels less like collecting beliefs and more like noticing when your own certainty is flimsy."
    },
    {
      date: "FILE 02",
      topic: "Psychology · Cinema",
      title: "Framing as applied perception",
      body: "Psychology studies how context distorts judgment; cinematography uses that exact mechanism intentionally. Shift lens distance or cut from a neutral face to an empty room, and the viewer invents an entire interior life that isn't literally on screen."
    },
    {
      date: "FILE 03",
      topic: "Tech · Agency",
      title: "Why unlocking a phone matters to me",
      body: "Modern devices are built like rented glass boxes—you pay for the hardware, then get treated like an untrusted guest on it. Rooting, flashing a ROM, or hand-coding a small personal site is a quiet insistence on owning what you use."
    },
    {
      date: "FILE 04",
      topic: "Worldview",
      title: "Centrist-left, mostly allergic to dogma",
      body: "I care about material fairness, human dignity, and public institutions working for ordinary people—while staying skeptical of ideological purity tests from any direction. Reality is usually messier than slogans."
    }
  ],

  chess: {
    blurb: "Around 1700–1800—kept here mostly for quiet comfort while reading and listening to music. Drag pieces directly or click to move.",
    profileLabel: "chess profile",
    profileUrl: ""
  }
};
