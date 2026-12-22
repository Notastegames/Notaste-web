// Just the Recipe: the pages, and the words on them.
//
// Each course is one recipe page, built fresh from seeds taken from the
// round's (shell.seed), so today's run lays out the same three pages for
// everyone, whatever they chose along the way (see build). A page is a list of
// items in page units: 100 across the column, y measured down from the top of
// the page. recipe.js scrolls through them, draws them and makes them fight.
//
// The life story, the captions and everything the cast says live here too.
// Each page is one joke with the punchline at the bottom, where the recipe is.
// The cooks are never the butt of it: they go on because the page makes them
// (the third page says so), and the page is what's wrapped round the recipe
// to make money out of you on the way down.
(function () {
  "use strict";

  var PH = 5;             // an advert that hasn't loaded yet: a thin strip saying Advertisement
  var HEAD = 96;          // the top of the page: the site, the title and the photo of the dish

  // ---------------------------------------------------------------------------
  // The three courses. speed is how fast the page scrolls itself (units a
  // second); gap is how wide the white space through the life story is; shift
  // is how far that white space moves from one paragraph to the next; par is
  // the time a decent run takes, for the stamp between courses; limit is when
  // the session expires.
  //
  // story: the life story's headings, top to bottom, two ways of telling it.
  // They're read in order (and read out, by the author), so each one leads
  // away from the recipe and on to the next, and there's one for every quote
  // in the plan. recipe: what's at the bottom, which is the punchline: what
  // you need, what to do, the top comment, and who has the last word.
  // ---------------------------------------------------------------------------
  var COURSES = [
    {
      key: "starter", name: "Starter", dish: "Nan's tomato soup", food: "Soup",
      sub: "Ready in 20 minutes. Reading time: 45 minutes.",
      speed: 25, gap: [28, 34], shift: 34, par: 25, limit: 90, art: "soup",
      // the first cookie banner greets you at the top, as they do, so the
      // first thing to do comes a few seconds after Go
      plan: [
        { t: "banner", v: "edge" },
        { t: "story", rows: 5, quote: 1 },
        { t: "story", rows: 7, photo: 1, quote: 1 },
        { t: "jump" },
        { t: "story", rows: 6, quote: 1 },
        { t: "banner", v: "edge" },
        { t: "story", rows: 6, photo: 1, quote: 1 },
        { t: "story", rows: 5, photo: 1 }
      ],
      story: [
        ["What is soup?", "It all started in 1987.", "1988. Nothing much happened.", "1989. We got new tiles."],
        ["Is soup a drink?", "But first, my kitchen tiles.", "How tiles are made.", "The tile man's wedding."]
      ],
      photos: [{ who: "nan", cap: "Nan, 1987." }, { who: "keith", cap: "Uncle Keith. Not a soup man." },
               { who: "dog", cap: "Biscuit. Also not a soup man." }, { who: "author", cap: "Me, thinking about soup." }],
      recipe: { need: ["1 tin of tomato soup"], steps: ["Open the tin.", "Warm it up."],
                review: "Didn't have a tin. Used a shoe. Bland.",
                last: "nan", says: ["It's a tin, love. It was always a tin.", "Forty-five minutes. For a tin."] }
    },
    {
      key: "main", name: "Main", dish: "Easy weeknight lasagne", food: "Lasagne",
      sub: "Serves four. Reading time: one evening.",
      speed: 27, gap: [25, 31], shift: 42, par: 40, limit: 110, art: "lasagne",
      plan: [
        { t: "story", rows: 4, quote: 1 },
        { t: "banner", v: "middle" },
        { t: "story", rows: 5, quote: 1, pop: 1 },
        { t: "advert", book: true },
        { t: "story", rows: 5, photo: 1 },
        { t: "advert", behind: true },
        { t: "story", rows: 5, quote: 1, pop: 1 },
        { t: "banner", v: "middle" },
        { t: "story", rows: 4, quote: 1 },
        { t: "advert" },
        { t: "story", rows: 5, photo: 1, pop: 1 },
        { t: "jump" },
        { t: "story", rows: 4, photo: 1, quote: 1 },
        { t: "advert" },
        { t: "story", rows: 4 }
      ],
      story: [
        ["What is lasagne?", "To find out, I went to Italy.", "Day one. The airport.", "Day two. Still the airport.", "We never got to Italy."],
        ["Can you freeze lasagne?", "But first, how I met my oven.", "Our first lasagne together.", "We went through a cold patch.",
         "We're stronger now, the oven and I."]
      ],
      // caps: a caption for each way of telling it
      photos: [{ who: "kids", cap: "The kids. They eat toast.", says: ["Toast is faster.", ["Mum's on about Italy again.", "Mum's on about the oven again."]] },
               { who: "oven", cap: "My oven, from the front." }, { who: "nan", cap: "Nan again. She insisted." },
               { who: "author", caps: ["Me, nearly in Italy.", "Me. The oven took this."] }],
      recipe: { need: ["Meat sauce (see: Meat sauce)", "White sauce (see: White sauce)", "Pasta (see: My life in pasta)"],
                steps: ["Layer it. Bake it.", "Now read the other three."],
                review: "Used bread for pasta. It's a sandwich.",
                last: "kids", says: ["We've had toast.", "Three more pages? We had toast."] }
    },
    {
      key: "pudding", name: "Pudding", dish: "A very simple sponge", food: "Sponge",
      sub: "Four ingredients. Seven thousand words.",
      speed: 29, gap: [22, 28], shift: 48, par: 43, limit: 125, art: "sponge",
      plan: [
        { t: "story", rows: 4, quote: 1 },
        { t: "video" },
        { t: "story", rows: 5, quote: 1 },
        { t: "banner", v: "hidden" },
        { t: "story", rows: 5, photo: 1, pop: 1 },
        { t: "jump", fake: true },
        { t: "story", rows: 4 },
        { t: "advert" },
        { t: "story", rows: 5, quote: 1, pop: 1 },
        { t: "video" },
        { t: "story", rows: 5, quote: 1 },
        { t: "banner", v: "middle" },
        { t: "story", rows: 4, photo: 1, pop: 1 },
        { t: "jump" },
        { t: "advert", behind: true },
        { t: "story", rows: 5, quote: 1 },
        { t: "jump", fake: true },
        { t: "story", rows: 4, photo: 1 }
      ],
      story: [
        ["What is anything, really?", "I was asked to make this longer.", "So here is my year. All of it.",
         "This bit is only here for the adverts.", "Sorry. They pay me by the scroll."],
        ["A sponge is a lot like life.", "Chapter one. I am born.", "Chapter two. I discover butter.", "Chapter three. More butter.",
         "Chapter forty. Nearly there."]
      ],
      photos: [{ who: "grandad", cap: "Grandad. Hated sponge." }, { who: "cake", cap: "The sponge. Finally." },
               { who: "dog", cap: "Biscuit, older now." }, { who: "author", cap: "Me, waiting for the oven." }],
      recipe: { need: ["Eggs", "Flour", "Sugar", "Butter"], steps: ["How much of each?", "It's in the book. £24.99."],
                review: "Had no eggs. Used golf balls. Dry.",
                last: "chef", says: ["How much? It's in the book.", "It's in the book. The book is mostly me."] }
    }
  ];

  // ---------------------------------------------------------------------------
  // The words
  // ---------------------------------------------------------------------------
  // Cookie banners, dealt from one pile for the whole meal (deal, below), so
  // nobody gets the same one twice in a round. The line has to fit across a
  // small phone at 12px: 45 letters or so.
  var BANNERS = [
    { title: "We value your privacy", line: "1,412 partners would like to follow you home." },
    { title: "This site uses cookies", line: "Not the nice kind. The kind that remember." },
    { title: "Your privacy matters to us", line: "A bit. About as much as soup." },
    { title: "Before you continue", line: "Our partners would like to see your bins." },
    { title: "The choice is yours", line: "There are three buttons. We like the big one." },
    { title: "Legitimate interest", line: "We are legitimately interested in you." },
    { title: "Manage your preferences", line: "Our preference is Accept all." },
    { title: "A quick word about cookies", line: "The word is yes." }
  ];

  // Adverts: invented, food-adjacent, and lying about something
  var ADVERTS = [
    { art: "onion", head: "This onion will make you cry" },
    { art: "pan", head: "Saucepans in your area" },
    { art: "fridge", head: "Win a fridge. Probably." },
    { art: "kettle", head: "Kettles hate this one trick" },
    { art: "spoon", head: "You won't believe this spoon" },
    { art: "pan", head: "Pans. Now with handles." },
    { art: "bed", head: "You could be lying down" }
  ];
  // The main course always has the site's own, because of how pudding ends
  var BOOK = { art: "book", head: "This website, but a book" };
  // After Accept all: the adverts know you now
  var KNOWN = [
    { art: "spoon", head: "You looked at a spoon once" },
    { art: "pan", head: "You, yes you. Saucepans." },
    { art: "kettle", head: "Your kettle told us" },
    { art: "fridge", head: "2am. The fridge. We know." },
    { art: "onion", head: "Hello again. We remember you" },
    { art: "bed", head: "You look tired. Mattresses." },
    { art: "spoon", head: "People like you buy spoons" },
    { art: "pan", head: "Still thinking about soup" }
  ];
  // The one Accept all sends straight at you: first, second, and from then on
  var THANKS = ["Thank you for accepting", "Thank you. Again.", "You're very good to us"];

  // The new tab an advert opens, and what's on it
  var TABS = [{ head: "Mattresses near you", art: "bed" }, { head: "Ten soups ranked", art: "soup", dish: true },
              { head: "A free kettle. Terms apply.", art: "kettle" }, { head: "Saucepan clearance", art: "pan" },
              { head: "Nine spoons you missed", art: "spoon" }];

  // The way out of the newsletter, as they word it
  var NO_THANKS = ["No thanks, I don't like food", "No thanks, I'll have gravel", "No thanks, I'd rather starve", "No thanks, toast will do"];

  // What the cast says, by whose voice it's in (DESIGN.md, section 9). Every
  // line here is recorded, as <voice>-<its words>.mp3 in voice/: one added or
  // changed needs recording too, or it's a bubble with no voice.
  var SAY = {
    // the author, who reads the headings out as you skip past them
    author: {
      cut: ["I wasn't finished.", "That was the good bit.", "You've missed 1994."],     // you jumped
      read: ["You're reading it. How lovely.", "I'll come to the recipe.", "It gets good in a bit.",   // you're in the words
             "Nobody's ever read this bit.", "Where was I. Yes. The tiles.", "There's a part two."],
      photo: ["That's my life, that.", "I wrote that for you."]
    },
    // the chef, on cookie banners, in autoplay videos and on the ad blocker's pop-up
    chef: {
      banner: ["Go on. Everyone else did.", "The big one. Press the big one.", "We only want to know everything."],
      rejected: ["Rude.", "Fine. Melon.", "Suit yourself, plonker.", "Nobody presses that one.", "We'll ask again in a minute."],
      accepted: ["Lovely. We'll tell everyone.", "Good. Adverts on the way.", "Lovely. What's your mum's name?"],
      manage: ["Have a seat.", "This might take a while.", "I'll just move these about."],
      video: ["Before the recipe, a short video.", "Don't close me.", "Up next: more of me.", "Is the sound on. Good."],
      closed: ["I was getting to the sponge.", "Charming."],
      adblock: ["Saucepans don't sell themselves.", "That's our livelihood, melon."]
    },
    // the newsletter cat
    cat: {
      warn: ["Psst.", "Before you go.", "Quick one."],
      open: ["Join 40,000 others.", "It's free. For now.", "It's one email. An hour.", "Weekly. Ish."],
      closed: ["Fine. Pillock.", "Your loss, lemon.", "I'll be back.", "We'll email you anyway."],
      missed: ["Missed. This time.", "I'll get you next paragraph.", "Fast, aren't you."],
      wrong: ["That's not the X, lemon.", "Wrong button. Absolute weapon."],
      knew: ["Knew it."]
    },
    // the family, in the photos, as you skip past them
    nan: { photo: ["Skipping Nan. Lovely.", "Read it, you plonker.", "I'm in this bit, love."] },
    keith: { photo: ["Don't mind me.", "Scroll on, melon.", "I said nobody reads it."] },
    dog: { photo: ["Woof. Means read it.", "Woof. Rude."] },
    grandad: { photo: ["I hated sponge. Read it anyway.", "In my day we read the whole thing."] }
  };

  // Everything there's a recording of, by voice, in the order a round needs it,
  // since that's the order the files are fetched in. telling: which way it's
  // told first. The other way comes last, for the next round.
  function voices(telling) {
    var out = [], seen = {};
    function add(who, text) {
      var k = who + ":" + text;
      if (seen[k]) return;
      seen[k] = true;
      if (!out.length || out[out.length - 1][0] !== who) out.push([who, []]);
      out[out.length - 1][1].push(text);
    }
    function each(who, list) { list.forEach(function (t) { add(who, t); }); }
    function all(who, keys) { keys.forEach(function (k) { each(who, SAY[who][k]); }); }
    COURSES.forEach(function (def, n) {
      var story = def.story[telling];
      add("author", def.dish);
      each("author", story.slice(0, 2));   // on screen before you've moved
      if (!n) all("chef", ["rejected", "accepted", "banner", "manage"]);
      each("author", story);
      if (!n) all("author", ["cut", "read", "photo"]);
      if (n === 1) all("cat", ["warn", "open", "closed", "missed", "wrong"]);
      if (n === 2) { all("chef", ["video", "closed"]); all("cat", ["knew"]); }
      def.photos.forEach(function (ph) {
        if (ph.says) ph.says.forEach(function (t) { each(ph.who, [].concat(t)); });
        else if (SAY[ph.who]) all(ph.who, ["photo"]);
      });
      each(def.recipe.last, def.recipe.says);
    });
    all("chef", ["adblock"]);
    COURSES.forEach(function (def) { each("author", def.story[1 - telling]); });
    return out;
  }

  // ---------------------------------------------------------------------------
  // Building a page, in two passes, so today's run is the same pages for
  // everyone whatever they pick between courses.
  //
  // 1. The layout, all of it drawn from the page's own stream (rand) before
  //    any choice is looked at: every row of the life story and its white
  //    space, the photos and quotes, every banner and its buttons, every
  //    advert's side and size, where each Jump and video sits, and the
  //    pop-ups. Nothing a player picks changes a single draw from it.
  // 2. The choices, applied afterwards without touching that stream. Reader
  //    mode leaves the real Jump buttons' slots empty. Adverts owed for
  //    cookies, the banners that Accept all, forever turns into adverts and
  //    their pairs, and the ad blocker's pop-ups take their places and sizes
  //    from a second stream (more), so they're the same for everyone who
  //    made the same choice.
  // ---------------------------------------------------------------------------
  // n: which course (0, 1, 2). rand, more: the page's two seeded streams.
  // mods: the choices so far. owed: adverts owed for cookies accepted earlier.
  // telling: which way of telling the life story (0 or 1). pile: the banners,
  // shuffled for the whole meal (bannerPile); each page takes the next two.
  function build(n, rand, more, mods, owed, telling, pile) {
    var def = COURSES[n];
    var seedN = 1, gx = 50, adN = 0;

    function R(a, b) { return a + rand() * (b - a); }
    function shuffle(list, r) {
      r = r || rand;
      for (var i = list.length - 1; i > 0; i--) {
        var j = Math.floor(r() * (i + 1)), t = list[i];
        list[i] = list[j]; list[j] = t;
      }
      return list;
    }

    // ---------- 1. the layout ----------
    var headings = def.story[telling].slice();
    var banners = pile.slice(n * 2, n * 2 + 2);
    var photos = shuffle(def.photos.slice());
    var ads = shuffle(ADVERTS.slice());
    var slots = def.plan.map(function (step) {
      if (step.t === "story") return planStory(step);
      if (step.t === "banner") return planBanner(step.v);
      if (step.t === "advert") return planAdvert(step);
      if (step.t === "jump") return { t: "jump", fake: !!step.fake, cx: R(24, 76) };
      return { t: "video", cx: R(28, 72) };
    });

    // ---------- 2. the choices ----------
    var known = shuffle(KNOWN.slice(), more), knownN = 0;
    // Adverts owed for cookies accepted on earlier pages, before story sections
    if (owed) {
      var storyAt = [];
      slots.forEach(function (sl, i) { if (sl.t === "story" && i > 0) storyAt.push(i); });
      shuffle(storyAt, more).slice(0, Math.min(owed, storyAt.length)).sort(function (a, b) { return b - a; })
        .forEach(function (i) { slots.splice(i, 0, { t: "advert", known: true }); });
    }

    var items = [], triggers = [], storyTotal = 0;
    // The top of the page: the site, the title, a big photo of the dish
    items.push({ kind: "head", y: 0, h: HEAD, def: def });
    var y = HEAD + 4;
    // a page that opens with a cookie banner has it before the top Jump button
    if (slots[0] && slots[0].t === "banner") place(slots.shift());
    if (!mods.reader) items.push({ kind: "jump", y: y, h: 9, x0: 33, x1: 67, fake: false, first: true });
    y += 18;

    slots.forEach(place);
    function place(sl) {
      if (sl.t === "story") {
        sl.rows.forEach(function (r) {
          y += r.pre;
          if (r.pop) triggers.push({ at: y - 6, kind: "news", track: n >= 2, confirm: r.pop.confirm });
          items.push({ kind: "story", y: y, h: r.h, blocks: r.blocks, gx: r.gx, gw: r.gw });
          storyTotal += r.h;
          y += r.h;
        });
        y += 8;
      } else if (sl.t === "banner") {
        // Accept all, forever: no banners, and the adverts that replace them come in pairs
        if (mods.forever) knownAdvert();
        else {
          items.push({ kind: "banner", y: y, h: 34, row: 14, rowH: 9, state: "up", t: 0, v: sl.v, layer: 1,
                       title: sl.title, line: sl.line, buttons: sl.buttons, second: sl.second });
          y += 44;
        }
      } else if (sl.t === "advert") {
        if (sl.known) knownAdvert();
        else {
          var it = { kind: "advert", y: y, h: PH, loaded: false, art: sl.art, head: sl.head, pop: 1,
                     x0: sl.x0, x1: sl.x1, full: sl.full, load: sl.load };
          if (sl.behind) it.behind = true;
          items.push(it);
          y += PH + 8;
        }
      } else if (sl.t === "jump") {
        // Reader mode takes the real ones away and leaves the gap
        if (sl.fake || !mods.reader) items.push({ kind: "jump", y: y, h: 9, x0: sl.cx - 17, x1: sl.cx + 17, fake: sl.fake });
        y += 17;
      } else {
        items.push({ kind: "video", y: y, h: 25, x0: sl.cx - 20, x1: sl.cx + 20 });
        y += 33;
      }
    }

    // A pop-up asking you to turn the ad blocker off, twice a page
    if (mods.adblock) {
      var rows = items.filter(function (it) { return it.kind === "story" && it.y > 200; });
      shuffle(rows, more).slice(0, 2).forEach(function (row) { triggers.push({ at: row.y, kind: "adblock" }); });
    }
    triggers.sort(function (a, b) { return a.at - b.at; });

    y += 10;
    items.push({ kind: "recipe", y: y, h: 62, def: def });
    return { items: items, triggers: triggers, len: y, storyTotal: storyTotal };

    // An advert that knows you (owed, or in place of a banner), from the
    // second stream; with Accept all, forever, a second one straight after
    function knownAdvert() {
      var w = 54 + more() * 12, left = more() < 0.5, ad = nextKnown();
      items.push({ kind: "advert", y: y, h: PH, loaded: false, art: ad.art, head: ad.head, pop: 1,
                   x0: left ? 0 : 100 - w, x1: left ? w : 100, full: Math.round(22 + more() * 6), load: 20 + more() * 10 });
      if (mods.forever) {
        y += PH + 18;
        var w2 = 50 + more() * 10;
        ad = nextKnown();
        items.push({ kind: "advert", y: y, h: PH, loaded: false, art: ad.art, head: ad.head, pop: 1,
                     x0: left ? 100 - w2 : 0, x1: left ? 100 : w2, full: Math.round(20 + more() * 6), load: 20 + more() * 8 });
      }
      y += PH + 8;
    }
    function nextKnown() { return known[knownN++ % known.length]; }

    // ---------- the life story ----------
    function planStory(step) {
      var count = step.rows, out = [];
      var photoAt = step.photo ? 1 + Math.floor(rand() * (count - 1)) : -1;
      // a heading starts its section, or has one paragraph over it
      var quoteAt = -1;
      if (step.quote) quoteAt = rand() < 0.5 && photoAt !== 1 ? 1 : 0;
      var popAt = step.pop ? Math.floor(rand() * count) : -1;
      for (var i = 0; i < count; i++) {
        var pre = i && rand() < 0.3 ? 4 : 0;   // a paragraph break: white space all the way across
        var gw = R(def.gap[0], def.gap[1]);
        var row = { pre: pre, h: 14, blocks: [] };
        var a, b;
        if (i === photoAt && photos.length) {
          var ph = photos.pop();
          row.h = 36;
          // the photo goes on whichever side keeps the gap nearest the last one
          a = 44 + gw / 2; b = 56 - gw / 2;
          if (Math.abs(a - gx) <= Math.abs(b - gx)) {
            row.blocks.push(photo(ph, 3, 44));
            if (44 + gw < 92) row.blocks.push({ type: "text", x0: 44 + gw, x1: 100, seed: seedN++ });
            gx = a;
          } else {
            row.blocks.push(photo(ph, 56, 97));
            if (56 - gw > 8) row.blocks.push({ type: "text", x0: 0, x1: 56 - gw, seed: seedN++ });
            gx = b;
          }
        } else if (i === quoteAt && headings.length) {
          var qw = Math.min(100 - gw, R(66, 74));
          row.h = 17;
          a = (qw + 100) / 2; b = (100 - qw) / 2;
          if (Math.abs(a - gx) <= Math.abs(b - gx)) {
            row.blocks.push({ type: "quote", x0: 0, x1: qw, text: headings.shift() });
            gx = a;
          } else {
            row.blocks.push({ type: "quote", x0: 100 - qw, x1: 100, text: headings.shift() });
            gx = b;
          }
        } else {
          row.h = Math.round(R(11, 17));
          // move the gap, but never further than a hand can follow
          var lo = Math.max(gw / 2, gx - def.shift), hi = Math.min(100 - gw / 2, gx + def.shift);
          var nx = R(lo, hi);
          if (rand() < 0.22) nx = nx < 50 ? lo : hi;
          gx = nx;
          if (gx - gw / 2 > 7) row.blocks.push({ type: "text", x0: 0, x1: gx - gw / 2, seed: seedN++ });
          if (gx + gw / 2 < 93) row.blocks.push({ type: "text", x0: gx + gw / 2, x1: 100, seed: seedN++ });
        }
        row.gx = gx;
        row.gw = gw;
        if (i === popAt) row.pop = { confirm: n >= 2 && rand() < 0.5 };
        out.push(row);
      }
      return { t: "story", rows: out };
    }

    // who's in it, the caption, and anything they only say in this photo
    // (a line or a caption can go with one way of telling the story)
    function photo(ph, x0, x1) {
      var b = { type: "photo", x0: x0, x1: x1, who: ph.who, cap: ph.caps ? ph.caps[telling] : ph.cap };
      if (ph.says) b.says = ph.says.map(function (t) { return typeof t === "string" ? t : t[telling]; });
      return b;
    }

    // ---------- cookie banners ----------
    // edge: Reject all at one end. middle: tucked between the others.
    // hidden: no Reject all until you've been through Manage.
    function planBanner(v) {
      var copy = banners.shift();
      var sl = { t: "banner", v: v, title: copy.title, line: copy.line };
      sl.buttons = buttons(v === "hidden" ? "first" : v);
      if (v === "hidden") sl.second = buttons("second");
      return sl;
    }

    function buttons(v) {
      var W = { accept: 42, manage: 17, reject: n ? 18 : 20, confirm: 27 };
      var order;
      if (v === "edge") order = rand() < 0.5 ? ["accept", "manage", "reject"] : ["reject", "manage", "accept"];
      else if (v === "middle") order = rand() < 0.5 ? ["accept", "reject", "manage"] : ["manage", "reject", "accept"];
      else if (v === "first") order = rand() < 0.5 ? ["accept", "manage"] : ["manage", "accept"];
      else order = rand() < 0.5 ? ["confirm", "accept", "reject"] : ["reject", "accept", "confirm"];
      var gap = 4, total = -gap;
      order.forEach(function (k) { total += W[k] + gap; });
      var x = v === "edge" || v === "second" ? (order[0] === "reject" ? 2 : 98 - total) : R(3, 97 - total);
      return order.map(function (k) {
        var btn = { type: k, x0: x, x1: x + W[k] };
        x += W[k] + gap;
        return btn;
      });
    }

    // ---------- adverts ----------
    // Ahead: a strip that jumps open in front of you. Behind: one you've
    // already passed, which loads late and shoves the whole page down.
    function planAdvert(step) {
      var ad = step.book ? BOOK : ads[adN++ % ads.length];
      var sl = { t: "advert", art: ad.art, head: ad.head };
      if (step.behind) {
        sl.behind = true;
        sl.x0 = 0; sl.x1 = 100;
        sl.full = Math.round(R(26, 32));
        sl.load = R(6, 26);           // how far past it you get before it loads
      } else {
        var w = R(54, 66), left = rand() < 0.5;
        sl.x0 = left ? 0 : 100 - w;
        sl.x1 = left ? w : 100;
        sl.full = Math.round(R(22, 28));
        sl.load = R(20, 30);          // how far ahead of you it is when it loads
      }
      return sl;
    }
  }

  // The banners for a whole meal, in the order they'll come up
  function bannerPile(rand) {
    var list = BANNERS.slice();
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1)), t = list[i];
      list[i] = list[j]; list[j] = t;
    }
    return list;
  }

  window.RecipePage = {
    COURSES: COURSES,
    SAY: SAY,
    TABS: TABS,
    THANKS: THANKS,
    NO_THANKS: NO_THANKS,
    PH: PH,
    voices: voices,
    bannerPile: bannerPile,
    build: build
  };
})();
