// ==========================================================================
// MARTHEUSDAY — WARM PAPER NEOCITIES CONFIG
// Edit anything here to personalize your site. Zero build tools needed.
// ==========================================================================

window.SITE_CONFIG = {
  alias: "martheusday",
  domainLabel: "martheusday.github.io",
  subtitle: "21 · psychology · philosophy · cinematography · custom roms",
  location: "PH · UTC+8",
  feeling: "quiet & curious",
  statusNote: "studying framing, tinkering under the hood, and playing 1700 chess while music runs.",

  // Default look: "paper" (warm archival cream) | "night" (warm darkroom toggle)
  defaultTheme: "paper",

  // Optional custom images/GIFs (drop files in ./assets/ and point here, or leave null for built-in animated art)
  bannerImage: null,
  mascotGif: null,

  // Splash "Enter" gate line (clicking Enter starts YouTube Music automatically!)
  splashLine: "a quiet corner for film frames, philosophy notes, modded phones & 1700 chess.",

  // Home Welcome Letter
  welcomeHeading: "welcome in!",
  welcomeParagraphs: [
    "Hey—I'm Martheus (21). Currently taking psychology, spending way too much time reading philosophy, learning cinematography, and refusing to leave any Android phone on stock firmware.",
    "Make yourself comfortable, let the music play in the background, flip through the tabs, or drag a piece on the chess board whenever."
  ],

  // Cozy Mini FAQ / About Me (classic warm Neocities style)
  faq: [
    {
      q: "what are you into right now?",
      a: "Studying how natural light and negative space change a scene's emotion, flashing custom ROMs/kernels just to see what's under the hood, and reading epistemology & psychology."
    },
    {
      q: "personality / worldview in one line?",
      a: "INTP, roughly centrist-left—big on fairness and human dignity, mostly allergic to loud dogma and bloated software."
    },
    {
      q: "how good at chess?",
      a: "Around 1700–1800. Put a live Stockfish board in the Chess tab mostly for comfort while reading and listening to music."
    }
  ],

  // Washi-taped Margin Quotes (click to cycle)
  quotes: [
    { text: "Cinema is a mosaic made of time.", author: "Andrei Tarkovsky" },
    { text: "The limits of my language mean the limits of my world.", author: "Ludwig Wittgenstein" },
    { text: "It's not what you light—it's what you choose not to light.", author: "Cinematography note" },
    { text: "One must imagine Sisyphus happy.", author: "Albert Camus" },
    { text: "Simplicity is subtracting the obvious and adding the meaningful.", author: "John Maeda" }
  ],

  // Mini Update Log (right sidebar)
  changelog: [
    { date: "dec 21", text: "warm paper redesign + animated pixel sprites + enter gate" },
    { date: "dec 21", text: "wired yt music playlist, stockfish 10 & neo drag pieces" },
    { date: "dec 21", text: "launched martheusday.github.io" }
  ],

  // ------------------------------------------------------------------------
  // YOUTUBE MUSIC PLAYLIST
  // ------------------------------------------------------------------------
  music: {
    playlistUrl: "https://music.youtube.com/playlist?list=PL2Zwdup0HCrb-lVWouoZdYz-vsLDEZs9n",
    label: "now playing"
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
      note: "Letting shadows fall off naturally instead of filling every corner. Restraint does half the storytelling."
    },
    {
      id: "02",
      title: "Night Transit Reflections",
      spec: "50mm · f/1.8 · 1/48s",
      scene: "rain-bokeh",
      image: null,
      note: "Streetlights smearing through wet glass—warm/cool color contrast without forcing a stylized grade."
    },
    {
      id: "03",
      title: "Doorway Framing",
      spec: "28mm · 1.85:1 · B&W",
      scene: "corridor",
      image: null,
      note: "Negative space as emotional weight. Putting a subject small inside architecture shifts the psychology of the shot."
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
    { name: "Sven Nykvist", detail: "Natural window light as psychological portraiture (Bergman)." }
  ],

  // ------------------------------------------------------------------------
  // DEVICES & ANDROID MODDING LOG (replace with your real phones & ROMs)
  // ------------------------------------------------------------------------
  devices: [
    {
      device: "Daily Driver",
      build: "AOSP Custom ROM · Custom Kernel",
      state: "UNLOCKED · ROOTED",
      note: "Debloated stock firmware early. Tuned for battery, clean UI, and actually owning the hardware I paid for."
    },
    {
      device: "Spare / Test Unit",
      build: "LineageOS / crDroid / GSI tests",
      state: "TWRP · LAB RAT",
      note: "Used for flashing builds, testing Magisk modules, and seeing how partitions behave when you mess with them."
    },
    {
      device: "Toolkit",
      build: "ADB · Fastboot · Magisk · Termux",
      state: "MINIMAL",
      note: "Stripping away telemetry, bloat, and arbitrary locks."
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
    blurb: "Around 1700–1800—built this mostly for quiet comfort while reading and listening to music. Drag pieces directly or click to move.",
    profileLabel: "chess profile",
    profileUrl: ""
  },

  // ------------------------------------------------------------------------
  // FAVORITES SHELF (SHRINE / GUESTBOOK TAB)
  // ------------------------------------------------------------------------
  shelf: [
    { category: "THINKERS", items: "Camus · Wittgenstein · Marcus Aurelius · Kahneman" },
    { category: "CINEMA", items: "Stalker · Paris, Texas · Blade Runner 2049 · Fallen Angels" },
    { category: "SOUND", items: "Cannibal Kids · Indie alt · Late-night headphones" },
    { category: "HABITS", items: "Unlocking bootloaders · 1700 rapid · 2 AM reading" }
  ]
};
