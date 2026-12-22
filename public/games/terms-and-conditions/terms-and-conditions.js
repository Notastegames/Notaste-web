// Terms and Conditions: read the terms, strike out the bad bits, accept
// anyway. There is no other button.
//
// THE JOKE. Companies hide everything in terms nobody can read. You're the one
// person who reads them, against the clock, with a red pen. Legal, the
// company's lawyer, is paid by the word and personally offended by readers.
// The app's mascot grins at everything, whatever it's saying. You catch the
// worst of it, and at the end you press Accept anyway, because that's the only
// button there is. The joke is on the people writing the terms, never on the
// person trying to read them.
//
// THE LOOP. You're installing an app. Its terms scroll up the phone, a clause
// at a time. Most are real-sounding boilerplate. Some aren't ("Your fridge may
// vote on your behalf"). Tap or click a bad clause to strike it: a red pen
// line, a VOID stamp, a thump. Or pick one with up and down and press Space.
// Strike a normal clause and Legal writes "stet" on it and bills you for the
// afternoon; strike two wrongly in a few seconds and he confiscates your pen.
// A bad clause that scrolls away unstruck is signed, and costs one of your
// five rights. Lose them all and the run's over. At the bottom: Accept. That
// signs anything bad you left on the screen, so strike it first.
//
// THE STAGES. Four apps, each with its own mascot and its own clauses, each
// faster than the last, each bringing something new (with a notice):
//   1. Torch Plus (Beam, holds a torch). Just the clauses. Learn the strike.
//   2. Kettle Cloud (Tilly, is a kettle). The sting in the tail: clauses that
//      turn bad in the last few words. Read to the end. And a pop-up asking if
//      you're still reading, which covers the page until you close it.
//   3. Sniff, a dating app for dogs (Biscuit, has ears). The small print: a
//      fine clause with an asterisk and a footnote that isn't. The same clause
//      can come with a harmless footnote, so you have to read it. More pop-ups.
//   4. A Bank (Penny, wears a bow tie). Legal leans in and edits clauses on the
//      screen while you read: a word struck out, a new one written in. A fine
//      clause can go bad in front of you. Fastest, longest, and it speeds up.
// Between apps (shell.interlude) you get up to two rights back and pick a perk, each
// with a cost: reading glasses, strong coffee, skimming, legal aid, a friend
// who reads terms, an ad blocker, a highlighter, a cooling-off period.
// A round is about three minutes.
//
// SCORING. A catch is 100 (a sting or small print 150, one of Legal's edits
// 200), times your streak: x2 from three in a row, x3 from six, x4 from nine.
// A wrong strike is -60 and £600 of Legal's time. Closing a pop-up within a
// second and a half is 25. Each Accept pays 40 a right you still have, and
// 250 more for a clean read: nothing missed, nothing struck wrongly.
//
// THE LADDER (results). Approved: all four apps, 90% of bad clauses struck,
// three wrong strikes at most. Pending review: all four apps and 70%. Not
// approved: all four apps, or out of rights on the third or fourth. Rejected:
// out of rights before that. Today's terms (the daily run) gives everyone the
// same clauses in the same order, the same pop-ups and the same perks on
// offer. Each app draws from its own seeded streams (the clauses, the friend's
// circles, the pop-ups, the perks), so a different perk picked between apps
// changes nothing about the next app's terms.
//
// CLEAR IN THE FIRST SECONDS. The move has one name everywhere (the notice,
// the pointer, the title hint, How to play): strike it. The bad clauses are
// "daft", which is what to look for. The first app is practice: a fifth
// slower, shorter clauses, and what gets away is signed but costs no right.
// The pointer teaches in play, one thing at a time: a dashed ring round the
// first daft clause with "Strike it" on it (back on the next one after a miss
// or a wrong strike, three times a round at most), a ring round the scrollbar
// ("Accept at the bottom") after the first strike, and a ring round the
// rights ("Lose them all, it's over") the first time one goes. Every strike says
// right or wrong at once, on the clause: a green tick or a red cross, a pill
// with what it did (kept inside the clause, so it never hides the one above),
// and the screen's edge flashes (DESIGN.md section 3, "Right and wrong"). One
// that gets away says what it cost on the app's header, off the page.
//
// Built on the shared kit (/games/kit/kit.js). clauses.js holds the words,
// cast.js draws Legal and the mascots. Everything is drawn on the canvas in
// the four inks from Notaste.tokens(); the clause text is cached as bitmaps.
(function () {
  "use strict";

  var N = window.Notaste;
  var C = window.TermsClauses;
  var CAST = window.TermsCast;
  var VOICE_DIR = ((document.currentScript && document.currentScript.src) || "/games/terms-and-conditions/terms-and-conditions.js").replace(/terms-and-conditions\.js(\?.*)?$/, "voice/");
  var root = document.getElementById("game-root");
  if (!N || !C || !CAST || !root) return;

  var params = new URLSearchParams(window.location.search);
  var AUTOPILOT = N.flags.autopilot;      // ?autopilot or ?clip: the computer reads for you
  var DEBUG = params.has("debug");
  var FIRST = DEBUG ? Math.max(0, Math.min(3, (parseInt(params.get("stage"), 10) || 1) - 1)) : 0;

  // ---------------------------------------------------------------------------
  // Tuning
  // ---------------------------------------------------------------------------
  var RIGHTS = 5;
  var POINTS = { bad: 100, sting: 150, small: 150, amend: 200 };
  var WRONG = 60;              // points off for striking a normal clause
  var FEE = 600;               // ...and what Legal bills for the afternoon, in pounds
  var PEN_GAP = 5;             // two wrong strikes this close together and he takes the pen
  var PEN_TIME = 2.6;
  var POPUP_FAST = 25;         // closing a pop-up quickly
  var PER_RIGHT = 40;          // at each Accept, for each right still held
  var CLEAN = 250;             // ...and for a clean read
  var WAIT_ACCEPT = 9;         // seconds before the mascot presses Accept for you, once there's been time to read what's left
  var READ = 1.2;              // seconds a clause must have been all on screen before a push can carry it off the top
  var SLOW_READER = 15;        // characters a second: about 150 words a minute
  var RUN_ON = 3;              // how much faster the page goes once even a slow reader has read the lot
  var SIGNED_MS = 0.85;        // how long the Signed stamp stays up at the top of the page
  var PRACTICE = 0;            // the first app is practice: what gets away costs no right
  var SHORT = 64;              // ...and its clauses are the short ones, in characters
  var HINTS = 3;               // the strike pointer comes back after a mistake, this often a round

  // What each app's terms hold. lps: lines a second the page scrolls, and
  // ramp: how much faster it is by the end. Keeping up with every clause in
  // full takes about 19 characters a second in the second app and 23 in the
  // bank, whatever the screen, where an ordinary reader manages 24: there's
  // time to get the joke and to decide, and a slower reader misses a few but
  // gets to the end. (Stings and small print pack more words into a line, so
  // the later apps ask more of you than their speed suggests.) The first app
  // is practice, a fifth slower again with shorter clauses: nobody misses any
  // for want of time.
  var STAGES = [
    { normal: 6, bad: 5, sting: 0, smallBad: 0, smallOk: 0, amend: 0, popups: 0, lps: 0.76, ramp: 0.06 },
    { normal: 6, bad: 3, sting: 3, smallBad: 0, smallOk: 0, amend: 0, popups: 1, lps: 0.96, ramp: 0.08 },
    { normal: 5, bad: 3, sting: 2, smallBad: 3, smallOk: 2, amend: 0, popups: 2, lps: 1.06, ramp: 0.1 },
    { normal: 5, bad: 2, sting: 3, smallBad: 3, smallOk: 2, amend: 3, popups: 2, lps: 1.17, ramp: 0.12 }
  ];

  // What's new each app, shown as a notice with the countdown
  // (the first: the goal, the move and the cost, in three short sentences)
  var BRIEFS = [
    "Read down to Accept. {move}. From the next app, each one that gets away costs a right.",
    "Rights count from here. Some clauses turn daft in their last few words, so read to the end. A pop-up will ask if you're still reading: {close}.",
    "A dating app for dogs. Read the small print: a daft footnote makes the clause daft. A harmless one doesn't.",
    "Legal edits clauses while you read. When his pen comes out, read that clause again. It's a bank, so everything's faster."
  ];

  // Between apps: one perk, each with a cost
  var PERKS = [
    { id: "glasses", label: "Reading glasses", detail: "Bigger print. Fewer clauses fit on the screen.",
      apply: function (m) { m.size *= 1.13; } },
    { id: "coffee", label: "Strong coffee", detail: "The terms scroll a fifth slower. Wrong strikes cost double.",
      apply: function (m) { m.speed *= 0.8; m.wrong *= 2; } },
    { id: "skim", label: "Skim it", detail: "The terms scroll a third faster. Every catch scores double.",
      apply: function (m) { m.speed *= 1.3; m.catch *= 2; } },
    { id: "aid", label: "Legal aid", detail: "Three wrong strikes for free. Catches score a fifth less.",
      apply: function (m) { m.free += 3; m.catch *= 0.8; } },
    { id: "friend", label: "A friend who reads terms", detail: "Circles one bad clause in three. Takes half the points for it.",
      apply: function (m) { m.hint = 0.34; } },
    { id: "blocker", label: "Ad blocker", detail: "No more pop-ups. The terms scroll a tenth faster instead.",
      apply: function (m) { m.popups = 0; m.speed *= 1.1; } },
    { id: "highlighter", label: "Highlighter", detail: "The last three words of every clause, highlighted. Twice the pop-ups.",
      apply: function (m) { m.highlight = true; m.popups *= 2; } },
    { id: "cooling", label: "Cooling-off period", detail: "Two extra rights, over the limit. Streaks build half as fast.",
      apply: function (m) { run.rights += 2; m.streak *= 0.5; } }
  ];

  // The results ladder: what it takes and what it says
  var RANKS = [
    { stamp: "Approved", line: "You read the terms. The company has flagged your account as unusual." },
    { stamp: "Pending review", line: "You caught most of it. The rest is binding, and has been shared with our partners." },
    { stamp: "Not approved", line: "You read some of it. They read all of you." },
    { stamp: "Rejected", line: "You agreed to nearly everything. Everyone does. That's the business model." }
  ];

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  var shell = null, T = null, ctx = null;
  var W = 1, H = 1, DPR = 1;
  var L = null;                        // the layout (rectangles and sizes)
  var mctx = document.createElement("canvas").getContext("2d");   // for measuring text
  var run = null;                      // the whole run's tallies
  var stage = 0, app = null, doc = [], docH = 0, slow = 1;
  var scroll = 0, speed = 0, hitch = 0, phase = "read";
  var clock = 0, stageClock = 0, phaseClock = 0;
  var sel = -1, keyMode = false, hover = -1;
  var ACCEPT = -2, DECLINE = -3;
  var popup = null, popupPlan = [], arm = null, pen = 0;
  var wrongAt = -99, bubbles = [], fx = [], pops = [], shake = 0;
  var hintNow = null, noticed = false, footer = 0, accepted = false, waited = 0;   // waited: at Accept, with nothing left to read
  var prev = { up: false, down: false, action: false }, repeat = { up: 0, down: 0 };
  var hudEls = null, bg = null, stampCache = {}, autoT = 0;
  var said = { legal: -9, mascot: -9 };
  var pointer = { x: 0, y: 0, mouse: false };
  var pending = 0, fling = 0, pull = 0, skimmed = 0, lastSkim = -99;
  // a push (a drag and its glide, a run of wheel turns, a press of Down) moves
  // the page on half a screen at most
  var gesture = { left: 0, wheelAt: -9 };
  var signs = [];                      // Signed stamps at the top of the page
  var greetAt = -1;                    // when the notice went, so the cast can say hello
  var greeted = {};                    // ...once each, when they aren't answering something you did
  var verdict = null;                  // the last strike's result, for the edge flash: { ok, born }
  var told = {}, ring = null;          // the rings round the scrollbar and the rights, once a visit
  var POP_LEN = 1.5;                   // how long a pill stays up

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function fmt(n) { return Math.round(n).toLocaleString("en-GB"); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  // Each app draws from its own streams, seeded from the run, so today's
  // terms are the same for everyone whatever they picked between apps
  var rnd = Math.random;
  function stream(i, which) { return N.seeded(((shell.seed % 1000003) + 1) * 977 + i * 7919 + which * 104729); }
  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1)), t = list[i];
      list[i] = list[j];
      list[j] = t;
    }
    return list;
  }
  function calm() { return shell.reduceMotion; }
  function isClause(b) { return b && b.kind === "clause"; }
  function isBad(b) { return b.type === "bad" || b.type === "sting" || b.type === "small" || b.type === "amend"; }
  function touchy() { return root.classList.contains("kit-touching"); }

  // ---------------------------------------------------------------------------
  // Building the terms for an app, from the run's seed
  // ---------------------------------------------------------------------------
  // n unused items: some from the app's own list, the rest from the general one
  // (short: only the ones that fit in SHORT characters, for the practice app).
  // Read again and the ones you haven't seen this visit come first, then the
  // ones from longest ago, and none of an app's own from the round before.
  // Not in today's terms, which are the same for everyone.
  var dealt = {}, rounds = 0;          // the round each clause was last dealt in, and this one's number
  function take(own, general, n, ownShare, short) {
    function last(x) { return run.daily ? 0 : dealt[key(x)] || 0; }
    function fresh(x) { return !run.used[key(x)] && (!short || key(x).length <= SHORT); }
    function draw(list) { return shuffle((list || []).filter(fresh)).sort(function (a, b) { return last(a) - last(b); }); }
    var mine = draw(own).filter(function (x) { return !last(x) || last(x) < rounds - 1; });
    var theirs = draw(general);
    var fromOwn = Math.min(mine.length, Math.round(n * ownShare));
    var out = mine.slice(0, fromOwn).concat(theirs.slice(0, n - fromOwn));
    out.forEach(function (x) { run.used[key(x)] = true; dealt[key(x)] = rounds; });
    return out;
  }
  function key(x) { return typeof x === "string" ? x : x.join("|"); }

  function buildDoc(i) {
    var st = STAGES[i];
    app = C.apps[i];
    rnd = stream(i, 1);
    var badItems = [], normals = [], amendables = [];
    var short = i === PRACTICE;
    take(app.bad, C.bad, st.bad, 0.45, short).forEach(function (t) { badItems.push({ type: "bad", text: t }); });
    take(app.sting, C.sting, st.sting, 0.4).forEach(function (s) { badItems.push({ type: "sting", text: s[0], n: s[1] }); });
    take(app.smallBad, C.smallBad, st.smallBad, 0.34).forEach(function (s) { badItems.push({ type: "small", text: s[0], foot: s[1] }); });
    // real: a clause from real terms that sounds bad. Strike it and Legal says so.
    take(app.normal, C.normal, st.normal, 0.35, short).forEach(function (t) { normals.push({ type: "normal", text: t, real: C.real.indexOf(t) >= 0 }); });
    take(app.smallOk, C.smallOk, st.smallOk, 0.34).forEach(function (s) { normals.push({ type: "smallok", text: s[0], foot: s[1] }); });
    take(null, C.amend, st.amend, 0).forEach(function (s) { amendables.push({ type: "amendable", text: s[0], from: s[1], to: s[2] }); });
    shuffle(badItems);
    shuffle(normals);

    // bad clauses spread evenly through the terms, so it never goes quiet
    var total = badItems.length + normals.length + amendables.length;
    var slots = new Array(total);
    badItems.forEach(function (b, j) {
      var at = Math.floor((j + 0.25 + rnd() * 0.55) * total / badItems.length);
      at = clamp(at, i === 0 ? 1 : 0, total - 1);
      while (slots[at]) at = (at + 1) % total;
      slots[at] = b;
    });
    // Legal's edits go in the first three quarters, so there's time to read them
    amendables.forEach(function (b, j) {
      var at = Math.floor((j + 0.2 + rnd() * 0.4) * total * 0.78 / amendables.length) + 1;
      while (slots[at % total]) at++;
      slots[at % total] = b;
    });
    var ni = 0;
    for (var s = 0; s < total; s++) if (!slots[s]) slots[s] = normals[ni++];
    // the first app opens gently: a normal clause, then an obvious one
    if (i === 0 && isBad(slots[0])) {
      var swap = slots.findIndex(function (b) { return b.type === "normal"; });
      var t = slots[0]; slots[0] = slots[swap]; slots[swap] = t;
    }

    // headings every few clauses, and clause numbers under them
    var heads = shuffle(C.headings.slice());
    doc = [{ kind: "title" }];
    var section = 0, n = 0, until = 0;
    slots.forEach(function (b) {
      if (n >= until) {
        section++;
        n = 0;
        until = 3 + Math.floor(rnd() * 3);
        doc.push({ kind: "heading", text: section + ". " + heads[(section - 1) % heads.length] });
      }
      n++;
      b.kind = "clause";
      b.num = section + "." + n;
      b.state = "open";
      // the clause that's about itself uses its own number
      if (/^Clause 4 /.test(b.text)) b.text = b.text.replace(/Clause 4/g, "Clause " + b.num);
      doc.push(b);
    });
    // the friend's circles
    var friend = stream(i, 2);
    doc.forEach(function (b) { b.hinted = isClause(b) && isBad(b) && run.mods.hint > 0 && friend() < run.mods.hint; });
    doc.push({ kind: "end" });
    if (L) measureAll();

    // pop-ups, at points through the terms: the app's own and two of the
    // general ones, a different two for each app, so none comes up twice in a
    // round (twice as many, with the Highlighter, and it's into the others)
    rnd = stream(0, 3);
    var general = shuffle(C.popups.slice()), from = Math.max(0, i - 1) * 2;
    rnd = stream(i, 3);
    var pool = shuffle((C.appPopups[app.key] || []).concat(general.slice(from, from + 2)));
    pool = pool.concat(general.slice(0, from), general.slice(from + 2));
    var count = Math.round(st.popups * run.mods.popups);
    popupPlan = [];
    for (var p = 0; p < count; p++) {
      popupPlan.push({ at: (p + 0.6 + rnd() * 0.5) / (count + 0.6), def: pool[p % pool.length] });
    }
  }

  // ---------------------------------------------------------------------------
  // Layout: where the phone, the page and the cast go, at any shape of screen
  //   wide    4:3 desktop. The phone in the middle, Legal and the mascot either side.
  //           On a big screen (fullscreen on a monitor, a big iPad) the phone and
  //           its print grow with it, so the page still shows about a phone's
  //           worth of lines. A phone turned sideways gets a wider one: at the
  //           shape a phone should be, its lines held four or five words.
  //   tall    the 4:5 clip frame and phones in fullscreen. The cast stand in a
  //           strip under the page, and talk in it. An upright iPad gets bigger
  //           print, and its page stops at a phone's worth of lines, the strip
  //           taking the rest, so the terms scroll away there too rather than
  //           fitting on one screen.
  //   square  phones in the page. The page fills the screen; the cast's heads
  //           peek up from a short strip under it, and talk in it, so nothing
  //           they say covers the terms.
  // ---------------------------------------------------------------------------
  var LINES = 30;               // the most lines a page shows: about a phone's
  var REF = 24;                 // ems to a line the scroll speeds are set for: a big phone's (measureAll)
  function layout(extra) {
    var m = {};
    var ar = W / H;
    m.mode = ar >= 1.2 ? "wide" : H / W >= 1.15 ? "tall" : "square";
    // below the HUD: in the middle only the kit's buttons, across the page the corners too
    var top = m.mode === "wide" ? Math.max(52, hudFit.bar + 6) : Math.max(42, hudFit.corners + 4, hudFit.bar + 8);
    m.strip = null;
    if (m.mode === "wide") {
      var deep = H - top;
      var pw = clamp(Math.min(W * 0.5, Math.max(deep * 0.78, 330)), 250, Math.max(440, deep * 0.54));
      var bez = Math.round(clamp(pw * 0.04, 8, 15));
      m.phone = { x: Math.round((W - pw) / 2), y: top, w: Math.round(pw), h: H - top + 40, r: Math.round(pw * 0.11), bez: bez };
      m.page = { x: m.phone.x + bez, y: top + bez, w: m.phone.w - bez * 2, h: H - top - bez };
      var col = m.phone.x;
      var ls = Math.min(col * 0.86 / 112, H * 0.6 / 146);
      m.legal = { x: col * 0.5, y: H + 14 * ls, s: ls };
      var ms = Math.min(col * 0.72 / 112, H * 0.36 / 112);
      m.mascot = { x: W - col * 0.5, y: H - 10, s: ms };
      m.bubbleW = col - 18;
    } else {
      var side = Math.round(clamp(W * 0.03, 7, 14));
      m.phone = { x: side - 6, y: top - 6, w: W - (side - 6) * 2, h: H, r: 20, bez: 6 };
      var tall = m.mode === "tall";
      var strip = (tall ? Math.round(clamp(W * 0.3, 96, 170)) : Math.round(clamp(H * 0.15, 40, 56))) + (extra || 0);
      m.page = { x: side, y: top, w: W - side * 2, h: H - top - strip };
      var sy = m.page.y + m.page.h + 2;
      m.strip = { x: 0, y: sy, w: W, h: H - sy };
      var lx, mx;
      if (tall) {
        // standing: head and shoulders
        var ts = Math.min(strip * 0.9 / 120, W * 0.3 / 112);
        lx = Math.max(W * 0.14, 50 * ts + 4);
        m.legal = { x: lx, y: H + 22 * ts, s: ts };
        var tm = Math.min(strip * 0.8 / 110, W * 0.26 / 112);
        mx = Math.min(W * 0.86, W - 56 * tm - 2);
        m.mascot = { x: mx, y: H - 6, s: tm };
        m.talk = { x: lx + 48 * ts + 8, r: mx - 40 * tm - 8 };
      } else {
        // peeking: the wig, the eyes and the frown, the top of the icon and its grin
        var ps = (m.strip.h - 3) / 58;
        lx = 48 * ps + 3;
        m.legal = { x: lx, y: sy + 3 + 124 * ps, s: ps, low: true };
        var pm = (m.strip.h - 3) / 66;
        mx = W - 42 * pm - 3;
        m.mascot = { x: mx, y: sy + 3 + 104 * pm, s: pm };
        m.talk = { x: lx + 48 * ps + 6, r: mx - 40 * pm - 6 };
      }
      m.talk.y = sy + 3;
      m.talk.h = m.strip.h - 6;
      m.talk.w = m.talk.r - m.talk.x;
      m.bubbleW = m.talk.w;
    }
    var p = m.page;
    var big = m.mode === "tall" && p.w >= 600;
    var most = m.mode === "wide" ? (m.phone.w > 440 ? 40 : 17) : big ? Math.max(19, Math.round(H * 0.017)) : 16;
    var base = m.mode === "wide" ? clamp(Math.round(p.w / 21), 14, most) : clamp(Math.round(p.w / 22), 13, most);
    var fs = Math.round(base * (run ? run.mods.size : 1) * 2) / 2;
    m.fs = fs;
    m.lh = Math.round(fs * 1.34);
    m.pad = Math.round(fs * 0.85);
    // on a phone's square screen there's no room for the phone's own status bar
    m.status = m.mode === "square" ? 0 : Math.round(clamp(fs * 0.95, 12, Math.max(15, fs * 0.7)));
    m.bar = Math.round(fs * (m.mode === "square" ? 1.9 : 2.2));
    m.head = m.status + m.bar;
    m.view = { x: p.x, y: p.y + m.head, w: p.w, h: p.h - m.head };
    // in-game stamps land on the app's header, not on the clauses about to go
    // off the top (terms.css): standing on its bottom edge where there's a
    // status bar over it, centred on it where there isn't (the kit's buttons)
    var sq = m.mode === "square";
    root.style.setProperty("--tc-callouts", Math.round(sq ? p.y + m.bar / 2 : p.y + m.head - 5) + "px");
    root.style.setProperty("--tc-callouts-lift", sq ? "-50%" : "-100%");
    m.textW = m.view.w - m.pad * 2 - 6;
    m.fonts = {
      body: "500 " + fs + "px " + bodyFont(),
      bold: "700 " + fs + "px " + bodyFont(),
      num: Math.round(fs * 1.02) + "px " + T.display,
      foot: "italic 500 " + Math.max(12, Math.round(fs * 0.82)) + "px " + bodyFont(),
      head: Math.round(fs * 1.3) + "px " + T.display,
      title: Math.round(fs * 2.3) + "px " + T.display,
      small: "500 " + Math.max(12, Math.round(fs * 0.85)) + "px " + bodyFont(),
      bubble: Math.round(big ? base * 1.1 : m.strip ? clamp(fs * 0.9, 12, 15) : clamp(fs * 0.98, 12, Math.max(16, base * 0.9))) + "px " + T.display
    };
    m.footLh = Math.round(Math.max(12, fs * 0.82) * 1.3);
    // an upright iPad: a page that would show more than a phone's lines is
    // laid out again with a taller strip under it (counted in ordinary print,
    // so Reading glasses still fit fewer)
    var over = big && !extra ? Math.floor(m.view.h - Math.round(base * 1.34) * LINES) : 0;
    if (over > 0) { layout(over); return; }
    L = m;
  }

  // Where the HTML HUD ends, measured once it's showing (it's sized by the page's
  // width, not the screen's, so in the clip frame it's bigger than on a phone)
  var hudFit = { done: false, corners: 0, bar: 0 };
  function fitHud() {
    hudFit.done = true;
    fitPips();
    var base = root.getBoundingClientRect(), corners = 0, bar = 0;
    Array.prototype.forEach.call(root.querySelectorAll(".kit-hud-tl, .kit-hud-tr, .kit-bar"), function (el) {
      var r = el.getBoundingClientRect();
      if (!r.height) return;
      if (el.classList.contains("kit-bar")) bar = Math.max(bar, r.bottom - base.top);
      else corners = Math.max(corners, r.bottom - base.top);
    });
    if (Math.abs(corners - hudFit.corners) > 1 || Math.abs(bar - hudFit.bar) > 1) {
      hudFit.corners = corners;
      hudFit.bar = bar;
      layout();
      measureAll();
      bg = null;
      hudBoxes = null;
    }
  }

  // labels set with the page's print: 12px at least, and past `most` only on a big screen
  function label(k, most) { return Math.round(clamp(L.fs * k, 12, Math.max(most, L.fs * k * 0.82))); }

  var bodyFamily = null;
  function bodyFont() {
    if (bodyFamily) return bodyFamily;
    // the device's own UI font, as the site uses; plain sans-serif if the list won't parse
    mctx.font = "500 14px " + T.body;
    bodyFamily = /14px/.test(mctx.font) ? T.body : "sans-serif";
    return bodyFamily;
  }

  // ---------------------------------------------------------------------------
  // Setting the text: clauses wrap word by word, and remember where each word
  // landed, so the pen can strike lines and circle the words that matter.
  // ---------------------------------------------------------------------------
  function words(text, f, extra) {
    return text.split(" ").map(function (t) {
      var w = { t: t, f: f };
      if (extra) for (var k in extra) w[k] = extra[k];
      return w;
    });
  }

  function tokens(b) {
    var out = [{ t: b.num, f: "num" }];
    var list = b.text.split(" ");
    if (b.amended) {
      var from = b.from.split(" "), at = -1, punct = "";
      for (var i = 0; i <= list.length - from.length; i++) {
        var chunk = list.slice(i, i + from.length).join(" ");
        var bare = chunk.replace(/[.,;:]+$/, "");
        if (bare === b.from) { at = i; punct = chunk.slice(bare.length); break; }
      }
      if (at >= 0) {
        var before = list.slice(0, at).join(" "), after = list.slice(at + from.length).join(" ");
        if (before) out = out.concat(words(before, "body"));
        out = out.concat(words(b.from, "del"));
        out = out.concat(words(b.to + punct, "ins", { culprit: true }));
        if (after) out = out.concat(words(after, "body"));
        return out;
      }
    }
    var body = words(b.text, "body");
    if (b.type === "sting") for (var s = Math.max(0, body.length - b.n); s < body.length; s++) body[s].culprit = true;
    if (run.mods.highlight) for (var h = Math.max(0, body.length - 3); h < body.length; h++) body[h].hl = true;
    return out.concat(body);
  }

  function fontFor(f) { return f === "num" ? L.fonts.num : f === "foot" ? L.fonts.foot : f === "bold" ? L.fonts.bold : L.fonts.body; }
  function wrap(toks, width, firstIndent) {
    var lines = [], line = { words: [], w: firstIndent || 0 };
    toks.forEach(function (tok) {
      mctx.font = fontFor(tok.f === "num" ? "body" : tok.f);
      var space = mctx.measureText(" ").width;
      mctx.font = fontFor(tok.f);
      var w = mctx.measureText(tok.t).width;
      var gap = line.words.length ? (tok.f === "num" || (line.words[line.words.length - 1].f === "num") ? space * 1.6 : space) : 0;
      if (line.words.length && line.w + gap + w > width) {
        lines.push(line);
        line = { words: [], w: 0 };
        gap = 0;
      }
      var placed = {};
      for (var k in tok) placed[k] = tok[k];
      placed.x = line.w + gap;
      placed.w = w;
      line.words.push(placed);
      line.w += gap + w;
    });
    if (line.words.length) lines.push(line);
    return lines;
  }

  // The same for words that are only drawn, never marked, in whatever font c
  // has: evened up, so the last line isn't one word on its own
  function fold(c, text, width) {
    var list = text.split(" "), space = c.measureText(" ").width;
    var sizes = list.map(function (w) { return c.measureText(w).width; });
    function set(most) {
      var out = [], x = 0;
      list.forEach(function (w, i) {
        if (out.length && x + space + sizes[i] <= most) { out[out.length - 1] += " " + w; x += space + sizes[i]; }
        else { out.push(w); x = sizes[i]; }
      });
      return out;
    }
    var lines = set(width);
    for (var w = width - 4; lines.length > 1 && w > 0; w -= 4) {
      var even = set(w);
      if (even.length > lines.length) break;
      lines = even;
    }
    return lines;
  }

  function measure(b) {
    b.img = null;
    var pad = L.pad;
    if (b.kind === "clause") {
      b.lines = wrap(tokens(b), L.textW);
      b.foot = b.foot || null;
      b.footLines = b.foot ? wrap(words(b.foot, "foot", b.type === "small" ? { culprit: true } : null), L.textW - pad) : [];
      b.h = Math.round(pad * 0.55 + b.lines.length * L.lh + (b.footLines.length ? 3 + b.footLines.length * L.footLh : 0) + pad * 0.6);
    } else if (b.kind === "heading") {
      // the long ones set a little smaller on a narrow page, to fit on it
      mctx.font = L.fonts.head;
      b.size = Math.floor(Math.round(L.fs * 1.3) * Math.min(1, L.textW / mctx.measureText(b.text.toUpperCase()).width));
      b.h = Math.round(L.fs * 1.3 * 1.1 + pad * 1.4);
    } else if (b.kind === "title") {
      b.lines = wrap(words(app.subtitle, "body"), L.textW).concat(wrap(words(app.kicker, "body"), L.textW));
      b.h = Math.round(L.fs * 2.3 + L.lh * (0.3 + b.lines.length) + pad * 2.6);
    } else if (b.kind === "end") {
      b.lines = wrap(words("That's everything. By pressing Accept, you agree to all of the above, and to anything we add later.", "bold"), L.textW);
      b.h = Math.round(b.lines.length * L.lh + pad * 3);
    }
  }

  function measureAll() {
    // keep whatever's at the top of the screen at the top of the screen
    var anchor = null, offset = 0;
    for (var i = 0; i < doc.length; i++) {
      if (doc[i].top != null && doc[i].h && doc[i].top + doc[i].h > scroll) { anchor = i; offset = (scroll - doc[i].top) / doc[i].h; break; }
    }
    doc.forEach(measure);
    reflow();
    if (anchor != null && doc[anchor].top != null) scroll = doc[anchor].top + offset * doc[anchor].h;
    // a page wider than a big phone's (an upright iPad) puts more words on a
    // line, so it scrolls slower: the terms take as long as they would at
    // REF ems a line, the same words a second to read
    slow = 1;
    var refW = L.fs * REF;
    if (L.textW > refW) {
      var more = 0;
      doc.forEach(function (b) {
        if (b.kind !== "clause") return;
        more += (wrap(tokens(b), refW).length - b.lines.length) * L.lh;
        if (b.foot) more += (wrap(words(b.foot, "foot"), refW - L.pad).length - b.footLines.length) * L.footLh;
      });
      slow = docH / (docH + more);
    }
  }

  function reflow() {
    var y = 0;
    doc.forEach(function (b) { b.top = y; y += b.h; });
    docH = y;
  }

  // The words of a block, drawn once into a bitmap the size of the block
  function blockImage(b) {
    if (b.img) return b.img;
    var cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(L.view.w * DPR));
    cv.height = Math.max(1, Math.round(b.h * DPR));
    var c = cv.getContext("2d");
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    var x0 = L.pad, pad = L.pad;
    c.textBaseline = "alphabetic";
    if (b.kind === "clause") {
      var base = pad * 0.55 + L.lh * 0.78;
      b.lines.forEach(function (line, li) {
        var y = Math.round(base + li * L.lh);
        line.words.forEach(function (w) {
          if (w.f === "ins" || w.hl) {
            c.fillStyle = T.accent;
            c.fillRect(x0 + w.x - 2, y - L.fs * 0.86, w.w + 4, L.fs * 1.12);
          }
        });
        line.words.forEach(function (w) {
          c.font = w.f === "num" ? L.fonts.num : L.fonts.body;
          c.fillStyle = T.ink;
          c.fillText(w.t, x0 + w.x, y);
          if (w.f === "del") {
            c.fillRect(x0 + w.x - 1, y - L.fs * 0.34, w.w + 2, Math.max(1.5, L.fs * 0.11));
          }
        });
      });
      if (b.footLines.length) {
        var fy = base + b.lines.length * L.lh + 3 - L.lh * 0.15;
        b.footLines.forEach(function (line, li) {
          line.words.forEach(function (w) {
            c.font = L.fonts.foot;
            c.fillStyle = T.ink;
            c.fillText(w.t, x0 + pad + w.x, Math.round(fy + li * L.footLh));
          });
        });
      }
      dottedRule(c, x0, b.h - 1, L.view.w - pad * 2);
    } else if (b.kind === "heading") {
      c.font = b.size + "px " + T.display;
      c.fillStyle = T.ink;
      var hy = Math.round(pad * 0.9 + L.fs * 1.3 * 0.9);
      c.fillText(b.text.toUpperCase(), x0, hy);
      c.fillStyle = T.accent;
      c.fillRect(x0, hy + 4, Math.min(L.view.w - pad * 2, c.measureText(b.text.toUpperCase()).width), Math.max(3, L.fs * 0.24));
      c.fillStyle = T.ink;
      c.fillRect(x0, hy + 4 + Math.max(3, L.fs * 0.24), Math.min(L.view.w - pad * 2, c.measureText(b.text.toUpperCase()).width), 1.2);
    } else if (b.kind === "title") {
      var size = L.fs * 2.3;
      CAST.icon(c, x0 + size * 0.5, pad * 1.1 + size * 0.5, size);
      c.font = L.fonts.title;
      c.fillStyle = T.ink;
      c.fillText(app.name.toUpperCase(), x0 + size * 1.25, pad * 1.1 + size * 0.86);
      c.font = L.fonts.body;
      var ty = pad * 1.1 + size + L.lh * 1.05;
      b.lines.forEach(function (line, li) {
        line.words.forEach(function (w) { c.fillText(w.t, x0 + w.x, ty + L.lh * li); });
      });
      dottedRule(c, x0, b.h - 2, L.view.w - pad * 2);
    } else if (b.kind === "end") {
      c.font = L.fonts.bold;
      c.fillStyle = T.ink;
      b.lines.forEach(function (line, li) {
        line.words.forEach(function (w) { c.fillText(w.t, x0 + w.x, Math.round(pad * 1.2 + L.lh * 0.8 + li * L.lh)); });
      });
    }
    b.img = cv;
    return cv;
  }

  // Grey is halftone on white: a rule made of dots
  function dottedRule(c, x, y, w) {
    c.fillStyle = T.ink;
    for (var i = 0; i < w; i += 4) c.fillRect(x + i, y, 1.4, 1.4);
  }

  // ---------------------------------------------------------------------------
  // The round
  // ---------------------------------------------------------------------------
  function freshMods() {
    return { speed: 1, size: 1, catch: 1, wrong: 1, free: 0, hint: 0, popups: 1, highlight: false, streak: 1 };
  }

  function reset(sh) {
    shell = sh;
    T = sh.tokens;
    CAST.init(T, DPR);
    run = {
      score: 0, caught: 0, missed: 0, wrong: 0, fees: 0, rights: RIGHTS, streak: 0, best: 0,
      used: {}, taken: [], agreed: [], real: [], mods: freshMods(), daily: sh.daily, quick: 0, popupsClosed: 0,
      hints: 0
    };
    rounds++;
    // the special lines can be said again; the rest carry on through their piles
    ["sting", "small"].forEach(function (k) { delete piles["legal" + k]; });
    if (!hudEls) buildHud();
    stampCache = {};
    startStage(FIRST);
  }

  function startStage(i) {
    stage = i;
    run.stageCaught = 0;
    run.stageBad = 0;
    run.stageMissed = 0;
    run.stageWrong = 0;
    layout();
    buildDoc(i);
    measureAll();
    // two blank lines over the title: clauses from the first second
    scroll = -L.lh * 2;
    speed = 0;
    hitch = 0;
    phase = "read";
    stageClock = phaseClock = 0;
    sel = -1;
    hover = -1;
    popup = null;
    arm = null;
    pen = 0;
    wrongAt = -99;
    bubbles = [];
    fx = [];
    pops = [];
    footer = 0;
    pending = fling = pull = skimmed = 0;
    gesture = { left: 0, wheelAt: -9 };
    signs = [];
    greetAt = -1;
    greeted = {};
    drag = null;
    accepted = false;
    waited = 0;
    noticed = false;
    hintNow = null;
    verdict = null;
    ring = null;
    autoT = 0;
    bg = null;
    hudBoxes = null;
    said = { legal: -9, mascot: -9 };
    talkedOut = 0;
    nextUp = null;
    paintHud();
  }

  function scrollSpeed() {
    var st = STAGES[stage];
    var progress = clamp(scroll / Math.max(1, docH - L.view.h), 0, 1);
    // the same reading on every screen: slower on a short page, where a line is
    // up for less time, and on a tall one, where there's less page still to come
    var lines = L.view.h / L.lh, fit = clamp(lines / 15, 0.84, 1) * clamp(1.24 - lines * 0.012, 0.84, 1);
    return st.lps * L.lh * run.mods.speed * (1 + st.ramp * progress) * fit * slow;
  }

  // A slow reader going down the page a clause at a time, as each one is all
  // there to read: true once they'd have read every clause in the terms
  function allRead(dt) {
    for (var i = 0; i < doc.length; i++) {
      var b = doc[i];
      if (!isClause(b) || b.state !== "open" || b.top + b.h * 0.5 < scroll) continue;
      // (and a moment to decide about each)
      if ((b.read || 0) >= b.text.length + (b.foot ? b.foot.length : 0) + 6) continue;
      if (b.top + b.h - scroll <= L.view.h) b.read = (b.read || 0) + SLOW_READER * dt;
      return false;
    }
    return true;
  }

  function update(dt, input) {
    var state = shell.state();
    if (state !== "playing") {
      prev.up = input.up; prev.down = input.down; prev.action = input.action;
      if (state === "ending") cosmetics(dt);
      return;
    }
    clock += dt;
    stageClock += dt;
    phaseClock += dt;
    if (pen > 0 && pen - dt <= 0) say("legal", "Fine. Have it back.", true);
    takeTurns();
    pen = Math.max(0, pen - dt);
    shake = Math.max(0, shake - dt * 3);

    keys(input, dt);
    if (AUTOPILOT) autopilot(dt);
    // the cast say hello once the notice has gone, so it isn't said under it,
    // and wait their turn while they're answering something you did, so a
    // hello never talks over what your strike got
    var briefOn = briefUp();
    if (greetAt < 0 && (!briefOn || stageClock > 9)) greetAt = stageClock;
    if (greetAt >= 0 && phase === "read") {
      var since = stageClock - greetAt, floor = !talking() && !nextUp;
      if (!greeted.mascot && since >= 0.3 && floor && !speaking("mascot")) { greeted.mascot = true; say("mascot", app.hello, true); }
      else if (!greeted.legal && since >= 3.3 && floor && !speaking("legal")) { greeted.legal = true; say("legal", app.legal, true); }
    }

    if (phase === "read") {
      var target = scrollSpeed() * clamp(stageClock / 1.6, 0, 1);
      // the notice sits over the bottom of the page, where the clauses come in:
      // the page creeps while it's up
      if (briefOn) target *= 0.3;
      if (hitch > 0) { hitch -= dt; target *= 0.12; }
      // no more clauses to come, and time for a slow reader to have read them
      // all: the terms run on to Accept, instead of leaving you waiting for it
      // (but not while Legal has your pen)
      if (!briefOn && !popup && !arm && allRead(dt) && pen <= 0) target *= RUN_ON;
      // Legal's hand is on the page while he writes: it barely moves
      if (arm && arm.phase !== "back") target *= 0.2;
      speed += (target - speed) * Math.min(1, dt * 7);
      // pushes (the wheel, Down, a flick's glide) stop short of anything unread
      var take = pending * Math.min(1, dt * 10);
      pending -= take;
      fling *= Math.exp(-dt * 3.4);
      if (fling < 5) fling = 0;
      var glide = Math.min(fling * dt, gesture.left);
      gesture.left -= glide;
      if (gesture.left <= 0) fling = 0;
      var base = scroll + speed * dt, push = take + glide, limit = pushLimit();
      if (push > 0 && base + push > limit) {
        push = Math.max(0, limit - base);
        pending = fling = 0;
      }
      scroll = Math.min(maxScroll() + 0.5, base + push);
      var end = doc[doc.length - 1];
      if (end.top + end.h - scroll <= acceptAt()) {
        phase = "accept";
        phaseClock = 0;
        speed = 0;
        sfx.ding();
        // the highlight goes to the button that matters, whatever played last,
        // so a first key press accepts rather than striking a clause (Up goes
        // back to the clauses), and a press in the same instant does nothing
        sel = ACCEPT; jumped = clock;
      }
      // pop-ups, part way through
      var progress = scroll / Math.max(1, docH - L.view.h);
      if (!popup && !arm && popupPlan.length && progress >= popupPlan[0].at) openPopup(popupPlan.shift().def);
      // Legal's edits: on a clause in the upper middle of the page beside the
      // phone, and lower down on a phone, where his arm comes up from the
      // strip under the page (so it crosses as few lines as it can). The
      // page holds still while he writes, so there's time to read it again.
      // He waits for the notice to go, so his arm isn't under it.
      if (STAGES[stage].amend && !arm && !popup && !briefOn) {
        var lo = L.strip ? 0.4 : 0.2, hi = L.strip ? 0.84 : 0.6;
        for (var a = 0; a < doc.length; a++) {
          var b = doc[a];
          if (b.type !== "amendable" || b.state !== "open") continue;
          var y = b.top - scroll;
          if (y + b.h < L.view.h * hi && y > L.view.h * lo) { startAmend(b); break; }
        }
      }
    } else if (phase === "accept") {
      footer = Math.min(1, footer + dt * 4);
      waited = allRead(dt) ? waited + dt : 0;
      if (!accepted && waited > WAIT_ACCEPT) acceptAll(true);
    }

    // how long each clause has been all there to read (not under a pop-up or the notice)
    if (!popup) {
      var clear = L.view.h;
      if (briefOn) {
        var br = briefEl.getBoundingClientRect(), base = root.getBoundingClientRect();
        if (br.height) clear = Math.min(clear, br.top - base.top - L.view.y);
      }
      // (clear of the very edges, where nobody's reading yet)
      var edge = L.lh * 0.5;
      doc.forEach(function (b) {
        if (!isClause(b) || b.state !== "open") return;
        var y = b.top - scroll;
        if (y >= edge && y + b.h <= clear - edge) b.shown = (b.shown || 0) + dt;
      });
    }
    // anything bad that scrolls away unstruck is signed
    doc.forEach(function (b) {
      if (isClause(b) && b.state === "open" && isBad(b) && b.top + b.h * 0.5 - scroll < 0) missed(b);
    });
    keepSelection();

    if (!drag) pull += (0 - pull) * Math.min(1, dt * 14);
    if (popup) popup.t += dt;
    if (arm) tickArm(dt);
    cosmetics(dt, true);
    pickHint();
    paintHud();
  }

  // what keeps moving after the round stops: bubbles, ink, points, the cast
  function cosmetics(dt, playing) {
    if (!playing) { phaseClock += dt; clock += dt; }
    if (phase === "done" || phase === "accept") footer = Math.min(1, footer + dt * 4);
    bubbles = bubbles.filter(function (bb) { bb.t += dt; return bb.t < bb.life; });
    signs = signs.filter(function (e) { e.t += dt; return e.t < SIGNED_MS; });
    fx = fx.filter(function (e) { e.t += dt; return e.t < e.life; });
    pops = pops.filter(function (e) { e.t += dt; return e.t < POP_LEN; });
  }

  // ---------- Striking ----------
  function strike(b) {
    if (!isClause(b) || b.state !== "open" || phase === "done" || accepted) return;
    if (pen > 0) {
      sfx.nope();
      if (!fx.some(function (e) { return e.kind === "nopen"; })) {
        shell.callout("Pen: confiscated", { sound: false, ms: 900 });
        fx.push({ kind: "nopen", t: 0, life: 1 });
      }
      return;
    }
    b.struckAt = clock;
    waited = 0;
    if (arm && arm.b === b) arm.phase = "back";
    if (isBad(b)) caught(b); else wrong(b);
  }

  function caught(b) {
    b.state = "struck";
    var before = Math.floor(run.streak);
    run.streak += run.mods.streak;
    var mult = Math.min(4, 1 + Math.floor(run.streak / 3));
    var points = Math.round(POINTS[b.type === "small" ? "small" : b.type] * run.mods.catch * mult * (b.hinted ? 0.5 : 1));
    run.score += points;
    run.caught++;
    run.stageCaught++;
    run.best = Math.max(run.best, Math.floor(run.streak));
    pops.push({ text: "Struck: +" + points + (mult > 1 ? " x" + mult : ""), y: b.top + b.h * 0.3, b: b, t: 0 });
    judge(true, b);
    tell("bar", "Accept at the bottom");
    splat(b);
    hitch = 0.22;
    if (!calm()) { shake = Math.max(shake, 0.5); pull = Math.max(pull, 5); }
    sfx.strike(mult);
    var s = Math.floor(run.streak);
    if (s !== before && (s === 5 || s === 10 || s === 15)) {
      shell.callout(s === 5 ? "Reading: suspicious" : s === 10 ? "Account: flagged" : "Legal: informed", { sound: false, ms: 1100 });
      say("legal", "streak", true);
    } else if (b.type === "amend") {
      say("legal", "amendCaught", true);
    } else if ((b.type === "sting" || b.type === "small") && pile("legal", b.type).length && Math.random() < 0.75) {
      // there are only three of each: once a round, then it's the usual remarks
      say("legal", b.type, true);
    } else if (Math.random() < 0.55) {
      if (Math.random() < 0.3) say("mascot", "caught");
      else say("legal", "caught");
    }
    run.learned = run.learned || {};
    run.learned.strike = true;
    if (b.type === "sting") run.learned.sting = true;
    if (b.type === "small") run.learned.small = true;
    if (b.type === "amend") run.learned.amend = true;
  }

  function wrong(b) {
    b.state = "stet";
    run.streak = 0;
    run.wrong++;
    run.stageWrong++;
    var free = run.mods.free > 0;
    judge(false, b);
    again();
    if (free) {
      run.mods.free--;
      shell.callout("Legal aid", { sound: false, ms: 900 });
      pops.push({ text: "Normal clause: free", y: b.top + b.h * 0.3, b: b, t: 0, bad: true });
    } else {
      var cost = Math.round(WRONG * run.mods.wrong);
      run.score = Math.max(0, run.score - cost);
      run.fees += FEE;
      pops.push({ text: "Normal clause: -" + cost, y: b.top + b.h * 0.3, b: b, t: 0, bad: true });
    }
    sfx.wrong();
    if (!calm()) shake = Math.max(shake, 0.3);
    if (b.real) run.real.push(b);
    if (clock - wrongAt < PEN_GAP && !free) {
      pen = PEN_TIME;
      wrongAt = -99;
      shell.callout("Pen: confiscated", { ms: 1300 });
      say("legal", "pen", true);
      sfx.snatch();
    } else {
      wrongAt = clock;
      // a real clause that only sounds bad: that's the joke, so Legal says so
      if (b.real) say("legal", "real", true);
      else if (Math.random() < 0.25) say("mascot", "wrong", true);
      else say("legal", "wrong", true);
    }
  }

  function missed(b) {
    b.state = "signed";
    b.signedAt = clock;
    run.streak = 0;
    run.missed++;
    run.stageMissed++;
    if (stage !== PRACTICE) run.rights--;
    run.agreed.push(b);
    sfx.signed();
    judge(false);
    again();
    // said on the app's header, just over where it went: what it cost
    pops.push({ text: stage === PRACTICE ? "Got away. Practice: right kept" : "Got away: right -1", top: true, t: 0, bad: true });
    if (stage !== PRACTICE) tell("rights", LOSE);
    // it goes off the top half read, so say so where you're looking: a Signed
    // stamp pinned at the top of the page, and the right going in the HUD
    signs.push({ t: 0, x: L.view.x + L.view.w * (0.3 + ((b.top * 7) % 40) / 100), tilt: ((b.top * 13) % 9 - 4) * 0.02 });
    if (Math.random() < 0.7) say("legal", "missed");
    else say("mascot", "missed");
    if (run.rights <= 0) end("rights");
  }

  // ink flicked off the stamp
  function splat(b) {
    if (calm()) return;
    var at = stampSpot(b, b.top, L.fs * 3.3);
    for (var i = 0; i < 8; i++) {
      var a = Math.random() * Math.PI * 2, v = 50 + Math.random() * 90;
      fx.push({ kind: "ink", t: 0, life: 0.45, y0: at.y, x: at.x - L.fs * 1.5,
                vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.4 + Math.random() * 2.2 });
    }
  }

  // ---------- Pop-ups ----------
  function openPopup(def) {
    popup = { def: def, t: 0 };
    sfx.ding();
    if (Math.random() < 0.3) say("mascot", "popup");
  }
  function closePopup() {
    if (!popup) return;
    if (popup.t < 1.5) {
      run.score += POPUP_FAST;
      pops.push({ text: "Closed fast: +" + POPUP_FAST, y: scroll + L.view.h * 0.4, t: 0 });
    }
    run.popupsClosed++;
    run.learned = run.learned || {};
    run.learned.popup = true;
    popup = null;
    sfx.tick();
  }
  function popupRect() {
    var v = L.view;
    var w = Math.min(v.w - L.pad * 2, L.fs * 19), h = L.fs * 8.4;
    // on narrow screens, above the speech bubbles that rise from the bottom
    var top = v.h * 0.36 - h / 2;
    if (L.mode !== "wide") top = Math.max(L.pad * 0.5, Math.min(top, v.h * 0.56 - h));
    return { x: v.x + (v.w - w) / 2, y: v.y + top, w: w, h: h };
  }

  // ---------- Legal's edits ----------
  function startAmend(b) {
    arm = { b: b, t: 0, phase: "reach" };
    say("legal", "amend", true);
  }
  function tickArm(dt) {
    arm.t += dt;
    if (arm.phase === "reach" && arm.t > 0.5) { arm.phase = "write"; arm.t = 0; sfx.scribble(); }
    else if (arm.phase === "write" && arm.t > 0.7) {
      var b = arm.b;
      if (b.state === "open") {
        b.amended = true;
        b.type = "amend";
        b.amendedAt = clock;
        b.verdict = null;          // the autopilot has to read it again too
        b.seen = 0;
        b.read = 0;
        measure(b);
        reflow();
      }
      arm.phase = "back";
      arm.t = 0;
    } else if (arm.phase === "back" && arm.t > 0.45) arm = null;
  }
  // where on the screen Legal's pen goes: the word he's changing
  function armTarget() {
    var b = arm.b, y = L.view.y + b.top - scroll, x = L.view.x + L.view.w * 0.5;
    var found = false;
    (b.lines || []).forEach(function (line, li) {
      line.words.forEach(function (w) {
        if (!found && (w.f === "del" || w.t.replace(/[.,;:]+$/, "") === b.from.split(" ")[0])) {
          x = L.view.x + L.pad + w.x + w.w * 0.5;
          y += L.pad * 0.55 + L.lh * (li + 0.5);
          found = true;
        }
      });
    });
    if (!found) y += b.h * 0.5;
    return { x: x, y: y };
  }

  // ---------- Accept ----------
  function acceptAll(forYou) {
    if (accepted || phase !== "accept") return;
    accepted = true;
    run.learned = run.learned || {};
    run.learned.accept = true;
    var signed = 0;
    doc.forEach(function (b) {
      if (isClause(b) && b.state === "open" && isBad(b)) {
        b.state = "signed";
        b.signedAt = clock;
        b.atAccept = true;
        run.missed++;
        run.stageMissed++;
        if (stage !== PRACTICE) run.rights--;
        run.agreed.push(b);
        signed++;
      }
    });
    run.streak = signed ? 0 : run.streak;
    sfx.jingle();
    shell.callout("Accepted", { ms: 1400, tilt: -4 });
    // one of them sees you off, unless there's somebody still talking
    nextUp = null;
    if (!talking()) {
      if (forYou) say("mascot", C.lines.mascot.waited, true);
      else say(Math.random() < 0.65 ? "mascot" : "legal", "accept", true);
    }
    if (run.rights <= 0) { paintHud(); end("rights"); return; }
    var kept = Math.max(0, run.rights);
    var bonus = kept * PER_RIGHT + (run.stageMissed === 0 && run.stageWrong === 0 ? CLEAN : 0);
    run.score += bonus;
    pops.push({ text: "Accepted: +" + bonus, y: scroll + L.view.h * 0.5, t: 0 });
    // the HUD only repaints in play: show the bonus before the round stops
    paintHud();
    phase = "done";
    if (stage < STAGES.length - 1) stageClear();
    else end("done");
  }

  function decline() {
    sfx.nope();
    shell.callout(app.decline, { sound: false, ms: 1200 });
    say("mascot", "decline", true);
  }

  // ---------- Between apps ----------
  // The same order for everyone today, whatever they picked last time: what
  // they've taken already drops out and the next in line moves up
  function offer() {
    rnd = stream(stage, 4);
    return shuffle(PERKS.slice()).filter(function (p) { return run.taken.indexOf(p.id) < 0; }).slice(0, 3);
  }

  // The panel that follows comes up once whoever's talking has had their say:
  // the Clerk reads its stamp out about half a second in
  function afterLastWord(ms) { return Math.max(ms, talking() * 1000 - 400); }

  function stageStamp() {
    var total = run.stageCaught + run.stageMissed;
    var share = total ? run.stageCaught / total : 1;
    if (share >= 1 && run.stageWrong === 0) return "Approved";
    if (share >= 0.7) return "Pending review";
    if (share >= 0.4) return "Not approved";
    return "Rejected";
  }

  function stageClear() {
    // up to two rights back between apps (never over five; Cooling-off can)
    var restored = Math.max(0, Math.min(2, RIGHTS - run.rights));
    run.rights += restored;
    paintHud();
    var offers = offer();
    var next = C.apps[stage + 1];
    var total = run.stageCaught + run.stageMissed;
    var stamp = stageStamp();
    var stats = [
      { label: "Struck", value: run.stageCaught + "/" + total },
      { label: "Wrong strikes", value: String(run.stageWrong) },
      { label: "Signed away", value: String(run.stageMissed) },
      { label: "Rights", value: run.rights + (restored === 2 ? " (two back)" : restored ? " (one back)" : "") },
      { label: "Score", value: fmt(run.score) }
    ];
    shell.interlude({
      stamp: stamp,
      tilt: stamp === "Approved" ? -5 : 4,
      heading: app.installed,
      line: app.after,
      stats: stats,
      ask: "Next: " + next.name + ". Pick one.",
      choices: offers.map(function (p) { return { label: p.label, detail: p.detail }; }),
      delay: afterLastWord(1500)
    }).then(function (i) {
      var p = offers[i] || offers[0];
      if (p) { run.taken.push(p.id); p.apply(run.mods); }
      startStage(stage + 1);
      shell.next();
    });
  }

  // ---------- The end ----------
  function end(why) {
    if (phase === "over") return;
    phase = "over";
    popup = null;
    arm = null;
    nextUp = null;
    var total = run.caught + run.missed;
    var share = total ? run.caught / total : 0;
    var finished = why === "done";
    var rank;
    if (finished && share >= 0.9 && run.wrong <= 3) rank = 0;
    else if (finished && share >= 0.7) rank = 1;
    else if (finished || stage >= 2) rank = 2;
    else rank = 3;
    var score = Math.round(run.score);
    var rec = shell.record(score);
    paintHud();
    var heading, line;
    if (finished) {
      heading = run.caught + " of " + total + " struck.";
      line = RANKS[rank].line;
    } else {
      heading = "No rights left.";
      // out early, it's the business model; out late, the last right went too
      line = rank === 3 ? RANKS[3].line : "The last one was the right to complain about it.";
    }
    var worst = run.agreed.filter(function (b) { return b.type === "bad"; });
    var quote = (worst.length ? pick(worst) : run.agreed.length ? pick(run.agreed) : null);
    // a real clause struck as a bad one is the sharpest thing in the run: quote that first
    if (run.real.length) line += " You struck this: “" + pick(run.real).text + "” That one's real.";
    else if (quote) line += " You also agreed to this: “" + agreedText(quote) + "”";
    else line += " Then you pressed Accept anyway. There was no other button.";
    // short, so they sit on one or two rows on a phone's square screen
    var stats = [
      { label: "Score", value: fmt(score) },
      { label: "Struck", value: run.caught + "/" + total },
      { label: rec.isNew ? (run.daily ? "New best today" : "New best") : (run.daily ? "Best today" : "Best"),
        value: fmt(rec.isNew ? score : rec.best || 0), highlight: rec.isNew }
    ];
    if (run.fees) stats.splice(2, 0, { label: "Legal fees", value: "£" + fmt(run.fees) });
    if (!finished) stats.splice(1, 0, { label: "App", value: (stage + 1) + " of 4" });
    if (run.daily) stats.unshift({ label: "Run", value: shell.today });
    shell.finish({
      place: rank + 1, total: 4, stamp: RANKS[rank].stamp, heading: heading, line: line, stats: stats,
      share: fmt(score) + " points, " + run.caught + " of " + total + " bad clauses struck" + (finished ? ", then accepted anyway" : ", out of rights in app " + (stage + 1) + " of 4"),
      delay: afterLastWord(1600)
    });
  }

  // What a clause you agreed to said, for the results line
  function agreedText(b) {
    return b.type === "small" ? b.text.replace(/\*$/, "") + " " + b.foot.replace(/^\*/, "") : b.amended ? amendedText(b) : b.text;
  }
  function amendedText(b) {
    return b.text.replace(b.from, b.to);
  }

  // ---------------------------------------------------------------------------
  // Controls. Click or tap a clause to strike it. On keys, up and down move a
  // highlight between the clauses on screen, and Space strikes.
  // ---------------------------------------------------------------------------
  function keys(input, dt) {
    var pressed = { up: false, down: false, action: input.action && !prev.action };
    // a fresh press of Down can push the page on; holding it down only walks
    // the highlight, so a held key can't run the terms past you
    fresh = input.down && !prev.down;
    ["up", "down"].forEach(function (k) {
      if (input[k] && !prev[k]) { pressed[k] = true; repeat[k] = 0.36; }
      else if (input[k]) {
        repeat[k] -= dt;
        if (repeat[k] <= 0) { pressed[k] = true; repeat[k] = 0.11; }
      }
    });
    prev.up = input.up; prev.down = input.down; prev.action = input.action;
    if (AUTOPILOT) return;
    if (pressed.up || pressed.down || pressed.action) {
      if (input.mode === "keys" || input.mode === "pad") {
        if (!keyMode) {
          keyMode = true;
          hover = -1;
          if (!popup && sel === -1) { sel = firstOnScreen(); if (pressed.action && phase !== "accept") return; }
        }
      }
    }
    if (popup) {
      if (pressed.action) closePopup();
      return;
    }
    var was = sel;
    if (pressed.down) moveSel(1);
    if (pressed.up) moveSel(-1);
    // screen readers hear the clause the highlight lands on
    if (sel !== was) {
      if (sel === ACCEPT) shell.announce("Accept. There is no other button.");
      else if (sel === DECLINE) shell.announce("Decline.");
      else if (sel >= 0) shell.announce(doc[sel].num + ". " + (doc[sel].amended ? amendedText(doc[sel]) : doc[sel].text) + (doc[sel].foot ? " " + doc[sel].foot : ""));
    }
    if (pressed.action) {
      if (sel === ACCEPT && clock - jumped < 0.3) sfx.tick();
      else if (sel === ACCEPT) acceptAll(false);
      else if (sel === DECLINE) decline();
      // the highlight has just moved by itself (its clause scrolled away):
      // a press this quick was meant for the old one, so it strikes nothing
      else if (sel >= 0 && clock - jumped < 0.3) sfx.tick();
      // at the end, a press on a clause that's already dealt with goes to Accept
      else if (sel >= 0 && doc[sel].state !== "open" && phase === "accept") { sel = ACCEPT; shell.announce("Accept. There is no other button."); }
      else if (sel >= 0) strike(doc[sel]);
      else if (phase === "accept") { sel = ACCEPT; }
    }
  }

  var briefEl = null;
  function briefUp() {
    briefEl = briefEl || root.querySelector(".kit-brief");
    return !!(briefEl && briefEl.classList.contains("is-on"));
  }

  function onScreen(b) {
    var y = b.top - scroll;
    return y + b.h > 2 && y < L.view.h - 4;
  }
  // still on screen and not yet past the top; "open" ones can still be struck
  function strikable(b) { return isClause(b) && b.top + b.h * 0.5 - scroll >= 0 && onScreen(b); }
  function choosable(b) { return strikable(b) && b.state === "open"; }

  function firstOnScreen() {
    for (var i = 0; i < doc.length; i++) if (choosable(doc[i]) && doc[i].top - scroll >= -doc[i].h * 0.3) return i;
    return phase === "accept" ? ACCEPT : -1;
  }

  function moveSel(dir) {
    sfx.tick();
    if (sel === DECLINE) { if (dir < 0) sel = ACCEPT; return; }
    if (sel === ACCEPT) {
      if (dir > 0) { sel = DECLINE; return; }
      for (var j = doc.length - 1; j >= 0; j--) if (choosable(doc[j])) { sel = j; return; }
      return;
    }
    if (sel < 0) { sel = firstOnScreen(); return; }
    for (var i = sel + dir; i >= 0 && i < doc.length; i += dir) {
      if (choosable(doc[i])) { sel = i; return; }
      if (dir > 0 && doc[i].top - scroll > L.view.h) break;
    }
    if (dir > 0 && phase === "accept") sel = ACCEPT;
    else if (dir > 0 && fresh) { startGesture(); pushAhead(L.lh * 3); }
  }
  var fresh = false;

  // the highlight can't stay on a clause that's scrolled away
  var jumped = -9;   // when the highlight last moved by itself
  function keepSelection() {
    if (sel >= 0 && !strikable(doc[sel])) {
      sel = firstOnScreen();
      jumped = clock;
    }
    if (hover >= 0 && !strikable(doc[hover])) hover = -1;
  }

  // what's under a point on the screen
  function hit(x, y) {
    var v = L.view;
    if (x < v.x || x > v.x + v.w || y < v.y || y > v.y + v.h) return -1;
    var dy = y - v.y + scroll - pull;
    for (var i = 0; i < doc.length; i++) {
      var b = doc[i];
      if (dy >= b.top - 3 && dy < b.top + b.h + 3 && isClause(b)) return i;
    }
    return -1;
  }
  function inRect(x, y, r) { return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

  function pointAt(e) {
    var box = root.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  }
  function ignore(e) {
    var t = e.target;
    return t && t.closest && t.closest(".kit-panel, .kit-bar, .kit-pad, button, a");
  }

  // A mouse click strikes straight away. A finger strikes when it lifts, so a
  // finger that drags scrolls the page on instead: forwards only, like the
  // real thing, with a bit of give if you pull it back.
  var drag = null;
  root.addEventListener("pointerdown", function (e) {
    if (!shell || shell.state() !== "playing" || ignore(e) || AUTOPILOT) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    var p = pointAt(e);
    keyMode = false;
    if (popup) {
      if (inRect(p.x, p.y, popupRect())) closePopup();
      // a pop-up still up at the end doesn't stand in the way of Accept
      else if (phase === "accept" && inRect(p.x, p.y, acceptRects().acceptHit)) { closePopup(); acceptAll(false); }
      return;
    }
    if (phase === "accept") {
      // the buttons answer to a fingertip's worth around them (56px at least)
      var r = acceptRects();
      if (inRect(p.x, p.y, r.acceptHit)) { acceptAll(false); return; }
      if (inRect(p.x, p.y, r.declineHit)) { decline(); return; }
      if (inRect(p.x, p.y, r.panel)) return;
    }
    if (e.pointerType === "mouse") {
      var i = hit(p.x, p.y);
      if (i >= 0) strike(doc[i]);
      return;
    }
    drag = { id: e.pointerId, y0: p.y, last: p.y, t: performance.now(), moved: false, v: 0 };
    startGesture();
    fling = 0;
  });
  root.addEventListener("pointermove", function (e) {
    if (!shell || AUTOPILOT) return;
    var p = pointAt(e);
    if (drag && e.pointerId === drag.id) {
      if (!drag.moved && Math.abs(p.y - drag.y0) > 10) drag.moved = true;
      var now = performance.now(), dy = drag.last - p.y, ms = Math.max(1, now - drag.t);
      drag.last = p.y;
      drag.t = now;
      if (drag.moved && shell.state() === "playing") {
        if (dy > 0) pushAhead(dy, true);
        else pull = Math.min(30, pull - dy * 0.35);
        drag.v = drag.v * 0.6 + (dy / ms * 1000) * 0.4;
      }
      return;
    }
    if (e.pointerType !== "mouse") return;
    pointer.x = p.x; pointer.y = p.y; pointer.mouse = true;
    if (shell.state() !== "playing") return;
    if (Math.abs(e.movementX) + Math.abs(e.movementY) > 0) keyMode = false;
    hover = popup ? -1 : hit(p.x, p.y);
  });
  function lift(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    if (!shell || shell.state() !== "playing") return;
    if (!d.moved) {
      if (e.type === "pointercancel") return;
      var p = pointAt(e), i = hit(p.x, p.y);
      if (i >= 0) strike(doc[i]);
      return;
    }
    // a flick keeps it going for a moment, with what's left of the half a
    // screen this push is allowed (the glide in update spends it)
    if (d.v > 150 && performance.now() - d.t < 120 && gesture.left > 0) {
      fling = Math.min(L.view.h * 1.6, d.v);
      sfx.flick(Math.min(fling, gesture.left * 3.4));
    }
  }
  root.addEventListener("pointerup", lift);
  root.addEventListener("pointercancel", lift);
  root.addEventListener("pointerleave", function () { hover = -1; });
  // the wheel reads ahead too (and never scrolls the page under the game).
  // A run of wheel events with no pause between them is one push: a
  // trackpad swipe and its momentum count once
  root.addEventListener("wheel", function (e) {
    if (!shell || shell.state() !== "playing" || AUTOPILOT) return;
    e.preventDefault();
    var now = performance.now() / 1000;
    if (now - gesture.wheelAt > 0.3) startGesture();
    gesture.wheelAt = now;
    var dy = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaMode === 2 ? e.deltaY * L.view.h : e.deltaY;
    if (dy > 0) pushAhead(dy * 0.8);
    else pull = Math.min(30, pull - dy * 0.15);
  }, { passive: false });

  // Read ahead: push the page on, faster than it scrolls by itself. You can't
  // push it back. Legal is all for it. But a push never carries a clause off
  // the top before it's been all on screen for a moment (READ), and one push
  // moves the page half a screen at most, so a flick, a trackpad swipe or a
  // held key can't sign away clauses nobody saw.
  function startGesture() { gesture.left = L.view.h * 0.5; }
  function pushAhead(px, now) {
    if (phase !== "read" || popup || accepted) return;
    px = Math.min(px, gesture.left);
    if (px <= 0) return;
    gesture.left -= px;
    if (now) scroll = Math.max(scroll, Math.min(maxScroll(), scroll + px, pushLimit()));
    else pending += px;
    skimmed += px;
    if (skimmed > L.view.h * 0.9 && clock - lastSkim > 9) {
      skimmed = 0;
      lastSkim = clock;
      say(Math.random() < 0.7 ? "legal" : "mascot", "skim", true);
    }
  }
  // How far a push may take the page: the first clause that hasn't yet been
  // all on screen for READ seconds stays all on screen, far enough down that
  // the page scrolling by itself gives it the rest of that time before its
  // top goes off (and longer again before it's signed)
  function pushLimit() {
    var v = scrollSpeed();
    for (var i = 0; i < doc.length; i++) {
      var b = doc[i];
      if (!isClause(b) || b.state !== "open" || (b.shown || 0) >= READ) continue;
      if (b.top + b.h * 0.5 <= scroll) continue;
      return b.top - L.lh * 0.5 - (READ - (b.shown || 0)) * v - 2;
    }
    return Infinity;
  }
  // Accept comes up when the end of the terms is clear of the panel it sits on
  function acceptAt() { return Math.min(L.view.h * 0.66, L.view.h - footerH() - L.lh * 0.5); }
  function maxScroll() {
    var end = doc[doc.length - 1];
    return end.top + end.h - acceptAt();
  }

  // ---------------------------------------------------------------------------
  // The autopilot (?autopilot, ?clip): reads each clause once it's fully on
  // screen, takes a moment over it, and strikes the bad ones. A decent reader,
  // not a perfect one, so a clip shows the whole game: it misses a few (and
  // they're signed), it falls for a real clause that sounds bad (Legal's
  // STET), and in the bank it tries Decline once before it gives in.
  // ---------------------------------------------------------------------------
  function autopilot(dt) {
    autoT -= dt;
    if (popup) {
      if (popup.t > 0.7) closePopup();
      return;
    }
    if (phase === "accept") {
      var waiting = doc.filter(function (b) { return isClause(b) && b.state === "open" && isBad(b) && onScreen(b) && b.verdict !== "miss"; });
      if (waiting.length) { aim(waiting[0]); return; }
      keyMode = true;
      if (stage === STAGES.length - 1 && !run.autoDeclined) {
        sel = phaseClock > 0.5 ? DECLINE : ACCEPT;
        if (phaseClock > 1.1) { decline(); run.autoDeclined = true; autoT = 1.4; }
        return;
      }
      sel = ACCEPT;
      if (phaseClock > 0.9 && autoT <= 0) acceptAll(false);
      return;
    }
    if (autoT > 0) return;
    for (var i = 0; i < doc.length; i++) {
      var b = doc[i];
      if (!isClause(b) || b.state !== "open" || !onScreen(b)) continue;
      var y = b.top - scroll;
      if (y + b.h > L.view.h) continue;            // not all on screen yet
      b.seen = b.seen || clock;
      if (b.verdict == null) {
        var skill = [0.9, 0.86, 0.85, 0.84][stage];
        // wrong strikes: mostly the real clauses that sound bad, and one for
        // sure once the first app's done, so a run shows Legal's STET
        var fooled = b.real ? 0.25 : run.wrong === 0 && stage >= 1 ? 0.25 : 0.02;
        b.verdict = isBad(b) ? (Math.random() < skill ? "strike" : "miss") : (Math.random() < fooled ? "strike" : "leave");
        b.readFor = 0.5 + (b.text.length + (b.foot ? b.foot.length : 0)) * 0.022;
      }
      if (b.verdict === "strike" && clock - b.seen > b.readFor) { aim(b); return; }
    }
  }
  function aim(b) {
    var i = doc.indexOf(b);
    keyMode = true;
    if (sel !== i) { sel = i; autoT = 0.18; return; }
    strike(b);
    autoT = 0.25;
  }

  // ---------------------------------------------------------------------------
  // Hints: one at a time, pointing at the thing to deal with now, until you've
  // shown you know (DESIGN.md, section 10). On a clause, a hint is a dashed
  // ring round it with a small tag on the dotted rule above it, in the gap
  // between the lines, so it never covers the words of the clause above.
  // ---------------------------------------------------------------------------
  function pickHint() {
    hintNow = null;
    var learned = run.learned || (run.learned = {});
    // one thing at a time: a ring round the scrollbar or the rights has the floor
    if (ring && ring.born <= clock) return;
    // the notice sits over the bottom of the page: while it's up, only the
    // first strike is pointed at, on a clause above it, so the first daft
    // clause is shown the moment it's there to read
    var briefOn = briefUp();
    if (briefOn && (learned.strike || popup || phase !== "read")) return;
    var clear = L.view.y + L.view.h;
    if (briefOn) {
      var br = briefEl.getBoundingClientRect(), base = root.getBoundingClientRect();
      if (br.height) clear = Math.min(clear, br.top - base.top - 4);
    }
    if (popup) {
      if (!learned.popup) {
        var r = popupRect();
        hintNow = { x: r.x + r.w / 2, y: r.y, word: touchy() ? "Tap to close" : keyMode ? "Space to close" : "Click to close" };
      }
      return;
    }
    if (phase === "accept" && !accepted) {
      if (!learned.accept) {
        var a = acceptRects();
        hintNow = { x: a.accept.x + a.accept.w / 2, y: a.panel.y, word: "There is no other button" };
      }
      return;
    }
    var want = !learned.strike ? "bad" : stage >= 1 && !learned.sting ? "sting" : stage >= 2 && !learned.small ? "small" : stage >= 3 && !learned.amend ? "amend" : null;
    if (!want) return;
    for (var i = 0; i < doc.length; i++) {
      var b = doc[i];
      if (!isClause(b) || b.state !== "open" || b.type !== want || !onScreen(b)) continue;
      var y = L.view.y + b.top - scroll;
      if (y < L.view.y + L.lh * 1.2 || y + b.h > clear) continue;
      // on keys, which way the highlight has to go to get there
      // the move's name, and on keys the key as well: "Strike it: Space"
      var word = want === "bad" ? (keyMode ? "Strike it: " + (sel === i ? "Space" : sel > i ? "Up, Space" : "Down, Space") : "Strike it")
               : want === "sting" ? "Read to the end" : want === "small" ? "Read the small print" : "Legal changed this";
      // from the left margin, where the clause starts; a sting's tag over its last words
      var x = null;
      var last = b.lines[b.lines.length - 1];
      if (want === "sting" && last) { var lw = last.words[last.words.length - 1]; x = L.view.x + L.pad + lw.x + lw.w * 0.5; }
      if (want === "amend") {
        b.lines.forEach(function (line) { line.words.forEach(function (w) { if (x == null && w.f === "ins") x = L.view.x + L.pad + w.x + w.w * 0.5; }); });
      }
      hintNow = { x: x, left: x == null, y: y, word: word, block: i };
      return;
    }
  }

  // A mistake (a daft clause got away, a normal one struck) brings the strike
  // pointer back on the next daft clause, three times a round at most, so
  // nobody is left guessing and nobody who's got it is told twice
  function again() {
    if (!run.learned || !run.learned.strike || run.hints >= HINTS) return;
    run.hints++;
    run.learned.strike = false;
  }

  // Right or wrong, said at once: the clause flashes green or red, and so
  // does the edge of the screen
  function judge(ok, b) {
    verdict = { ok: ok, born: clock };
    if (b) { b.verdict = ok; b.judgedAt = clock; }
  }

  // The scrollbar and the rights decide the round, so each gets a ring once a
  // visit, a moment after what moved it: a dashed ring round it and a word
  var LOSE = "Lose them all, it's over";      // (not "all 5": Cooling-off period gives you seven)
  function tell(what, word) {
    if (told[what] || AUTOPILOT) return;
    told[what] = true;
    ring = { what: what, word: word, born: clock + 0.7 };
  }

  // ---------------------------------------------------------------------------
  // Speech bubbles: one each, Legal's and the mascot's. Their lines are read
  // out (DESIGN.md, section 9), one voice at a time and never cut off: a
  // remark gives way to whoever's talking, and a line that has to be said
  // (force) waits for them to finish, if they nearly have. The strike itself
  // never waits: its stamp, pill and thump say what it did.
  // ---------------------------------------------------------------------------
  var PATIENCE = 2.2;                  // the longest a line waits for its turn, in seconds
  var talkedOut = 0;                   // when whoever's talking will have finished, on the game's clock
  var nextUp = null;                   // the line waiting for its turn
  function talking() { return N.sound.isMuted() ? 0 : Math.max(0, talkedOut - clock); }   // for how much longer

  // what: the words, or the name of a list of them in clauses.js ("caught").
  // Returns how long the voice takes over it: 0 if it wasn't said, or had none.
  function say(who, what, force) {
    var left = talking();
    if (left > 0) {
      if (force && left <= PATIENCE) nextUp = { who: who, what: what };
      return 0;
    }
    if (!force && clock - said[who] < 2.2) return 0;
    var text = C.lines[who][what] ? deal(who, what) : what;
    said[who] = clock;
    bubbles = bubbles.filter(function (b) { return b.who !== who; });
    bubbles.push({ who: who, text: text, t: 0, life: 1.8 + text.length * 0.045 });
    var takes = N.sound.speak(who, text, { polite: !force });
    if (takes) talkedOut = clock + takes + 0.15;   // and a breath
    return takes;
  }
  function takeTurns() {
    if (!nextUp || talking()) return;
    var n = nextUp;
    nextUp = null;
    say(n.who, n.what, true);
  }

  // Lines come off a shuffled pile, so none is heard twice before you've heard
  // the rest (what's left of a pile is first up in the next round)
  var piles = {};
  function pile(who, list) { return piles[who + list] || (piles[who + list] = C.lines[who][list].slice()); }
  function deal(who, list) {
    if (!pile(who, list).length) delete piles[who + list];
    var lines = pile(who, list);
    return lines.splice(Math.floor(Math.random() * lines.length), 1)[0];
  }
  (function () {
    var cast = { legal: ["Fine. Have it back."], mascot: [] };
    ["legal", "mascot"].forEach(function (who) {
      Object.keys(C.lines[who]).forEach(function (k) { cast[who] = cast[who].concat(C.lines[who][k]); });
    });
    C.apps.forEach(function (a) { cast.legal.push(a.legal); cast.mascot.push(a.hello); });
    N.sound.cast(VOICE_DIR, cast);
  })();
  // whose bubble is up
  function speaking(who) {
    for (var i = 0; i < bubbles.length; i++) if (bubbles[i].who === who) return bubbles[i];
    return null;
  }

  // ---------------------------------------------------------------------------
  // Sound: lo-fi, through the kit
  // ---------------------------------------------------------------------------
  var S = N.sound;
  var sfx = {
    tick: function () { S.tone(1500, 0.025, { vol: 0.03 }); },
    flick: function (v) { S.noise(0.18 + v / 4000, { type: "bandpass", freq: 1800, q: 0.7, vol: 0.05 + v / 12000 }); },
    strike: function (mult) {
      S.noise(0.09, { type: "bandpass", freq: 2600, q: 1.6, vol: 0.22 });
      S.noise(0.08, { type: "bandpass", freq: 3400, q: 1.6, vol: 0.18, delay: 0.07 });
      S.stamp(0.13);
      if (mult > 1) S.tone(520 + mult * 130, 0.09, { vol: 0.05, delay: 0.2 });
    },
    wrong: function () {
      S.noise(0.08, { type: "bandpass", freq: 2600, q: 1.6, vol: 0.18 });
      S.tone(150, 0.26, { type: "sawtooth", vol: 0.07, delay: 0.08 });
      S.tone(2100, 0.05, { vol: 0.045, delay: 0.32 });
      S.tone(2800, 0.13, { vol: 0.045, delay: 0.38 });
    },
    signed: function () {
      S.noise(0.22, { type: "bandpass", freq: 1500, q: 1.2, vol: 0.12 });
      S.tone(330, 0.36, { type: "triangle", slide: 160, vol: 0.08, delay: 0.05 });
    },
    ding: function () {
      S.tone(880, 0.08, { type: "sine", vol: 0.08 });
      S.tone(1320, 0.14, { type: "sine", vol: 0.08, delay: 0.09 });
    },
    nope: function () { S.tone(220, 0.09, { type: "square", vol: 0.05 }); S.tone(185, 0.12, { type: "square", vol: 0.05, delay: 0.09 }); },
    snatch: function () { S.whoosh(); S.tone(600, 0.2, { slide: 200, vol: 0.05 }); },
    scribble: function () {
      for (var i = 0; i < 4; i++) S.noise(0.07, { type: "bandpass", freq: 1200 + i * 300, q: 2, vol: 0.12, delay: i * 0.13 });
    },
    jingle: function () {
      [523, 659, 784, 1046].forEach(function (f, i) { S.tone(f, 0.16, { type: "square", vol: 0.045, delay: i * 0.09 }); });
      S.stamp(0.42);
    }
  };

  // ---------------------------------------------------------------------------
  // HUD: the app top left with your rights, the points top right. No streak:
  // the multiplier is on each catch's pill ("Struck: +200 x2"), where you look.
  // ---------------------------------------------------------------------------
  function buildHud() {
    var pips = "";
    for (var i = 0; i < RIGHTS + 2; i++) pips += '<span class="tc-pip"></span>';
    shell.hud.innerHTML =
      '<div class="kit-hud-tl">' +
        '<p class="kit-stat"><small>App</small><span data-stage>1/4</span></p>' +
        '<p class="kit-stat tc-rights"><small>Rights</small><span class="tc-pips" data-rights>' + pips + '</span><span class="kit-sr" data-rights-n></span></p>' +
      '</div>' +
      '<div class="kit-hud-tr">' +
        '<p class="kit-stat kit-stat-big"><span data-score>0</span><small>points</small></p>' +
      '</div>';
    hudEls = {};
    ["stage", "rights", "rights-n", "score"].forEach(function (k) { hudEls[k] = shell.hud.querySelector("[data-" + k + "]"); });
    hudEls.pips = Array.prototype.slice.call(shell.hud.querySelectorAll(".tc-pip"));
  }
  function setText(node, text) { if (node && node.textContent !== text) node.textContent = text; }
  // The rights run under the kit's buttons on a narrow screen (seven of them
  // after the Cooling-off period, or any number on a small phone): first the
  // word "Rights" goes, then the pips get smaller
  function fitPips() {
    var bar = root.querySelector(".kit-bar");
    root.classList.remove("tc-tight", "tc-tighter");
    if (!bar || !hudEls) return;
    var b = bar.getBoundingClientRect();
    var shown = hudEls.pips.filter(function (p) { return p.style.display !== "none"; });
    if (!b.width || !shown.length) return;
    function over() { return shown[shown.length - 1].getBoundingClientRect().right > b.left - 4; }
    if (over()) root.classList.add("tc-tight");
    if (over()) root.classList.add("tc-tighter");
  }
  var pipCount = 0;
  function paintHud() {
    if (!hudEls || !run) return;
    setText(hudEls.stage, (stage + 1) + "/4");
    var max = Math.max(RIGHTS, run.rights);
    if (max !== pipCount) { pipCount = max; hudFit.done = false; }
    hudEls.pips.forEach(function (p, i) {
      var want = i >= max ? "none" : "";
      if (p.style.display !== want) p.style.display = want;
      var on = i < run.rights;
      if (p.classList.contains("is-on") && !on && !calm()) {
        p.classList.remove("is-lost");
        void p.offsetWidth;
        p.classList.add("is-lost");
      }
      p.classList.toggle("is-on", on);
    });
    setText(hudEls["rights-n"], " " + Math.max(0, run.rights) + " of " + max);
    // a longer score is a wider corner: measure the HUD again
    if (hudEls.score && hudEls.score.textContent.length !== fmt(run.score).length) hudBoxes = null;
    setText(hudEls.score, fmt(run.score));
  }

  // ---------------------------------------------------------------------------
  // Drawing
  // ---------------------------------------------------------------------------
  function resize(w, h, dpr) {
    W = w; H = h; DPR = dpr;
    ctx = (shell ? shell.canvas : root.querySelector("canvas")).getContext("2d");
    if (!T) return;
    CAST.init(T, DPR);
    hudFit.done = false;
    layout();
    stampCache = {};
    bg = null;
    hudBoxes = null;
    if (doc.length) measureAll();
  }

  // The still parts, drawn once: the black ground with a little grain, the phone
  function buildBg() {
    var cv = document.createElement("canvas");
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    var c = cv.getContext("2d");
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.fillStyle = T.ink;
    c.fillRect(0, 0, W, H);
    // speckle, so nothing's perfectly clean
    var r = N.seeded(7);
    c.fillStyle = T.paper;
    for (var i = 0; i < W * H / 900; i++) {
      c.globalAlpha = 0.08 + r() * 0.16;
      c.fillRect(r() * W, r() * H, 1 + r(), 1 + r());
    }
    c.globalAlpha = 1;
    var ph = L.phone;
    if (L.mode === "wide") {
      var cx = W / 2, cy = ph.y + (H - ph.y) * 0.45, R = Math.min(W * 0.5, H * 0.95);
      [[1, 0.13], [0.8, 0.19], [0.6, 0.25], [0.4, 0.31]].forEach(function (ring, i, all) {
        var step = Math.max(4, Math.round(7 * DPR));
        var tile = document.createElement("canvas");
        tile.width = tile.height = step;
        var tc = tile.getContext("2d");
        tc.fillStyle = T.accent;
        tc.beginPath();
        tc.arc(step / 2, step / 2, step * ring[1], 0, Math.PI * 2);
        tc.fill();
        var pat = c.createPattern(tile, "repeat");
        if (pat.setTransform && window.DOMMatrix) pat.setTransform(new DOMMatrix().scale(1 / DPR));
        c.beginPath();
        c.arc(cx, cy, R * ring[0], 0, Math.PI * 2);
        if (all[i + 1]) { c.moveTo(cx + R * all[i + 1][0], cy); c.arc(cx, cy, R * all[i + 1][0], 0, Math.PI * 2, true); }
        c.fillStyle = pat;
        c.fill("evenodd");
      });
    }
    CAST.roundRect(c, ph.x, ph.y, ph.w, ph.h, ph.r);
    c.fillStyle = T.ink;
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = T.paper;
    c.stroke();
    if (L.mode === "wide") {
      // side buttons
      c.fillStyle = T.ink;
      [[ph.x - 5, ph.y + ph.r * 1.6, 5, 34], [ph.x - 5, ph.y + ph.r * 1.6 + 46, 5, 34], [ph.x + ph.w, ph.y + ph.r * 2, 5, 52]].forEach(function (b) {
        CAST.roundRect(c, b[0], b[1], b[2], b[3], 2);
        c.fill();
        c.lineWidth = 2;
        c.stroke();
      });
    }
    // the screen: paper, rounded at the top like a phone's
    var p = L.page, rr = L.mode === "wide" ? Math.round(ph.r * 0.7) : 14;
    c.beginPath();
    c.moveTo(p.x, p.y + p.h);
    c.lineTo(p.x, p.y + rr);
    c.arcTo(p.x, p.y, p.x + rr, p.y, rr);
    c.lineTo(p.x + p.w - rr, p.y);
    c.arcTo(p.x + p.w, p.y, p.x + p.w, p.y + rr, rr);
    c.lineTo(p.x + p.w, p.y + p.h);
    c.closePath();
    c.fillStyle = T.paper;
    c.fill();
    if (L.mode !== "wide") {
      // the bottom edge of the page, with the cast standing below it
      c.fillStyle = T.ink;
      c.fillRect(p.x, p.y + p.h, p.w, 2);
    }
    return cv;
  }

  function render() {
    if (!ctx || !run || !L) return;
    var state = shell.state();
    if (!hudFit.done && (state === "countdown" || state === "playing")) fitHud();
    if (!noticed && (state === "countdown" || state === "playing")) {
      noticed = true;
      notice();
    }
    if (!bg) bg = buildBg();
    var c = ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(bg, 0, 0);
    if (L.mode !== "wide") legends(c);
    var sx = 0, sy = 0;
    if (shake > 0 && !calm()) { sx = (Math.random() - 0.5) * 4 * shake; sy = (Math.random() - 0.5) * 4 * shake; }
    c.setTransform(DPR, 0, 0, DPR, sx * DPR, sy * DPR);

    drawPage(c);
    drawSigns(c);
    drawHeader(c);
    drawPills(c, true);
    if (phase === "accept" || ((phase === "done" || phase === "over") && footer > 0)) drawFooter(c);
    if (popup) drawPopup(c);
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawCast(c);
    drawFx(c);
    drawBubbles(c);
    if (state === "playing" || state === "paused") drawRing(c);
    if (hintNow && state === "playing") drawTag(c, hintNow);
    drawVerdict(c);
    // under the results and the choices between apps, the page steps back so
    // the words on top aren't read against the words underneath
    var back = state === "results" || state === "interlude";
    dim = back ? (calm() ? 1 : Math.min(1, dim + 0.07)) : 0;
    if (dim) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 0.6 * dim;
      c.fillStyle = T.ink;
      c.fillRect(0, 0, c.canvas.width, c.canvas.height);
      c.globalAlpha = 1;
    }
  }
  var dim = 0;

  // On narrow screens the HUD's corners sit over the phone's top edge: the
  // edge stops short of them, like a label on a form, rather than running
  // through the words
  function legends(c) {
    hudBottom(0, 0);
    var ph = L.phone;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.fillStyle = T.ink;
    hudBoxes.forEach(function (r) {
      if (r.bar || r.bottom < ph.y - 2) return;
      // all the way down the corner, so the phone's rounded corner doesn't
      // run through the words either (the app's header covers the rest)
      c.fillRect(r.left - 6, ph.y - 3, r.right - r.left + 12, Math.max(6, r.bottom + 2 - (ph.y - 3)));
    });
  }

  // The stage's notice goes up with the countdown, so it's read before Go
  function notice() {
    var move = touchy() ? "Tap a daft clause to strike it" : "Click a daft clause to strike it, or use Up, Down and Space";
    var close = touchy() ? "tap it to close it" : "click it or press Space";
    var text = BRIEFS[stage].replace("{move}", move).replace("{close}", close);
    var title = stage === PRACTICE ? "Practice: " + app.name : "App " + (stage + 1) + ": " + app.name;
    shell.brief({ title: title, text: text, ms: stage === 0 ? 6400 : 6800 });
  }

  function screenY(b) { return Math.round((L.view.y + b.top - scroll + pull) * DPR) / DPR; }

  function drawPage(c) {
    var v = L.view;
    c.save();
    c.beginPath();
    c.rect(v.x, v.y, v.w, v.h);
    c.clip();
    for (var i = 0; i < doc.length; i++) {
      var b = doc[i];
      var y = screenY(b);
      if (y + b.h < v.y - 2) continue;
      if (y > v.y + v.h) break;
      // the highlight: solid peach for the keys' choice, halftone for the mouse
      // (the pointer has its own ring, drawTag)
      if (keyMode && sel === i) {
        c.fillStyle = T.accent;
        c.fillRect(v.x, y, v.w, b.h);
        c.fillStyle = T.ink;
        c.fillRect(v.x, y, 5, b.h);
      } else if (!keyMode && hover === i && b.state === "open") {
        // (on keys there's one highlight only: the keys' own)
        c.fillStyle = CAST.dots(c, T.accent, DPR, 2.6);
        c.fillRect(v.x, y, v.w, b.h);
        c.fillStyle = T.accent;
        c.fillRect(v.x, y, 5, b.h);
      }
      if (b.amendedAt && clock - b.amendedAt < 0.6 && !calm()) {
        c.globalAlpha = 1 - (clock - b.amendedAt) / 0.6;
        c.fillStyle = T.accent;
        c.fillRect(v.x, y, v.w, b.h);
        c.globalAlpha = 1;
      }
      var img = blockImage(b);
      c.drawImage(img, v.x, y, v.w, b.h);
      if (isClause(b)) drawMarks(c, b, y);
    }
    drawPills(c, false);
    c.restore();
    drawScrollbar(c);
  }

  // What each strike did, said where it happened: a green pill with a tick or
  // a red one with a cross. A strike's stays inside its own clause, so it
  // never covers the one above; one that got away goes on the app's header,
  // off the page, so it never covers the next clause on its way out.
  function drawPills(c, top) {
    if (!pops.some(function (p) { return !p.top === !top; })) return;
    var rs = label(0.85, 15), rh = Math.round(rs * 1.9);
    c.save();
    c.font = rs + "px " + T.display;
    pops.forEach(function (p) {
      if (!p.top !== !top) return;
      var k = p.t / POP_LEN, rise = calm() ? 0 : Math.min(1, p.t / 0.3) * 10 + k * 10;
      var py = p.top ? L.page.y + L.status + L.bar / 2 : L.view.y + p.y - scroll + pull - rise;
      var text = p.text.toUpperCase(), rw = c.measureText(text).width + rs * 2.6;
      var rx = clamp(L.view.x + L.view.w * 0.5 - rw / 2, L.view.x + 6, L.view.x + L.view.w - rw - 12);
      if (p.b) {
        var bt = L.view.y + p.b.top - scroll + pull, lo = bt + rh / 2 + 2, hi = bt + p.b.h - rh / 2 - 2;
        py = hi < lo ? bt + p.b.h / 2 : clamp(py, lo, hi);
        // an upright iPad's long lines leave room for it after the words, short of the stamp
        var end = 0;
        p.b.lines.concat(p.b.footLines).forEach(function (line) { end = Math.max(end, line.w); });
        if (L.textW - end > rw + L.fs * (p.b.type === "amend" ? 8 : 5)) rx = Math.max(rx, L.view.x + L.pad * 2 + end);
      }
      c.globalAlpha = clamp((1 - k) * 4, 0, 1) * (calm() ? 1 : Math.min(1, p.t / 0.12));
      CAST.roundRect(c, rx, py - rh / 2, rw, rh, rh / 2);
      c.fillStyle = p.bad ? T.red : T.right;
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = T.ink;
      c.stroke();
      var ink = p.bad ? T.paper : T.ink;
      mark(c, !p.bad, rx + rs * 0.95, py, rs * 0.32, ink);
      c.fillStyle = ink;
      c.textAlign = "left";
      c.textBaseline = "middle";
      c.fillText(text, rx + rs * 1.75, py + 1);
      c.globalAlpha = 1;
    });
    c.restore();
  }

  // Red pen through the lines, a stamp, a circle round the words that gave
  // it away; "stet" for a wrong strike; a signature for one that got through
  function drawMarks(c, b, y) {
    var x0 = L.view.x + L.pad, base = y + L.pad * 0.55 + L.lh * 0.5;
    // right or wrong: the clause you struck is outlined green or red for a moment
    if (b.judgedAt != null && clock - b.judgedAt < 0.8) {
      c.save();
      c.globalAlpha = calm() ? 1 : clamp((0.8 - (clock - b.judgedAt)) / 0.3, 0, 1);
      c.strokeStyle = b.verdict ? T.right : T.red;
      c.lineWidth = 4;
      CAST.roundRect(c, L.view.x + 3, y + 2, L.view.w - 12, b.h - 4, 6);
      c.stroke();
      c.restore();
    }
    if (b.hinted && b.state === "open") {
      c.save();
      c.strokeStyle = T.accent;
      c.lineWidth = 3;
      CAST.roundRect(c, L.view.x + 4, y + 2, L.view.w - 12, b.h - 4, 10);
      c.stroke();
      c.restore();
    }
    if (b.state === "struck" || b.state === "stet") {
      var age = clock - b.struckAt;
      var each = 0.07, n = b.lines.length + (b.footLines.length || 0);
      c.strokeStyle = T.red;
      c.lineCap = "round";
      c.lineWidth = Math.max(2, L.fs * 0.17);
      c.globalAlpha = b.state === "stet" ? clamp(1 - (age - 0.35) * 2, 0.4, 1) : 1;
      var lines = b.lines.concat(b.footLines);
      lines.forEach(function (line, li) {
        var k = clamp((age - li * each) / each, 0, 1);
        if (calm()) k = age > 0 ? 1 : 0;
        if (!k) return;
        var foot = li >= b.lines.length;
        var ly = foot ? y + L.pad * 0.55 + b.lines.length * L.lh + 3 + (li - b.lines.length + 0.45) * L.footLh : base + li * L.lh;
        var lx = x0 + (foot ? L.pad : 0) - 2, w = line.w + 4;
        var wob = ((li * 37 + b.top) % 7) / 7 - 0.5;
        c.beginPath();
        c.moveTo(lx, ly + wob);
        c.quadraticCurveTo(lx + w * k * 0.5, ly - wob * 2, lx + w * k, ly + wob * 1.5);
        c.stroke();
      });
      c.globalAlpha = 1;
      if (b.state === "struck") {
        if (age > n * each) drawCulprits(c, b, y);
        drawStamp(c, b, y, age - Math.min(0.2, n * each));
      } else if (age > 0.3) {
        // Legal's "stet": let it stand
        var sw = L.fs * 3, sh = L.fs * 1.4, at = stampSpot(b, y, sw);
        c.save();
        c.translate(at.x, at.y);
        c.rotate(-0.06);
        c.fillStyle = T.accent;
        c.fillRect(-sw / 2, -sh / 2, sw, sh);
        c.lineWidth = 2;
        c.strokeStyle = T.ink;
        c.strokeRect(-sw / 2, -sh / 2, sw, sh);
        c.fillStyle = T.ink;
        c.font = Math.round(L.fs * 1.05) + "px " + T.display;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("STET", 0, 1);
        c.restore();
      }
    } else if (b.state === "signed") {
      // a signature, scrawled across it
      var sage = clamp((clock - b.signedAt) / 0.4, 0, 1);
      if (calm()) sage = 1;
      var sy = y + b.h * 0.62, sx0 = x0 + L.view.w * 0.12, sx1 = L.view.x + L.view.w * 0.82;
      c.save();
      c.beginPath();
      var steps = 30, end = Math.max(1, Math.round(steps * sage));
      for (var i = 0; i <= end; i++) {
        var t = i / steps, xx = sx0 + (sx1 - sx0) * t;
        var yy = sy + Math.sin(t * 22 + b.top) * L.fs * 0.5 * (0.6 + Math.sin(t * 5) * 0.4) - t * L.fs * 0.6;
        if (i) c.lineTo(xx, yy); else c.moveTo(xx, yy);
      }
      c.strokeStyle = T.ink;
      c.lineWidth = 2.2;
      c.lineJoin = "round";
      c.stroke();
      c.restore();
      // signed at Accept, still on the page: stamped where it is
      if (b.atAccept) {
        var s = stampImage("Signed", Math.max(12, Math.round(L.fs * 0.9))), spot = stampSpot(b, y, s.w);
        c.save();
        c.globalAlpha = calm() ? 1 : clamp((clock - b.signedAt) / 0.15, 0, 1);
        c.translate(spot.x, spot.y);
        c.rotate(0.06);
        c.drawImage(s.img, -s.w / 2, -s.h / 2, s.w, s.h);
        c.restore();
      }
    }
  }

  // A bad clause going off the top half read is signed where you can't see
  // it: a small Signed stamp lands at the top of the page for a moment
  function drawSigns(c) {
    if (!signs.length) return;
    var s = stampImage("Signed", Math.max(12, Math.round(L.fs * 0.95)));
    signs.forEach(function (e, n) {
      var k = clamp(e.t / 0.25, 0, 1), scale = 1, alpha = 1;
      if (calm()) alpha = k;
      else {
        scale = k < 0.7 ? 1.7 - k / 0.7 * 0.75 : 0.95 + (k - 0.7) / 0.3 * 0.05;
        alpha = Math.min(1, k * 3);
      }
      alpha *= clamp((SIGNED_MS - e.t) / 0.2, 0, 1);
      c.save();
      c.globalAlpha = alpha;
      c.translate(e.x, L.view.y + s.h * 0.62 + 4 + n * (s.h + 2));
      c.rotate(e.tilt);
      c.scale(scale, scale);
      c.drawImage(s.img, -s.w / 2, -s.h / 2, s.w, s.h);
      c.restore();
    });
  }

  // red rings round the last words of a sting, the small print, Legal's edit
  function drawCulprits(c, b, y) {
    var groups = [];
    b.lines.forEach(function (line, li) {
      var ws = line.words.filter(function (w) { return w.culprit; });
      if (ws.length) groups.push({ x0: ws[0].x, x1: ws[ws.length - 1].x + ws[ws.length - 1].w, y: y + L.pad * 0.55 + L.lh * (li + 0.5), h: L.lh });
    });
    b.footLines.forEach(function (line, li) {
      var ws = line.words.filter(function (w) { return w.culprit; });
      if (ws.length) groups.push({ x0: ws[0].x + L.pad, x1: ws[ws.length - 1].x + ws[ws.length - 1].w + L.pad, y: y + L.pad * 0.55 + b.lines.length * L.lh + 3 + L.footLh * (li + 0.4), h: L.footLh });
    });
    c.strokeStyle = T.red;
    c.lineWidth = 2.2;
    groups.forEach(function (g) {
      var cx = L.view.x + L.pad + (g.x0 + g.x1) / 2;
      c.beginPath();
      c.ellipse(cx, g.y, (g.x1 - g.x0) / 2 + 7, g.h * 0.62, -0.03, 0, Math.PI * 2);
      c.stroke();
    });
  }

  // A stamp, made once per word: red double border, worn ink
  function stampImage(word, size) {
    var k = word + size;
    if (stampCache[k]) return stampCache[k];
    var cv = document.createElement("canvas");
    var c = cv.getContext("2d");
    var font = size + "px " + T.display;
    c.font = font;
    var tw = c.measureText(word.toUpperCase()).width;
    var w = Math.ceil(tw + size * 1.3), h = Math.ceil(size * 1.75);
    cv.width = Math.round(w * DPR);
    cv.height = Math.round(h * DPR);
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.fillStyle = T.paper;
    CAST.roundRect(c, 1, 1, w - 2, h - 2, 3);
    c.fill();
    c.strokeStyle = T.red;
    c.lineWidth = Math.max(2, size * 0.12);
    CAST.roundRect(c, 2, 2, w - 4, h - 4, 3);
    c.stroke();
    c.lineWidth = 1;
    CAST.roundRect(c, size * 0.24, size * 0.24, w - size * 0.48, h - size * 0.48, 2);
    c.stroke();
    c.fillStyle = T.red;
    c.font = font;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(word.toUpperCase(), w / 2, h / 2 + size * 0.05);
    // worn: knock little flecks out of the ink
    c.globalCompositeOperation = "destination-out";
    var r = N.seeded(word.length * 97 + size);
    for (var i = 0; i < w * h / 14; i++) {
      c.globalAlpha = 0.5 + r() * 0.5;
      c.fillRect(r() * w, r() * h, 0.6 + r() * 1.2, 0.6 + r() * 1.2);
    }
    stampCache[k] = { img: cv, w: w, h: h };
    return stampCache[k];
  }

  // Where a stamp w wide goes on a clause (whose top is at y): the right-hand
  // end of whichever line has the most room, usually the last, so it doesn't
  // sit on the words. The last few are usually the joke.
  function stampSpot(b, y, w) {
    var top = y + L.pad * 0.55, n = b.lines.length, best = null;
    b.lines.concat(b.footLines).forEach(function (line, li) {
      var foot = li >= n, room = L.textW - line.w - (foot ? L.pad : 0);
      if (best && room <= best.room) return;
      best = { room: room, first: li === 0, last: li === n + b.footLines.length - 1,
               y: foot ? top + n * L.lh + 3 + (li - n + 0.45) * L.footLh : top + (li + 0.5) * L.lh };
    });
    // it's taller than a line: lean into the clause's own margin, and over to
    // the scrollbar if the line's nearly full
    var lean = (best.last ? 1 : 0) - (best.first ? 1 : 0);
    return { x: L.view.x + L.view.w - L.pad - w * 0.55 + clamp(w * 1.05 - best.room, 0, L.pad * 0.5), y: best.y + lean * L.fs * 0.15 };
  }

  function drawStamp(c, b, y, age) {
    if (age < 0) return;
    var s = stampImage(b.type === "amend" ? "Overruled" : "Void", Math.round(L.fs * 1.1));
    var tilt = (((b.top * 13) % 11) - 5) * 0.02 - 0.04;
    var at = stampSpot(b, y, s.w), cx = at.x, cy = at.y;
    var k = clamp(age / 0.28, 0, 1), scale = 1, alpha = 1;
    if (calm()) alpha = k;
    else scale = k < 0.6 ? 1.9 - k / 0.6 * 0.98 : k < 0.8 ? 0.92 + (k - 0.6) / 0.2 * 0.11 : 1.03 - (k - 0.8) / 0.2 * 0.03;
    if (!calm()) alpha = Math.min(1, k * 3);
    c.save();
    c.globalAlpha = alpha;
    c.translate(cx, cy);
    c.rotate(tilt);
    c.scale(scale, scale);
    c.drawImage(s.img, -s.w / 2, -s.h / 2, s.w, s.h);
    c.restore();
  }

  // a tick or a cross, so the colour is never the only signal
  function mark(c, ok, x, y, s, color) {
    c.save();
    c.strokeStyle = color;
    c.lineWidth = Math.max(2.5, s * 0.45);
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    if (ok) { c.moveTo(x - s, y); c.lineTo(x - s * 0.3, y + s * 0.75); c.lineTo(x + s, y - s * 0.75); }
    else { c.moveTo(x - s * 0.8, y - s * 0.8); c.lineTo(x + s * 0.8, y + s * 0.8); c.moveTo(x + s * 0.8, y - s * 0.8); c.lineTo(x - s * 0.8, y + s * 0.8); }
    c.stroke();
    c.restore();
  }

  // the edge of the screen flashes with the last strike's result
  function drawVerdict(c) {
    if (!verdict) return;
    var a = clock - verdict.born, len = 0.5;
    if (a > len || a < 0) { verdict = null; return; }
    c.save();
    c.globalAlpha = 0.85 * (calm() ? 1 : 1 - a / len);
    c.strokeStyle = verdict.ok ? T.right : T.red;
    c.lineWidth = 10;
    c.strokeRect(5, 5, W - 10, H - 10);
    c.restore();
  }

  // The ring: dashed, round the scrollbar or the rights, with its word beside
  // it. It goes after a couple of seconds, or when Accept comes up.
  function drawRing(c) {
    if (!ring) return;
    var age = clock - ring.born;
    if (age < 0) return;
    // a pop-up covers it: it waits until the pop-up's closed
    if (popup) { ring.born = clock; return; }
    if (age > 2.4 || phase !== "read") { ring = null; return; }
    var r, base = root.getBoundingClientRect();
    if (ring.what === "bar") {
      var v = L.view;
      r = { x: v.x + v.w - 7, y: v.y + 4, w: 8, h: v.h - 8 };
    } else {
      var el = root.querySelector(".tc-rights");
      if (!el) { ring = null; return; }
      var e = el.getBoundingClientRect();
      r = { x: e.left - base.left, y: e.top - base.top, w: e.width, h: e.height };
    }
    var p = 5;
    c.save();
    CAST.roundRect(c, r.x - p, r.y - p, r.w + p * 2, r.h + p * 2, 8);
    c.strokeStyle = T.accent;
    c.lineWidth = 3;
    c.setLineDash([7, 5]);
    c.lineDashOffset = calm() ? 0 : -clock * 20;
    c.stroke();
    c.setLineDash([]);
    var size = label(0.78, 14);
    c.font = size + "px " + T.display;
    var text = ring.word.toUpperCase(), tw = c.measureText(text).width + 14, th = size + 9;
    var bob = calm() ? 0 : Math.sin(clock * 6) * 1.5;
    var tx, ty;
    if (ring.what === "bar") {
      // beside the bar, level with where you are in the terms, inside the page
      var at = clamp(scroll / Math.max(1, docH - L.view.h), 0, 1);
      tx = r.x - p - tw - 4;
      ty = clamp(r.y + r.h * at, r.y + 6, r.y + r.h - th - 6) + bob;
    } else {
      // under the rights
      tx = clamp(r.x - p, 4, W - tw - 4);
      ty = r.y + r.h + p + 4 + bob;
    }
    CAST.roundRect(c, tx, ty, tw, th, 4);
    c.fillStyle = T.ink;
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = T.accent;
    c.stroke();
    c.fillStyle = T.paper;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, tx + tw / 2, ty + th / 2 + 1);
    c.restore();
  }

  function drawScrollbar(c) {
    var v = L.view, x = v.x + v.w - 5, top = v.y + 4, h = v.h - 8;
    var share = clamp(v.h / Math.max(docH, 1), 0.06, 1);
    var at = clamp(scroll / Math.max(1, docH - v.h), 0, 1);
    c.fillStyle = CAST.dots(c, T.ink, DPR, 2.6);
    c.fillRect(x, top, 3, h);
    c.fillStyle = T.ink;
    CAST.roundRect(c, x - 0.5, top + (h - h * share) * at, 4, h * share, 2);
    c.fill();
  }

  // The app's own header: the phone's status bar, the app's name, the page count
  function drawHeader(c) {
    var p = L.page, sb = L.status, bar = L.bar;
    var rr = L.mode === "wide" ? Math.round(L.phone.r * 0.7) : 14;
    c.save();
    c.beginPath();
    c.moveTo(p.x, p.y + L.head);
    c.lineTo(p.x, p.y + rr);
    c.arcTo(p.x, p.y, p.x + rr, p.y, rr);
    c.lineTo(p.x + p.w - rr, p.y);
    c.arcTo(p.x + p.w, p.y, p.x + p.w, p.y + rr, rr);
    c.lineTo(p.x + p.w, p.y + L.head);
    c.closePath();
    var dark = app.header === "ink";
    var fg = dark ? T.paper : T.ink;
    c.fillStyle = dark ? T.ink : T.accent;
    c.fill();
    if (dark) {
      // a dark app: a peach rule under it
      c.fillStyle = T.accent;
      c.fillRect(p.x, p.y + L.head - 4, p.w, 4);
    } else {
      c.fillStyle = T.ink;
      c.fillRect(p.x, p.y + L.head - 2, p.w, 2);
    }
    var progress = clamp(scroll / Math.max(1, docH - L.view.h), 0, 1);
    c.textBaseline = "middle";
    if (sb > 0) {
      // status bar: the time, a notch, the battery (which the torch is draining)
      c.fillStyle = fg;
      var now = new Date();
      var time = (now.getHours() < 10 ? "0" : "") + now.getHours() + ":" + (now.getMinutes() < 10 ? "0" : "") + now.getMinutes();
      var fsz = Math.max(12, Math.round(sb * 0.82));
      c.font = fsz + "px " + T.display;
      c.textAlign = "left";
      c.fillText(time, p.x + rr * 0.9, p.y + sb * 0.62);
      CAST.roundRect(c, p.x + p.w / 2 - p.w * 0.12, p.y + 3, p.w * 0.24, sb * 0.62, sb * 0.31);
      c.fillStyle = T.ink;
      c.fill();
      if (dark) { c.lineWidth = 1.2; c.strokeStyle = T.paper; c.stroke(); }
      var level = [1 - 0.55 * progress, 0.45 - 0.2 * progress, 0.25 - 0.1 * progress, 0.12 - 0.08 * progress][stage];
      var bw = sb * 1.5, bh = sb * 0.62, bx = p.x + p.w - rr * 0.9 - bw, by = p.y + sb * 0.62 - bh / 2;
      c.lineWidth = 1.4;
      c.strokeStyle = fg;
      c.strokeRect(bx, by, bw, bh);
      c.fillStyle = fg;
      c.fillRect(bx + bw, by + bh * 0.3, 2, bh * 0.4);
      c.fillStyle = level < 0.2 ? T.red : fg;
      c.fillRect(bx + 1.5, by + 1.5, (bw - 3) * clamp(level, 0.04, 1), bh - 3);
      // signal bars
      c.fillStyle = fg;
      for (var s = 0; s < 4; s++) c.fillRect(bx - 8 - (3 - s) * 4, by + bh - (s + 1) * bh / 4, 2.6, (s + 1) * bh / 4);
    }
    // the app bar
    var iy = p.y + sb + bar / 2, isz = bar * 0.7;
    CAST.icon(c, p.x + L.pad + isz / 2, iy, isz);
    c.fillStyle = fg;
    c.font = Math.round(bar * 0.5) + "px " + T.display;
    c.textAlign = "left";
    c.fillText(app.name.toUpperCase(), p.x + L.pad + isz + 8, iy + 1);
    var pages = 1 + Math.floor(progress * (app.pages - 1));
    c.font = Math.max(12, Math.round(bar * 0.36)) + "px " + T.display;
    c.textAlign = "right";
    c.fillText("PAGE " + fmt(pages) + " OF " + fmt(app.pages), p.x + p.w - L.pad, iy + 1);
    c.restore();
  }

  // Accept, and a very small Decline. Each answers to a fingertip's worth of
  // screen round it (Accept 56px tall at least), and the two never overlap.
  var TAP = 56;
  function footerParts() {
    var fs = L.fs, bh = fs * 2.6, hitH = Math.max(TAP, bh + 8);
    var top = Math.max(fs * 0.8, (hitH - bh) / 2 + 3);       // Accept, from the panel's top
    var dTop = top + bh / 2 + hitH / 2;                       // where Decline's patch starts
    var dh = fs * 1.3;
    return { bh: bh, hitH: hitH, top: top, dTop: dTop, dh: dh, h: Math.max(fs * 5.6, dTop + dh + fs * 0.9) };
  }
  function footerH() { return footerParts().h; }
  function acceptRects() {
    var v = L.view, k = calm() ? 1 : 1 - Math.pow(1 - footer, 3), f = footerParts();
    var fh = f.h, fy = v.y + v.h - fh * k;
    var bw = Math.min(v.w * 0.62, L.fs * 13), bh = f.bh;
    var accept = { x: v.x + (v.w - bw) / 2, y: fy + f.top, w: bw, h: bh };
    var acceptHit = { x: accept.x - 8, y: accept.y + bh / 2 - f.hitH / 2, w: bw + 16, h: f.hitH };
    c_dec.font = Math.max(12, Math.round(L.fs * 0.78)) + "px " + bodyFont();
    var dw = c_dec.measureText("Decline").width + 12;
    var decline = { x: v.x + (v.w - dw) / 2, y: fy + f.dTop + 3, w: dw, h: f.dh };
    var declineHit = { x: decline.x - 18, y: fy + f.dTop, w: dw + 36, h: fh - f.dTop };
    return { panel: { x: v.x, y: fy, w: v.w, h: fh }, accept: accept, acceptHit: acceptHit, decline: decline, declineHit: declineHit };
  }
  var c_dec = document.createElement("canvas").getContext("2d");

  function drawFooter(c) {
    var r = acceptRects(), p = r.panel;
    c.fillStyle = T.paper;
    c.fillRect(p.x, p.y, p.w, p.h);
    c.fillStyle = T.ink;
    c.fillRect(p.x, p.y, p.w, 2);
    var a = r.accept, pressed = accepted;
    var pulse = calm() || accepted ? 0 : Math.sin(clock * 5) * 0.5 + 0.5;
    c.save();
    c.translate(0, pressed ? 3 : 0);
    if (!pressed) {
      CAST.roundRect(c, a.x, a.y + 4, a.w, a.h, 8);
      c.fillStyle = T.ink;
      c.fill();
    }
    CAST.roundRect(c, a.x, a.y, a.w, a.h, 8);
    c.fillStyle = T.accent;
    c.fill();
    c.lineWidth = 2.6;
    c.strokeStyle = T.ink;
    c.stroke();
    if (keyMode && sel === ACCEPT) {
      // the keys' focus: a ring round it
      CAST.roundRect(c, a.x - 5, a.y - 5, a.w + 10, a.h + 10, 12);
      c.lineWidth = 2.6;
      c.stroke();
    } else if (pulse && !keyMode) {
      c.globalAlpha = 0.5 * pulse;
      CAST.roundRect(c, a.x - 4, a.y - 4, a.w + 8, a.h + 8, 11);
      c.lineWidth = 2;
      c.stroke();
      c.globalAlpha = 1;
    }
    c.fillStyle = T.ink;
    c.font = Math.round(L.fs * 1.5) + "px " + T.display;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("ACCEPT", a.x + a.w / 2, a.y + a.h / 2 + 1);
    c.restore();
    var d = r.decline;
    c.font = Math.max(12, Math.round(L.fs * 0.78)) + "px " + bodyFont();
    c.fillStyle = T.ink;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("Decline", d.x + d.w / 2, d.y + d.h / 2);
    c.fillRect(d.x + 6, d.y + d.h / 2 + L.fs * 0.42, d.w - 12, 1);
    if (keyMode && sel === DECLINE) {
      c.lineWidth = 2;
      c.strokeStyle = T.ink;
      c.strokeRect(d.x, d.y, d.w, d.h);
    }
  }

  function drawPopup(c) {
    var v = L.view, r = popupRect(), def = popup.def;
    var k = calm() ? 1 : clamp(popup.t / 0.16, 0, 1);
    // the page behind, greyed with halftone
    c.fillStyle = CAST.dots(c, T.ink, DPR, 3);
    c.fillRect(v.x, v.y, v.w, v.h);
    c.save();
    c.translate(r.x + r.w / 2, r.y + r.h / 2);
    c.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
    c.globalAlpha = k;
    CAST.roundRect(c, -r.w / 2 + 4, -r.h / 2 + 5, r.w, r.h, 12);
    c.fillStyle = T.ink;
    c.fill();
    CAST.roundRect(c, -r.w / 2, -r.h / 2, r.w, r.h, 12);
    c.fillStyle = T.paper;
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = T.ink;
    c.stroke();
    c.fillStyle = T.accent;
    c.save();
    CAST.roundRect(c, -r.w / 2, -r.h / 2, r.w, r.h, 12);
    c.clip();
    c.fillRect(-r.w / 2, -r.h / 2, r.w, L.fs * 0.55);
    c.restore();
    c.fillStyle = T.ink;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = Math.round(L.fs * 1.3) + "px " + T.display;
    c.fillText(def.title.toUpperCase(), 0, -r.h / 2 + L.fs * 1.9);
    c.font = L.fonts.small;
    var lines = fold(c, def.text, r.w - 20);
    lines.forEach(function (l, i) { c.fillText(l, 0, -r.h / 2 + L.fs * (3.5 + i * 1.15 - (lines.length - 1) * 0.15)); });
    var by = r.h / 2 - L.fs * 2.4;
    if (def.stars) {
      for (var s = 0; s < 5; s++) star(c, (s - 2) * L.fs * 1.6, -r.h / 2 + L.fs * 5.1, L.fs * 0.62);
    }
    var n = def.buttons.length, gap = 8, bw = Math.min((r.w - 24 - gap * (n - 1)) / n, L.fs * 8), bh = L.fs * 1.9;
    var x0 = -(bw * n + gap * (n - 1)) / 2;
    def.buttons.forEach(function (label, i) {
      var bx = x0 + i * (bw + gap);
      CAST.roundRect(c, bx, by, bw, bh, 6);
      c.fillStyle = i === 0 ? T.accent : T.paper;
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = T.ink;
      c.stroke();
      c.fillStyle = T.ink;
      c.font = Math.round(L.fs * 0.98) + "px " + T.display;
      c.fillText(label.toUpperCase(), bx + bw / 2, by + bh / 2 + 1);
    });
    c.restore();
  }
  function star(c, x, y, r) {
    c.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
    c.fillStyle = T.accent;
    c.fill();
    c.lineWidth = 1.6;
    c.strokeStyle = T.ink;
    c.stroke();
  }

  // ---------- Legal and the mascot ----------
  function castPose(who) {
    var spot = who === "legal" ? L.legal : L.mascot;
    return { x: spot.x, y: spot.y, s: spot.s };
  }

  function drawCast(c) {
    var lp = castPose("legal"), mp = castPose("mascot");
    // on phones the cast keep to their strip under the page (all but Legal's
    // arm when he reaches up to edit a clause)
    var st = L.strip;
    if (st) {
      c.save();
      c.beginPath();
      c.rect(st.x, st.y, st.w, st.h);
      c.clip();
    }
    var lb = speaking("legal");
    var face = pen > 0 ? "smug" : lb ? (lb.text.length < 22 || /Objection|Billable|Stet|Pen/.test(lb.text) ? "shout" : "glare") : phase === "accept" ? "smug" : "glare";
    var reach = null;
    if (arm) {
      var tgt = armTarget();
      var k = arm.phase === "reach" ? clamp(arm.t / 0.5, 0, 1) : arm.phase === "write" ? 1 : 1 - clamp(arm.t / 0.45, 0, 1);
      k = 1 - Math.pow(1 - k, 2);
      var ox = (tgt.x - lp.x) / lp.s, oy = (tgt.y - lp.y) / lp.s;
      var hx = 34, hy = -50;
      reach = { x: hx + (ox - hx) * k, y: hy + (oy - hy) * k, scribble: arm.phase === "write" };
    }
    // he looks at what's happening: the pen, the clause being struck, you
    var look = { x: 0.7, y: 0.1 };
    if (arm) look = { x: 0.9, y: -0.3 };
    else if (L.mode !== "wide") look = { x: 0.6, y: -0.6 };
    var mb = speaking("mascot");
    CAST.mascot(c, mp.x, mp.y, mp.s, app.key, {
      anim: clock, calm: calm(), wave: mb ? 1 : 0.25, hop: accepted && !calm() && L.mode !== "square" ? Math.abs(Math.sin(phaseClock * 9)) * 0.6 : 0,
      look: L.mode === "wide" ? { x: -0.8, y: 0.1 } : { x: -0.5, y: -0.5 }
    });
    // Legal last, so his arm comes up over everything when he reaches
    if (st && reach) c.restore();
    CAST.legal(c, lp.x, lp.y, lp.s, {
      face: arm ? "smug" : face, anim: clock, look: look, reach: reach, calm: calm(), low: L.legal.low,
      fist: !reach && lb && face === "shout" && pen <= 0, pen: pen > 0 && !reach
    });
    if (st && !reach) c.restore();
  }

  // Bubbles over the speaker's head, beside the phone. On phones they sit in
  // the cast's strip under the page instead, between the two of them, with
  // the tail pointing sideways at whoever's talking.
  function drawBubbles(c) {
    if (L.strip) { stripBubbles(c); return; }
    var placed = [], pr = popup ? popupRect() : null;
    bubbles.forEach(function (b) {
      var who = b.who === "legal" ? castPose("legal") : castPose("mascot");
      var headTop = b.who === "legal" ? who.y - 140 * who.s : who.y - 112 * who.s;
      var ax = who.x, ay = headTop;
      c.font = L.fonts.bubble;
      var size = parseFloat(L.fonts.bubble);
      var maxW = Math.max(110, L.bubbleW);
      var lines = fold(c, b.text.toUpperCase(), maxW - size);
      var tw = 0;
      lines.forEach(function (l) { tw = Math.max(tw, c.measureText(l).width); });
      var pad = size * 0.55, lh = size * 1.04;
      var bw = tw + pad * 2, bh = lines.length * lh + pad * 1.2;
      var bx, by;
      if (L.mode === "wide") {
        bx = clamp(ax - bw / 2, 8, W - bw - 8);
        if (b.who === "legal") bx = clamp(ax - bw / 2, 8, L.phone.x - bw - 6);
        else bx = clamp(ax - bw / 2, L.phone.x + L.phone.w + 6, W - bw - 8);
        by = clamp(ay - bh - size * 0.8, hudBottom(bx, bw) + 6, H - bh - 8);
      } else {
        // lean in over the page, towards the middle
        bx = b.who === "legal" ? clamp(ax - bw * 0.2, 6, W - bw - 6) : clamp(ax - bw * 0.8, 6, W - bw - 6);
        by = clamp(ay - bh - size * 0.7, L.view.y + 6, H - bh - 6);
      }
      for (var k = 0; k < placed.length; k++) {
        var o = placed[k];
        if (bx < o.x + o.w + 4 && bx + bw + 4 > o.x && by < o.y + o.h + 4 && by + bh + 4 > o.y) by = o.y - bh - 8;
      }
      placed.push({ x: bx, y: by, w: bw, h: bh });
      // a pop-up has the floor: a bubble that would cover it waits until it's gone
      if (pr && bx < pr.x + pr.w && bx + bw > pr.x && by < pr.y + pr.h && by + bh + size > pr.y) return;
      var tailX = clamp(ax, bx + 14, bx + bw - 14);
      var pop = calm() ? 1 : clamp(b.t * 9, 0, 1);
      c.globalAlpha = Math.min(pop, clamp((b.life - b.t) * 4, 0, 1));
      var r = Math.min(10, bh / 2);
      c.beginPath();
      c.moveTo(bx + r, by);
      c.arcTo(bx + bw, by, bx + bw, by + bh, r);
      c.arcTo(bx + bw, by + bh, bx, by + bh, r);
      c.lineTo(tailX + 7, by + bh);
      c.lineTo(tailX + (b.who === "legal" ? -4 : 4), by + bh + size * 0.85);
      c.lineTo(tailX - 7, by + bh);
      c.arcTo(bx, by + bh, bx, by, r);
      c.arcTo(bx, by, bx + bw, by, r);
      c.closePath();
      c.save();
      c.translate(3, 4);
      c.fillStyle = T.ink;
      c.fill();
      c.restore();
      c.fillStyle = T.paper;
      c.fill();
      c.lineWidth = 2.6;
      c.lineJoin = "round";
      c.strokeStyle = T.ink;
      c.stroke();
      c.fillStyle = T.ink;
      c.textAlign = "center";
      c.textBaseline = "top";
      lines.forEach(function (l, i) { c.fillText(l, bx + bw / 2, by + pad * 0.72 + i * lh); });
      c.globalAlpha = 1;
    });
  }

  // Words wrapped to a width, in capitals, at most `max` lines (a smaller size
  // if they won't fit, never under 12px)
  function setBubble(c, text, width, max) {
    var size = parseFloat(L.fonts.bubble), lines;
    for (; size >= 12; size -= 1) {
      c.font = size + "px " + T.display;
      lines = fold(c, text.toUpperCase(), width - size * 1.1);
      if (lines.length <= max) break;
    }
    size = Math.max(12, size);
    c.font = size + "px " + T.display;
    var tw = 0;
    lines.forEach(function (l) { tw = Math.max(tw, c.measureText(l).width); });
    var pad = size * 0.55, lh = size * 1.04;
    return { lines: lines, size: size, pad: pad, lh: lh, w: tw + pad * 2, h: lines.length * lh + pad * 1.2 };
  }

  function stripBubbles(c) {
    var t = L.talk;
    if (!bubbles.length || t.w < 60) return;
    // Legal first: he has the floor if there's only room for one
    var list = bubbles.slice().sort(function (a, b) { return a.who === "legal" ? -1 : b.who === "legal" ? 1 : 0; });
    var max = t.h >= 70 ? 2 : t.h >= 34 ? 2 : 1;
    var sets = list.map(function (b) { return { b: b, s: setBubble(c, b.text, t.w, max) }; });
    var total = sets.reduce(function (a, x) { return a + x.s.h; }, 0) + (sets.length - 1) * 4;
    if (total > t.h) sets = sets.slice(0, 1);
    // the speaker's mouth, roughly
    function mouth(b) { var who = castPose(b.who); return who.y - (b.who === "legal" ? 82 : 52) * who.s; }
    var single = sets.length === 1;
    // two of them: one above the other, about level with the two mouths
    var pair = single ? 0 : clamp((mouth(sets[0].b) + mouth(sets[1].b)) / 2 - total / 2, t.y, t.y + t.h - total);
    sets.forEach(function (x, n) {
      var b = x.b, s = x.s, legal = b.who === "legal", my = mouth(b);
      var by = single ? clamp(my - s.h / 2, t.y, t.y + t.h - s.h) : n === 0 ? pair : pair + total - s.h;
      var bx = legal ? t.x : t.x + t.w - s.w;
      var ty = clamp(my, by + 7, by + s.h - 7);
      var pop = calm() ? 1 : clamp(b.t * 9, 0, 1);
      c.globalAlpha = Math.min(pop, clamp((b.life - b.t) * 4, 0, 1));
      var r = Math.min(9, s.h / 2), bw = s.w, bh = s.h, tail = Math.min(9, t.x - 2);
      c.beginPath();
      c.moveTo(bx + r, by);
      c.arcTo(bx + bw, by, bx + bw, by + bh, r);
      if (!legal) {
        c.lineTo(bx + bw, ty - 5);
        c.lineTo(bx + bw + tail, ty + 1);
        c.lineTo(bx + bw, ty + 5);
      }
      c.arcTo(bx + bw, by + bh, bx, by + bh, r);
      c.arcTo(bx, by + bh, bx, by, r);
      if (legal) {
        c.lineTo(bx, ty + 5);
        c.lineTo(bx - tail, ty + 1);
        c.lineTo(bx, ty - 5);
      }
      c.arcTo(bx, by, bx + bw, by, r);
      c.closePath();
      c.save();
      c.translate(2, 3);
      c.fillStyle = T.ink;
      c.fill();
      c.restore();
      c.fillStyle = T.paper;
      c.fill();
      c.lineWidth = 2.4;
      c.lineJoin = "round";
      c.strokeStyle = T.ink;
      c.stroke();
      c.fillStyle = T.ink;
      c.font = s.size + "px " + T.display;
      c.textAlign = "center";
      c.textBaseline = "top";
      s.lines.forEach(function (l, i) { c.fillText(l, bx + bw / 2, by + s.pad * 0.72 + i * s.lh); });
      c.globalAlpha = 1;
    });
  }

  // the bottom of whatever HUD sits above this stretch of the screen
  var hudBoxes = null, hudAge = 0;
  function hudBottom(x, w) {
    if (!hudBoxes || ++hudAge > 90) {
      hudAge = 0;
      var base = root.getBoundingClientRect();
      hudBoxes = [];
      Array.prototype.forEach.call(root.querySelectorAll(".kit-hud-tl, .kit-hud-tr, .kit-bar"), function (el) {
        var r = el.getBoundingClientRect();
        if (r.width) hudBoxes.push({ left: r.left - base.left, right: r.right - base.left, bottom: r.bottom - base.top, bar: el.classList.contains("kit-bar") });
      });
    }
    var bottom = 0;
    hudBoxes.forEach(function (r) { if (x < r.right + 4 && x + w > r.left - 4) bottom = Math.max(bottom, r.bottom); });
    return bottom;
  }

  function drawFx(c) {
    fx.forEach(function (e) {
      if (e.kind !== "ink") return;
      var k = e.t / e.life;
      c.globalAlpha = 1 - k;
      c.fillStyle = T.red;
      c.beginPath();
      c.arc(e.x + e.vx * e.t, L.view.y + e.y0 - scroll + e.vy * e.t, e.r * (1 - k * 0.5), 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
    });
  }

  // The hint. On a clause: a dashed ink ring round it (where the green or red
  // outline lands once it's struck), with the word on a small ink tag on the
  // ring's top edge, in the gap between the lines, so it covers none of the
  // words. On the pop-up or Accept's panel: the tag on its top edge, with a
  // peach arrowhead pointing down at it. The ring marches and the tag nudges
  // (neither with reduced motion).
  function drawTag(c, h) {
    var b = h.block != null ? doc[h.block] : null;
    if (b && b.state !== "open") return;
    var size = label(0.78, 14);
    var v = L.view;
    // the line it sits on: the ring's top edge, or the top of the pop-up or panel
    var line = b ? screenY(b) + 2 : h.y + 1;
    c.save();
    if (b) {
      CAST.roundRect(c, v.x + 3, line, v.w - 12, b.h - 4, 6);
      c.strokeStyle = T.ink;
      c.lineWidth = 3;
      c.setLineDash([7, 5]);
      c.lineDashOffset = calm() ? 0 : -clock * 20;
      c.stroke();
      c.setLineDash([]);
    }
    c.font = size + "px " + T.display;
    var text = h.word.toUpperCase(), tw = c.measureText(text).width;
    var bw = tw + 12, bh = size + 4;
    // from the ring's corner, by the clause number, or centred on a word, kept on the page
    var cx = h.left ? v.x + 3 + bw / 2 : clamp(h.x, v.x + bw / 2 + 2, v.x + v.w - bw / 2 - 8);
    var bob = calm() ? 0 : Math.abs(Math.sin(clock * 4)) * 2;
    var top = Math.round(line - bh / 2 - bob);
    c.lineJoin = "round";
    if (!b) {
      // the arrowhead, pointing down at the thing
      var ax = clamp(h.x, cx - bw / 2 + 8, cx + bw / 2 - 8);
      c.beginPath();
      c.moveTo(ax - 6, top + bh - 1);
      c.lineTo(ax + 6, top + bh - 1);
      c.lineTo(ax, top + bh + 6);
      c.closePath();
      c.fillStyle = T.accent;
      c.fill();
      c.lineWidth = 1.6;
      c.strokeStyle = T.ink;
      c.stroke();
    }
    CAST.roundRect(c, Math.round(cx - bw / 2), top, Math.round(bw), bh, 4);
    c.fillStyle = T.ink;
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = T.paper;
    c.stroke();
    c.fillStyle = T.paper;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, cx, top + bh / 2 + 1);
    c.restore();
  }

  // ---------------------------------------------------------------------------
  // Start it up
  // ---------------------------------------------------------------------------
  shell = N.createGame({
    root: root,
    slug: "terms-and-conditions",
    title: "Terms and Conditions",
    stamp: "Unread",
    tilt: -5,
    note: "Four apps. Four sets of terms. One button.",
    pitch: "Read the terms. Strike out the bad bits. Accept anyway. There is no other button.",
    hints: {
      keys: "Click a daft clause to strike it, or pick it with up and down (W, S) and press Space. P to pause.",
      touch: "Tap a daft clause to strike it before it scrolls off the top."
    },
    againLabel: "Read again",
    daily: { label: "Today's terms" },
    // a reading game needs the whole height of a phone: on a touch screen the
    // round goes full-window (the fullscreen button takes it back out)
    fullOnTouch: true,
    keys: {
      up: ["ArrowUp", "KeyW"], down: ["ArrowDown", "KeyS"], left: ["ArrowLeft", "KeyA"], right: ["ArrowRight", "KeyD"],
      action: ["Space", "Enter"]
    },
    pad: { action: [0, 2] },
    smallCallouts: true,
    reset: reset,
    update: function (dt, input) { update(dt, input); },
    render: function () { render(); },
    resize: resize
  });
  T = shell.tokens;
  CAST.init(T, DPR);

  // The canvas fonts may arrive after the first frame: set the text again when they do
  if (document.fonts && document.fonts.load) {
    document.fonts.load("16px " + T.display).then(function () {
      stampCache = {};
      if (doc.length && L) measureAll();
    });
  }

  if (DEBUG) {
    window.__terms = {
      run: function () { return run; },
      doc: function () { return doc; },
      state: function () { return { stage: stage + 1, phase: phase, scroll: Math.round(scroll), docH: docH, sel: sel, mode: L && L.mode, fs: L && L.fs }; },
      strike: function (i) { strike(doc[i]); },
      // the first open clause of a type that's fully on screen, and where its middle is
      find: function (type) {
        for (var i = 0; i < doc.length; i++) {
          var b = doc[i], y = b.top - scroll;
          if (isClause(b) && b.state === "open" && (!type || b.type === type) && y > L.lh && y + b.h < L.view.h - L.lh) {
            return { i: i, x: Math.round(L.view.x + L.view.w * 0.4), y: Math.round(L.view.y + y + b.h / 2), text: b.text, state: b.state };
          }
        }
        return null;
      },
      // every open clause that's all on screen, top first: { i, type, bad, x, y }
      spots: function () {
        var out = [];
        doc.forEach(function (b, i) {
          var y = b.top - scroll;
          if (isClause(b) && b.state === "open" && y > L.lh && y + b.h < L.view.h - L.lh) {
            out.push({ i: i, type: b.type, bad: isBad(b), x: Math.round(L.view.x + L.view.w * 0.4), y: Math.round(L.view.y + y + b.h / 2) });
          }
        });
        return out;
      },
      block: function (i) { var b = doc[i]; return { type: b.type, state: b.state, text: b.text }; },
      armOut: function () { return !!arm && arm.phase === "write"; },
      popupUp: function () { return !!popup; },
      // how long this app's terms take to scroll, and how long a line is on screen
      pace: function () {
        var st = STAGES[stage], v = scrollSpeed() / (1 + st.ramp * clamp(scroll / Math.max(1, docH - L.view.h), 0, 1));
        var avg = v * (1 + st.ramp / 2), travel = docH - acceptAt() + L.lh * 2;
        return { mode: L.mode, fs: L.fs, viewH: Math.round(L.view.h), lines: +(L.view.h / L.lh).toFixed(1), ems: +(L.textW / L.fs).toFixed(1), slow: +slow.toFixed(2), pxs: +avg.toFixed(1),
                 seconds: Math.round(travel / avg), onScreen: +(L.view.h / avg).toFixed(1), clauses: doc.filter(isClause).length };
      },
      popup: function () { openPopup(C.popups[0]); },
      // where the pop-up and the buttons at the bottom are, for test scripts that tap them
      rects: function () { return { popup: popup ? popupRect() : null, accept: phase === "accept" ? acceptRects() : null }; },
      // the pop-ups still to come this app, and when
      plan: function () { return popupPlan.map(function (p) { return [+p.at.toFixed(4), p.def.title]; }); },
      say: say,
      // show a ring now, for test scripts: "bar" or "rights"
      ring: function (what) { told = {}; tell(what, what === "bar" ? "Accept at the bottom" : LOSE); ring.born = clock; },
      // jump to the bottom of the terms, having struck everything bad on the way
      skip: function () {
        doc.forEach(function (b) { if (isClause(b) && b.state === "open" && isBad(b)) { b.state = "struck"; b.struckAt = clock - 1; } });
        var end = doc[doc.length - 1];
        scroll = end.top + end.h - L.view.h * 0.7;
      }
    };
  }
})();
