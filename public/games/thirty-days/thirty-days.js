// Thirty Days: thirty days of nothing but fast food, and every meal has to
// be processed. Your insides are a council office.
//
// THE GAME
// Food comes down the chute from the intake at the top and lands on the plate
// in the middle. Every item has a sticker saying what it mostly is, and each
// department has a desk: grease goes left to the Liver, sugar right to the
// Pancreas, salt down to the Kidneys (twins, who share a desk). Send each
// item to the right desk with the arrow keys, a click or a tap (or a swipe
// from the plate). The clerks stamp things through one at a time.
// What goes wrong goes into the pipes, which the Heart looks after with a
// plunger and drains slowly:
//   wrong desk      the clerk throws it back, the streak ends, a little clog
//   full in-tray    it spills: a lot of clog
//   chute backs up  the item on the plate is swallowed whole: clog
// Fill the pipes and you're signed off, and the day is over.
//
// A round is one day in four meals of about thirty seconds of food each,
// two and a half minutes in all. Each meal adds something, said in a
// notice (shell.brief) before Go:
//   1. Breakfast (07:30): the Liver and the Pancreas. The Kidneys are on a
//      break ("Back at lunch").
//   2. Lunch (12:30): the Kidneys open. Meal deals: three things at once.
//   3. Dinner (18:30): Flush (Space, Up, the hatch or the Flush button)
//      sends anything down the hatch, then recharges. Drinks come with a free
//      refill: they come back once.
//   4. The late one (23:45): half the stickers have come off, so you have to
//      know a doughnut is sugar. The big items have two stickers and need
//      sorting twice, either sticker first.
// TEACHING IT IN THE FIRST SECONDS. The move has one name everywhere (the
// notice, the pointer, the title hint, How to play): match the sticker.
// Breakfast opens with four items served one at a time, grease and sugar,
// and the meal's clock doesn't start until they're sorted. The pointer (a
// dashed ring with a word on it) does the teaching, one thing at a time:
// "Match the sticker" round the right desk until that desk has had something
// right; "Four meals to bed" round the meal in the HUD after the first thing
// filed; "Full: signed off" round the pipes the first time they move. A wrong
// desk brings the desk's ring back (three times a round at most). A full
// in-tray wears a "Full" stamp, and the first one in the way gets the ring
// with "Full: wait" (sending to it spills, the dearest mistake), or the hatch
// gets it with "Full: flush". Every send says right or wrong on the plate: a
// green tick, or a red cross, the screen's edge flashing red and what it cost
// under the plate ("Wrong desk: pipes +5%").
//
// The clerks tire as the day goes on: each meal they stamp a little slower,
// so the in-trays fill, and Flush (or holding an item back while the chute
// has room) is how you keep up.
// Between meals the board asks if you'd like to go large (shell.interlude),
// with three answers, all of them yes, each with a catch. The ones you've
// taken show: an intern, a third twin, a bigger plunger, bigger food.
//
// THE SCREEN has two arrangements, wide and tall (layout()). A round fills the
// window on a touch screen, where a phone held upright gets the tall one.
//
// WHO TALKS. One voice at a time, and people finish (aloud(), say(), speak()):
// the Heart and most of the Pancreas's lines are recordings, in voice/, and
// everybody else mumbles in code (mumble()). Every word is on the screen too.
//
// SCORING
// Each item filed scores 10, times the streak (x2 after 10 in a row with
// nothing wrong, x3 after 20, x4 after 30), and times half again if you went
// large. Lettuce scores 25, because nobody has seen it before. Each meal ends
// with a bonus for clear pipes (half a point per point of pipe left, times
// the meal number) and 100 for a clean meal; 250 for making it to bed.
//
// DIFFICULTY
// Tuned with the autopilot at four reaction times (?debug&autopilot&skill=0.3,
// 0.45, 0.65 and 0.9 seconds; from 0.45 up it makes mistakes as well): the
// quick one gets Approved, the middle one gets to bed with about ten things
// gone wrong, the slow one gets to bed more often than not, and the slowest is
// signed off in the late one. Breakfast is for learning and nobody should
// fail it. The food keeps up with a quick player: a clear plate gets its next
// item within half a second (soon), as long as the pipes are low (COPING).
//
// THE LADDER (results stamp)
//   Approved        made it to bed with four or fewer things gone wrong all day
//   Pending review  made it to bed (the line under it says what Approved allows)
//   Not approved    signed off at dinner or in the late one
//   Rejected        signed off at breakfast or lunch
//
// THE JOKE
// The chain's upselling (go large, make it a meal, free refills, a board
// that only ever asks if you want more) and our own habits, with the organs
// as tired council clerks doing the paperwork. The person eating is never
// seen and never the punchline: the jokes land on the food, the board and
// the clerks. The chain is invented, and has no name. The board gets the last
// word, in the dark, once everybody's in bed (toBed()).
//
// Built on the shared kit (/games/kit/kit.js): intro, screens, controls,
// sound and saving. art.js draws everything.
//
// TESTING
// ?autopilot plays it (&speed=4 for four times as fast), ?clip films it.
// ?debug exposes window.__thirtyDays, and with it &stage=3 starts at the late
// one and &skill=0.6 slows the autopilot down.
(function () {
  "use strict";

  var N = window.Notaste;
  var A = window.ThirtyDaysArt;
  var root = document.getElementById("game-root");
  if (!N || !A || !root) return;

  var params = new URLSearchParams(window.location.search);
  var DEBUG = params.has("debug");
  var AUTOPILOT = N.flags.autopilot;
  var SKILL = DEBUG && params.get("skill") ? Math.max(0.1, Math.min(2, parseFloat(params.get("skill")) || 0.35)) : null;

  // ---------------------------------------------------------------------------
  // The menu. Each food is mostly one thing.
  // ---------------------------------------------------------------------------
  var FOODS = {
    burger: { kinds: ["grease"], name: "a burger" },
    hashbrown: { kinds: ["grease"], name: "a hash brown" },
    drumstick: { kinds: ["grease"], name: "a drumstick" },
    muffin: { kinds: ["grease"], name: "a breakfast muffin" },
    cola: { kinds: ["sugar"], name: "a cola", drink: true },
    shake: { kinds: ["sugar"], name: "a shake", drink: true },
    doughnut: { kinds: ["sugar"], name: "a doughnut" },
    pie: { kinds: ["sugar"], name: "a hot pie" },
    sundae: { kinds: ["sugar"], name: "a sundae" },
    fries: { kinds: ["salt"], name: "fries" },
    crisps: { kinds: ["salt"], name: "crisps" },
    pretzel: { kinds: ["salt"], name: "a pretzel" },
    sachet: { kinds: ["salt"], name: "a sachet of salt" },
    lettuce: { kinds: ["leaf"], name: "lettuce" },
    // the big ones, from the late one: two stickers, sorted twice
    quadruple: { kinds: ["grease", "salt"], name: "the quadruple", big: true },
    loaded: { kinds: ["salt", "grease"], name: "loaded fries", big: true },
    bucket: { kinds: ["grease", "sugar"], name: "a bucket", big: true }
  };
  var BY_KIND = {
    grease: ["burger", "hashbrown", "drumstick", "muffin"],
    sugar: ["cola", "shake", "doughnut", "pie", "sundae"],
    salt: ["fries", "crisps", "pretzel", "sachet"]
  };

  // The four meals. gap: seconds between arrivals (give or take a quarter);
  // soon: how long the plate stays empty once everything's sorted, so a quick
  // player isn't kept waiting: the faster you file it, the faster it comes
  // (not once the pipes are up: somebody struggling is left to catch up);
  // mix: how much of each kind; deal: seconds between meal deals.
  var STAGES = [
    { name: "Breakfast", at: 7 * 60 + 30, time: 28, gap: 1.4, soon: 0.5, mix: { grease: 0.55, sugar: 0.45, salt: 0 },
      foods: ["muffin", "hashbrown", "burger", "cola", "doughnut", "pie"], deal: 0, leaf: 0.03,
      tired: 1, clear: "Breakfast has been processed. Most of it." },
    { name: "Lunch", at: 12 * 60 + 30, time: 30, gap: 1.32, soon: 0.4, mix: { grease: 0.36, sugar: 0.3, salt: 0.34 },
      foods: null, deal: 9, leaf: 0.03, kidneys: true, tired: 0.84,
      clear: "Lunch has been processed. The Kidneys would like it noted that they were on a break." },
    { name: "Dinner", at: 18 * 60 + 30, time: 30, gap: 1.25, soon: 0.35, mix: { grease: 0.36, sugar: 0.34, salt: 0.3 },
      foods: null, deal: 8.5, leaf: 0.03, kidneys: true, flush: true, refill: true, tired: 0.74,
      clear: "Dinner has been processed. The hatch would like a word." },
    { name: "The late one", at: 23 * 60 + 45, time: 30, gap: 1.36, soon: 0.35, mix: { grease: 0.4, sugar: 0.3, salt: 0.3 },
      foods: null, deal: 8, leaf: 0.02, kidneys: true, flush: true, refill: true, bare: 0.5, big: 0.14, tired: 0.68,
      clear: "" }
  ];
  var LAST = STAGES.length - 1;

  var CAP = 5;              // things an in-tray holds
  var RATE = 1 / 1.9;      // things a desk stamps through a second
  var QUEUE_MAX = 5;        // things waiting in the chute, not counting the plate
  var CLOG = { wrong: 5, spill: 14, swallow: 9 };
  var COPING = 12;          // the kitchen only speeds up for you while the pipes are under this
  // breakfast opens with these, one at a time, before its clock starts
  var INTRO = ["hashbrown", "cola", "burger", "doughnut"];
  var MOVE = "Match the sticker";
  var DRAIN = 0.7;          // pipe cleared a second
  var FLUSH_WAIT = 8;       // seconds for the hatch to recharge
  var REST = 15;            // pipe cleared between meals

  // Between meals: would you like to go large? Every answer is yes.
  var OFFERS = [
    { id: "large", label: "Go large", detail: "Everything scores half as much again. It also comes down faster.",
      apply: function (m) { m.score *= 1.5; m.rate *= 1.12; } },
    { id: "meal", label: "Make it a meal", detail: "Every in-tray holds two more. Meal deals come more often.",
      apply: function (m) { m.cap += 2; m.deals *= 1.6; } },
    { id: "side", label: "Add a side", detail: "The Liver gets an intern and works faster. More grease comes down.",
      apply: function (m) { m.speed.liver *= 1.45; m.mix.grease *= 1.45; } },
    { id: "refill", label: "Free refill", detail: "The Heart gets a bigger plunger: the pipes clear twice as fast. Every drink comes back for more.",
      apply: function (m) { m.drain *= 2; m.refillAll = true; } },
    { id: "salt", label: "Extra salt", detail: "The Kidneys find a third twin and work faster. More salt comes down.", from: 2,
      apply: function (m) { m.speed.kidneys *= 1.45; m.mix.salt *= 1.45; } },
    { id: "bucket", label: "Upgrade to a bucket", detail: "Flush recharges twice as fast. The pipes start the next meal fuller.", from: 3,
      apply: function (m, g) { m.flush *= 0.5; g.pipesStart += 12; } },
    { id: "yes", label: "Yes", detail: "It was always going to be yes. The pipes get a quick rinse, and that's all.",
      apply: function (m, g) { g.pipesStart -= 18; } }
  ];

  // The doctor's note, under the stamp: what got you, and what to do about it
  // where it isn't obvious. {n} is how many things went wrong. By what filled
  // the pipes most: the wrong desk, a full tray, or the chute backing up.
  var NOTES = {
    clean: ["Nothing went wrong. Nobody here has seen that.", "Not one mistake. The Liver has asked for a copy."],
    approved: ["The doctor has signed you fit for another day. The doctor would like a second opinion.",
               "Your organs have no complaints. They've no energy left."],
    pending: {
      wrong: ["{n} things went wrong. Approved allows four. The Kidneys kept a list."],
      spill: ["{n} things went wrong. Approved allows four. The carpet took most of it."],
      swallow: ["{n} things went wrong. Approved allows four. You were meant to chew."]
    },
    off: {
      wrong: ["Wrong desks did it. It says on the sticker.", "Wrong desks did it. Your organs have filed a complaint."],
      spill: ["Full trays did it. Food can wait on the plate.", "Full trays did it. The Liver has asked for another body."],
      swallow: ["The chute backed up. The next lot was already paid for.", "The chute backed up. The council's been told. The council went large."]
    }
  };

  // ---------------------------------------------------------------------------
  // What everyone says: two short lines at most. Lines come off shuffled
  // piles (deal()), so nobody repeats one until they've said all the others.
  // ---------------------------------------------------------------------------
  // The wrong desk: the first line names what they've been given ("A cola?"),
  // so the wrong move is its own joke, and this is the second. Never "Not my
  // department" (the callout says it at the same moment) or "Wrong desk" (so
  // does the cost under the plate).
  var WRONG = {
    liver: {
      cola: "I'm off the drink", shake: "That's a pudding", doughnut: "Fried. Still no", pie: "When it's cooled",
      sundae: "It's Tuesday", fries: "So close", crisps: "Salt. Downstairs", pretzel: "Who tied this",
      sachet: "It says salt on it"
    },
    pancreas: {
      burger: "Does it look sweet", hashbrown: "Not even with jam", drumstick: "This isn't a band", muffin: "There's egg in it",
      fries: "Not sugar. Sadly", crisps: "Read the packet", pretzel: "Bring an iced one", sachet: "Easy mistake",
      quadruple: "Not one of the four", loaded: "Loaded with what"
    },
    kidneys: {
      burger: "We've voted. No", hashbrown: "We only do salt", drumstick: "We'd need two", muffin: "No. And no",
      cola: "Right through us", shake: "Shaken, not ours", doughnut: "There's two of us", pie: "We'd have to share",
      sundae: "We work weekdays", bucket: "Of what"
    },
    // the other half of a big one, back at the desk that's done its own
    half: { liver: "I did my half", pancreas: "I did my half", kidneys: "We did our half" }
  };
  var SAY = {
    // sent to a full in-tray
    full: {
      liver: [["It's on", "the floor"], ["That's the", "carpet"], ["There's", "a queue"], ["Tray's full"]],
      pancreas: [["We're full"], ["Take a", "number"], ["Tray's full"], ["One pair", "of hands"]],
      kidneys: [["We're full.", "Both of us"], ["Four hands.", "One tray"], ["Nobody move"]]
    },
    // now and then, about something filed
    filed: {
      liver: [["More grease"], ["That's lard"], ["Lovely.", "Again"], ["Fine"], ["It's dripping"], ["I've seen", "worse"],
              ["Fried.", "Obviously"], ["That'll need", "a mop"], ["I had plans"], ["Same as", "yesterday"], ["In triplicate"]],
      pancreas: [["More sugar"], ["Last nerve"], ["Sugar all", "the way down"]],
      kidneys: [["Salt again"], ["We'll split it"], ["We filter.", "No miracles"], ["Half each"], ["One stamps.", "One files"],
                ["Some water.", "Please"], ["Is it snowing"], ["Twice the work.", "One wage"]]
    },
    leaf: {
      liver: [["It's green"], ["Who ordered", "this"], ["There's no form", "for this"]],
      pancreas: [["What is", "this"], ["Is it food"], ["Filed under", "other"]],
      kidneys: [["We've read", "about these"], ["Is it lost"], ["It's a leaf.", "Probably"]]
    },
    // the Pancreas, about the Kidneys' empty chairs
    closed: ["Back at", "lunch"],
    // clocking on: who speaks up at the start of each meal
    shift: [null, { who: "kidneys", lines: ["We're back.", "Both of us"] }, { who: "liver", lines: ["I finished", "at five"] },
            { who: "liver", lines: ["Where are", "the stickers"] }],
    // the Heart, as the pipes pass a fifth, half and three quarters full
    heart: { fine: ["Pipes are", "fine"], big: ["Getting the", "big plunger"], bad: ["Pipes are", "not fine"],
             spill: [["Who did", "that"], ["I saw", "that"]], done: ["That's", "me done"] },
    // The board. It only ever wants to sell you more
    hello: [["Morning. Go large", "Hello. Any sides", "Hash brown with that"], ["Make it a meal", "The usual", "Go large for 30p"],
            ["Any sides with that", "Free refills tonight", "Go large for 30p"], ["We never close", "Still open", "Last orders. Not really"]],
    deal: ["Make it a meal", "Meal deal", "Buy one, get three", "That's a meal now"],
    refill: ["Free refill", "And again", "Refill. It's free"],
    idle: ["Any sides", "Dessert", "Go large", "Anything else", "Large for 30p more", "Try our new bucket", "Sauce", "Extra cheese",
           "Extra extra cheese", "Is that a yes", "I heard yes", "Say when. Or don't", "We did a salad once", "Shake machine's down",
           "Bigger. Same price", "Cheese is a side", "Drinks count as food", "Drive round please"],
    bye: ["See you at lunch", "See you at dinner", "See you at 23:45", "Kitchen's closed"],
    dark: ["We do delivery", "Midnight snack", "See you at 07:30"],
    off: ["Anything else", "Is that everything", "Enjoy your meal"]
  };
  // The lines with recordings (voice/, DESIGN.md section 9). Everyone else,
  // and every other line, mumbles (mumble()). Only list a line here with its
  // file: one that isn't there is a failed request on the live page. The rest
  // are written down in the project's notes, to record later.
  var RECORDED = {
    pancreas: ["More sugar", "Last nerve", "Sugar all the way down", "What is this", "Is it food", "Filed under other",
               "We're full", "Take a number", "Tray's full", "One pair of hands", "Back at lunch"],
    heart: ["Pipes are fine", "Getting the big plunger", "Pipes are not fine", "Who did that", "I saw that", "That's me done"]
  };

  var LOOKS = {
    liver: { id: "liver", shirt: "paper", hat: "visor", tie: true },
    intern: { id: "intern", shirt: "paper", hat: "slipped", tie: true },
    pancreas: { id: "pancreas", shirt: "accent", dots: true, hat: "bob", glasses: true, chain: true, cardigan: true },
    kidneys: { id: "kidneys", shirt: "paper", hat: "bowl", bow: true },
    heart: { id: "heart", shirt: "paper", hat: "flatcap", tache: true, overalls: true }
  };
  var DESKS = ["liver", "pancreas", "kidneys"];
  var DEPT = { liver: "grease", pancreas: "sugar", kidneys: "salt" };
  var NAMES = { liver: "Liver", pancreas: "Pancreas", kidneys: "Kidneys" };
  var KEYS = { liver: "Left", pancreas: "Right", kidneys: "Down" };

  var shell = null, T = null, ctx = null;
  var W = 1, H = 1, DPR = 1, U = 1, WW = 100, WH = 100;
  var L = null;
  var run = null, G = null, hudEls = null;
  var prev = {};
  var briefed = -1;
  var anim = 0;              // a clock for wobbles, always running
  var pointerMode = "keys";
  var hover = null;
  var mouse = { x: 0, y: 0, on: false };
  var swipe = null;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, f) { return a + (b - a) * clamp(f, 0, 1); }
  function fmt(n) { return Math.round(n).toLocaleString("en-GB"); }
  function info() { return STAGES[run.stage]; }
  function touching() { return root.classList.contains("kit-touching"); }
  // The Flush button stands in for the hatch on a phone. On a tablet the
  // hatch is the bigger of the two, and it's a tap away like the desks are
  function padsOn() { return touching() && !N.flags.clip && Math.min(W, H) < 600; }
  function pick(list, rnd) { return list[Math.floor((rnd || Math.random)() * list.length)]; }
  // One off a shuffled pile: nothing comes round again until the rest have
  var piles = {};
  function deal(name, list) {
    var p = piles[name] = piles[name] || { left: [], last: -1 };
    if (!p.left.length) {
      p.left = list.map(function (_, i) { return i; });
      for (var i = p.left.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)), t = p.left[i];
        p.left[i] = p.left[j]; p.left[j] = t;
      }
      // a new pile never starts with the line that ended the old one
      if (p.left.length > 1 && p.left[p.left.length - 1] === p.last) p.left.unshift(p.left.pop());
    }
    p.last = p.left.pop();
    return list[p.last];
  }
  function ease(t) { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); }
  function clockText(mins) {
    mins = Math.floor(mins) % (24 * 60);
    var h = Math.floor(mins / 60), m = mins % 60;
    return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
  }
  function px(n) { return n / U; }       // CSS pixels to world units
  function fit(n) { return Math.max(n, px(12)); }   // text: never under 12 CSS pixels
  function hits(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

  // ---------------------------------------------------------------------------
  // The round
  // ---------------------------------------------------------------------------
  function dayNumber() {
    if (shell.daily) return new Date().getDate();
    return 1 + (shell.seed % 30);
  }

  function reset(sh) {
    shell = sh;
    T = sh.tokens;
    run = {
      stage: DEBUG && params.get("stage") ? clamp(parseInt(params.get("stage"), 10) || 0, 0, LAST) : 0,
      day: dayNumber(),
      score: 0, filed: 0, spills: 0, wrong: 0, swallowed: 0, flushed: 0, leaves: 0,
      streak: 0, bestStreak: 0, peak: 0, taken: [],
      mods: { score: 1, rate: 1, cap: 0, deals: 1, drain: 1, flush: 1, refillAll: false,
              speed: { liver: 1, pancreas: 1, kidneys: 1 }, mix: { grease: 1, sugar: 1, salt: 1 } },
      signedOff: false, done: false, hints: 0,
      pipesCarry: 0
    };
    briefed = -1;
    prev = {};
    startStage();
    if (!hudEls) buildHud();
    paintHud();
  }

  function startStage() {
    var st = info();
    var carry = run.pipesCarry;
    G = {
      phase: "play",
      clock: 0,
      spawnWait: 0.6,
      dealWait: st.deal ? st.deal * 0.6 : 0,
      // the food, and the meal deals, each from their own seeded stream, so
      // today's run serves the same food whatever anyone does with it
      rnd: N.seeded(shell.seed + 101 * (run.stage + 1)),
      dealRnd: N.seeded(shell.seed + 7919 * (run.stage + 1)),
      queue: [],
      plate: null,
      flying: [],
      fx: [],
      blobs: [],
      desks: {},
      pipes: clamp(carry, 0, 80),
      pipesStart: 0,
      flushWait: 0,
      flushSpin: 0,
      stageWrong: 0, stageSpills: 0, stageFiled: 0,
      speaker: { say: null, t: 0, secs: 0, idle: 5, hello: false },
      stamped: -9,                  // when a stamp last landed on the board
      dark: 0, awake: false,        // the lights, at the end of the day
      intro: run.stage === 0 ? 0 : INTRO.length,
      age: 0,                       // seconds of play, the opening few items included
      bubble: null, pending: null,  // who's saying what, and who's waiting to
      heart: { poke: 0 },
      intakeOpen: 0,
      endT: 0,
      auto: { think: 0, item: null },
      hint: { flush: 0 },
      ring: null,
      marks: [],
      pill: null,
      verdict: null,
      taught: run.taught || { liver: false, pancreas: false, kidneys: false, leaf: false, flush: false, full: false },
      nextId: 1,
      shake: 0,
      alarmT: 0
    };
    run.taught = G.taught;
    DESKS.forEach(function (id) {
      G.desks[id] = { id: id, tray: [], proc: 0, stampK: 0, mood: "idle", moodT: 0, flash: 0, wobble: 0,
                      open: id !== "kidneys" || !!st.kidneys };
    });
    hushAll();
    setFlushPad();
  }

  function cap() { return CAP + run.mods.cap; }
  function deskFor(kind) {
    for (var i = 0; i < DESKS.length; i++) if (DEPT[DESKS[i]] === kind) return DESKS[i];
    return null;
  }

  // ---------------------------------------------------------------------------
  // Food arriving. Everything is drawn from the meal's own seeded random, so
  // today's run serves the same food in the same order for everyone (until
  // the choices between meals change the mix).
  // ---------------------------------------------------------------------------
  function makeItem(food, opts) {
    var f = FOODS[food];
    opts = opts || {};
    // side: which side of the chute it comes down, left and right in turn
    G.side = -(G.side || 1);
    return { id: G.nextId++, food: food, kinds: f.kinds.slice(), step: 0, bare: !!opts.bare, refill: !!opts.refill,
             isRefill: !!opts.isRefill, side: G.side, y: L ? L.chuteTop - 4 : 0, drop: 0, bounce: 0, big: !!f.big };
  }

  function rollFood() {
    var st = info(), r = G.rnd, m = run.mods.mix;
    if (r() < st.leaf) return "lettuce";
    if (st.big && r() < st.big) return pick(["quadruple", "loaded", "bucket"], r);
    var w = { grease: st.mix.grease * m.grease, sugar: st.mix.sugar * m.sugar, salt: st.mix.salt * m.salt };
    var total = w.grease + w.sugar + w.salt, x = r() * total, kind = "grease";
    if (x < w.grease) kind = "grease";
    else if (x < w.grease + w.sugar) kind = "sugar";
    else kind = "salt";
    var list = BY_KIND[kind];
    if (st.foods) list = list.filter(function (f) { return st.foods.indexOf(f) >= 0; });
    return pick(list, r);
  }

  function arrive(item) {
    G.intakeOpen = 1;
    sfx.arrive();
    if (!G.plate && !G.queue.length) { toPlate(item); return; }
    G.queue.push(item);
    if (G.queue.length > QUEUE_MAX) {
      // the chute's full: whatever's on the plate goes down whole
      if (G.plate) swallow();
      else toPlate(G.queue.shift());
    }
  }

  function spawn() {
    var st = info(), r = G.rnd;
    var food = rollFood();
    var bare = !!st.bare && !FOODS[food].big && food !== "lettuce" && r() < st.bare;
    var refill = !!st.refill && FOODS[food].drink && (run.mods.refillAll || r() < 0.55);
    arrive(makeItem(food, { bare: bare, refill: refill }));
    G.spawnWait = st.gap / run.mods.rate * (0.75 + r() * 0.5);
  }

  function mealDeal() {
    var r = G.dealRnd, st = info();
    // a combo (a burger, fries and a drink), or three of one thing
    var foods;
    if (r() < 0.45) foods = [pick(BY_KIND.grease, r), pick(BY_KIND.salt, r), pick(["cola", "shake"], r)];
    else {
      var kind = pick(st.kidneys ? ["grease", "sugar", "salt"] : ["grease", "sugar"], r);
      foods = [pick(BY_KIND[kind], r), pick(BY_KIND[kind], r), pick(BY_KIND[kind], r)];
    }
    foods.forEach(function (f, i) {
      var bare = !!st.bare && r() < st.bare * 0.6;
      var refill = !!st.refill && FOODS[f].drink && (run.mods.refillAll || r() < 0.55);
      var it = makeItem(f, { bare: bare, refill: refill });
      it.deal = true;
      it.y -= i * 6;
      arrive(it);
    });
    speak(deal("deal", SAY.deal), NEWS);
    G.spawnWait = Math.max(G.spawnWait, info().gap * 0.9);
  }

  function toPlate(item) {
    item.drop = 0;
    // it falls from wherever it was in the chute, in about the same time
    // whatever the shape of the screen
    item.from = Math.max(item.y, L.chuteTop + 2);
    item.fall = 0.07 + 0.16 * clamp((L.food.y - item.from) / (L.food.y - L.chuteTop), 0, 1);
    G.plate = item;
    G.auto.item = null;
  }

  function nextOnPlate() {
    G.plate = null;
    if (G.queue.length) toPlate(G.queue.shift());
  }

  // ---------------------------------------------------------------------------
  // Sorting
  // ---------------------------------------------------------------------------
  function send(id) {
    if (!G || G.phase !== "play" || shell.state() !== "playing") return;
    var d = G.desks[id], it = G.plate;
    if (!it) { sfx.nope(); return; }
    // the "Full: wait" ring has been seen once it's acted on, either way
    if (G.ring && G.ring.full) G.taught.full = true;
    if (!d.open) {
      say("pancreas", SAY.closed, NEWS);
      d.wobble = 1;
      sfx.nope();
      call("Back at lunch", "routine");
      return;
    }
    var need = it.kinds[it.step];
    var leaf = need === "leaf";
    // a big one wears two stickers, and either can go first
    var other = it.kinds.indexOf(DEPT[id], it.step + 1);
    if (!leaf && DEPT[id] !== need && other > 0) {
      it.kinds[other] = need;
      it.kinds[it.step] = need = DEPT[id];
    }
    if (!leaf && DEPT[id] !== need) {
      // wrong desk: thrown back
      G.stageWrong++;
      run.wrong++;
      breakStreak();
      clog(CLOG.wrong, d);
      it.bounce = 1;
      it.bounceDir = id === "liver" ? -1 : id === "pancreas" ? 1 : 0;
      d.flash = 1;
      // they say what you gave them, so the wrong move is its own joke
      var what = FOODS[it.food].name;
      var did = it.kinds.slice(0, it.step).indexOf(DEPT[id]) >= 0;
      mood(d, "shout", 0.9);
      sfx.wrong();
      call("Not my department");
      say(id, [what.charAt(0).toUpperCase() + what.slice(1) + "?", did ? WRONG.half[id] : WRONG[id][it.food] || "Not ours"], MUST);
      judge(false, L.food.x, L.food.y);
      pill("Wrong desk: pipes +" + CLOG.wrong + "%");
      // and the right desk gets its ring back, three times a round at most
      var right = deskFor(need);
      if (right && run.hints < 3) { run.hints++; G.taught[right] = false; }
      return;
    }
    var full = d.tray.length + countFlying(id) >= cap();
    // right: a tick on the plate, and while it's being taught the edge flashes too
    var learning = (leaf ? !G.taught.leaf : !G.taught[id]) || (run.stage === 0 && G.stageFiled < INTRO.length);
    if (!full) judge(true, L.food.x, L.food.y, !learning);
    if (leaf) G.taught.leaf = true;
    else G.taught[id] = true;
    var piece = it;
    if (it.kinds.length > 1 && it.step < it.kinds.length - 1) {
      // a big one: half of it goes, the rest stays on the plate
      piece = { id: G.nextId++, food: it.food, kinds: [need], step: 0, half: true };
      it.step++;
      it.bounce = 0.6;
      it.bounceDir = 0;
      it.chomp = 1;
    } else {
      nextOnPlate();
    }
    G.flying.push({ item: piece, to: id, t: 0, spill: full, x0: L.food.x, y0: L.food.y });
    sfx.send();
    if (full) {
      // it goes, but there's nowhere to put it
      G.stageSpills++;
      run.spills++;
      breakStreak();
      return;
    }
    G.stageFiled++;
    run.filed++;
    tell("meal", "Four meals to bed");
    if (leaf) {
      run.leaves++;
      score(25);
      say(id, deal("leaf-" + id, SAY.leaf[id]), NEWS);
      mood(d, "shock", 1);
      call("Lettuce: unrecognised");
    } else {
      score(10);
      run.streak++;
      run.bestStreak = Math.max(run.bestStreak, run.streak);
      if (run.streak === 10 || run.streak === 20 || run.streak === 30) { call("Streak x" + mult()); sfx.streak(); }
      if (Math.random() < 0.25) say(id, null, CHAT);
    }
    if (it.refill && !it.isRefill && piece === it) {
      // free refill: it comes back
      var again = makeItem(it.food, { isRefill: true, bare: it.bare });
      again.y = L.chuteTop - 4;
      G.queue.unshift(again);
      if (G.queue.length === 1 && !G.plate) toPlate(G.queue.shift());
      speak(deal("refill", SAY.refill), NEWS);
    }
  }

  function countFlying(id) {
    var n = 0;
    G.flying.forEach(function (f) { if (f.to === id && !f.spill) n++; });
    return n;
  }

  function flush() {
    if (!G || G.phase !== "play" || shell.state() !== "playing") return;
    if (!info().flush) return;
    if (!G.plate) { sfx.nope(); return; }
    if (G.flushWait > 0) {
      sfx.nope();
      G.hint.flush = 1.2;
      return;
    }
    var it = G.plate;
    G.flying.push({ item: it, to: "hatch", t: 0, x0: L.food.x, y0: L.food.y });
    nextOnPlate();
    G.flushWait = FLUSH_WAIT * run.mods.flush;
    run.flushed++;
    sfx.flush();
    call("Flushed", "routine");
  }

  function swallow() {
    var it = G.plate;
    if (!it) return;
    G.flying.push({ item: it, to: "pipes", t: 0, x0: L.food.x, y0: L.food.y });
    run.swallowed++;
    G.stageSpills++;
    breakStreak();
    nextOnPlate();
    sfx.gulp();
    call("Swallowed whole");
  }

  function clog(n, from) {
    var was = G.pipes;
    G.pipes += n;
    tell("pipes", "Full: signed off");
    run.peak = Math.max(run.peak, G.pipes);
    G.blobs.push({ t: 0, x: from ? L[from.id].tray.x : L.plate.x, y: from ? L[from.id].tray.y : L.plate.y, n: n });
    // the Heart keeps you posted, as they pass a fifth, a half and three quarters
    if (G.pipes >= 100) return;
    [[75, "bad"], [50, "big"], [20, "fine"]].some(function (level) {
      if (was >= level[0] || G.pipes < level[0]) return false;
      later("heart", SAY.heart[level[1]]);
      return true;
    });
  }

  function score(n) { run.score += Math.round(n * mult() * run.mods.score); }
  function mult() { return Math.min(4, 1 + Math.floor(run.streak / 10)); }
  function breakStreak() {
    if (run.streak >= 10) call("Streak: over", "routine");
    run.streak = 0;
  }

  function mood(d, m, secs) { d.mood = m; d.moodT = secs || 0.8; }

  // ---------------------------------------------------------------------------
  // Who talks when. One voice at a time, and people finish:
  //   MUST  what you've just done (the wrong desk, a spill) and the Heart's
  //         warnings. Said at once, over anything
  //   NEWS  a meal deal, a refill, lettuce. Cuts in on chat, not on MUST
  //   CHAT  remarks and the board's selling. Only once it's been quiet a bit
  // A clerk's words are in a bubble by them, one bubble at a time. The board
  // has its own place for words, so they go up whatever else is being said,
  // but it's only heard when nobody else is talking.
  // ---------------------------------------------------------------------------
  var CHAT = 0, NEWS = 1, MUST = 2;
  var QUIET = 2.2;
  var voice = { until: -9, rank: CHAT };
  // How long a line takes to read, the once
  function readTime(text) { return 0.9 + text.length * 0.045; }
  function hushAll() {
    N.sound.hush();
    hushMumble();
    voice.until = anim;
  }
  // Out loud: the recording, or a mumble. Returns how long it takes, 0 if it
  // isn't heard.
  function aloud(who, text, rank) {
    if (anim < voice.until) {
      if (rank < MUST && (rank <= voice.rank || who === "board" && voice.who !== who)) return 0;
      hushAll();
    }
    var takes = N.sound.speak(who, text) || mumble(who, text);
    // with the sound off they still take turns
    voice.until = anim + (takes || readTime(text) * 0.6);
    voice.rank = rank;
    voice.who = who;
    return takes;
  }
  function say(who, lines, rank) {
    if (N.flags.clip && rank === CHAT) rank = NEWS;
    if (rank === CHAT && (G.bubble || G.speaker.say || anim < voice.until + QUIET)) return;
    if (rank === NEWS && G.bubble && G.bubble.rank === MUST) return;
    lines = lines || deal("filed-" + who, SAY.filed[who]);
    var text = lines.join(" "), takes = aloud(who, text, rank);
    G.bubble = { who: who, lines: lines, rank: rank, t: 0, secs: Math.max(readTime(text), takes + 0.35), talk: takes || readTime(text) * 0.6 };
  }
  // The Heart waits for whoever's talking, a few seconds at most
  function later(who, lines) { G.pending = { who: who, lines: lines, t: 0 }; }
  function speak(text, rank) {
    if (rank === CHAT && (G.bubble || G.speaker.say || anim < voice.until + QUIET * 0.5)) return;
    var takes = aloud("board", text, rank), sp = G.speaker;
    sp.say = text;
    sp.t = 0;
    // one that's too long for the board has to run past as well
    sp.secs = Math.max(readTime(text), takes + 0.3, ctx ? 1.5 + A.boardRun(ctx, L.board.w, L.board.h, text) : 0);
    sp.idle = 5 + Math.random() * 4;
  }
  function saying(who) { var b = G.bubble; return b && b.who === who && b.t < b.talk; }

  // In-game stamps: at most one at a time; routine ones not too often
  var lastCall = 0;
  function call(text, routine) {
    var now = Date.now();
    if (routine && now - lastCall < 1600) return;
    lastCall = now;
    G.stamped = anim;
    shell.callout(text);
  }

  // ---------------------------------------------------------------------------
  // Every frame
  // ---------------------------------------------------------------------------
  function update(dt, input) {
    anim += dt;
    if (!run || !G || !L) return;
    relayout();
    animate(dt);
    if (shell.state() !== "playing") { prev = {}; return; }

    if (G.phase === "play") play(dt, input);
    else {
      var was = G.endT;
      G.endT += dt;
      if (G.phase === "clear") {
        // nobody turns the lights off on somebody talking
        if (G.endT > 1.1 && (run.stage < LAST || anim > voice.until || G.endT > 2.8)) stageDone();
      } else if (G.phase === "bed") toBed(was, input);
      else if (G.phase === "off") {
        // signed off, and the board hasn't noticed
        if (was <= 1 && G.endT > 1) speak(deal("off", SAY.off), NEWS);
        if (G.endT > 1.6) end();
      }
    }
    paintHud();
  }

  function play(dt, input) {
    var st = info();
    // breakfast's first few come one at a time, and its clock waits for them
    var intro = G.intro < INTRO.length;
    if (!intro) G.clock += dt;
    G.age += dt;
    if (!G.speaker.hello && G.age > 0.45) {
      // the board says hello, and then somebody clocks on
      G.speaker.hello = true;
      speak(deal("hello" + run.stage, SAY.hello[run.stage]), NEWS);
      var on = SAY.shift[run.stage];
      if (on) later(on.who, on.lines);
    }

    // controls: a fresh press only
    var auto = AUTOPILOT ? autopilot(dt) : null;
    var press = function (k) { var on = !!input[k]; var was = prev[k]; prev[k] = on; return on && !was; };
    var pl = press("left"), pr = press("right"), pd = press("down"), pu = press("up"), pa = press("action"), pf = press("flush");
    if (!AUTOPILOT) {
      if (pl || pr || pd || pu || pa) { if (pointerMode !== "keys") pointerMode = "keys"; }
      if (pl) send("liver");
      else if (pr) send("pancreas");
      else if (pd) send("kidneys");
      if (pu || pa || pf) flush();
    } else if (auto) {
      if (auto === "flush") flush();
      else send(auto);
    }

    // arrivals
    if (intro) {
      // the next one once the plate's clear and any ring has had its moment
      if (!G.plate && !G.queue.length && !G.flying.length && !(tag && anim - tag.born < 1)) {
        G.spawnWait -= dt;
        if (G.spawnWait <= 0) {
          arrive(makeItem(INTRO[G.intro++]));
          G.spawnWait = 0.45;
        }
      }
    } else if (G.clock < st.time) {
      G.spawnWait -= dt;
      // nothing left to sort, and the pipes are coping: the next one's sent
      // straight down
      if (!G.plate && !G.queue.length && G.pipes < COPING) G.spawnWait = Math.min(G.spawnWait, st.soon);
      if (G.spawnWait <= 0) spawn();
      if (st.deal) {
        G.dealWait -= dt;
        if (G.dealWait <= 0) {
          G.dealWait = st.deal / run.mods.deals * (0.85 + G.dealRnd() * 0.3);
          if (G.clock < st.time - 2) mealDeal();
        }
      }
    }

    // the desks stamp things through
    DESKS.forEach(function (id) {
      var d = G.desks[id];
      if (!d.tray.length) { d.proc = 0; return; }
      d.proc += dt * RATE * st.tired * run.mods.speed[id];
      if (d.proc >= 1) {
        d.proc -= 1;
        d.tray.shift();
        d.stampK = 1;
        sfx.stamp(id);
      }
    });

    // the pipes drain
    G.pipes = Math.max(0, G.pipes - DRAIN * run.mods.drain * dt);
    if (G.flushWait > 0) {
      var was = G.flushWait;
      G.flushWait = Math.max(0, G.flushWait - dt);
      if (was > 0 && G.flushWait === 0) sfx.ready();
    }
    setFlushPad();

    // the board, selling, every so often
    G.speaker.idle -= dt;
    if (G.speaker.idle <= 0 && !intro && G.clock < st.time) {
      G.speaker.idle = 1;
      speak(deal("idle", SAY.idle), CHAT);
    }

    // the alarm, when the pipes are high
    if (G.pipes > 75) {
      G.alarmT -= dt;
      if (G.alarmT <= 0) { G.alarmT = 0.9; sfx.alarm(); }
    }

    teach();

    if (G.pipes >= 100) { signOff(); return; }

    // the meal's over when the food's stopped and everything's sorted
    if (G.clock >= st.time && !G.plate && !G.queue.length && !G.flying.length) {
      G.phase = "clear";
      G.endT = 0;
      G.pending = null;          // too late to start: the next screen has its own voice
      speak(SAY.bye[run.stage], NEWS);
      sfx.bell();
    }
  }

  // Animations that run whatever the state: flights, bounces, faces
  function animate(dt) {
    G.flying = G.flying.filter(function (f) {
      f.t += dt / (f.to === "pipes" ? 0.5 : f.to === "hatch" ? 0.34 : 0.22);
      if (f.t < 1) return true;
      land(f);
      return false;
    });
    G.fx = G.fx.filter(function (e) { e.t += dt / e.dur; return e.t < 1; });
    G.blobs = G.blobs.filter(function (b) { b.t += dt / 0.9; return b.t < 1; });
    if (G.plate) {
      var p = G.plate;
      p.drop = Math.min(1, p.drop + dt / (p.fall || 0.2));
      if (p.bounce > 0) p.bounce = Math.max(0, p.bounce - dt * 3);
      if (p.chomp > 0) p.chomp = Math.max(0, p.chomp - dt * 4);
    }
    // the pile in the chute drops as the next one goes
    G.queue.forEach(function (it, i) {
      var target = L.slot(i);
      it.y = it.y < target ? Math.min(target, it.y + dt * (L.chuteBottom - L.chuteTop) / 0.35) : target;
    });
    G.intakeOpen = Math.max(0, G.intakeOpen - dt * 3);
    G.flushSpin += dt * (G.flushWait > 0 ? 1 : 3);
    DESKS.forEach(function (id) {
      var d = G.desks[id];
      d.stampK = Math.max(0, d.stampK - dt * 5);
      d.flash = Math.max(0, d.flash - dt * 2.5);
      d.wobble = Math.max(0, d.wobble - dt * 3);
      if (d.moodT > 0) { d.moodT -= dt; if (d.moodT <= 0) d.mood = "idle"; }
    });
    var sp = G.speaker, b = G.bubble, w = G.pending;
    if (sp.say && (sp.t += dt) > sp.secs) sp.say = null;
    if (b && (b.t += dt) > b.secs) G.bubble = null;
    if (w) {
      w.t += dt;
      if (!G.bubble && anim >= voice.until && !(G.ring && G.ring.what === w.who)) { G.pending = null; say(w.who, w.lines, MUST); }
      else if (w.t > 3.5) G.pending = null;
    }
    G.heart.poke = Math.max(0, G.heart.poke - dt * 2);
    G.shake = Math.max(0, G.shake - dt * 3);
    G.hint.flush = Math.max(0, G.hint.flush - dt);
    G.marks = G.marks.filter(function (m) { m.t += dt; return m.t < 0.5; });
    if (G.pill) { G.pill.t += dt; if (G.pill.t > 1.3) G.pill = null; }
    if (G.verdict) { G.verdict.t += dt; if (G.verdict.t > 0.5) G.verdict = null; }
  }

  function land(f) {
    if (f.to === "hatch") {
      G.fx.push({ kind: "puff", x: L.hatch.x, y: L.hatch.y, t: 0, dur: 0.6 });
      return;
    }
    if (f.to === "pipes") {
      clog(CLOG.swallow, null);
      judge(false);
      pill("Chute full: pipes +" + CLOG.swallow + "%");
      G.fx.push({ kind: "splat", x: L.gauge.x, y: L.gauge.y + L.gauge.h * 0.3, t: 0, dur: 0.6 });
      G.heart.poke = 1;
      if (!G.pending) later("heart", deal("heart", SAY.heart.spill));
      G.shake = Math.max(G.shake, 0.6);
      return;
    }
    var d = G.desks[f.to];
    if (f.spill || d.tray.length >= cap()) {
      clog(CLOG.spill, d);
      d.flash = 1;
      mood(d, "sweat", 1.2);
      G.fx.push({ kind: "splat", x: L[f.to].tray.x, y: L[f.to].tray.y - 2, t: 0, dur: 0.7 });
      G.shake = Math.max(G.shake, 0.8);
      sfx.spill();
      call("Overflow");
      say(f.to, deal("full-" + f.to, SAY.full[f.to]), MUST);
      judge(false);
      pill("Tray full: pipes +" + CLOG.spill + "%");
      if (!f.spill) { G.stageSpills++; run.spills++; G.stageFiled--; run.filed--; breakStreak(); }
      return;
    }
    d.tray.push(f.item);
    sfx.land();
  }

  // The pointer: a dashed ring round the one thing to do right now, with the
  // move's name on it, until you've shown you know
  function teach() {
    var was = G.ring;
    ring();
    // "Full: wait" is learnt once it's been up a moment and then gone (they
    // waited), or acted on (send() marks it)
    if (G.ring && G.ring.full) G.ring.since = was && was.full ? was.since : anim;
    else if (was && was.full && anim - was.since > 1.2) G.taught.full = true;
  }
  function ring() {
    G.ring = null;
    var it = G.plate;
    if (run.flushed) G.taught.flush = true;
    if (!it || it.drop < 1 || it.bounce > 0.3) return;
    var need = it.kinds[it.step];
    var id = need === "leaf" ? null : deskFor(need);
    var keys = pointerMode === "keys" && !touching();
    // on keys the word keeps its rule and adds the key: "Match the sticker: Left"
    if (need === "leaf" && !G.taught.leaf) {
      var to = it.leafTo = it.leafTo || leafDesk();
      G.ring = { what: to, word: keys ? "Any desk: " + KEYS[to] : "Any desk" };
    } else if (id && G.desks[id].open && !G.taught[id]) {
      G.ring = { what: id, word: keys ? MOVE + ": " + KEYS[id] : MOVE };
    } else if (info().flush && !G.taught.flush && G.flushWait === 0 && id && G.desks[id].tray.length + countFlying(id) >= cap()) {
      // the first time Flush would save a spill: that desk's tray is full
      G.ring = { what: "hatch", word: keys ? "Flush: Space" : "Full: flush" };
    } else if (!G.taught.full && id && G.desks[id].open && G.desks[id].tray.length + countFlying(id) >= cap() &&
               !(info().flush && G.flushWait === 0)) {
      // the first full in-tray that's in the way: sending now spills, which
      // costs more than a wrong desk, so say what to do instead
      G.ring = { what: id, word: "Full: wait", full: true };
    } else if (G.hint.flush > 0) {
      G.ring = { what: "hatch", word: "Recharging" };
    }
  }

  // ---------------------------------------------------------------------------
  // The autopilot, for ?autopilot and ?clip. It waits a human reaction time
  // after each new item, sends it to the right desk, and when that desk is
  // full it flushes if it can, waits if the chute has room, and spills if not.
  // ---------------------------------------------------------------------------
  function autopilot(dt) {
    var it = G.plate;
    if (!it || it.drop < 1) return null;
    var a = G.auto;
    var key = it.id + ":" + it.step + ":" + (it.bounce > 0 ? "b" : "");
    if (a.item !== key) {
      a.item = key;
      var base = SKILL || (N.flags.clip ? 0.42 : 0.3);
      a.think = base * (0.8 + Math.random() * 0.4) + (it.bare ? base * 0.4 : 0);
      a.wait = 0;
    }
    a.think -= dt;
    if (a.think > 0) return null;
    var need = it.kinds[it.step];
    var id = need === "leaf" ? leafDesk() : deskFor(need);
    // a slow player gets the odd one wrong, mostly when the sticker's off
    if (SKILL && SKILL > 0.4 && !a.erred) {
      a.erred = true;
      if (Math.random() < (it.bare ? 0.18 : 0.04) * SKILL / 0.45) {
        var open = DESKS.filter(function (k) { return k !== id && G.desks[k].open; });
        if (open.length) return pick(open);
      }
    }
    var d = G.desks[id];
    if (d.tray.length + countFlying(id) >= cap()) {
      if (info().flush && G.flushWait === 0) { a.erred = false; return "flush"; }
      a.wait += dt;
      if (G.queue.length < QUEUE_MAX - 1 && a.wait < 3) return null;
    }
    a.erred = false;
    return id;
  }
  function leafDesk() {
    var best = null;
    DESKS.forEach(function (id) {
      var d = G.desks[id];
      if (!d.open) return;
      if (!best || d.tray.length < G.desks[best].tray.length) best = id;
    });
    return best || "liver";
  }

  // ---------------------------------------------------------------------------
  // Between meals, and the end of the day
  // ---------------------------------------------------------------------------
  function stageDone() {
    var st = info();
    G.phase = "done";
    var left = Math.max(0, 100 - G.pipes);
    var bonus = Math.round(left * 0.5 * (run.stage + 1));
    var clean = G.stageWrong + G.stageSpills === 0 ? 100 : 0;
    run.score += bonus + clean;
    paintHud();
    if (run.stage === LAST) { goToBed(); return; }
    var offers = offer();
    var next = run.stage + 1;
    var bad = G.stageWrong + G.stageSpills;
    var stamp = bad === 0 ? "Approved" : bad <= 3 ? "Pending review" : "Not approved";
    var stats = [
      { label: "Filed", value: String(G.stageFiled) },
      { label: "Gone wrong", value: String(bad) },
      { label: "Pipes", value: Math.round(G.pipes) + "% full" },
      { label: clean ? "Clean meal" : "Pipe bonus", value: "+" + fmt(bonus + clean) },
      { label: "Score", value: fmt(run.score) }
    ];
    var carry = G.pipes;
    shell.interlude({
      stamp: stamp,
      tilt: stamp === "Approved" ? -5 : 4,
      heading: st.name + " is done.",
      line: st.clear,
      stats: stats,
      ask: STAGES[next].name + " is at " + clockText(STAGES[next].at) + ". Would you like to go large?",
      choices: offers.map(function (o) { return { label: o.label, detail: o.detail }; })
    }).then(function (i) {
      var o = offers[i] || offers[0];
      var g = { pipesStart: 0 };
      if (o) { run.taken.push(o.id); o.apply(run.mods, g); }
      run.pipesCarry = Math.max(0, carry - REST + g.pipesStart);
      run.stage = next;
      startStage();
      paintHud();
      shell.next();
    });
  }

  // Three answers you haven't given yet, all of them yes, from the run's seed
  function offer() {
    var rnd = N.seeded(shell.seed + 7000 + 1000 * run.stage);
    var next = run.stage + 1;
    var pool = OFFERS.filter(function (o) { return run.taken.indexOf(o.id) < 0 && o.id !== "yes" && (!o.from || next >= o.from); });
    var out = [];
    while (out.length < 2 && pool.length) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    // there's always a plain yes
    out.push(OFFERS[OFFERS.length - 1]);
    return out;
  }

  function signOff() {
    G.phase = "off";
    G.endT = 0;
    run.signedOff = true;
    G.pipes = 100;
    G.pending = null;
    sfx.signedOff();
    say("heart", SAY.heart.done, MUST);
    DESKS.forEach(function (id) { mood(G.desks[id], "shock", 3); });
    G.shake = 1;
  }

  // You made it. Everyone's asleep before the lights are off, and then the
  // board has one more go. The results wait for it, or for a tap or a key.
  function goToBed() {
    run.score += 250;
    run.done = true;
    G.phase = "bed";
    G.endT = 0;
    G.pending = null;
    prev = { left: true, right: true, up: true, down: true, action: true, flush: true };
    paintHud();
  }
  function toBed(was, input) {
    var t = G.endT, skip = false;
    ["left", "right", "up", "down", "action", "flush"].forEach(function (k) {
      if (input[k] && !prev[k]) skip = true;
      prev[k] = !!input[k];
    });
    function at(when) { return was <= when && t > when; }
    if (at(0.35)) {
      G.dark = 1;
      setFlushPad();
      G.bubble = null;
      G.speaker.say = null;
      hushAll();
      sfx.lights();
    }
    if (at(1.5)) {
      G.awake = true;
      speak(deal("dark", SAY.dark), MUST);
    }
    if (skip || t > 3.2) end();
  }

  // What filled the pipes most
  function blame() {
    var by = { wrong: run.wrong * CLOG.wrong, spill: run.spills * CLOG.spill, swallow: run.swallowed * CLOG.swallow };
    return ["wrong", "spill", "swallow"].sort(function (a, b) { return by[b] - by[a]; })[0];
  }

  function end() {
    G.phase = "over";
    var bad = run.spills + run.wrong + run.swallowed;
    var place;
    if (run.done) place = bad <= 4 ? 1 : 2;
    else place = run.stage >= 2 ? 3 : 4;
    var why = blame();
    var note = !run.done ? deal("off-" + why, NOTES.off[why]) : place === 2 ? NOTES.pending[why][0] :
      bad ? deal("approved", NOTES.approved) : deal("clean", NOTES.clean);
    var rec = shell.record(run.score);
    var meal = info().name.charAt(0).toLowerCase() + info().name.slice(1);
    var when = run.stage === LAST ? "in the late one" : "at " + meal;
    var heading = run.done ? "Day " + run.day + " of 30. You made it to bed." : "Day " + run.day + " of 30. Signed off " + when + ".";
    var stats = [
      { label: "Score", value: fmt(run.score) },
      { label: "Filed", value: String(run.filed) },
      { label: "Gone wrong", value: String(bad) },
      { label: "Pipes at worst", value: Math.round(Math.min(100, run.peak)) + "%" },
      { label: rec.isNew ? (shell.daily ? "New best today" : "New best") : (shell.daily ? "Best today" : "Best"),
        value: fmt(rec.best || 0), highlight: rec.isNew }
    ];
    if (shell.daily) stats.unshift({ label: "Run", value: shell.today });
    shell.finish({
      place: place,
      total: 4,
      heading: heading,
      line: note.replace("{n}", numberWord(bad)),
      stats: stats,
      share: "day " + run.day + " of 30, " + fmt(run.score) + " points, " + (run.done ? "made it to bed" : "signed off " + when),
      delay: run.done ? 500 : 1400
    });
  }
  function numberWord(n) {
    var words = ["Nothing", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
    return words[n] || String(n);
  }

  // ---------------------------------------------------------------------------
  // HUD: which meal of four top left, the score top right. The pipes are the
  // gauge by the Heart, and nothing else: one meter, one place. No day, clock
  // or streak in play: "Day 6 of 30" over "Breakfast 1 of 4" read as thirty
  // days to get through, so the day waits for the doctor's note, and the
  // streak says itself in callouts.
  // ---------------------------------------------------------------------------
  function buildHud() {
    shell.hud.innerHTML =
      '<div class="kit-hud-tl">' +
        '<p class="kit-stat kit-stat-stack" data-meals><small data-meal>Breakfast</small><span data-of>1 of 4</span></p>' +
      '</div>' +
      '<div class="kit-hud-tr">' +
        '<p class="kit-stat kit-stat-big" data-score>0</p>' +
      '</div>';
    hudEls = {};
    ["meal", "meals", "of", "score"].forEach(function (k) { hudEls[k] = shell.hud.querySelector("[data-" + k + "]"); });
  }
  function setText(node, text) { if (node && node.textContent !== text) node.textContent = text; }
  function paintHud() {
    if (!hudEls || !run || !G) return;
    var st = info();
    setText(hudEls.meal, st.name);
    setText(hudEls.of, (run.stage + 1) + " of " + STAGES.length);
    setText(hudEls.score, fmt(run.score));
  }

  // The Flush button only shows once there's a hatch, and fills as it recharges
  var flushPad = null;
  function setFlushPad() {
    if (!flushPad) flushPad = root.querySelector('.kit-pad[data-key="flush"]');
    if (!flushPad || !run) return;
    var on = !!info().flush && padsOn() && !(G && G.dark);
    flushPad.style.visibility = on ? "" : "hidden";
    if (on) shell.padFill("flush", G.flushWait > 0 ? 1 - G.flushWait / (FLUSH_WAIT * run.mods.flush) : 1);
  }

  // ---------------------------------------------------------------------------
  // Layout, in world units: 100 across the screen's shorter side. Two shapes:
  //   wide (a laptop, a tablet or a phone on its side): the plate in the
  //     middle, the Liver and the Pancreas either side of it, the Kidneys below
  //   tall (a phone or a tablet held upright): the board, the chute and the
  //     plate down the middle, everything bigger, and the desks below them,
  //     where thumbs are
  // Both are worked out from the bottom up and from the top down, and what's
  // left over goes in the middle.
  // ---------------------------------------------------------------------------
  // The choices you can see: bigger food, a third Kidney, the Liver's intern
  function choices() {
    var m = run ? run.mods : null, large = !!m && m.score > 1, twin = !!m && m.speed.kidneys > 1, intern = !!m && m.speed.liver > 1;
    return { large: large, twin: twin, intern: intern, key: [large, twin, intern].join() };
  }
  function layout() {
    var tall = WH > WW * 1.2, cx = WW / 2, pads = padsOn();
    var top = tall ? Math.max(px(58), 8.5) : Math.max(px(54), 8);
    // how much taller than it needs to be: 0 an iPad, 1 a long phone
    var k = tall ? clamp((WH - top - 130) / 70, 0, 1) : 0;
    var got = choices(), large = got.large ? 1.12 : 1;      // you went large. So did the food
    var o = { tall: tall, pads: pads, got: got.key, top: top, cx: cx, large: large, twins: got.twin ? 3 : 2 };
    var i;

    // the words: bubbles, and the pointer's and the pill's
    o.fs = Math.max(tall ? 4 + 0.6 * k : 3.7, px(13));
    o.fs2 = Math.max(tall ? 3.6 + 0.6 * k : 3.4, px(13));

    // from the bottom: the floor pipe, the Kidneys, their sign
    var kh = tall ? 9.6 + 2.4 * k : 8.2, kw = tall ? 43 : 42, kr = tall ? 7.3 + 0.6 * k : 5.8;
    var kx = tall ? cx + 2 : cx, ky = WH - 4.2 - kh;
    o.kidneys = { x: kx, deskY: ky, w: kw, h: kh, r: kr, heads: [] };
    var kt = kw * 0.3, tx = kx - kw / 2 + kt / 2 + 1.4;
    o.kidneys.tray = { x: tx, y: ky - 0.6, w: kt };
    var first = tx + kt / 2 + kr * 0.92, gap = Math.min(kr * 1.95, (kx + kw / 2 - first - kr * (tall ? 0.6 : 0.3)) / (o.twins - 1));
    for (i = 0; i < o.twins; i++) o.kidneys.heads.push({ x: first + i * gap, y: ky - kr * 1.36, r: kr });
    var ss = tall ? 4.9 + 0.7 * k : 4.4;
    o.kidneys.sign = { x: first + gap * (o.twins - 1) / 2, y: ky - kr * 2.56 - ss * 0.95, s: fit(ss) };
    o.kidneys.sticker = { x: kx + kw * 0.13, y: ky + kh * 0.56, s: tall ? 6.4 + 1.4 * k : 5.6 };

    // from the top: the board, the chute, the food on its plate
    o.board = tall ? { y: top, w: 46 + 16 * k, h: 8.6 + 2.6 * k } : { y: top, w: 40, h: 7.6 };
    o.chuteTop = top + o.board.h + 0.6;
    var size = (tall ? 18.5 + 8 * k : 15.5) * large;
    if (tall) {
      o.chuteBottom = o.chuteTop + 24 + 8 * k;
      o.food = { x: cx, y: o.chuteBottom + size * 0.8, s: size };
      o.plate = { x: cx, y: o.food.y + size * 0.42, r: size * 0.74 / large };
    } else {
      // the plate sits over the Kidneys' sign, with room between them for
      // the pill that says what a mistake cost
      var under = o.kidneys.sign.y - ss * 0.8 - 8.4;
      o.plate = { x: cx, y: under - (WH - 100) * 0.35, r: 12 };
      o.food = { x: cx, y: o.plate.y - size * 0.42, s: size };
      o.chuteBottom = o.food.y - size * 0.8;
    }
    o.chuteW = tall ? 19 + 4 * k : 17;
    o.sticker = size * 0.36;
    o.stickerSide = tall ? 0.17 : 0.3;       // on a phone it's nearly as wide as the gap between the signs
    // what's waiting in the chute: a pile of five, the next one at the bottom
    o.wait = (tall ? 7.6 + 1.6 * k : 6.6) * (large > 1 ? 1.08 : 1);
    var room = o.chuteBottom - o.chuteTop;
    if (room < 19) o.wait *= room / 19;                             // a phone on its side
    var step = Math.min(o.wait * 0.8, (room - o.wait * 1.25) / (QUEUE_MAX - 1));
    o.slot = function (n) { return o.chuteBottom - o.wait * 0.72 - 0.8 - Math.min(n, QUEUE_MAX) * step; };
    o.lane = function (side) { return cx + side * (o.chuteW - o.wait * 1.2) * 0.42; };

    // and in between, the Liver and the Pancreas
    var dh = tall ? 10.4 + 3 * k : 9, dw = tall ? 36 + 6 * k : 30, r = tall ? 9.4 + 2.8 * k : 8.2;
    var side, deskY;
    if (tall) {
      side = cx - dw / 2 - 1.6;
      var low = o.kidneys.sign.y - ss * 0.8 - 6 - dh;             // as low as they'll go
      var high = o.plate.y + r * 0.7;                               // and as high
      deskY = Math.max(Math.min(high, low), low - Math.max(0, low - high) * 0.3);
    } else {
      side = clamp(WW * 0.34, dw / 2 + 17, 56);
      deskY = o.plate.y + 0.5;
    }
    ["liver", "pancreas"].forEach(function (id) {
      var m = id === "liver" ? -1 : 1, x = cx + m * side;
      var d = o[id] = { x: x, deskY: deskY, w: dw, h: dh, r: r };
      d.head = { x: x + m * dw * 0.11, y: deskY - r * 1.32, r: r };
      d.heads = [d.head];
      d.tray = { x: x - m * dw * 0.3, y: deskY - 0.6, w: dw * 0.36 };
      d.sign = { x: d.head.x, y: d.head.y - r * 1.3 - ss * 1.3, s: fit(ss) };
      d.sticker = { x: x + m * dw * 0.06, y: deskY + dh * 0.56, s: tall ? 7 + 1.6 * k : 6 };
      // the Pancreas's sign is a wide one: kept on the screen
      var half = d.sign.s * 3.1;
      d.sign.x = clamp(d.sign.x, half + 1, WW - half - 1);
    });

    // the intern sits behind the Liver's in-tray
    var ir = r * 0.6;
    o.intern = got.intern ? { x: o.liver.head.x + r * 1.42, y: deskY - ir * 1.7, r: ir } : null;

    // the pipes and the Heart, bottom left, and the hatch, bottom right (on a
    // phone the Flush button is the hatch)
    o.gauge = tall ? { x: 5.8, y: WH - 39 - 10 * k, w: 6, h: 32.5 + 10 * k } : { x: 5.6, y: WH - 27.5, w: 5.4, h: 21.5 };
    o.heart = tall ? { x: 20.6, y: WH - 26.4 - 1.6 * k, r: 6 + 0.7 * k } : { x: 18.4, y: WH - 22, r: 5.2 };
    o.hatch = pads ? { x: WW - px(44), y: WH - px(44), r: px(32) } : { x: WW - 14, y: WH - 15.5, r: tall ? 6 : 5.4 };

    // where each desk is: box, for its ring and its brackets, and hit, for a
    // tap, which reaches further (a thumb's worth, and out to the edge)
    DESKS.forEach(function (id) {
      var d = o[id], t = d.sign.y - d.sign.s * 1.8, b = Math.min(WH - 0.8, d.deskY + d.h + 1.6);
      d.box = { x: d.x - d.w / 2 - 1.6, y: t, w: d.w + 3.2, h: b - t };
    });
    var L1 = o.liver, P1 = o.pancreas, K1 = o.kidneys, reach = L1.x + dw / 2 + 3;
    L1.hit = { x: 0, y: L1.box.y - 3, w: tall ? cx - 2 : reach, h: L1.box.h + 5 };
    P1.hit = { x: tall ? cx + 2 : WW - reach, y: P1.box.y - 3, w: tall ? cx - 2 : reach, h: P1.box.h + 5 };
    K1.hit = { x: K1.box.x - 1, y: K1.box.y - 1, w: K1.box.w + 2, h: WH - K1.box.y + 1 };

    // what a speech bubble mustn't cover, and how much it matters
    var f = o.food, e = o.fs * 0.5;
    o.clear = [{ x: f.x - size * 0.7, y: f.y - size * 0.7, w: size * 1.65, h: size * 1.5, cost: 9 }];
    DESKS.forEach(function (id) {
      var d = o[id], sw = d.sign.s * (id === "liver" ? 1.8 : 3.1);
      d.heads.forEach(function (h) { o.clear.push({ x: h.x - h.r, y: h.y - h.r * 1.1, w: h.r * 2, h: h.r * 2.2, cost: 5 }); });
      o.clear.push({ x: d.sticker.x - d.sticker.s * 2.2, y: d.deskY, w: d.sticker.s * 4.4, h: d.h, cost: 6 });
      o.clear.push({ x: d.sign.x - sw, y: d.sign.y - d.sign.s, w: sw * 2, h: d.sign.s * 2, cost: 3 });
      o.clear.push({ x: d.tray.x - d.tray.w / 2, y: d.tray.y - d.tray.w * 0.6, w: d.tray.w, h: d.tray.w * 0.8, cost: 1.5 });
    });
    if (o.intern) o.clear.push({ x: o.intern.x - ir, y: o.intern.y - ir * 1.4, w: ir * 2, h: ir * 2.8, cost: 5 });
    o.clear.push({ x: o.heart.x - o.heart.r, y: o.heart.y - o.heart.r * 1.2, w: o.heart.r * 2, h: o.heart.r * 2.4, cost: 4 });
    o.clear.push({ x: o.gauge.x - 4, y: o.gauge.y, w: 10, h: o.gauge.h, cost: 2 });
    o.clear.push({ x: o.hatch.x - o.hatch.r * 1.3, y: o.hatch.y - o.hatch.r * 1.3, w: o.hatch.r * 2.6, h: o.hatch.r * 2.6, cost: pads ? 7 : 3 });
    if (!pads) o.clear.push({ x: o.hatch.x - 9, y: o.hatch.y - o.hatch.r * 1.35 - 7.4, w: 18, h: 5.8, cost: 4 });
    o.clear.push({ x: cx - o.chuteW / 2, y: o.chuteTop, w: o.chuteW, h: o.chuteBottom - o.chuteTop, cost: 1.5 });
    o.clear.push({ x: cx - 18, y: pillY(o), w: 36, h: pillH(o) + e, cost: 4 });
    // where the pipes' ring puts its word
    o.clear.push({ x: 0, y: o.gauge.y - 2 - o.fs2 * 2.4, w: 34, h: o.fs2 * 2, cost: 2 });
    return o;
  }
  // the pill's place, under the food: slimmer on a wide screen, where the
  // Kidneys' sign is right below it
  function pillY(o) { return o.tall ? o.plate.y + o.plate.r * 0.42 + 1.4 : o.food.y + o.food.s * 0.42 + o.sticker * 0.66; }
  function pillH(o) { return o.fs2 * (o.tall ? 1.9 : 1.6); }
  // Refit when something other than the size changes it: touch buttons
  // coming up, or a choice you can see
  function relayout() {
    if (L.pads === padsOn() && L.got === choices().key) return;
    L = layout();
    placeCallouts();
  }

  // ---------------------------------------------------------------------------
  // Drawing
  // ---------------------------------------------------------------------------
  var bg = null, bgKey = "";
  function background() {
    var key = W + "x" + H + "@" + DPR + ":" + run.stage + ":" + L.pads;
    if (bg && bgKey === key) return bg;
    bgKey = key;
    bg = document.createElement("canvas");
    bg.width = Math.round(W * DPR);
    bg.height = Math.round(H * DPR);
    var c = bg.getContext("2d");
    c.setTransform(DPR * U, 0, 0, DPR * U, 0, 0);
    c.fillStyle = T.ink;
    c.fillRect(0, 0, WW, WH);
    // the office wall: panels and a dado rail behind the desks, in faint ash
    var rail = L.liver.deskY + L.liver.h * 0.7;
    c.strokeStyle = T.ash;
    c.lineWidth = 0.5;
    for (var x = 4; x < WW; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, rail); c.stroke(); }
    c.beginPath(); c.moveTo(0, rail); c.lineTo(WW, rail); c.stroke();
    c.lineWidth = 0.9;
    c.beginPath(); c.moveTo(0, rail + 1.4); c.lineTo(WW, rail + 1.4); c.stroke();
    // a little halftone texture in the corners
    c.save();
    c.globalAlpha = 0.18;
    c.fillStyle = T.paper;
    var dot = 1.1;
    for (var yy = 0; yy < WH; yy += 2.6) {
      for (var xx = 0; xx < WW; xx += 2.6) {
        var edge = Math.min(xx, WW - xx) / WW + Math.min(yy, WH - yy) / WH;
        var r = dot * clamp(0.5 - edge * 1.6, 0, 0.5);
        if (r > 0.05) { c.beginPath(); c.arc(xx + (yy % 5.2 ? 1.3 : 0), yy, r, 0, Math.PI * 2); c.fill(); }
      }
    }
    c.restore();
    walls(c);
    // the pipes along the floor, from the hatch to the gauge
    var fy = WH - 2.6;
    [[2.4, T.paper], [1.2, T.ink]].forEach(function (p) {
      c.beginPath();
      c.moveTo(L.gauge.x, L.gauge.y + L.gauge.h);
      c.lineTo(L.gauge.x, fy);
      c.lineTo(WW - 3, fy);
      A.stroke(c, p[0], p[1]);
    });
    // joints
    [L.cx - 30, L.cx, L.cx + 30].forEach(function (jx) {
      if (jx < 8 || jx > WW - 6) return;
      A.rr(c, jx - 1.2, fy - 1.8, 2.4, 3.6, 0.4);
      A.fill(c, T.paper, 0.4);
    });
    return bg;
  }

  // On the walls: five a day (none so far), and a window with the time of day
  // in it. An upright screen has room either side of the chute for both. A
  // wide one has a corner where the hatch goes in at dinner, and then a gap
  // by the board, if there is one.
  function walls(c) {
    if (L.tall) {
      var gap = L.cx - L.chuteW / 2, y = (L.chuteTop + L.chuteBottom) / 2 + 3;
      var k = clamp(gap / 34, 0.9, 1.3) * (3 * U < 12 ? 12 / (2.9 * U) : 1);
      A.poster(c, gap * 0.48, y, k);
      A.pane(c, WW - gap * 0.48, y, 15.5 * k, 15.5 * k, run.stage);
      return;
    }
    var small = 2.9 * U < 12 ? 12 / (2.9 * U) : 1;       // its words are never under 12px
    if (run.stage < 2) { A.poster(c, WW - 14.5, WH - 17, 1.15 * small); return; }
    var from = L.liver.sign.x + 11, to = L.cx - L.board.w / 2 - 1;
    if (to - from < 13 * small) return;
    if (run.stage === 2) A.poster(c, (from + to) / 2, L.top + 9 * small, small);
    else A.pane(c, (from + to) / 2, L.top + 8.5, 13, 13, 3);
  }

  function render(dt) {
    if (!ctx || !run || !G || !L) return;
    relayout();
    // each meal's notice goes up with its countdown, so it's read before Go
    if (briefed !== run.stage && shell.state() === "countdown") {
      briefed = run.stage;
      notice();
    }
    A.init(T, U * DPR, px(12));
    warmUp();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.drawImage(background(), 0, 0, W, H);
    var sx = 0, sy = 0;
    if (G.shake > 0 && !shell.reduceMotion) { sx = (Math.random() - 0.5) * 1.2 * G.shake; sy = (Math.random() - 0.5) * 1.2 * G.shake; }
    ctx.setTransform(DPR * U, 0, 0, DPR * U, sx * DPR * U, sy * DPR * U);
    var c = ctx;

    drawHeart(c);
    drawHatch(c);
    drawChute(c);
    DESKS.forEach(function (id) { drawDesk(c, id); });
    drawPlate(c);
    drawFlying(c);
    drawFx(c);
    if (G.dark) lightsOut(c);
    settleBubble(c);
    drawTeaching(c);
    drawBubble(c);
    drawMarks(c);
    if (run.signedOff) {
      A.stamp(c, L.cx, L.food.y + 1, "Signed off", L.tall ? 9 : 8, -0.1, Math.min(1, G.endT * 3), 1 + Math.max(0, 0.3 - G.endT) * 2);
    }
    // the edge of the screen flashes with a send's result
    if (G.verdict) {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.save();
      ctx.globalAlpha = 0.85 * (shell.reduceMotion ? 1 : 1 - G.verdict.t / 0.5);
      ctx.strokeStyle = G.verdict.ok ? T.right : T.red;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, W - 10, H - 10);
      ctx.restore();
    }
  }

  // The food's drawings are made once at each size and kept: a few a frame
  // while the countdown's up, so the first of each doesn't hold up play
  var warm = { key: "", list: [] };
  function warmUp() {
    var key = [U, DPR, L.food.s, L.wait].join();
    if (warm.key !== key) {
      warm.key = key;
      warm.list = [];
      [L.food.s, L.wait, L.liver.tray.w * 0.5, L.kidneys.tray.w * 0.5].forEach(function (size) {
        Object.keys(FOODS).forEach(function (f) { warm.list.push([f, size]); });
      });
    }
    for (var i = 0; i < 3 && warm.list.length; i++) A.sprite.apply(null, warm.list.shift());
  }

  function board(c) {
    var sp = G.speaker;
    // blank while a stamp's on it, or the lights are off
    var words = anim - G.stamped < 1.4 || (G.dark && !sp.say) ? "" : sp.say;
    A.board(c, L.cx, L.board.y, L.board.w, L.board.h, words, sp.t, G.intakeOpen, shell.reduceMotion);
  }

  // On and off, for something red. Held on where motion's turned down
  function flick(rate) { return shell.reduceMotion || Math.floor(anim * rate) % 2 === 0; }

  function drawChute(c) {
    var x = L.cx, w = L.chuteW;
    A.chute(c, x, L.chuteTop + 1.6, L.chuteBottom, w);
    c.save();
    A.rr(c, x - w / 2 + 0.6, L.chuteTop + 2.2, w - 1.2, L.chuteBottom - L.chuteTop - 2.8, 1);
    c.clip();
    for (var i = G.queue.length - 1; i >= 0; i--) {
      var it = G.queue[i];
      // stickers stay on in the chute: you can see what's coming
      A.item(c, it, L.lane(it.side), it.y, L.wait, { iconSticker: L.wait * 0.52, rot: it.side * 0.08 });
    }
    c.restore();
    board(c);
    // queue pressure: the chute's mouth flashes red when there's room for one
    // more, and says so when there isn't
    var full = G.queue.length >= QUEUE_MAX;
    if (full || G.queue.length === QUEUE_MAX - 1) {
      var fs = fit(3.4), h = full ? fs * 1.35 : 2.4;
      A.rr(c, x - w * 0.62, L.chuteBottom - 0.2 - h / 2, w * 1.24, h, 0.8);
      A.fill(c, full || flick(5) ? T.red : T.paper, 0.5);
      if (full) {
        c.fillStyle = T.paper;
        c.textAlign = "center";
        c.textBaseline = "middle";
        A.font(c, fs);
        A.text(c, "CHUTE FULL", x, L.chuteBottom - 0.2 + fs * 0.05, fs);
      }
    }
  }

  function drawPlate(c) {
    var p = L.plate, f = L.food;
    var it = G.plate;
    A.plate(c, p.x, p.y, p.r, false);
    if (!it) return;
    var k = ease(it.drop);
    var x = lerp(L.lane(it.side), f.x, k), y = lerp(it.from == null ? L.chuteBottom - 3 : it.from, f.y, k);
    if (it.bounce > 0) {
      var b = it.bounce;
      if (it.bounceDir) x += Math.sin(b * Math.PI) * it.bounceDir * f.s * 0.5 * b;
      else y -= Math.sin(b * Math.PI) * f.s * 0.3;
    }
    // it grows as it comes out of the chute
    var size = lerp(L.wait, f.s * (it.big ? 1.08 : 1), k);
    if (it.chomp) size *= 1 - it.chomp * 0.12;
    A.item(c, it, x, y, size, { sticker: L.sticker * lerp(0.5, 1, k), side: L.stickerSide, from: f.s, squash: it.bounce > 0 ? -0.08 * it.bounce : 0 });
    if (it.bare && it.drop >= 1) {
      // the sticker's come off: a dotted outline where it was, in the
      // sticker's place and size, ink on paper so it shows on the plate as
      // well as the food (and blank, so it can't pass for a Salt sticker)
      var ps = L.sticker;
      c.save();
      c.translate(x + size * L.stickerSide, y + size * 0.42);
      c.rotate(-0.12);
      A.rr(c, -ps * 1.3, -ps / 2, ps * 2.6, ps, ps * 0.22);
      A.fill(c, T.paper);
      c.setLineDash([0.9, 0.7]);
      A.stroke(c, 0.5, T.ink);
      c.setLineDash([]);
      c.restore();
    }
    if (it.isRefill && it.drop >= 1) A.label(c, "Refill", x - size * 0.55, y - size * 0.4, fit(4), "right", T.accent);
  }

  function drawDesk(c, id) {
    var d = G.desks[id], lo = L[id], t = anim;
    var lit = hover === id && G.phase === "play" && d.open;
    var keyWord = touching() || pointerMode !== "keys" || N.flags.clip ? "" : KEYS[id].toLowerCase();
    A.sign(c, lo.sign.x, lo.sign.y, NAMES[id], d.open ? keyWord : "", lo.sign.s, lit, d.open ? "" : "Back at lunch");
    var w = lo.w, dir = lo.tray.x < lo.heads[0].x ? -1 : 1;
    var behind = { x0: lo.x - w / 2, x1: lo.x + w / 2, y: lo.deskY, floor: lo.deskY + lo.h * 0.5 };
    // Add a side: the Liver's intern, behind the in-tray, seeing nothing
    if (id === "liver" && L.intern) {
      var bob = shell.reduceMotion ? 0 : Math.abs(Math.sin(t * 7)) * 0.5;
      var intern = faceFor(d, L.intern, 3, t);
      intern.desk = behind;
      A.clerk(c, L.intern.x, L.intern.y - bob, L.intern.r, LOOKS.intern, intern);
    }
    lo.heads.forEach(function (h, i) {
      if (!d.open) {
        // their chairs, empty
        A.rr(c, h.x - h.r * 1.0, h.y - h.r * 0.1, h.r * 2, h.r * 2.4, h.r * 0.6);
        A.fill(c, T.ink, 0.6, T.paper);
        return;
      }
      var f = faceFor(d, h, i, t);
      f.desk = behind;
      A.clerk(c, h.x, h.y, h.r, LOOKS[id], f);
    });
    A.desk(c, lo.x, lo.deskY, w, lo.h);
    // the department's sticker on the front of the desk
    A.sticker(c, DEPT[id], lo.sticker.x, lo.sticker.y, lo.sticker.s, id === "liver" ? -0.05 : 0.05);
    A.tray(c, lo.tray.x, lo.tray.y, lo.tray.w, d.tray, cap(), d.flash > 0 && flick(6));
    // mitten hands on the desk, and a stamp coming down on the tray when
    // something's done
    if (d.open) {
      lo.heads.forEach(function (h, i) {
        A.mitten(c, h.x - dir * h.r * 0.95, lo.deskY - 0.3, h.r * 0.3);
        if (!(d.stampK > 0 && !i)) A.mitten(c, h.x + dir * h.r * 0.95, lo.deskY - 0.3, h.r * 0.3);
      });
      if (d.stampK > 0) A.stamper(c, lo.tray.x, lo.tray.y - 1.5, lo.tray.w * 0.3, 1 - Math.abs(d.stampK - 0.5) * 2);
    }
    if (d.open && d.tray.length + countFlying(id) >= cap()) {
      // a full in-tray says so on its front: another one spills (pipes +14%)
      A.stamp(c, lo.tray.x, lo.tray.y - lo.tray.w * 0.1, "Full", fit(lo.tray.w * 0.33), -0.1 * dir, 1, 1);
    }
    if (d.stampK > 0.5) {
      // a little "Done" stamp pops up
      A.stamp(c, lo.tray.x, lo.tray.y - lo.tray.w * 0.9 - (1 - d.stampK) * 6, "Done", fit(3.8), -0.12, d.stampK, 1);
    }
    if (lit) A.brackets(c, lo.box.x + 1, lo.box.y + 1, lo.box.w - 2, lo.box.h - 2, T.paper, 3, 0.6);
  }

  function faceFor(d, head, i, t) {
    var m = d.mood, talking = saying(d.id);
    var n = d.tray.length, full = n >= cap();
    if (m === "idle") {
      if (talking) m = "talk";
      else if (G.phase === "bed" && !G.dark) m = "asleep";
      else if (full) m = "sweat";
      else if (n > 0 && d.proc > 0.75) m = "busy";
    }
    // eyes on the plate
    var gx = clamp((L.food.x - head.x) / 30, -1, 1), gy = clamp((L.food.y - head.y) / 30, -1, 1);
    return {
      mood: m, gx: gx, gy: gy, talk: talking ? (Math.sin(t * 18 + i) + 1) / 2 : 0,
      sweat: full ? 1 : n >= cap() - 1 ? 0.5 : 0, time: t + i,
      wobble: d.wobble > 0 && !shell.reduceMotion ? Math.sin(d.wobble * 20) * 0.08 : 0,
      blink: (Math.floor(t * 0.7 + i * 0.37 + head.x) % 7 === 0) && (t * 0.7 % 1) < 0.08
    };
  }

  function drawHeart(c) {
    var g = L.gauge, h = L.heart, r = h.r;
    A.gauge(c, g.x, g.y, g.w, g.h, G.pipes / 100, G.pipes > 75, anim);
    var worried = G.pipes > 60, talking = saying("heart");
    var mood = run.signedOff ? "sad" : talking ? "talk" : G.phase === "bed" && !G.dark ? "asleep" : worried ? "sweat" : "idle";
    var poke = G.heart.poke > 0 && !shell.reduceMotion ? Math.sin(G.heart.poke * 12) * 0.2 : 0;
    // Free refill: the bigger plunger he's always going on about
    var big = run.mods.drain > 1;
    var px0 = h.x + r * 1.1, py0 = h.y + r * 1.42;
    A.plunger(c, px0, py0, r * (big ? 2 : 1.4), 0.25 + poke + (worried && !shell.reduceMotion ? Math.sin(anim * 9) * 0.12 : 0));
    A.clerk(c, h.x, h.y, r, LOOKS.heart, {
      mood: mood, gx: -0.8, gy: 0.4, talk: talking ? (Math.sin(anim * 18) + 1) / 2 : 0,
      sweat: worried ? 1 : 0, time: anim
    });
    A.mitten(c, px0, py0, r * 0.3);
    var size = fit(L.tall ? 4 : 3.8);
    c.save();
    c.translate(g.x + g.w / 2 + 2.4, g.y + g.h * 0.5);
    c.rotate(-Math.PI / 2);
    A.label(c, "Pipes", 0, 0, size);
    c.restore();
    A.label(c, "Heart", h.x, Math.min(h.y + r * 2.75, WH - 4.4 - size * 0.6), size);
  }

  function drawHatch(c) {
    // on a phone the Flush button is the hatch
    if (!info().flush || L.pads) return;
    var hh = L.hatch;
    var ready = G.flushWait > 0 ? 1 - G.flushWait / (FLUSH_WAIT * run.mods.flush) : 1;
    var lit = hover === "hatch" && G.phase === "play";
    A.sign(c, hh.x, hh.y - hh.r * 1.35 - 4.6, "Flush", pointerMode === "keys" && !touching() && !N.flags.clip ? "Space" : "", fit(4), lit, "");
    A.hatch(c, hh.x, hh.y, hh.r, ready, G.flushSpin, run.mods.flush < 1);
    if (lit) A.brackets(c, hh.x - hh.r * 1.6, hh.y - hh.r * 1.6, hh.r * 3.2, hh.r * 3.2, T.paper, 2, 0.6);
  }

  function drawFlying(c) {
    G.flying.forEach(function (f) {
      var k = ease(f.t), from = L.food.s;
      var to = f.to === "hatch" ? { x: L.hatch.x, y: L.hatch.y, s: L.hatch.r * 0.8 } :
        f.to === "pipes" ? { x: L.gauge.x, y: L.gauge.y + 4, s: 4 } :
        { x: L[f.to].tray.x, y: L[f.to].tray.y - 3, s: L[f.to].tray.w * 0.5 };
      var x = lerp(f.x0, to.x, k), y = lerp(f.y0, to.y, k) - Math.sin(k * Math.PI) * (f.to === "kidneys" ? 3 : 7);
      var s = lerp(from, to.s, k);
      if (!shell.reduceMotion) A.motion(c, f.x0, f.y0, x, y, s * 0.7);
      A.item(c, f.item, x, y, s, { noSticker: true, from: from, rot: (f.to === "hatch" ? k * 6 : f.to === "pipes" ? k * 3 : 0) });
    });
  }

  // The end of the day: the lights go off, and the only things still on are
  // the board, when it speaks, and everybody's eyes
  function lightsOut(c) {
    c.save();
    c.globalAlpha = 0.92;
    c.fillStyle = T.ink;
    c.fillRect(-2, -2, WW + 4, WH + 4);
    c.restore();
    if (G.speaker.say) board(c);
    if (!G.awake) return;
    DESKS.map(function (id) { return L[id].heads; }).concat([[L.heart]]).forEach(function (heads) {
      heads.forEach(function (h, i) {
        var gx = clamp((L.cx - h.x) / 30, -1, 1);
        A.eyes(c, h.x, h.y, h.r, gx, -1, (anim * 0.9 + i * 0.2 + h.x) % 1.7 < 0.1);
      });
    });
  }

  function drawFx(c) {
    G.fx.forEach(function (e) {
      if (e.kind === "puff") A.puff(c, e.x, e.y - 3, 4, e.t);
      else if (e.kind === "splat") A.splat(c, e.x, e.y, 5, e.t);
    });
    // clog travelling down to the pipes: a red blob dropping to the floor pipe
    G.blobs.forEach(function (b) {
      var k = b.t, fy = WH - 2.6;
      var x, y;
      if (k < 0.4) { x = b.x; y = lerp(b.y, fy, k / 0.4); }
      else { x = lerp(b.x, L.gauge.x, (k - 0.4) / 0.6); y = fy; }
      A.ell(c, x, y, 1.1 + b.n * 0.05, 1.1 + b.n * 0.05);
      A.fill(c, T.red, 0.4);
    });
  }

  // Who's talking, in a bubble by them. It goes beside them or over them,
  // wherever it covers least of what matters, the food first (L.clear), and
  // stays put until they've finished.
  function settleBubble(c) {
    var b = G.bubble;
    if (b && (!b.at || b.at.layout !== L)) b.at = placeBubble(c, b);
  }
  function drawBubble(c) {
    var b = G.bubble;
    if (!b || G.dark) return;
    A.bubble(c, b.at.x, b.at.y, b.lines, L.fs, b.at.tx, b.at.ty, clamp((b.secs - b.t) * 5, 0, 1), WW - 1.2, 1.2);
  }
  function placeBubble(c, b) {
    var fs = L.fs, w = A.bubbleWidth(c, b.lines, fs), h = b.lines.length * fs * 1.08 + fs * 0.75, g = fs * 0.85, best = null;
    var lo = b.who === "heart" ? null : L[b.who], sign = lo && lo.sign, up = noticeBox(), clear = up ? L.clear.concat(up) : L.clear;
    (lo ? lo.heads : [L.heart]).forEach(function (hd) {
      var r = hd.r, side = hd.y + r * 0.1, over = hd.y - r * 1.3 - g - h / 2;
      [[hd.x + r * 1.1 + g + w / 2, side], [hd.x - r * 1.1 - g - w / 2, side], [hd.x + w * 0.34, over], [hd.x - w * 0.34, over], [hd.x, over],
       [hd.x + r * 1.1 + g + w / 2, side - h * 0.7], [hd.x - r * 1.1 - g - w / 2, side - h * 0.7],
       // over the sign, or on an upright screen under the desk
       [hd.x, sign ? sign.y - sign.s * 1.5 - g * 0.5 - h / 2 : over],
       [hd.x, L.tall && lo && b.who !== "kidneys" ? lo.deskY + lo.h + g + h / 2 : over]].forEach(function (p, i) {
        var x = clamp(p[0], 1.2 + w / 2, WW - 1.2 - w / 2), y = clamp(p[1], L.top + h / 2, WH - 1 - h / 2);
        // where it would be, and what that costs
        var cost = i * 0.03 + Math.hypot(x - p[0], y - p[1]) * 0.06, box = { x: x - w / 2, y: y - h / 2, w: w, h: h };
        clear.forEach(function (k) {
          if (!hits(box, k)) return;
          var ow = Math.min(box.x + w, k.x + k.w) - Math.max(box.x, k.x), oh = Math.min(box.y + h, k.y + k.h) - Math.max(box.y, k.y);
          cost += k.cost * ow * oh / Math.min(w * h, k.w * k.h);
        });
        if (best && cost >= best.cost) return;
        var above = i >= 2 && i <= 4 || i === 7, under = y > hd.y + r * 2;
        best = { layout: L, cost: cost, box: box, x: x, y: y, tx: above || under ? hd.x : hd.x + (x > hd.x ? 1 : -1) * r * 0.8,
                 ty: under ? lo.deskY + lo.h : above ? hd.y - r : hd.y + r * 0.35 };
      });
    });
    return best;
  }

  // Right or wrong, said at once on the plate, where the eyes are: a green
  // tick or a red cross, and (for a mistake) what it cost, just under it.
  // The edge flashes red for every mistake, and green only while it's being
  // taught: right is most of the game, and a flash a second would be noise.
  function judge(ok, x, y, quiet) {
    if (x != null) G.marks.push({ ok: ok, x: x, y: y, t: 0 });
    if (!quiet) G.verdict = { ok: ok, t: 0 };
  }
  function pill(text) { G.pill = { text: text, t: 0 }; }

  function drawMarks(c) {
    G.marks.forEach(function (m) {
      var k = m.t / 0.5, s = L.food.s * 0.28 * (shell.reduceMotion ? 1 : 0.8 + Math.min(1, k * 4) * 0.2);
      var x = m.x + (m.ok ? L.food.s * 0.6 : 0), y = m.y - (m.ok ? L.food.s * 0.34 + (shell.reduceMotion ? 0 : k * 3) : 0);
      c.save();
      c.globalAlpha *= 1 - Math.max(0, k - 0.6) / 0.4;
      A.ell(c, x, y, s, s);
      A.fill(c, m.ok ? T.right : T.red, 0.6, T.ink);
      mark(c, m.ok, x, y, s * 0.5, m.ok ? T.ink : T.paper);
      c.restore();
    });
    if (G.pill) {
      var p = G.pill, fs = L.fs2;
      A.font(c, fs);
      var word = p.text.toUpperCase();
      var tw = A.textWidth(c, word, fs) + fs * 2.6, th = pillH(L);
      var x = clamp(L.plate.x - tw / 2, 1, WW - tw - 1), y = pillY(L);
      // under the food, unless the notice is over that: then just above it
      var brief = root.querySelector(".kit-brief.is-on");
      if (brief && hits({ x: x, y: y, w: tw, h: th }, boxOf(brief))) y = L.food.y - L.food.s * 0.66 - th;
      c.save();
      c.globalAlpha *= p.t > 1 ? 1 - (p.t - 1) / 0.3 : 1;
      A.rr(c, x, y, tw, th, th / 2);
      A.fill(c, T.red, 0.6, T.ink);
      mark(c, false, x + fs * 0.95, y + th / 2, fs * 0.32, T.paper);
      c.fillStyle = T.paper;
      c.textAlign = "left";
      c.textBaseline = "middle";
      A.text(c, word, x + fs * 1.7, y + th / 2 + fs * 0.05, fs);
      c.restore();
    }
  }

  // a tick or a cross, so the colour is never the only signal
  function mark(c, ok, x, y, s, colour) {
    c.save();
    A.pen(c, Math.max(0.5, s * 0.45), colour);
    c.beginPath();
    if (ok) { c.moveTo(x - s, y); c.lineTo(x - s * 0.3, y + s * 0.75); c.lineTo(x + s, y - s * 0.75); }
    else { c.moveTo(x - s * 0.8, y - s * 0.8); c.lineTo(x + s * 0.8, y + s * 0.8); c.moveTo(x + s * 0.8, y - s * 0.8); c.lineTo(x - s * 0.8, y + s * 0.8); }
    c.stroke();
    c.restore();
  }

  // The meters that decide the day each get the pointer once a visit, the
  // first time they matter: the meal in the HUD after the first thing filed,
  // the pipes the first time they move. One ring at a time: a meter's ring
  // waits a moment (so the clog has landed), and steps aside for a desk's
  // ring once it's been read.
  var told = {}, tag = null, TAG_LEN = 2.4;
  function tell(what, word) {
    if (told[what] || N.flags.clip || AUTOPILOT) return;
    told[what] = true;
    tag = { what: what, word: word, born: anim + 0.5 };
  }

  function boxOf(node) {
    var r = root.getBoundingClientRect(), b = node.getBoundingClientRect();
    return { x: (b.left - r.left) / U, y: (b.top - r.top) / U, w: b.width / U, h: b.height / U };
  }

  function drawTeaching(c) {
    if (G.phase !== "play" || shell.state() !== "playing") { if (shell.state() !== "paused") tag = null; return; }
    var r = null, word = null, below = true, tuck = false, beside = false;
    if (tag) {
      var age = anim - tag.born;
      if (age > TAG_LEN || (age > 1.2 && G.ring)) tag = null;
      else if (age >= 0) {
        word = tag.word;
        if (tag.what === "pipes") {
          var g = L.gauge;
          r = { x: g.x - g.w / 2 - 2, y: g.y - 2, w: g.w + 7.4, h: g.h + 3.4 };
          // the word sits on the ring's top edge: any higher and on a wide
          // screen it covers the Liver's sticker, the thing you're matching
          below = false;
          tuck = !L.tall;
        } else if (hudEls && hudEls.meals) {
          r = boxOf(hudEls.meals);
          r.x -= 1; r.y -= 0.6; r.w += 2; r.h += 1.2;
        }
      }
    }
    if (!r && G.ring && !(tag && anim < tag.born)) {
      word = G.ring.word;
      if (G.ring.what === "hatch") {
        var pad = padsOn() && root.querySelector('.kit-pad[data-key="flush"]');
        if (pad) { r = boxOf(pad); r.x -= 1; r.y -= 1; r.w += 2; r.h += 2; }
        else { var hh = L.hatch; r = { x: hh.x - hh.r * 1.6, y: hh.y - hh.r * 1.6, w: hh.r * 3.2, h: hh.r * 3.2 }; }
        below = false;
      } else if (G.pill) {
        // after a mistake the cost is said first, then where it should have
        // gone: on a phone the Kidneys' word sits where the pill is
        r = null;
      } else {
        var b = L[G.ring.what].box;
        r = { x: b.x, y: b.y, w: b.w, h: b.h };
        // the word goes where it covers nothing you're matching: under a desk
        // on an upright screen, over it on a wide one. The Kidneys are under
        // the plate, so theirs goes beside them, and a square screen that
        // hasn't room for that gets the ring on its own
        var low = G.ring.what === "kidneys";
        below = L.tall && !low;
        beside = !L.tall && low;
        if (beside && WW - r.x - r.w < 40) word = "";
      }
    }
    if (!r) return;
    var lw = Math.max(0.5, px(3));
    c.save();
    r.x = Math.max(0.6, r.x);
    r.w = Math.min(r.w, WW - 0.6 - r.x);
    A.rr(c, r.x, r.y, r.w, r.h, 1.6);
    c.lineWidth = lw;
    c.strokeStyle = T.paper;
    c.setLineDash([px(7), px(5)]);
    c.lineDashOffset = shell.reduceMotion ? 0 : -anim * px(20);
    c.stroke();
    c.setLineDash([]);
    if (!word) { c.restore(); return; }
    var fs = L.fs2;
    A.font(c, fs);
    var text = word.toUpperCase();
    var tw = A.textWidth(c, text, fs) + fs * 1.2, th = fs + fs * 0.8;
    var bob = shell.reduceMotion ? 0 : Math.sin(anim * 6) * 0.4;
    var tx = beside ? r.x + r.w + 1 : clamp(r.x + r.w / 2 - tw / 2, 1, WW - tw - 1), up = noticeBox();
    if (below && up && hits(up, { x: tx, y: r.y + r.h, w: tw, h: th + 2 })) below = false;
    var ty = beside ? r.y + r.h * 0.3 : below ? r.y + r.h + 1 : tuck ? r.y - th * 0.55 : r.y - th - 1;
    // somebody's talking there: the ring says enough until they've finished
    if (G.bubble && G.bubble.at && hits(G.bubble.at.box, { x: tx, y: ty, w: tw, h: th })) { c.restore(); return; }
    ty += bob;
    A.rr(c, tx, ty, tw, th, 1);
    A.fill(c, T.ink, lw * 0.8, T.paper);
    c.fillStyle = T.paper;
    c.textAlign = "center";
    c.textBaseline = "middle";
    A.text(c, text, tx + tw / 2, ty + th / 2 + fs * 0.05, fs);
    c.restore();
  }

  // ---------------------------------------------------------------------------
  // Notices: what's new this meal, and what to do about it
  // ---------------------------------------------------------------------------
  function notice() {
    var touch = touching();
    var text;
    if (run.stage === 0) {
      // goal, move, cost: three short sentences
      text = "Four meals, then bed. Match the sticker: " + (touch ? "tap" : "send the food to") +
        " the desk wearing the same one. Mistakes fill the pipes, and full pipes sign you off.";
    } else if (run.stage === 1) {
      text = "The Kidneys are back, and they take salt" + (touch ? "." : " (down arrow).") + " Meal deals come three at a time.";
    } else if (run.stage === 2) {
      text = "New: " + (touch ? "tap Flush to get rid of" : "press Space to flush") +
        " anything you can't file. Drinks come with a free refill: they come back once.";
    } else {
      text = "Half the stickers have come off. A doughnut is sugar. You know this. Big items have two stickers: sort them twice.";
    }
    var card = { title: info().name + ", " + clockText(info().at), text: text, ms: N.flags.clip ? 3600 : run.stage === 0 ? 8000 : 5600 };
    shell.brief(card);
    placeNotice();
    if (N.flags.clip) return;
    // where it's over the food or the desks it comes down as the first item
    // lands (Go is 2.35s after the countdown starts), so it's never in the way
    var b = boxOf(root.querySelector(".kit-brief")), f = L.food;
    var over = hits(b, { x: f.x - 4, y: f.y - f.s * 0.45, w: 8, h: f.s }) || DESKS.some(function (id) { return G.desks[id].open && hits(b, L[id].box); });
    if (over) { card.ms = 3200; shell.brief(card); }
  }
  // Where the notice is while it's up, as something a bubble mustn't go behind
  function noticeBox() {
    var brief = root.querySelector(".kit-brief");
    if (!brief || !brief.classList.contains("is-on")) return null;
    var b = boxOf(brief);
    b.cost = 14;
    return b;
  }
  // The kit puts the notice at the bottom, which is where the desks are. If
  // there's room for it at the top, under the countdown's stamps and over the
  // chute, clear of the food and the desks, it goes there; the kit still says
  // how big it is. Breakfast's stays at the bottom on a wide screen, over the
  // Kidneys' empty chairs.
  function placeNotice() {
    var brief = root.querySelector(".kit-brief");
    if (!brief || !L) return;
    var half = "min(var(--kit-brief-w), 100% - 2rem) / 2";
    brief.style.top = "";
    brief.style.bottom = "";
    brief.style.left = "";
    if (L.tall || run && run.stage > 0) {
      // under the countdown's stamp (its top and its type size are the kit's),
      // which may stand on the notice's top edge but not on its words
      var top = Math.max(Math.max(51, W * 0.07) + clamp(window.innerWidth * 0.03 + 17.6, 32, 57.6) * 1.5 + 4, (L.board.y + L.board.h) * U + 6);
      brief.style.top = Math.round(top) + "px";
      brief.style.bottom = "auto";
      if (top + brief.offsetHeight <= (L.food.y - L.food.s * 0.42) * U) return;
      brief.style.top = "";
      brief.style.bottom = "";
    }
    // At the bottom (the kit lifts it over touch buttons, but there's only the
    // one here, in the corner) it moves over just far enough to leave the
    // pipes and the Heart in view, if there's room to
    var button = info().flush && L.pads;
    if (!L.tall && !(button && brief.offsetWidth > W - 2 * 84)) brief.style.bottom = "0.9rem";
    brief.style.left = "clamp(50%, " + Math.round((L.heart.x + L.heart.r * 1.7) * U) + "px + " + half + ", 100% - 1rem - " + half + ")";
  }

  // ---------------------------------------------------------------------------
  // Sound: lo-fi, short and dry, through the kit
  // ---------------------------------------------------------------------------
  var S = N.sound;
  var sfx = {
    arrive: function () { S.tone(520, 0.06, { type: "triangle", slide: 260, vol: 0.04 }); },
    send: function () { S.noise(0.12, { type: "bandpass", freq: 1400, q: 0.8, vol: 0.08 }); },
    land: function () { S.tone(160, 0.07, { type: "square", slide: 90, vol: 0.05 }); },
    stamp: function (id) {
      var f = id === "liver" ? 130 : id === "pancreas" ? 150 : 115;
      S.tone(f, 0.08, { type: "sine", slide: 50, vol: 0.12 });
      S.noise(0.03, { freq: 2200, vol: 0.05 });
    },
    wrong: function () { S.tone(200, 0.08, { vol: 0.06 }); S.tone(150, 0.12, { vol: 0.06, delay: 0.08 }); },
    nope: function () { S.tone(180, 0.08, { vol: 0.04 }); },
    spill: function () {
      S.noise(0.35, { type: "lowpass", freq: 420, vol: 0.3 });
      S.tone(110, 0.3, { type: "sawtooth", slide: 55, vol: 0.07 });
    },
    gulp: function () {
      S.tone(420, 0.18, { type: "sine", slide: 110, vol: 0.12 });
      S.noise(0.15, { type: "lowpass", freq: 600, vol: 0.18, delay: 0.08 });
    },
    flush: function () {
      S.noise(0.7, { type: "bandpass", freq: 900, q: 0.6, vol: 0.22 });
      S.tone(700, 0.6, { type: "triangle", slide: 120, vol: 0.05 });
    },
    ready: function () { S.tone(990, 0.06, { type: "triangle", vol: 0.04 }); S.tone(1320, 0.08, { type: "triangle", vol: 0.04, delay: 0.07 }); },
    streak: function () { [660, 880, 1100].forEach(function (f, i) { S.tone(f, 0.08, { type: "triangle", vol: 0.05, delay: i * 0.06 }); }); },
    alarm: function () { S.tone(880, 0.09, { vol: 0.035 }); S.tone(660, 0.09, { vol: 0.035, delay: 0.12 }); },
    bell: function () { S.tone(1175, 0.18, { type: "triangle", vol: 0.06 }); S.tone(880, 0.32, { type: "triangle", vol: 0.06, delay: 0.16 }); },
    signedOff: function () {
      S.tone(74, 1.2, { type: "sawtooth", slide: 44, vol: 0.09 });
      S.noise(0.9, { type: "lowpass", freq: 500, vol: 0.22 });
      S.stamp(0.25);
    },
    // a big switch by the door
    lights: function () { S.noise(0.03, { freq: 3200, vol: 0.2 }); S.tone(120, 0.12, { type: "square", slide: 60, vol: 0.09 }); S.noise(0.02, { freq: 1800, vol: 0.12, delay: 0.09 }); }
  };

  // Recorded voices: the Heart's lines, and most of the Pancreas's
  // (RECORDED, above), in voice/ beside this file.
  var VOICE_DIR = ((document.currentScript && document.currentScript.src) || "/games/thirty-days/thirty-days.js").replace(/thirty-days\.js(\?.*)?$/, "voice/");
  S.cast(VOICE_DIR, RECORDED);

  // Everyone else mumbles: a buzz through two filters, set for each vowel in
  // the line in turn, with a bit of hiss for its s's and t's. The tune and
  // the rhythm are the line's, the words are on the screen. The Kidneys are
  // two people, a moment apart; the board does it through a drive-thru
  // speaker. hz: how high; size: how small a throat; pace: seconds a syllable.
  var VOX = {
    board: { hz: 150, size: 1.04, pace: 0.088, vol: 0.46, speaker: true },
    liver: { hz: 88, size: 0.88, pace: 0.11, vol: 0.92 },
    kidneys: { hz: 158, size: 1.08, pace: 0.1, vol: 0.66, twin: { hz: 214, size: 1.2, late: 0.045 } },
    pancreas: { hz: 205, size: 1.18, pace: 0.092, vol: 0.74 },
    heart: { hz: 118, size: 0.92, pace: 0.112, vol: 0.9 }
  };
  var VOWELS = { a: [760, 1240], e: [540, 1820], i: [380, 2200], o: [520, 900], u: [370, 980], y: [350, 2100] };
  var mumbling = null;

  // The line in syllables: { v: the vowel, hiss: it starts with a hiss, gap: seconds after it }
  function syllables(text) {
    var out = [];
    text.toLowerCase().split(/\s+/).forEach(function (word) {
      var plain = word.replace(/[^a-z0-9]/g, "").replace(/[0-9]+p?/g, "o").replace(/([^aeiouy])e(s?)$/, function (all, c, end) { return /[aeiouy]/.test(word.slice(0, -2)) ? c + end : all; });
      var bits = plain.match(/[^aeiouy]*[aeiouy]+/g) || ["e"];
      bits.forEach(function (bit, i) {
        var last = i === bits.length - 1;
        out.push({ v: bit.match(/[aeiouy]/)[0], hiss: /^(s|t|c|k|f|p|x|z|h)/.test(bit) ? (/^(s|x|z|f)/.test(bit) ? 0.055 : 0.028) : 0,
                   gap: !last ? 0 : /[.,]$/.test(word) ? 0.17 : 0.03 });
      });
    });
    return out;
  }

  function hushMumble() {
    var m = mumbling, ac = S.ctx();
    mumbling = null;
    if (!m || !ac) return;
    try {
      m.out.gain.cancelScheduledValues(ac.currentTime);
      m.out.gain.setTargetAtTime(0, ac.currentTime, 0.015);
      m.oscs.forEach(function (o) { o.stop(ac.currentTime + 0.1); });
    } catch (e) {}
  }

  // One throat saying all of it, from start, into dest
  function babble(ac, v, bits, start, dest) {
    var o = ac.createOscillator(), env = ac.createGain(), t = start;
    // two vowel filters and a bit of chest
    var f1 = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), low = ac.createBiquadFilter();
    f1.type = f2.type = "bandpass";
    f1.Q.value = 5; f2.Q.value = 9;
    low.type = "lowpass"; low.frequency.value = 420;
    o.type = "sawtooth";
    o.frequency.setValueAtTime(v.hz, ac.currentTime);
    env.gain.setValueAtTime(0, ac.currentTime);
    [[f1, 1], [f2, 0.55], [low, 0.16]].forEach(function (p) {
      var g = ac.createGain();
      g.gain.value = p[1];
      o.connect(p[0]); p[0].connect(g); g.connect(env);
    });
    bits.forEach(function (b, i) {
      var last = i === bits.length - 1, len = v.pace * (last ? 1.5 : 1), form = VOWELS[b.v];
      if (b.hiss) S.noise(b.hiss, { type: "bandpass", freq: 3600 * v.size, q: 0.9, vol: 0.045 * (v.speaker ? 1.5 : 1), delay: t - ac.currentTime });
      t += b.hiss * 0.7;
      // up and down a bit as it goes, and down at the end
      o.frequency.setTargetAtTime(v.hz * (1 + 0.11 * Math.sin(i * 1.7 + bits.length) - (last ? 0.12 : 0)), t, 0.02);
      if (last) o.frequency.setTargetAtTime(v.hz * 0.78, t + len * 0.45, 0.06);
      f1.frequency.setTargetAtTime(form[0] * v.size, t, 0.016);
      f2.frequency.setTargetAtTime(form[1] * v.size, t, 0.016);
      env.gain.setTargetAtTime(1, t, 0.012);
      env.gain.setTargetAtTime(b.gap ? 0 : 0.35, t + len * 0.72, 0.016);
      t += len + b.gap;
    });
    env.gain.setTargetAtTime(0, t - 0.02, 0.02);
    env.connect(dest);
    o.start(start - 0.02);
    o.stop(t + 0.15);
    return { osc: o, end: t };
  }

  // Say it, more or less. Returns how long it takes, 0 with the sound off.
  function mumble(who, text) {
    var ac = S.ctx();
    if (!ac || ac.state !== "running" || S.isMuted() || N.flags.speed > 1) return 0;
    hushMumble();
    var v = VOX[who], bits = syllables(text), start = ac.currentTime + 0.03;
    var out = ac.createGain(), into = out;
    out.gain.value = v.vol;
    out.connect(S.out());
    if (v.speaker) {
      // out of a drive-thru speaker: tinny, and a bit overdriven
      var hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), crush = ac.createWaveShaper(), curve = new Float32Array(257);
      for (var i = 0; i < 257; i++) curve[i] = Math.tanh((i / 128 - 1) * 5) * 0.6;
      crush.curve = curve;
      hp.type = "highpass"; hp.frequency.value = 620;
      lp.type = "lowpass"; lp.frequency.value = 2700;
      hp.connect(crush); crush.connect(lp); lp.connect(out);
      into = hp;
    }
    var said = [babble(ac, v, bits, start, into)];
    if (v.twin) said.push(babble(ac, { hz: v.twin.hz, size: v.twin.size, pace: v.pace }, bits, start + v.twin.late, into));
    var end = said[said.length - 1].end;
    if (v.speaker) {
      // and a click at each end
      S.noise(0.04, { type: "bandpass", freq: 1700, q: 1.2, vol: 0.07 });
      S.noise(0.05, { type: "bandpass", freq: 1500, q: 1.2, vol: 0.06, delay: end - ac.currentTime + 0.03 });
    }
    mumbling = { out: out, oscs: said.map(function (m) { return m.osc; }) };
    return end - start + 0.05;
  }

  // ---------------------------------------------------------------------------
  // Pointer: a click or a tap on a desk sends it the food; a swipe from the
  // plate works too (left, right, down, and up to flush)
  // ---------------------------------------------------------------------------
  function local(e) {
    var r = root.getBoundingClientRect();
    return { x: (e.clientX - r.left) / U, y: (e.clientY - r.top) / U };
  }
  function onScreen(e) {
    var t = e.target;
    return !(t && t.closest && t.closest(".kit-panel, .kit-bar, .kit-pad, .kit-intro, button, a"));
  }
  function inBox(p, b) { return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }
  function targetAt(p) {
    if (!L) return null;
    if (info().flush && !L.pads && Math.hypot(p.x - L.hatch.x, p.y - L.hatch.y) < L.hatch.r * 1.7) return "hatch";
    for (var i = 0; i < DESKS.length; i++) if (inBox(p, L[DESKS[i]].hit)) return DESKS[i];
    return null;
  }
  root.addEventListener("pointerdown", function (e) {
    if (!shell || !G || shell.state() !== "playing" || !onScreen(e)) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.pointerType !== "mouse") e.preventDefault();
    else pointerMode = "mouse";
    if (e.pointerType !== "mouse") pointerMode = "touch";
    if (AUTOPILOT) return;
    if (G.phase === "bed") { if (G.endT > 0.35) end(); return; }
    var p = local(e);
    var t = targetAt(p);
    if (t === "hatch") flush();
    else if (t) send(t);
    else swipe = { x: p.x, y: p.y, id: e.pointerId };
  });
  root.addEventListener("pointerup", function (e) {
    if (!swipe || swipe.id !== e.pointerId) return;
    var p = local(e), dx = p.x - swipe.x, dy = p.y - swipe.y;
    swipe = null;
    if (!shell || shell.state() !== "playing" || AUTOPILOT) return;
    if (Math.hypot(dx, dy) < 5) return;
    if (Math.abs(dx) > Math.abs(dy)) send(dx < 0 ? "liver" : "pancreas");
    else if (dy > 0) send("kidneys");
    else flush();
  });
  root.addEventListener("pointercancel", function () { swipe = null; });
  root.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || !shell) return;
    var p = local(e);
    mouse.x = p.x; mouse.y = p.y; mouse.on = onScreen(e);
    if (pointerMode !== "mouse" && (Math.abs(e.movementX) + Math.abs(e.movementY) > 2)) pointerMode = "mouse";
    hover = mouse.on && shell.state() === "playing" ? targetAt(p) : null;
    root.style.cursor = hover && !AUTOPILOT ? "pointer" : "";
  });
  root.addEventListener("pointerleave", function () { mouse.on = false; hover = null; root.style.cursor = ""; });

  function resize(w, h, dpr) {
    W = w; H = h; DPR = dpr;
    U = Math.min(W, H) / 100;
    WW = W / U; WH = H / U;
    ctx = (shell ? shell.canvas : root.querySelector("canvas")).getContext("2d");
    L = layout();
    bg = null;
    placeCallouts();
    if (run) placeNotice();
  }
  // In-game stamps land on the board, over the chute: never over the plate or
  // a desk. The board goes blank under one, so the two are never read at once.
  function placeCallouts() {
    if (shell) shell.placeCallouts({ top: (L.board.y + L.board.h / 2) * U - 17 });
  }

  // ---------------------------------------------------------------------------
  // Start it up
  // ---------------------------------------------------------------------------
  shell = N.createGame({
    root: root,
    slug: "thirty-days",
    title: "Thirty Days",
    stamp: "Go large",
    tilt: -5,
    note: "Four meals a day. Three desks.",
    pitch: "Thirty days of fast food. Your insides are a council office, and the in-trays are full.",
    hints: {
      keys: "Match the sticker: left, right or down sends the food to that desk. P to pause.",
      touch: "Match the sticker: tap the desk wearing the same one. Make it to bed."
    },
    againLabel: "Another day",
    daily: true,
    fullOnTouch: true,
    smallCallouts: true,
    keys: {
      up: ["ArrowUp", "KeyW"],
      down: ["ArrowDown", "KeyS"],
      left: ["ArrowLeft", "KeyA"],
      right: ["ArrowRight", "KeyD"],
      action: ["Space"],
      flush: ["KeyF", "Enter", "NumpadEnter"]
    },
    pad: { action: [0, 2], flush: [1, 3] },
    touch: [{ key: "flush", label: "Flush", icon: "Flush", side: "right" }],
    reset: reset,
    update: function (dt, input) { update(dt, input); },
    render: function (dt) { render(dt); },
    resize: resize
  });
  T = shell.tokens;
  resize(W, H, DPR);

  // The canvas font may arrive after the first frame
  if (document.fonts && document.fonts.load) {
    document.fonts.load("12px " + T.display).then(function () { bg = null; });
  }

  if (DEBUG) {
    window.__thirtyDays = {
      run: function () { return run; },
      stage: function () { return G; },
      layout: function () { return L; },
      state: function () { return shell.state(); },
      send: send,
      flush: flush,
      // a line out loud, recorded or mumbled, for checking the sound
      hear: function (who, text) { return aloud(who, text, MUST); },
      // where a desk is on the page, for tests that click and tap
      desk: function (id) {
        var r = root.getBoundingClientRect(), b = L[id].hit;
        return { x: r.left + (b.x + b.w / 2) * U, y: r.top + (b.y + b.h / 2) * U };
      },
      plate: function () {
        var it = G.plate;
        return it ? { food: it.food, need: it.kinds[it.step], bare: it.bare, ready: it.drop >= 1 } : null;
      },
      score: function () {
        return { stage: run.stage + 1, score: run.score, filed: run.filed, spills: run.spills, wrong: run.wrong,
                 swallowed: run.swallowed, pipes: Math.round(G.pipes), peak: Math.round(run.peak), queue: G.queue.length, taken: run.taken.join(",") };
      }
    };
  }
})();
