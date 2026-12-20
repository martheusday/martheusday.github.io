// ==========================================================================
// MARTHEUSDAY — SUITCASE ADVENTURE CONFIG
// Edit your text, scuba cat GIF path, and auto-updating feed links here.
// ==========================================================================

window.SITE_CONFIG = {
  siteTitle: "martheusday",

  // 1. SCUBA CAT GIF
  // Drop your scuba cat gif in this folder (for example "./scuba-cat.gif")
  // and set the filename here. Leave null to show the built-in pixel scuba cat.
  scubaCatGif: null,

  // 2. YOUTUBE MUSIC PLAYLIST (plays when you insert the disc into the old player)
  musicPlaylistUrl: "https://music.youtube.com/playlist?list=PL2Zwdup0HCrb-lVWouoZdYz-vsLDEZs9n",

  // 3. YOUR EXACT STORY DIALOGUE (feel free to edit any line anytime)
  text: {
    musicPaperNote:
      "Hello! This music playlist is probably my best and most nostalgic list because it reminds me of my first year college days (I'm currently a 3rd year though, maybe a little too nostalgic :)))",
    musicPaperButton: "okay, I understand!",

    chessIntro1: "Hello, kamusta ka? Nice to meet you!",
    chessIntro2: "It's nice that you put the chess board in the case. Chess is one of my favorite hobbies.",
    chessAfterFirstMove: "Ah nice, moving the chess piece huh? Seems like you want to play...",
    chessConcede: "this game is too hard xD",

    prizePopupTitle: "Congratulations!",
    prizePopupBody: "Congratulations, you just won an iPhone 20 Pro Max Ultra Galaxy Mega",
    prizePopupButton: "Click this to claim",

    showcaseEndButton: "okay, I understand"
  },

  // 4. CAMERA SHOWCASE — INSTAGRAM (@czean.martheus)
  // For 100% auto-updating without redirecting to Instagram:
  // Create a free feed at https://behold.so, connect @czean.martheus,
  // and paste your JSON feed URL below (e.g. "https://feeds.behold.so/xxxxxxxx").
  instagram: {
    handle: "@czean.martheus",
    beholdFeedUrl: "",
    // Optional manual posts if you don't use Behold yet:
    // { image: "./stills/photo1.jpg", caption: "" }
    manualPosts: [],
    // Blank scroll notes between posts (fill these in with your own words later!)
    scrollNotes: [
      "",
      "",
      ""
    ]
  },

  // 5. PHONE SHOWCASE — YOUTUBE (@cmartheus)
  // For 100% auto-updating without redirecting to YouTube:
  // Open https://www.youtube.com/@cmartheus -> click "...more" -> Share channel -> Copy channel ID
  // Paste that "UC..." ID below and your latest videos will embed automatically.
  youtube: {
    handle: "@cmartheus",
    channelId: "UCkmCIviDwN5PTy97LvuRUuw",
    // Optional manual YouTube video IDs (the part after ?v=...) if you want to pin specific ones:
    manualVideoIds: [],
    // Blank scroll notes between videos (fill these in with your own words later!)
    scrollNotes: [
      "",
      "",
      ""
    ]
  },

  // 6. ABOUT ME PAGE (INTENTIONALLY BLANK SO YOU CAN WRITE IT IN YOUR OWN VOICE)
  about: {
    heading: "",
    paragraphs: []
  }
};
