// ==========================================================================
// MARTHEUSDAY — PERSONAL NEOCITIES-STYLE PORTAL CONFIG
// Edit anything here to update your site. Zero build tools required.
// ==========================================================================

window.SITE_CONFIG = {
  alias: "martheusday",
  domainLabel: "martheusday.github.io",
  tagline: "21 · psych · philosophy · cinema · android modding",
  location: "PH · UTC+8",
  status: "late night framing, music & 1700 rapid",

  // Default theme skin: "mono" | "35mm" | "paper" | "crt"
  defaultTheme: "mono",

  // Optional avatar image (e.g. "./stills/avatar.jpg") — leave null for procedural darkroom aperture graphic
  avatarImage: null,

  // Slow top ticker lines (pauses on hover)
  ticker: [
    "welcome to martheusday.github.io",
    "21 · psychology · philosophy · cinematography · custom roms",
    "playing ~1700–1800 chess for comfort, not theory",
    "intp · centrist-left · allergic to bloat and loud certainty",
    "hand-coded html/css/js · zero frameworks"
  ],

  // Home page intro (conversational, grounded, zero corporate fluff)
  welcomeTitle: "hey — welcome to my corner of the net.",
  bio: [
    "I'm 21, currently taking psychology, with an equal habit of getting lost in philosophy, cinematography, and whatever sits underneath an unlocked Android bootloader.",
    "I'm learning how to shoot and light scenes—obsessed with how shadow, negative space, and focal length shift how a moment feels before anyone speaks. On the tech side, nothing I own stays stock for long: custom ROMs, root, kernels, and stripping away bloat just to understand the machine.",
    "INTP, roughly centrist-left, and a ~1700–1800 chess player who mostly plays for quiet focus while music runs in the background."
  ],

  // "Currently" box on Home
  currently: [
    { label: "studying", value: "B.S. Psychology + philosophy rabbit holes" },
    { label: "learning", value: "Cinematography — lighting ratios & framing" },
    { label: "tinkering", value: "Custom ROMs, root, kernels, debloating" },
    { label: "playing", value: "~1700–1800 chess (Stockfish tab is live)" }
  ],

  // Clickable Margin Quotes (Philosophy & Cinema)
  quotes: [
    { text: "Cinema is a mosaic made of time.", author: "Andrei Tarkovsky" },
    { text: "The limits of my language mean the limits of my world.", author: "Ludwig Wittgenstein" },
    { text: "It's not what you light—it's what you choose not to light.", author: "Cinematography note" },
    { text: "One must imagine Sisyphus happy.", author: "Albert Camus" },
    { text: "Knowing yourself is the beginning of all wisdom.", author: "Aristotle" },
    { text: "Simplicity is about subtracting the obvious and adding the meaningful.", author: "John Maeda" }
  ],

  // Mini Changelog in Left Sidebar
  changelog: [
    { date: "dec 21", text: "rebuilt layout as framed neocities portal + 4 skins" },
    { date: "dec 21", text: "wired yt music playlist, stockfish 10 & neo pieces" },
    { date: "dec 21", text: "initial launch on martheusday.github.io" }
  ],

  // ------------------------------------------------------------------------
  // YOUTUBE MUSIC PLAYLIST
  // ------------------------------------------------------------------------
  music: {
    playlistUrl: "https://music.youtube.com/playlist?list=PL2Zwdup0HCrb-lVWouoZdYz-vsLDEZs9n",
    label: "YT MUSIC // DECK"
  },

  // ------------------------------------------------------------------------
  // CINEMA / FRAMES GALLERY
  // Put your own photos in ./stills/ and set `image: "./stills/frame01.jpg"`
  // ------------------------------------------------------------------------
  frames: [
    {
      id: "01",
      title: "Single Practical Source",
      spec: "35mm · 2.39:1 · 2800K",
      scene: "tungsten-window",
      image: null,
      note: "Letting shadows actually fall off instead of lifting every corner. Restraint does half the storytelling."
    },
    {
      id: "02",
      title: "Night Transit Reflections",
      spec: "50mm · f/1.8 · 1/48s",
      scene: "rain-bokeh",
      image: null,
      note: "Streetlights smearing through wet glass—natural contrast without forcing a stylized grade."
    },
    {
      id: "03",
      title: "Doorway Framing",
      spec: "28mm · 1.85:1 · B&W",
      scene: "corridor",
      image: null,
      note: "Negative space as emotional weight. Making the subject small inside architecture shifts the whole psychology of a shot."
    },
    {
      id: "04",
      title: "Blue Hour Balance",
      spec: "40mm · f/2.0 · 5600K / 3200K",
      scene: "blue-hour",
      image: null,
      note: "The brief 15-minute window where twilight matches warm interior lamps."
    }
  ],

  cinemaStudy: [
    { name: "Roger Deakins", detail: "Motivated light, quiet discipline, never showing off." },
    { name: "Christopher Doyle", detail: "Color, humidity, movement—feeling over sterile perfection." },
    { name: "Robby Müller", detail: "Lived-in light and quiet solitude (Paris, Texas; Dead Man)." },
    { name: "Sven Nykvist", detail: "Window light as psychological portraiture (Bergman)." }
  ],

  // ------------------------------------------------------------------------
  // DEVICES & ANDROID MODDING LOG (swap in your actual phones & ROMs)
  // ------------------------------------------------------------------------
  devices: [
    {
      device: "Daily Driver",
      build: "AOSP Custom ROM · Custom Kernel",
      state: "UNLOCKED · ROOTED (MAGISK)",
      note: "Debloated stock firmware early. Tuned for clean UI, battery, and actually owning the hardware I paid for."
    },
    {
      device: "Spare / Test Unit",
      build: "LineageOS / crDroid / GSI tests",
      state: "TWRP · SURVIVED SOFT-BRICKS",
      note: "Used for flashing builds, testing modules, and learning how partitions behave when you mess with them."
    },
    {
      device: "Toolkit",
      build: "ADB · Fastboot · Magisk · Termux",
      state: "MINIMAL",
      note: "No gimmicks—just stripping away telemetry, bloat, and arbitrary manufacturer locks."
    }
  ],

  // ------------------------------------------------------------------------
  // PSYCHOLOGY & PHILOSOPHY NOTES
  // ------------------------------------------------------------------------
  notes: [
    {
      date: "NOTE 01",
      topic: "Philosophy · Epistemology",
      title: "Suspicion of neat answers",
      body: "Most people don't actually want to examine an idea; they want a conclusion that lets them stop thinking. Philosophy feels less like collecting beliefs and more like noticing when your own certainty is flimsy."
    },
    {
      date: "NOTE 02",
      topic: "Psychology · Cinema",
      title: "Framing as applied perception",
      body: "Psychology studies how context alters judgment; cinematography uses that exact mechanism intentionally. Shift lens distance or cut from a neutral face to an empty room, and the viewer invents an entire interior life that isn't literally on screen."
    },
    {
      date: "NOTE 03",
      topic: "Tech · Agency",
      title: "Why unlocking a phone matters to me",
      body: "Modern devices are built like rented glass boxes—you pay for the hardware, then get treated like an untrusted guest on it. Rooting, flashing a ROM, or hand-coding a small personal site is a quiet insistence on owning what you use."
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
    blurb: "Around 1700–1800—mostly playing here for quiet comfort while music runs. Pick chill, ~1700, or sharp Stockfish and drag pieces directly.",
    profileLabel: "chess profile",
    profileUrl: "" // Optional: paste your Lichess or Chess.com URL here
  },

  // ------------------------------------------------------------------------
  // FAVORITES SHELF (SHOWN IN GUESTBOOK / SHRINE TAB)
  // ------------------------------------------------------------------------
  shelf: [
    { category: "THINKERS", items: "Camus · Wittgenstein · Marcus Aurelius · Kahneman" },
    { category: "CINEMA", items: "Stalker · Paris, Texas · Blade Runner 2049 · Fallen Angels" },
    { category: "SOUND", items: "Cannibal Kids · Indie alt · Late-night headphones" },
    { category: "HABITS", items: "Unlocking bootloaders · 1700 rapid · 2 AM reading" }
  ]
};
