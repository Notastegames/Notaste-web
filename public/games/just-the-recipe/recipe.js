// Just the Recipe: scroll down a recipe site to the recipe. The page fights
// you all the way.
//
// THE DESIGN
//
// You are a hand: the pointing cursor, pointing down the page, with a cuff in
// rust. The page scrolls itself; you steer left and right (arrows or A and D,
// the mouse, or a finger dragged anywhere) and click (Space, a mouse click,
// the Click button, or a tap on the thing itself) on whatever your fingertip
// is touching. One rule for clicking: only the thing under your fingertip
// gets clicked, and anything that's an advert opens a new tab and costs you
// two seconds.
//
// The score is the time it takes to reach all three recipes, and how much of
// the life story you skipped. Nothing kills you. Everything costs time.
//
// What's in the way, and what to do about it:
// - The life story. Paragraphs, family photos and headings, with white space
//   wandering down between them. On the words you wade (about a third of the
//   speed) and the words you touch light up in rust, read; in the white space
//   you skim at full speed. The share of story you didn't wade through is
//   "Skipped". The author reads the headings out as you go past.
// - Cookie banners, stretched across the whole page. Your fingertip stops at
//   their row of buttons. Accept all is huge and lets you through, but it
//   sends an advert straight after you and more on the next page. Manage
//   makes you sit through "loading your preferences" and then moves the
//   buttons. The tiny Reject all is free. Click a button just before it
//   reaches you and you don't stop at all.
// - Newsletter pop-ups. The pushy cat peeks in from the side of the page and
//   a dashed box marks where the pop-up will land: where you are now. Move
//   before it lands and it misses. If it lands on you, the whole page stops
//   until you find the little X. On pudding, the box follows you for a moment,
//   and closing one sometimes gets you an "Are you sure?" with a tiny "Yes".
// - Adverts. A thin strip saying Advertisement, which jumps open into a solid
//   box when you get near it. Nothing closes an advert: go round. One you've
//   already passed can load late and shove the whole page down, putting you
//   back where you were a moment ago.
// - Autoplay videos (pudding). The embed comes loose as you reach it, rises
//   to your fingertip and slides after you, slower than you can move. While
//   it's under you, you can't scroll. After three seconds an X appears; until
//   then, keep away from it. It gives up after a while and sulks in a corner.
// - Jump to recipe. A button at the top of every page and sometimes in the
//   middle. Click it as it goes by and the page races down, skipping the
//   story, until the next thing in the way. It helps sometimes: it stops at
//   the next banner or advert, and adverts load as you arrive. On pudding,
//   some of them are adverts with a tiny Ad tag.
//
// Three courses, each a longer page, each announced with a notice, and each a
// joke with the punchline on the recipe card at the bottom:
// - Starter, Nan's tomato soup: the life story, cookie banners, Jump to recipe.
//   The recipe is a tin.
// - Main, an easy weeknight lasagne: newsletter pop-ups and adverts. The
//   recipe is three more recipes, each with a page of its own.
// - Pudding, a very simple sponge: autoplay videos, fake Jump buttons, a banner
//   that hides Reject all under Manage, pop-ups that follow you. The recipe
//   doesn't say how much. That's in the book.
// Reaching the card is "Recipe: found", and whoever's had enough looks over
// the top of it and has the last word. Between courses you get a stamp for
// that page and pick one of three settings, each with a catch: Reader mode,
// an Ad blocker, Accept all forever, Faster scrolling, Mute all tabs.
// A page that takes too long times out ("Session expired"), which ends the
// run. The results rank the whole meal on the approval ladder by time.
//
// The cast, in the house cut-out style (cast.js): the site's chef mascot
// (toque, curly moustache), who presents the cookie banners and stars in the
// autoplay videos; the newsletter cat, holding on to its pop-up; the author (a
// bun), who reads her life story out while you skip it; and her family in the
// photos, who complain as you do: Nan (a perm), Uncle Keith (flat cap and
// moustache), the kids (backwards caps), Grandad and Biscuit the dog. The
// satire is aimed at the advert web wrapped round the recipe. She only goes on
// because it pays her by the scroll, and she says so.
//
// Built on the shared kit (/games/kit/kit.js). page.js builds the pages and
// holds the words; cast.js draws the characters; this file is the game.
(function () {
  "use strict";

  var N = window.Notaste, PG = window.RecipePage, CA = window.RecipeCast;
  var root = document.getElementById("game-root");
  if (!N || !PG || !CA || !root) return;
  var VOICE_DIR = ((document.currentScript && document.currentScript.src) || "/games/just-the-recipe/recipe.js").replace(/recipe\.js(\?.*)?$/, "voice/");

  var params = new URLSearchParams(window.location.search);
  var AUTO = N.flags.autopilot;
  // Filming a clip (?clip), the autopilot gets caught on purpose once a
  // page, because that's what people share: it presses Manage and sits
  // through it, lets a pop-up land on it, and on pudding falls for a fake
  // Jump to recipe.
  var CLIP = N.flags.clip;
  var DEBUG = params.has("debug");
  var FIRST = DEBUG ? Math.max(0, Math.min(2, (parseInt(params.get("course"), 10) || 1) - 1)) : 0;
  var COURSES = PG.COURSES, SAY = PG.SAY;

  // ---------------------------------------------------------------------------
  // Tuning. The page is 100 units across. The screen shows 106 units across
  // or 112 down, whichever fits, so phones, desktops and the clip frame all
  // see about the same amount of page.
  // ---------------------------------------------------------------------------
  var VIEW_W = 106, VIEW_H = 112;
  var START = 28;                // where the fingertip starts on every page (the page's top sits under the HUD)
  var TIP = 1.8;                 // half the width of the fingertip
  var HAND_SPEED = 100;          // keys and pad, units a second
  var AIM_SPEED = 320;           // mouse and finger
  var AUTO_SPEED = 115;          // the autopilot, at about a keyboard's pace
  var WADE = 0.36;               // speed through the words of the life story
  var WADE_READER = 0.6;         // ...in reader mode
  var JUMP_SPEED = 190;          // Jump to recipe
  var EARLY = 6;                 // a button can be clicked this far before it reaches you
  var POP_W = 46, POP_H = 30, POP_TOP = 6;   // a newsletter pop-up, and how far above the fingertip its top sits
  var POP_WARN = [1, 0.9, 0.75]; // how long the cat gives you, per course
  var SURE_W = 54, SURE_TOP = 11; // Leaving so soon?, and how far above the fingertip its top sits
  var POP_FLY = 0.28;
  var VIDEO_W = 40, VIDEO_H = 25;
  var VIDEO_CHASE = 36;          // how fast a loose video slides after you
  var VIDEO_CRAWL = 8;           // ...and once its X is up, buffering
  var X_SLACK = 3;               // a press this close to the video's X counts as the X
  var VIDEO_RISE = 18;           // ...and comes up to meet you
  var VIDEO_X = 3;               // seconds before its X appears
  var VIDEO_LIFE = 11;           // seconds before it gives up
  var MANAGE_WAIT = 1.7;         // loading your preferences
  var TAB_TIME = 1.8;            // the new tab an advert opens
  var READ_FROM = 75, READ_TO = -22;   // where a heading is, from the fingertip, when the author starts reading it out: as it comes onto most screens
  var CUT_OFF = 0.45;            // a Jump cuts her off mid-sentence: at least this far in, in seconds, and this far from the end
  var PATIENCE = 2;              // the longest an answer waits for someone else to finish talking, in seconds
  // time against par: approved (1:48 for the meal, earned on a good run), then
  // pending review (to about 2:13), not approved (to about 2:46), then rejected
  var LADDER = [1, 1.23, 1.54];

  // Between courses: something good, something bad, in that order
  var CHOICES = {
    reader: { label: "Reader mode", detail: "The life story slows you less. Only the fake Jump buttons are left.",
              apply: function (m) { m.reader = true; } },
    adblock: { label: "Ad blocker", detail: "Adverts never load. A pop-up asks you to turn it off, twice a page.",
               apply: function (m) { m.adblock = true; } },
    forever: { label: "Accept all, forever", detail: "No more cookie banners. Twice the adverts, and they know you.",
               apply: function (m) { m.forever = true; } },
    fast: { label: "Faster scrolling", detail: "The page scrolls faster. So does everything on it.",
            apply: function (m) { m.speed *= 1.14; } },
    mute: { label: "Mute all tabs", detail: "Autoplay videos give up twice as fast. Pop-ups give less warning.",
            apply: function (m) { m.videoLife = 0.5; m.warn = 0.72; } }
  };
  var OFFERS = [["reader", "adblock", "forever", "fast"], ["reader", "adblock", "forever", "fast", "mute"]];

  // The results: all three punchlines, and how long they took you
  var RANKS = [
    { line: "One tin of soup, three more recipes and an advert for a book. Worth it." },
    { line: "A tin of soup, three more recipes and an advert for a book. And you know about the tiles." },
    { line: "A tin of soup, three more recipes and an advert for a book. Dinner is very late." },
    { line: "A tin of soup, three more recipes and an advert for a book. It's breakfast now." }
  ];
  // Between courses, by how that page went (pudding has the results screen
  // instead). The heading says what was found and how long it took. Two lines
  // where it depends which way the story was told.
  var CLEARED = [
    ["It was a tin. You read almost none of it.", ["It's in three other recipes. At least you missed Italy.", "It's in three other recipes. At least you missed the oven."]],
    ["It was a tin. You know about the tiles now.", "It's in three other recipes. They're longer."],
    ["It was a tin. It's gone cold.", "It's in three other recipes. The kids have had toast."],
    ["It was a tin. You could have just opened it.", "It's in three other recipes. It's tomorrow."]
  ];

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  var shell = null, T = null, ctx = null;
  var W = 1, H = 1, DPR = 1, U = 1, OX = 0, VH = 100, VW = 100, HY = 45, MARGIN = 0;
  var run = null;       // the whole meal
  var G = null;         // the page you're on
  var hand = { x: 50, kv: 0, press: 0, squash: 0, tilt: 0 };
  var prevAct = false, autoCd = 0;
  var bubbles = [], fx = [], shake = 0, clock = 0;
  var hint = null, noticed = false, hudEls = null, talkWait = 0, mumble = 0, jingle = 0;
  // which way the next life story gets told: the first way on a first visit,
  // then turn about
  var telling = 0;
  try { if (localStorage.getItem("notaste.just-the-recipe.played")) telling = Math.random() < 0.5 ? 0 : 1; } catch (e) {}
  var verdict = null;   // the last click's result, for the edge flash: { ok, born }
  var tapAt = null;     // where a finger tapped (touch), and
  var clickAt = null;   // where the mouse clicked: both go to tapped()
  var armed = null;     // where the hand's headed: a button or Jump tapped or clicked on its way up, or a spot tapped

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  // Off a shuffled pile, so nobody repeats themselves until they've run out of
  // things to say, or does it twice in a row even then
  function deal(list) {
    if (!list.pile || !list.pile.length) list.pile = list.slice();
    var i = Math.floor(Math.random() * list.pile.length);
    if (list.pile[i] === list.last) i = (i + 1) % list.pile.length;
    return (list.last = list.pile.splice(i, 1)[0]);
  }
  function pct(n) { return Math.round(n * 100) + "%"; }
  function ease(t) { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); }

  // ---------------------------------------------------------------------------
  // A new meal, and a new page
  // ---------------------------------------------------------------------------
  function reset(sh) {
    shell = sh;
    T = sh.tokens;
    run = {
      time: 0, read: 0, total: 0, accepted: 0, rejected: 0, closed: 0, dodged: 0, clicked: 0, jumps: 0,
      owed: 0, times: [], picked: [], expired: false, hints: 0,
      // the same in today's run for everyone: how the story's told, and the
      // cookie banners, in the order they'll come up
      telling: sh.daily ? Math.floor(N.seeded(sh.seed + 31337)() * 2) : telling++ % 2,
      banners: PG.bannerPile(N.seeded(sh.seed + 15485863)),
      mods: { speed: 1, warn: 1, videoLife: 1, reader: false, adblock: false, forever: false },
      knows: { reject: false, close: false, video: false, jump: false, gap: false, round: false }
    };
    startCourse(FIRST);
  }

  function startCourse(n) {
    var def = COURSES[n];
    // each page has its own seeds, taken from the round's (today's, in today's
    // run): one for the layout, which no choice touches, and one for what
    // the choices add to it (page.js, build)
    var page = PG.build(n, N.seeded(shell.seed + (n + 1) * 7919), N.seeded(shell.seed + (n + 1) * 7919 + 524287),
                        run.mods, run.owed, run.telling, run.banners);
    run.owed = 0;
    G = {
      n: n, def: def, items: page.items, triggers: page.triggers, len: page.len, storyTotal: page.storyTotal,
      recipe: page.items[page.items.length - 1], read: 0, scroll: START, v: 0, clock: 0,
      popups: [], video: null, tab: null, jump: null, blocked: null, blockT: 0, wade: false, wadeT: 0, skimT: 0,
      calls: {}, over: false, endT: 0, hover: null, warned: false, caught: {},
      reading: null, punch: null, last: null
    };
    // the last heading is what the page has been building to, so you hear it
    // whatever you skip (jumpFrom, endJump)
    G.items.forEach(function (it) {
      (it.blocks || []).forEach(function (b) { if (b.type === "quote") G.punch = { it: it, b: b }; });
    });
    hand.x = 50; hand.kv = 0; hand.press = 0; hand.squash = 0;
    prevAct = true;
    bubbles = []; fx = [];
    leaner = null;
    waiting = null;
    noticed = false;
    hint = null;
    tapAt = null;
    clickAt = null;
    armed = null;
    verdict = null;
    paintHud();   // the countdown shows the new course, not the last one
  }

  // Once a page, a routine callout; the rest happen quietly
  function once(key, text, opts) {
    if (G.calls[key]) return false;
    G.calls[key] = true;
    shell.callout(text, opts);
    return true;
  }

  // ---------------------------------------------------------------------------
  // What's where. All in page units: x across the column, y down the page.
  // ---------------------------------------------------------------------------
  // On the words of the life story?
  function storyAt(x, y) {
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i];
      if (it.y > y) break;
      if (it.kind !== "story" || it.y + it.h <= y) continue;
      for (var k = 0; k < it.blocks.length; k++) {
        var b = it.blocks[k];
        if (x >= b.x0 + 1 && x <= b.x1 - 1) return it;
      }
      return null;
    }
    return null;
  }

  // The first thing between from and to that stops a fingertip at x
  function blocker(x, from, to) {
    var best = null, by = Infinity;
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i], L;
      if (it.y > to + 40) break;
      if (it.kind === "banner" && (it.state === "up" || it.state === "wait")) L = it.y + it.row;
      else if (it.kind === "advert" && it.loaded) {
        if (it.x1 <= x - TIP || it.x0 >= x + TIP) continue;
        L = it.y;
      } else continue;
      if (L >= from - 0.01 && L <= to && L < by) { by = L; best = it; }
    }
    var v = G.video;
    if (v && v.state === "dock" && Math.abs(v.x - x) < VIDEO_W / 2 + TIP && from < by) { by = from; best = v; }
    return best ? { y: by, it: best } : null;
  }

  // Adverts you're beside are walls: you can't steer into the side of one
  function walls(x0, x1) {
    var y = G.scroll;
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i];
      if (it.y > y) break;
      if (it.kind !== "advert" || !it.loaded || it.y + it.h <= y + 0.05 || it.y >= y - 0.05) continue;
      if (x0 + TIP <= it.x0 + 0.05 && x1 + TIP > it.x0) x1 = it.x0 - TIP;
      if (x0 - TIP >= it.x1 - 0.05 && x1 - TIP < it.x1) x1 = it.x1 + TIP;
    }
    return x1;
  }

  function openPopup() {
    for (var i = 0; i < G.popups.length; i++) if (G.popups[i].state === "open") return G.popups[i];
    return null;
  }
  function modal() { return !!(openPopup() || G.tab); }

  // The pop-up's close target: the X, or the tiny Yes on a Leaving so soon?
  function closeSpan(p) {
    if (p.kind === "confirm") return sureBox(p).yes;
    var x1 = p.cx + p.w / 2;
    return [x1 - 7.5, x1 - 0.5];
  }
  // Leaving so soon?: the big red No sits under your finger, the tiny Yes at
  // the far end of the same row, and the question over the Yes
  function sureBox(p) {
    var x0 = p.cx - p.w / 2, w = p.w;
    return p.flip ? { yes: [x0 + 2, x0 + 12], no: [x0 + 21, x0 + w - 2], title: x0 + 2, align: "left" }
                  : { yes: [x0 + w - 12, x0 + w - 2], no: [x0 + 2, x0 + 33], title: x0 + w - 2, align: "right" };
  }
  function videoX(v) { var x1 = v.x + VIDEO_W / 2; return [x1 - 7.5, x1 - 0.5]; }
  // The X is small and the video moves, so a press near it counts
  function onVideoX(v, x) {
    var s = videoX(v);
    return v.t >= VIDEO_X && x >= s[0] - X_SLACK && x <= s[1] + X_SLACK;
  }

  // A banner whose buttons are at your fingertip, or about to be
  function bannerNear(y, ahead) {
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i];
      if (it.y > y + ahead + 20) break;
      if (it.kind !== "banner" || (it.state !== "up" && it.state !== "wait")) continue;
      var L = it.y + it.row;
      if (L >= y - 0.5 && L <= y + ahead) return it;
    }
    return null;
  }
  function buttonAt(b, x) {
    for (var i = 0; i < b.buttons.length; i++) {
      var btn = b.buttons[i];
      if (x >= btn.x0 - 0.8 && x <= btn.x1 + 0.8) return btn;
    }
    return null;
  }
  function jumpAt(x, y) {
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i];
      if (it.y > y + 6) break;
      if (it.kind === "jump" && !it.used && x >= it.x0 - 1 && x <= it.x1 + 1 && y >= it.y - 5 && y <= it.y + it.h + 3) return it;
    }
    return null;
  }
  // An advert only gets clicked when the fingertip is actually on it
  function advertAt(x, y) {
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i];
      if (it.y > y + 1) break;
      if (it.kind === "advert" && it.loaded && x > it.x0 - TIP && x < it.x1 + TIP && it.y >= y - 0.5 && it.y <= y + 1) return it;
    }
    return null;
  }

  // What the fingertip is over right now, for the hover ring
  function hovering() {
    var x = hand.x, y = G.scroll;
    var p = openPopup();
    if (p) {
      var s = closeSpan(p);
      if (x >= s[0] && x <= s[1]) return { what: "close", p: p };
      if (p.kind === "confirm") { var no = sureBox(p).no; if (x >= no[0] && x <= no[1]) return { what: "no", p: p }; }
      return null;
    }
    var b = bannerNear(y, EARLY);
    if (b && b.state === "up") { var btn = buttonAt(b, x); if (btn) return { what: "button", b: b, btn: btn }; }
    var v = G.video;
    if (v && v.state === "dock" && onVideoX(v, x)) return { what: "videoX" };
    if (v && v.state === "dock" && Math.abs(v.x - x) < VIDEO_W / 2 + TIP) return { what: "video" };
    var j = jumpAt(x, y);
    if (j) return { what: "jump", j: j };
    var a = advertAt(x, y);
    if (a) return { what: "advert", a: a };
    return null;
  }

  // ---------------------------------------------------------------------------
  // The round
  // ---------------------------------------------------------------------------
  function update(dt, input) {
    if (!G) return;
    clock += dt;
    tickFx(dt);
    var st = shell.state();
    if (st === "ending" || st === "results") { ending(dt); return; }
    if (st !== "playing" || G.over) return;
    G.clock += dt;
    run.time += dt;

    var auto = AUTO ? autopilot(dt) : null;
    // steering for yourself lets go of anything tapped on its way up
    if (armed && (input.steer || (input.aim.on && armed.by === "touch"))) armed = null;
    steer(dt, input, auto);
    var act = auto ? auto.act : input.action;
    if (act && !prevAct) {
      // a mouse click goes where the pointer is (tapped)
      if (clickAt && !auto && !G.tab) tapped(clickAt, "mouse");
      else press();
    }
    prevAct = act;
    clickAt = null;
    if (tapAt && !auto) tapped(tapAt, "touch");
    tapAt = null;

    updatePopups(dt);
    updateVideo(dt);
    updateBanners(dt);
    if (G.tab && (G.tab.t += dt) >= G.tab.life) G.tab = null;
    loadAdverts();
    fireTriggers();
    fireArmed(input);
    scrollPage(dt);
    G.hover = hovering();
    pickHint(dt);
    tickTags(dt);
    takeTurns();
    narrate();
    chatter(dt);
    noises(dt);

    if (G.scroll >= G.recipe.y - 0.01) courseDone();
    else if (G.clock >= G.def.limit) expire();
    else if (!G.warned && G.clock >= G.def.limit - 10) {
      G.warned = true;
      shell.callout("Session expires in 10", { tilt: -3 });
    }
    paintHud();
  }

  function steer(dt, input, auto) {
    var want = null, speed = HAND_SPEED, nx;
    if (auto) { want = auto.x; speed = AUTO_SPEED; }
    else if (input.aim.on) { want = (input.aim.x - OX) / U; speed = AIM_SPEED; }
    else if (armed && armed.by === "touch") { want = armedX(); speed = AIM_SPEED; }
    if (want != null) {
      hand.kv = 0;
      nx = hand.x + clamp(want - hand.x, -speed * dt, speed * dt);
    } else {
      // keys and pad: a quick run-up, so a tap nudges and a hold travels
      hand.kv += (input.steer * HAND_SPEED - hand.kv) * Math.min(1, dt * 18);
      nx = hand.x + hand.kv * dt;
    }
    nx = walls(hand.x, clamp(nx, TIP, 100 - TIP));
    var vx = dt ? (nx - hand.x) / dt : 0;
    hand.tilt += (clamp(-vx * 0.0022, -0.22, 0.22) - hand.tilt) * Math.min(1, dt * 12);
    hand.x = nx;
    hand.press = Math.max(0, hand.press - dt * 7);
    hand.squash = Math.max(0, hand.squash - dt * 5);
  }

  // ---------- Clicking: only what's under the fingertip ----------
  function press() {
    hand.press = 1;
    shell.sound.tone(1600, 0.025, { vol: 0.07 });
    fx.push({ kind: "ring", x: hand.x, y: HY, t: 0, life: 0.3 });
    if (G.tab) return;
    var x = hand.x, y = G.scroll;

    var p = openPopup();
    if (p) {
      var s = closeSpan(p);
      if (x >= s[0] && x <= s[1]) closePopup(p);
      else if (p.kind === "confirm") { var no = sureBox(p).no; if (x >= no[0] && x <= no[1]) takeMeBack(p); }
      else {
        judge(false, hand.x, "Find the X");
        if (p.kind === "news" && Math.random() < 0.5) say(catAnchor(p), "cat", SAY.cat.wrong);
      }
      return;
    }

    var b = bannerNear(y, EARLY);
    if (b && b.state === "up") {
      var btn = buttonAt(b, x);
      if (btn) { clickButton(b, btn); return; }
    }

    var v = G.video;
    if (v && v.state === "dock") {
      if (onVideoX(v, x)) { closeVideo(); return; }
      if (Math.abs(v.x - x) < VIDEO_W / 2 + TIP) { newTab("The video"); return; }
    }

    var j = jumpAt(x, y);
    if (j) {
      if (j.fake) { j.used = true; newTab("Jump to recipes"); }
      else jumpFrom(j);
      return;
    }

    if (advertAt(x, y)) newTab("An advert");
  }

  function clickButton(b, btn) {
    var mid = (btn.x0 + btn.x1) / 2;
    if (btn.type === "reject") {
      b.state = "gone"; b.t = 0;
      run.rejected++;
      run.knows.reject = true;
      judge(true, mid, "No adverts");
      metersNext();
      if (!once("reject", "Cookies: rejected")) shell.sound.stamp();
      puff(hand.x, HY + 2);
      say(leanIn("chef"), "chef", SAY.chef.rejected, { wait: PATIENCE });
    } else if (btn.type === "accept" || btn.type === "confirm") {
      b.state = "gone"; b.t = 0;
      run.accepted++;
      run.owed++;
      judge(false, mid, "Adverts incoming");
      missed();
      metersNext();
      shell.callout(btn.type === "confirm" ? "Choices: confirmed. All of them" : "Cookies: accepted. All of them", { tilt: 4 });
      say(leanIn("chef"), "chef", SAY.chef.accepted, { wait: PATIENCE });
      puff(hand.x, HY + 2);
      // an advert, straight away, right where you're heading
      var at = Math.max(b.y + b.h + 2, G.scroll + 30);
      var w = 58, x0 = clamp(hand.x - w / 2, 0, 100 - w);
      var ad = { kind: "advert", y: at, h: PG.PH, loaded: false, art: "pan", head: PG.THANKS[Math.min(run.accepted, PG.THANKS.length) - 1],
                 x0: x0, x1: x0 + w, full: 24, load: 26, pop: 1 };
      shove(at, PG.PH + 6, null);
      insert(ad);
    } else if (btn.type === "manage") {
      // Manage is the way in on the banner that hides Reject all; anywhere
      // else it's a wait you didn't need
      var hidden = !b.buttons.some(function (k) { return k.type === "reject"; });
      // (the word goes under the buttons' row, which is busy loading)
      judge(hidden, mid, hidden ? "Reject all is in here" : "Please wait", 9);
      if (!hidden) missed();
      b.state = "wait"; b.t = 0;
      once("manage", "Preferences: loading", { tilt: -3 });
      say(chefAnchor(b), "chef", SAY.chef.manage, { wait: 1, still: function () { return b.state === "wait"; } });
      shell.sound.tone(300, 0.3, { type: "triangle", slide: 220, vol: 0.08 });
    }
  }

  function newTab(what) {
    G.tab = { t: 0, life: TAB_TIME, ad: deal(PG.TABS), what: what };
    run.clicked++;
    judge(false, hand.x, null);
    shell.callout("Advert: clicked", { tilt: 3 });
    shell.sound.tone(700, 0.4, { type: "sawtooth", slide: 160, vol: 0.09 });
    if (!shell.reduceMotion) shake = Math.max(shake, 0.4);
  }

  // ---------- Jump to recipe ----------
  function jumpFrom(j) {
    j.used = true;
    run.jumps++;
    run.knows.jump = true;
    judge(true, (j.x0 + j.x1) / 2, null);
    // down the page until the next thing that isn't the life story
    var to = G.recipe.y, at = G.recipe;
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i];
      if (it.y <= j.y + j.h || it.dead || it.gone) continue;
      if (it.kind === "banner" && it.state !== "gone") { to = it.y + it.row - 16; at = it; break; }
      if ((it.kind === "advert" && !it.behind && !run.mods.adblock) || it.kind === "video" || it.kind === "recipe") { to = it.y - 16; at = it; break; }
    }
    // the one thing that does cut the author off, and she minds (endJump).
    // With a word said, or a word to go, she talks on as you go by instead,
    // and nobody cuts off the punchline
    var r = G.reading, now = audioNow();
    var mid = !!r && r.stop == null && r !== G.punch.b.said && now - r.from > CUT_OFF && r.from + r.takes - now > CUT_OFF;
    if (mid) {
      r.stop = saidSoFar(r);
      N.sound.hush();
      quietAt = 0;
    }
    G.jump = { from: G.scroll, to: Math.max(G.scroll + 4, to), at: at, cut: mid };
    shell.sound.tone(260, 0.35, { type: "sawtooth", slide: 1300, vol: 0.08 });
    shell.sound.whoosh();
  }

  // The jump says how it went only when nothing else is about to: a banner,
  // a video or a pop-up waiting at the end of it is the moment, an advert
  // you're about to run into says so itself, and if the author has the
  // punchline to get out, it's hers. No stamp sound: the jump has its whoosh.
  function endJump(hit) {
    var d = G.scroll - G.jump.from, at = G.jump.at, p = G.punch;
    var unheard = !p.b.said && p.it.y > G.jump.from && p.it.y + p.it.h < G.scroll;
    if (unheard) {
      // you jumped right over the punchline: she leans in and tells you anyway
      p.b.said = { from: 0, takes: 1, stop: 1 };
      say(leanIn("author"), "author", p.b.text, { wait: PATIENCE });
    } else if (!G.calls.cut && (G.jump.cut || d > 40)) {
      G.calls.cut = true;
      say(leanIn("author"), "author", G.jump.cut ? SAY.author.cut[0] : SAY.author.cut, { wait: PATIENCE });
    }
    G.jump = null;
    var opts = { tilt: -4, sound: false };
    if (hit) { if (hit.kind === "advert") shell.callout("Jumped. Into an advert", opts); return; }
    var inWay = at.kind === "advert" && hand.x > at.x0 - TIP - 2 && hand.x < at.x1 + TIP + 2;
    if (!unheard && (at.kind === "recipe" || (at.kind === "advert" && !inWay))) shell.callout(d > 70 ? "Jumped to recipe. Nearly" : "Jumped. Not far", opts);
  }

  // ---------- Cookie banners ----------
  function updateBanners(dt) {
    for (var i = 0; i < G.items.length; i++) {
      var b = G.items[i];
      if (b.kind !== "banner" || b.dead) continue;
      b.t += dt;
      var ax = acceptX(b);
      b.cx = b.cx == null || shell.reduceMotion ? ax : b.cx + clamp(ax - b.cx, -60 * dt, 60 * dt);
      if (b.state === "wait" && b.t >= MANAGE_WAIT) {
        b.state = "up"; b.t = 0;
        if (b.second && b.layer === 1) { b.buttons = b.second; b.layer = 2; }
        else b.buttons.forEach(function (btn) { var x0 = 100 - btn.x1; btn.x1 = 100 - btn.x0; btn.x0 = x0; });
        shell.sound.tone(520, 0.06, { vol: 0.06 });
      } else if (b.state === "gone" && b.t > 0.3) b.dead = true;
    }
  }

  // ---------- Newsletter pop-ups ----------
  function fireTriggers() {
    while (G.triggers.length && G.scroll >= G.triggers[0].at) {
      var tr = G.triggers[0];
      var busy = G.popups.length || G.tab || G.jump || (G.blocked && G.blocked.kind === "banner");
      if (busy) { tr.at = G.scroll + 12; G.triggers.sort(function (a, b) { return a.at - b.at; }); break; }
      G.triggers.shift();
      spawnPopup(tr);
    }
  }

  function spawnPopup(tr) {
    var w = tr.kind === "adblock" ? 92 : POP_W;
    var p = { kind: tr.kind, w: w, cx: clamp(hand.x, w / 2 + 1, 99 - w / 2), side: hand.x < 50 ? 1 : -1,
              t: 0, warn: POP_WARN[G.n] * run.mods.warn, state: "warn", track: tr.track, confirm: tr.confirm, no: deal(PG.NO_THANKS) };
    G.popups.push(p);
    if (tr.kind === "news") {
      say(catAnchor(p), "cat", SAY.cat.warn, { wait: 0.6, still: function () { return p.state === "warn"; } });
      shell.sound.tone(660, 0.12, { type: "square", slide: 990, vol: 0.06 });
    } else {
      shell.sound.tone(440, 0.1, { vol: 0.06 });
    }
  }

  function updatePopups(dt) {
    G.popups.forEach(function (p) {
      p.t += dt;
      if (p.state === "warn") {
        if (p.track && p.t < p.warn * 0.55) p.cx = clamp(p.cx + clamp(hand.x - p.cx, -40 * dt, 40 * dt), p.w / 2 + 1, 99 - p.w / 2);
        if (p.t >= p.warn) { p.state = "fly"; p.t = 0; shell.sound.whoosh(); }
      } else if (p.state === "fly" && p.t >= POP_FLY) {
        p.t = 0;
        if (Math.abs(hand.x - p.cx) < p.w / 2 || p.kind === "adblock") {
          p.state = "open";
          shell.sound.tone(150, 0.18, { type: "square", slide: 90, vol: 0.12 });
          if (!shell.reduceMotion) shake = Math.max(shake, 0.35);
          hand.squash = 1;
          judge(false, null, null);
          // it lands on top of the photos, and on whatever anyone in one was saying
          bubbles.forEach(function (b) { if (b.key === "photo") b.life = Math.min(b.life, b.t + 0.15); });
          var still = { wait: PATIENCE, still: function () { return p.state === "open"; } };
          if (p.kind === "news") say(catAnchor(p), "cat", SAY.cat.open, still);
          else say(adblockAnchor(p), "chef", SAY.chef.adblock, still);
        } else {
          p.state = "miss";
          run.dodged++;
          judge(true, null, null);
          if (!once("dodge", "Subscribed: no", { tilt: 4 })) shell.sound.tone(880, 0.08, { vol: 0.05 });
          say(leanIn("cat"), "cat", SAY.cat.missed, { wait: PATIENCE });
        }
      } else if ((p.state === "miss" && p.t > 0.45) || (p.state === "close" && p.t > 0.22)) {
        p.state = "gone";
      }
    });
    G.popups = G.popups.filter(function (p) { return p.state !== "gone"; });
  }

  function closePopup(p) {
    p.state = "close"; p.t = 0;
    run.closed++;
    run.knows.close = true;
    judge(true, (closeSpan(p)[0] + closeSpan(p)[1]) / 2, "Closed");
    shell.sound.tone(900, 0.08, { slide: 500, vol: 0.08 });
    puff(closeSpan(p)[1] - 3, HY);
    if (p.kind === "news") {
      say(leanIn("cat"), "cat", SAY.cat.closed, { wait: PATIENCE });
      // on pudding, closing one sometimes asks if you're sure, with the
      // big red No right under your finger
      if (p.confirm) {
        var flip = hand.x > 50, x0 = clamp(hand.x - (flip ? 36.5 : 17.5), 1, 99 - SURE_W);
        G.popups.push({ kind: "confirm", w: SURE_W, cx: x0 + SURE_W / 2, flip: flip, side: p.side, t: 0, state: "open" });
        shell.sound.tone(500, 0.12, { type: "square", slide: 700, vol: 0.06 });
      }
    } else if (p.kind === "confirm") {
      once("sure", "Sure: yes", { tilt: -3 });
    }
  }

  // No, take me back: back to the newsletter, as asked
  function takeMeBack(p) {
    p.state = "gone";
    judge(false, hand.x, "Newsletter again");
    var w = POP_W, q = { kind: "news", w: w, cx: clamp(hand.x, w / 2 + 1, 99 - w / 2), side: p.side, t: 0, state: "open", confirm: false,
                         no: deal(PG.NO_THANKS) };
    G.popups.push(q);
    shell.sound.tone(150, 0.18, { type: "square", slide: 90, vol: 0.12 });
    hand.squash = 1;
    say(catAnchor(q), "cat", SAY.cat.knew, { wait: PATIENCE, still: function () { return q.state === "open"; } });
  }

  // ---------- Autoplay videos ----------
  function updateVideo(dt) {
    if (!G.video || G.video.state === "sulk") {
      for (var i = 0; i < G.items.length; i++) {
        var it = G.items[i];
        if (it.kind !== "video" || it.gone) continue;
        var ahead = it.y - G.scroll;
        if (ahead > 30 || ahead < -it.h) continue;
        it.gone = true;
        G.video = { kind: "loose", x: (it.x0 + it.x1) / 2, off: Math.max(0, ahead), t: 0, state: "rise", life: VIDEO_LIFE * run.mods.videoLife, lt: 0 };
        once("video", "Autoplay: on", { tilt: 3 });
        say(videoAnchor(), "chef", SAY.chef.video, { wait: 2.5, still: function () { var v = G.video; return v && (v.state === "rise" || v.state === "dock"); } });
        break;
      }
    }
    var v = G.video;
    if (!v) return;
    v.t += dt;
    if (v.state === "sulk") { v.lt += dt; return; }
    if (v.state === "leave" || v.state === "close") {
      v.lt += dt;
      // closed, it's gone; given up, it sulks in a corner, still playing
      if (v.lt > 0.5) { if (v.state === "close") G.video = null; else { v.state = "sulk"; v.lt = 0; } }
      return;
    }
    if (v.state === "rise") {
      v.off = Math.max(0, v.off - VIDEO_RISE * dt);
      if (!v.off) v.state = "dock";
    }
    // it chases you until its X turns up, then it's mostly buffering
    var chase = v.t < VIDEO_X ? VIDEO_CHASE : VIDEO_CRAWL;
    v.x = clamp(v.x + clamp(hand.x - v.x, -chase * dt, chase * dt), VIDEO_W / 2, 100 - VIDEO_W / 2);
    if (v.t >= v.life) {
      v.state = "leave"; v.lt = 0;
      shell.callout("Video: still playing. Elsewhere", { tilt: -3 });
    }
  }

  function closeVideo() {
    var v = G.video;
    v.state = "close"; v.lt = 0;
    run.closed++;
    run.knows.video = true;
    judge(true, (videoX(v)[0] + videoX(v)[1]) / 2, "Closed");
    once("videoClosed", "Video: closed");
    shell.sound.tone(900, 0.08, { slide: 400, vol: 0.08 });
    puff(videoX(v)[1] - 3, HY + 2);
    say(leanIn("chef"), "chef", SAY.chef.closed, { wait: PATIENCE });
  }

  // ---------- Adverts ----------
  function loadAdverts() {
    if (run.mods.adblock) return;
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i];
      if (it.kind !== "advert" || it.loaded) continue;
      var go = it.behind ? G.scroll - (it.y + it.full) >= it.load : it.y - G.scroll <= it.load;
      if (!go) continue;
      var dh = it.full - it.h;
      it.loaded = true;
      it.h = it.full;
      it.pop = 0;
      shove(it.y + PG.PH, dh, it);
      shell.sound.tone(240, 0.09, { type: "square", slide: 620, vol: 0.07 });
      shell.sound.noise(0.07, { freq: 2600, vol: 0.08 });
      if (it.behind) {
        if (!shell.reduceMotion) shake = Math.max(shake, 0.7);
        shell.sound.tone(90, 0.25, { type: "sine", slide: 50, vol: 0.3 });
        once("shift", "Layout: shifted", { tilt: 3 });
        G.shifted = 0.6;
      }
    }
  }

  // Everything from y0 down moves down by dh
  function shove(y0, dh, except) {
    G.items.forEach(function (it) { if (it !== except && it.y >= y0 - 0.001) it.y += dh; });
    G.triggers.forEach(function (tr) { if (tr.at >= y0) tr.at += dh; });
    if (G.jump && G.jump.to >= y0) G.jump.to += dh;
    G.len += dh;
  }

  function insert(it) {
    var i = 0;
    while (i < G.items.length && G.items[i].y <= it.y) i++;
    G.items.splice(i, 0, it);
  }

  // ---------- Scrolling ----------
  function scrollPage(dt) {
    var x = hand.x;
    var row = G.jump ? null : storyAt(x, G.scroll);
    G.wade = !!row;
    var target;
    if (modal()) target = 0;
    else if (G.jump) target = JUMP_SPEED;
    else target = G.def.speed * run.mods.speed * (G.wade ? (run.mods.reader ? WADE_READER : WADE) : 1);
    // a scroll wheel has a little weight to it, but a wall stops it dead
    G.v += (target - G.v) * Math.min(1, dt * 12);
    if (!target) G.v = 0;
    var ds = G.v * dt;
    var hit = blocker(x, G.scroll, G.scroll + ds + 0.001);
    var was = G.blocked;
    if (hit) {
      ds = Math.max(0, hit.y - G.scroll);
      G.scroll += ds;
      G.blocked = hit.it;
      G.v = 0;
      if (was !== hit.it) impact(hit.it, !!G.jump);
      if (G.jump) endJump(hit.it);
    } else {
      // moving again after an advert stopped you: you went round it
      if (was && was.kind === "advert" && ds > 0) run.knows.round = true;
      G.blocked = null;
      G.scroll += ds;
    }
    G.blockT = G.blocked ? G.blockT + dt : 0;
    if (G.jump && G.scroll >= G.jump.to) endJump(null);

    // the life story: what you read, and what you skimmed
    var inStory = storyRowAt(G.scroll);
    if (G.wade) {
      G.read += ds;
      G.wadeT += dt;
      highlight(row, x, G.scroll - ds - 1.3, G.scroll + 0.4);
    } else {
      G.wadeT = 0;
      if (inStory && !G.jump && ds > 0) {
        G.skimT += dt;
        if (G.skimT > 1.6) run.knows.gap = true;
      }
    }
  }

  // The words under the fingertip, read: marked, and drawn in rust
  function highlight(row, x, y0, y1) {
    row.blocks.forEach(function (b) {
      if (b.type !== "text" || x < b.x0 - TIP || x > b.x1 + TIP) return;
      bars(row, b).forEach(function (w) {
        var wy = row.y + w[1];
        if (wy + 1.25 >= y0 && wy <= y1 && w[0] <= x + TIP + 0.6 && w[0] + w[2] >= x - TIP - 0.6) w[3] = 1;
      });
    });
  }

  function storyRowAt(y) {
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i];
      if (it.y > y) return null;
      if (it.kind === "story" && it.y + it.h > y) return it;
    }
    return null;
  }

  function impact(it, quiet) {
    hand.squash = 1;
    shell.sound.tone(110, 0.12, { type: "sine", slide: 55, vol: 0.32 });
    shell.sound.noise(0.05, { freq: 900, vol: 0.1 });
    if (!shell.reduceMotion) shake = Math.max(shake, 0.25);
    for (var i = 0; i < 4; i++) fx.push({ kind: "spark", x: hand.x, y: HY, a: Math.PI * (1.05 + i * 0.3), t: 0, life: 0.25 });
    if (it.kind === "banner") {
      // he always has something to say about the first one
      if (!(run.accepted + run.rejected) || Math.random() < 0.5) say(chefAnchor(it), "chef", SAY.chef.banner);
    } else if (it.kind === "advert" && !quiet) {
      once("advert", "Advert: unclosable", { tilt: -3 });
    }
  }

  // ---------- The end of a page ----------
  function courseDone() {
    G.over = true;
    G.endT = 0;
    var t = G.clock;
    run.times.push(t);
    G.popups = [];
    run.read += G.read;
    run.total += G.storyTotal;
    shell.callout("Recipe: found", { tilt: -4 });
    [660, 880, 1320].forEach(function (f, i) { shell.sound.tone(f, 0.16, { delay: 0.1 + i * 0.09, vol: 0.1 }); });
    var wait = lastWord();
    if (G.n >= 2) { end(wait); return; }

    var rank = rankOf(t / G.def.par);
    var offer = offers();
    var stamp = N.ladder(rank + 1, 4);
    var skipped = G.storyTotal ? 1 - G.read / G.storyTotal : 1;
    var line = CLEARED[rank][G.n];
    shell.interlude({
      stamp: stamp,
      tilt: rank % 2 ? 4 : -4,
      heading: G.def.food + " found in " + N.fmtTime(t * 1000) + ".",
      line: typeof line === "string" ? line : line[run.telling],
      stats: [
        { label: "Life story skipped", value: pct(skipped) },
        { label: "So far", value: N.fmtTime(run.time * 1000) }
      ],
      ask: G.n === 0 ? "Before the main course:" : "Before pudding:",
      choices: offer.map(function (k) { return { label: CHOICES[k].label, detail: CHOICES[k].detail }; }),
      delay: wait
    }).then(function (i) {
      var k = offer[i] || offer[0];
      run.picked.push(k);
      CHOICES[k].apply(run.mods);
      startCourse(G.n + 1);
      shell.next();
    });
  }

  // Whoever's had enough looks over the top of the recipe card and has the
  // last word on it (page.js, says), once anyone who's talking has finished.
  // Only the punchline is worth waiting long for, or, with the sound off, the
  // time it takes to read. Returns when the panel can come up, in
  // milliseconds: when they're done.
  function lastWord() {
    var r = G.def.recipe, text = deal(r.says), punch = G.punch.b.text, left = talking();
    if (left > 1.2 && saying !== punch) { N.sound.hush(); quietAt = left = 0; }
    waiting = null;
    bubbles.forEach(function (b) { if (b.key === "lean" && b.text === punch) left = Math.max(left, b.talk + 0.4 - b.t); });
    var at = Math.max(0.55, left + 0.1);
    G.last = { who: r.last, text: text, at: at, said: false };
    return Math.round((at + Math.max(lasts(r.last, text), 1.2 + text.length * 0.03) + 0.5) * 1000);
  }

  // Three settings to choose from, the same for everyone in today's run
  function offers() {
    var pool = OFFERS[G.n].filter(function (k) { return run.picked.indexOf(k) < 0; });
    var r = N.seeded(shell.seed + 104729 + G.n);
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1)), t = pool[i];
      pool[i] = pool[j]; pool[j] = t;
    }
    return pool.slice(0, 3);
  }

  function rankOf(ratio) {
    var r = 0;
    while (r < LADDER.length && ratio > LADDER[r]) r++;
    return r;
  }

  function expire() {
    G.over = true;
    G.endT = 0;
    run.expired = true;
    run.read += G.read;
    // only the story you got past counts, as on the HUD
    run.total += passedStory();
    shell.callout("Session expired", { tilt: 5 });
    shell.sound.tone(300, 0.6, { type: "sawtooth", slide: 70, vol: 0.1 });
    end(1700);
  }

  function end(wait) {
    var par = COURSES[0].par + COURSES[1].par + COURSES[2].par;
    var skipped = run.total ? 1 - run.read / run.total : 1;
    // to the millisecond, once, so the time and the best that's kept can't
    // come out a hundredth apart
    var ms = Math.round(run.time * 1000), time = N.fmtTime(ms);
    var rank = run.expired ? 3 : rankOf(run.time / par);
    var rec = shell.record(run.expired ? 0 : ms, { lower: true });
    var stats = [
      { label: "Time", value: run.expired ? "Expired" : time },
      { label: "Life story skipped", value: pct(skipped) },
      { label: "Cookies accepted", value: String(run.accepted) }
    ];
    stats.push({
      label: rec.isNew ? (shell.daily ? "New best today" : "New best") : (shell.daily ? "Best today" : "Best"),
      value: rec.best ? N.fmtTime(rec.best) : "None yet", highlight: rec.isNew
    });
    if (shell.daily) stats.unshift({ label: "Run", value: shell.today });
    var where = ["starter", "main course", "pudding"][G.n];
    shell.finish({
      place: rank + 1,
      total: 4,
      heading: run.expired ? "Session expired at the " + where + "." : "You reached the pudding in " + time + ".",
      line: run.expired ? "Please log in to keep reading about the author's nan." : RANKS[rank].line,
      stats: stats,
      share: (run.expired ? "session expired at the " + where : time + " to the pudding") +
             ", " + pct(skipped) + " of the life story skipped",
      delay: wait
    });
  }

  // After the recipe: the page settles with the recipe card in the middle,
  // someone looks over the top of it, and you print it (handSpot)
  var PRINT_AT = 1.1;
  function ending(dt) {
    if (!G.over) return;
    G.endT += dt;
    if (run.expired) return;
    var to = G.recipe.y + 23 - (VH * 0.5 - HY);
    G.scroll += (Math.max(G.scroll, to) - G.scroll) * Math.min(1, dt * 3);
    var l = G.last;
    if (l && !l.said && G.endT >= l.at) {
      l.said = true;
      bubbles = bubbles.filter(function (b) { return b.key !== "lean"; });
      say(lastAnchor(), l.who, l.text, { wait: 1 });
    }
    takeTurns();
    if (G.endT > PRINT_AT && G.endT - dt <= PRINT_AT) {
      hand.press = 1;
      shell.sound.tone(1600, 0.025, { vol: 0.07 });
      // forty-six pages
      for (var i = 0; i < 6; i++) shell.sound.noise(0.05, { type: "bandpass", freq: 1500 + (i % 2) * 500, q: 2, vol: 0.05, delay: 0.12 + i * 0.09 });
    }
    hand.press = Math.max(0, hand.press - dt * 5);
    hand.tilt *= Math.max(0, 1 - dt * 10);
  }

  // ---------------------------------------------------------------------------
  // The autopilot, for ?autopilot and ?clip. It sees what a player sees and
  // does what a careful player would: reject cookies, dodge the cat, keep to
  // the white space, close what can be closed and go round what can't.
  // ---------------------------------------------------------------------------
  // ?debug&sloppy plays like a person: it decides a third of a second late,
  // steers roughly and fumbles a click now and then (for tuning the ladder).
  var SLOPPY = DEBUG && params.has("sloppy"), late = null, lateT = 0;
  function autopilot(dt) {
    if (!SLOPPY) return pilot(dt);
    lateT -= dt;
    var now = pilot(dt);
    if (lateT <= 0 || !late) {
      lateT = 0.28 + Math.random() * 0.17;
      late = { x: now.x + (Math.random() - 0.5) * 7, act: false };
    }
    if (now.act && Math.random() < 0.75) late.act = true;
    var out = { x: late.x, act: late.act };
    late.act = false;
    return out;
  }

  function pilot(dt) {
    autoCd -= dt;
    var x = hand.x, y = G.scroll, out = { x: x, act: false };
    function tap(lo, hi) {
      out.x = (lo + hi) / 2;
      out.click = [lo, hi];
      if (x >= lo + 0.6 && x <= hi - 0.6 && autoCd <= 0) { out.act = true; autoCd = 0.3; }
    }
    if (G.tab) return out;
    var p = openPopup();
    if (p) {
      // in a clip, let it sit there a moment first
      if (CLIP && !G.caught.popSeen) { G.caught.popSeen = true; autoCd = 1.1; }
      var s = closeSpan(p); tap(s[0], s[1]); return out;
    }

    var speed = Math.max(G.v, G.def.speed);
    var b = bannerNear(y, 60);
    if (b) {
      if (b.state === "wait") { G.caught.manage = true; return out; }
      var btn = null;
      b.buttons.forEach(function (k) { if (k.type === "reject") btn = k; });
      if (!btn || (CLIP && !G.caught.manage)) b.buttons.forEach(function (k) { if (k.type === "manage") btn = k; });
      if (!btn) btn = b.buttons[0];
      out.x = (btn.x0 + btn.x1) / 2;
      if (b.y + b.row - y <= EARLY - 1) tap(btn.x0, btn.x1);
      return out;
    }

    // keep out of the way of a pop-up that's coming (in a clip, the first
    // one a page gets to land)
    var warn = null;
    G.popups.forEach(function (q) { if (q.state === "warn" || q.state === "fly") warn = q; });
    if (warn && CLIP && warn.kind === "news" && (!G.caught.pop || G.caught.pop === warn)) { G.caught.pop = warn; return out; }

    var v = G.video;
    if (v && v.state === "dock" && v.t >= VIDEO_X && Math.abs(v.x - x) < VIDEO_W) {
      var vs = videoX(v);
      tap(vs[0], vs[1]);
      return out;
    }

    // where's free, a little way ahead: not inside an advert, ideally in the white space
    var look = y + Math.min(46, speed * 1.2);
    var bad = [];
    G.items.forEach(function (it) {
      if (it.kind !== "advert" || it.y > look + 30 || it.y + Math.max(it.h, it.full) < y - 0.5) return;
      if (it.behind || run.mods.adblock) return;
      if (it.loaded || it.y - y < it.load + 14) bad.push([it.x0 - TIP - 1.5, it.x1 + TIP + 1.5]);
    });
    if (v && (v.state === "rise" || v.state === "dock")) bad.push([v.x - VIDEO_W / 2 - 6, v.x + VIDEO_W / 2 + 6]);
    if (warn) bad.push([warn.cx - warn.w / 2 - 3, warn.cx + warn.w / 2 + 3]);

    var want = x;
    // a real Jump to recipe, coming up: worth it
    var jump = null;
    G.items.forEach(function (it) {
      var fall = CLIP && it.fake && G.n === 2 && (!G.caught.fake || G.caught.fake === it);
      if (!jump && it.kind === "jump" && (!it.fake || fall) && !it.used && it.y + it.h > y - 2 && it.y < y + 34) jump = it;
    });
    if (jump && jump.fake) G.caught.fake = jump;
    if (jump) {
      want = (jump.x0 + jump.x1) / 2;
      if (y >= jump.y - 4 && y <= jump.y + jump.h + 2) tap(jump.x0 + 2, jump.x1 - 2);
    } else {
      // the white space in the next paragraph that's coming up
      var row = null;
      for (var i = 0; i < G.items.length; i++) {
        var it = G.items[i];
        if (it.kind === "story" && it.y + it.h > y + 2 && it.y < look) { row = it; if (it.y + it.h > y + speed * 0.45) break; }
      }
      if (row) want = row.gx;
    }
    // nudge out of anything bad
    for (var tries = 0; tries < 3; tries++) {
      var hitBad = null;
      bad.forEach(function (r) { if (want > r[0] && want < r[1]) hitBad = r; });
      if (!hitBad) break;
      var left = hitBad[0], right = hitBad[1];
      want = (left > 3 && (Math.abs(want - left) < Math.abs(want - right) || right > 97)) ? left : right;
    }
    out.x = clamp(want, TIP, 100 - TIP);
    return out;
  }

  // ---------------------------------------------------------------------------
  // Teaching it in the first seconds (playtest/clarity-pattern.md). The move
  // is "Reject all", said the same way on the title, in the first notice, on
  // the pointer and in How to play. The pointer is a dashed ring round the
  // one thing to deal with now, with a word on it, until you've shown you
  // know. Accept all, or Manage when Reject all was right there, brings the
  // Reject all ring back for the next banner (three times a run at most).
  // ---------------------------------------------------------------------------
  // on keys the word keeps its rule and adds the key: "Reject all: Space"
  function keyed(word) {
    var m = shell.input.mode;
    if (m === "keys" && lastPress === "mouse") m = "mouse";
    return m === "keys" ? word + ": Space" : m === "pad" ? word + ": A" : word;
  }
  function pickHint() {
    hint = null;
    var p = openPopup();
    if (p) {
      if (!run.knows.close) hint = { hv: { what: "close", p: p }, word: keyed(p.kind === "confirm" ? "Yes" : "Close") };
      return;
    }
    // stopped by an advert (Accept all sends one straight at you): nothing
    // closes it, so the pointer rings the way past, and does again for
    // anyone still sat on one a few seconds later
    var stop = G.blocked;
    if (stop && stop.kind === "advert" && ((G.blockT > 0.4 && !run.knows.round) || G.blockT > 3)) {
      var lane = laneBy(stop);
      if (lane) { hint = { rect: lane, word: "Go round" }; return; }
    }
    // the banner's Reject all, as it comes up, so there's time to get there
    var b = bannerNear(G.scroll, 30);
    if (b && !run.knows.reject && b.state === "up") {
      var r = null, m = null;
      b.buttons.forEach(function (k) { if (k.type === "reject") r = k; if (k.type === "manage") m = k; });
      var t = r || m;
      // tapped already, on its way: its own ring says so
      if (t && !(armed && armed.btn === t)) hint = { hv: { what: "button", b: b, btn: t }, word: keyed(r ? "Reject all" : "Manage") };
      return;
    }
    var v = G.video;
    if (v && v.state === "dock" && v.t >= VIDEO_X && !run.knows.video) {
      hint = { hv: { what: "videoX" }, word: keyed("Close") };
      return;
    }
    if (!run.knows.jump) {
      for (var i = 0; i < G.items.length; i++) {
        var it = G.items[i];
        // (not one on the far side of a cookie banner: that's first)
        if (it.kind === "banner" && !it.dead && it.state !== "gone" && it.y + it.row > G.scroll - 0.5) break;
        if (it.kind === "jump" && !it.fake && !it.used && it.y > G.scroll - 2 && it.y < G.scroll + 40) {
          if (!(armed && armed.j === it)) hint = { hv: { what: "jump", j: it }, word: keyed("Jump") };
          return;
        }
      }
    }
    if (G.n === 0 && !run.knows.gap && G.wadeT > 0.7) {
      var row = storyRowAt(G.scroll + 6) || storyRowAt(G.scroll);
      if (row) hint = { rect: { x0: row.gx - row.gw / 2 + 1, x1: row.gx + row.gw / 2 - 1, y0: HY + row.y - G.scroll, y1: HY + row.y - G.scroll + 12 }, word: "White space" };
    }
  }

  // The way past an advert you've run into: the open side the fingertip
  // reaches first (a roomy one, if there is one), from the fingertip to the
  // advert's bottom edge, clear of the scrollbar. It keeps to the side it
  // picked, so it doesn't flick across as you move.
  function laneBy(a) {
    var y0 = HY - 2, y1 = HY + a.y - G.scroll + a.h;
    var sides = [
      { k: "left", gap: a.x0, d: hand.x - a.x0 + TIP, r: { x0: Math.min(1.5, a.x0 - 4), x1: a.x0 - 1, y0: y0, y1: y1 } },
      { k: "right", gap: 100 - a.x1, d: a.x1 + TIP - hand.x, r: { x0: a.x1 + 1, x1: Math.max(96.5, a.x1 + 4), y0: y0, y1: y1 } }
    ].filter(function (o) { return o.gap > TIP * 2 + 0.5; });
    var roomy = sides.filter(function (o) { return o.gap >= 8; });
    if (roomy.length) sides = roomy;
    sides.sort(function (p, q) { return (q.k === a.lane) - (p.k === a.lane) || p.d - q.d; });
    if (!sides.length) return null;
    a.lane = sides[0].k;
    return sides[0].r;
  }

  // Where a clickable thing is on screen: page x, screen y, in units
  function rectOf(hv) {
    if (hv.what === "close" && hv.p.kind === "confirm") { var ys = closeSpan(hv.p); return { x0: ys[0], x1: ys[1], y0: HY - 3.2, y1: HY + 3.2 }; }
    if (hv.what === "no") { var no = sureBox(hv.p).no; return { x0: no[0], x1: no[1], y0: HY - 3.2, y1: HY + 3.2 }; }
    if (hv.what === "close") { var s = closeSpan(hv.p), y0 = HY - POP_TOP + 0.6; return { x0: s[0], x1: s[1], y0: y0, y1: y0 + (s[1] - s[0]) }; }
    if (hv.what === "button") {
      var big = hv.btn.type === "accept" ? 1.6 : 0, by = HY + hv.b.y + hv.b.row - G.scroll - big;
      return { x0: hv.btn.x0, x1: hv.btn.x1, y0: by, y1: by + hv.b.rowH + big * 2 };
    }
    if (hv.what === "videoX") { var vs = videoX(G.video); return { x0: vs[0], x1: vs[1], y0: HY - 0.4, y1: HY - 0.4 + (vs[1] - vs[0]) }; }
    if (hv.what === "jump") { var jy = HY + hv.j.y - G.scroll; return { x0: hv.j.x0, x1: hv.j.x1, y0: jy, y1: jy + hv.j.h }; }
    if (hv.what === "video") { var vx = G.video.x - VIDEO_W / 2, vy = HY + G.video.off; return { x0: vx, x1: vx + VIDEO_W, y0: vy, y1: vy + VIDEO_H }; }
    if (hv.what === "advert") { var ay = HY + hv.a.y - G.scroll; return { x0: hv.a.x0, x1: hv.a.x1, y0: ay, y1: ay + hv.a.h }; }
    return null;
  }

  // A wrong button on a banner: the Reject all ring comes back for the next one
  function missed() {
    if (run.hints < 3 && !CLIP) { run.hints++; run.knows.reject = false; }
  }

  // Right or wrong, said at once where your eyes are: a tick or a cross on
  // what you clicked, what it did in a few words beside it, and the screen's
  // edge flashing green or red (DESIGN.md, 3, "Right and wrong")
  // (down: how much lower the word goes, to keep off something)
  function judge(ok, x, word, down) {
    verdict = { ok: ok, born: clock };
    if (x == null) return;
    fx.push({ kind: "mark", ok: ok, x: x, y: HY, t: 0, life: 0.7 });
    if (word) {
      fx = fx.filter(function (e) { return e.kind !== "pill"; });
      fx.push({ kind: "pill", ok: ok, x: x, y: HY + (down || 0), word: word, t: 0, life: 1.5 });
    }
  }

  // On a touch screen, tapping the button you want clicks it, as long as the
  // hand can get there: Reject all, a pop-up's X, Jump to recipe. One still
  // on its way up is clicked as it arrives (armAt), and a tap on nothing in
  // particular sends the hand there. Only a quick tap counts, so a thumb put
  // down on a banner to steer doesn't press Accept all. The Click button
  // still works for anyone who'd rather.
  var touchDown = {};
  root.addEventListener("pointerdown", function (e) {
    if (!shell || shell.state() !== "playing") return;
    var t = e.target;
    if (t && t.closest && t.closest(".kit-panel, .kit-bar, .kit-pad, button, a")) return;
    if (e.pointerType === "mouse") {
      var box = root.getBoundingClientRect();
      if (e.button === 0) clickAt = { x: (e.clientX - box.left - OX) / U, y: (e.clientY - box.top) / U };
      return;
    }
    touchDown[e.pointerId] = { x: e.clientX, y: e.clientY, at: performance.now() };
  });
  root.addEventListener("pointerup", function (e) {
    var d = touchDown[e.pointerId];
    delete touchDown[e.pointerId];
    if (!d || !shell || shell.state() !== "playing") return;
    if (performance.now() - d.at > 350 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) return;
    var box = root.getBoundingClientRect();
    tapAt = { x: (d.x - box.left - OX) / U, y: (d.y - box.top) / U };
  });
  root.addEventListener("pointercancel", function (e) { delete touchDown[e.pointerId]; });
  // (a mouse click comes here too: what the pointer's on gets clicked, even
  // if the hand hasn't caught it up, and a click on nothing presses whatever
  // is at the fingertip, as it always did)
  function tapped(at, by) {
    if (!G || G.tab || G.over) return;
    var keep = hand.x, found = null;
    // a fingertip is wide: try where it landed, then a little either side
    [0, -2, 2, -4, 4].some(function (d) {
      var x = clamp(at.x + d, TIP, 100 - TIP);
      hand.x = x;
      var hv = hovering();
      if (!hv || hv.what === "advert" || hv.what === "video") return false;
      var r = rectOf(hv);
      if (!r || at.y < r.y0 - 5 || at.y > r.y1 + 4) return false;
      found = x;
      return true;
    });
    hand.x = keep;
    if (found == null) {
      // nothing to click there: a button on its way up waits for the hand,
      // or a tap sends the hand where you tapped
      if (!modal() && armAt(at, by)) return;
      if (by === "mouse") press();
      else if (!modal()) armed = { what: "spot", x: clamp(at.x, TIP, 100 - TIP), by: by, born: clock };
      return;
    }
    var nx = walls(hand.x, found);
    if (Math.abs(nx - found) > 0.01) { if (by === "mouse") press(); return; }
    hand.x = found;
    press();
  }

  // A banner's button or a Jump to recipe, tapped or clicked while it's still
  // on its way up the screen, gets a ring and waits: a tap sends the hand
  // over to it, and either way it's clicked the moment it's at the
  // fingertip, so the page doesn't stop. Steering for yourself lets go of it
  // (and with a mouse, so does moving off it).
  function armAt(at, by) {
    var t = ahead(at);
    if (!t) return false;
    t.by = by;
    armed = t;
    var r = rectOf(t);
    fx.push({ kind: "ring", x: (r.x0 + r.x1) / 2, y: (r.y0 + r.y1) / 2, t: 0, life: 0.3 });
    shell.sound.tone(1200, 0.025, { vol: 0.05 });
    return true;
  }
  // What's under a tap below the fingertip: a banner's button or a Jump
  function ahead(at) {
    var best = null, bd = Infinity;
    function consider(hv) {
      var r = rectOf(hv);
      if (!r || at.x < r.x0 - 2 || at.x > r.x1 + 2 || at.y < r.y0 - 5 || at.y > r.y1 + 4) return;
      var d = Math.abs(at.x - (r.x0 + r.x1) / 2) + Math.abs(at.y - (r.y0 + r.y1) / 2);
      if (d < bd) { bd = d; best = hv; }
    }
    var bottom = G.scroll - HY + VH;
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i];
      if (it.y > bottom) break;
      if (it.kind === "banner" && it.state === "up" && !it.dead && it.y + it.row > G.scroll + 0.01) {
        for (var k = 0; k < it.buttons.length; k++) consider({ what: "button", b: it, btn: it.buttons[k] });
      } else if (it.kind === "jump" && !it.used && it.y > G.scroll) consider({ what: "jump", j: it });
    }
    return best;
  }
  // the nearest place on it, a little in from its edge
  function armedX() {
    if (armed.what === "spot") return armed.x;
    var s = armed.what === "button" ? armed.btn : armed.j, m = Math.min(4, (s.x1 - s.x0) / 4);
    return clamp(clamp(hand.x, s.x0 + m, s.x1 - m), TIP, 100 - TIP);
  }
  function fireArmed(input) {
    var a = armed;
    if (!a) return;
    if (a.what === "spot") {
      if (Math.abs(hand.x - a.x) < 0.3 || clock - a.born > 0.6) armed = null;
      return;
    }
    var gone = a.what === "button" ? a.b.dead || a.b.state !== "up" || a.b.buttons.indexOf(a.btn) < 0
                                   : a.j.used || a.j.y + a.j.h + 3 < G.scroll;
    var s = a.what === "button" ? a.btn : a.j, mx = (input.aim.x - OX) / U;
    if (gone || (a.by === "mouse" && input.aim.on && (mx < s.x0 - 2 || mx > s.x1 + 2))) { armed = null; return; }
    if (modal()) return;
    var hv = hovering();
    if (hv && hv.what === a.what && (a.what === "button" ? hv.btn === a.btn : hv.j === a.j)) {
      armed = null;
      press();
    }
  }

  // The two numbers that decide the run get the pointer once a visit, after
  // the first banner: a dashed ring round the page's progress ("Recipe at
  // 100%"), then round the clock ("Beat 0:25"). One ring at a time: they wait
  // while the pointer has something to point at, and they're gone in a few
  // seconds.
  var told = false, tags = [], TAG_LEN = 2.4;
  function metersNext() {
    if (told || CLIP || AUTO) return;
    told = true;
    var par = 0;
    for (var i = 0; i <= G.n; i++) par += COURSES[i].par;
    tags = [{ el: "[data-page]", word: "Recipe at 100%", age: -0.9 }, { el: "[data-time]", word: "Beat " + Math.floor(par / 60) + ":" + (par % 60 < 10 ? "0" : "") + par % 60, age: 0 }];
  }
  function tickTags(dt) {
    if (!tags.length || hint || shell.state() !== "playing") return;
    // a phone's HUD has no room for the page's progress: straight to the clock
    var el = shell.hud.querySelector(tags[0].el);
    if (!el || !el.parentNode.getBoundingClientRect().width) {
      var wait = Math.min(tags[0].age, 0);
      tags.shift();
      if (tags.length) tags[0].age = Math.min(tags[0].age, wait);
      return;
    }
    tags[0].age += dt;
    if (tags[0].age > TAG_LEN) tags.shift();
  }

  // ---------------------------------------------------------------------------
  // Speech: bubbles, and the voices that go with them (DESIGN.md, section 9).
  //
  // One voice at a time, and nobody's cut off (but see jumpFrom): a remark
  // gives way to whoever's talking, bubble and all, and an answer to
  // something you did waits its turn, if that's soon and it still makes
  // sense. With the sound off there's nobody to wait for. It's all timed on
  // the audio's own clock, which stops when the game's paused.
  // ---------------------------------------------------------------------------
  var quietAt = 0;        // when whoever's talking will have finished
  var saying = "";        // and what they're saying
  var waiting = null;     // the answer waiting its turn
  function audioNow() { var a = N.sound.ctx(); return a ? a.currentTime : 0; }
  // for how much longer someone's talking, in seconds
  function talking() {
    var a = N.sound.ctx();
    return !a || a.state !== "running" || N.sound.isMuted() ? 0 : Math.max(0, quietAt - a.currentTime);
  }
  // Out loud, if there's a recording. Returns how long it takes, or 0.
  // polite: not over the kit's Clerk, either.
  function speak(who, text, polite) {
    var takes = N.sound.speak(who, text, { polite: polite });
    if (takes) {
      quietAt = audioNow() + takes + 0.12;   // and a breath
      saying = text;
    }
    return takes;
  }
  // How long they'd take to say it, or 0 if there's no recording to play
  function lasts(who, text) {
    var voice = N.sound.isMuted() ? null : N.sound.line(who + "-" + N.sound.slug(text));
    return voice ? voice.duration : 0;
  }
  (function () {
    // in the order a round needs them, which is the order they're fetched in
    PG.voices(telling).forEach(function (v) {
      var table = {};
      table[v[0]] = v[1];
      N.sound.cast(VOICE_DIR, table);
    });
  })();

  // anchor: where the speaker's head is, in page x and screen y (units),
  // worked out fresh every frame as the page moves; no spot, no bubble.
  // what: the words, or a list to deal from. opts, for an answer: wait, how
  // long it can wait its turn; still, is it worth saying when that comes?
  function say(anchor, who, what, opts) {
    var left = talking();
    if (left > 0) {
      if (opts && left <= opts.wait) waiting = { anchor: anchor, who: who, what: what, still: opts.still, by: clock + left + 0.5 };
      return;
    }
    var text = typeof what === "string" ? what : deal(what);
    if (anchor.enter) anchor.enter();
    var takes = speak(who, text);
    bubbles = bubbles.filter(function (b) { return b.key !== anchor.key; });
    if (bubbles.length >= 2) bubbles.shift();
    bubbles.push({ at: anchor.at, key: anchor.key, text: text, t: 0, talk: takes || 0.3 + text.length * 0.04,
                   life: Math.max(2.2 + text.length * 0.03, takes + 0.4), clear: 0 });
  }
  function takeTurns() {
    var w = waiting;
    if (!w || talking()) return;
    waiting = null;
    if (clock <= w.by && (!w.still || w.still())) say(w.anchor, w.who, w.what);
  }

  // Their mouth moves while they're talking (which: their bubble, or its key)
  function mood(which) {
    for (var i = 0; i < bubbles.length; i++) {
      var b = bubbles[i];
      if (b === which || b.key === which) return b.t < b.talk && (shell.reduceMotion || Math.floor(b.t * 9) % 2 === 0) ? "shout" : "glare";
    }
    return "glare";
  }

  function catAnchor(p) {
    return { key: "cat", at: function () {
      if (p.state === "warn") return { x: p.side > 0 ? 95 : 5, y: HY + 6 };
      return p.state === "open" || p.state === "fly" ? { x: catX(p), y: HY - POP_TOP - 8 } : null;
    } };
  }
  function catX(p) { return p.cx - p.w / 2 + 9; }
  function chefAnchor(b) {
    return { key: "chef", at: function () { return b.state === "gone" ? null : { x: chefX(b), y: HY + b.y - G.scroll - 9 }; } };
  }
  // The chef peeks over a banner from behind Accept all, the button he wants
  // you to press, so his bubble never sits on the tiny Reject all. When
  // Manage moves the buttons, he shuffles along after it.
  function acceptX(b) {
    for (var i = 0; i < b.buttons.length; i++) if (b.buttons[i].type === "accept") return clamp((b.buttons[i].x0 + b.buttons[i].x1) / 2, 8, 92);
    return 88;
  }
  function chefX(b) { return b.cx != null ? b.cx : acceptX(b); }
  function adblockAnchor(p) {
    return { key: "chef", at: function () { return p.state === "open" ? { x: p.cx + p.w / 2 - 12, y: HY - POP_TOP - 4 } : null; } };
  }
  function videoAnchor() {
    // above the video's top edge, so the bubble never sits on its label, and
    // if it has to go somewhere else, never on the video
    return { key: "chef", at: function () {
      var v = G.video;
      if (!v || (v.state !== "rise" && v.state !== "dock")) return null;
      return { x: v.x - 6, y: HY + v.off - 0.5, face: { x: v.x - VIDEO_W / 2, y: HY + v.off, w: VIDEO_W, h: VIDEO_H } };
    } };
  }
  // over the top of the recipe card (drawLast)
  function lastAnchor() {
    return { key: "last", at: function () { return { x: LAST_X, y: HY + G.recipe.y - G.scroll - 11.5 }; } };
  }

  // Anyone with something to say who isn't on the page (the author, who never
  // is; the chef, once his banner's gone; the cat, once its pop-up is) leans
  // in from the edge of it, on the side away from your hand (which is about to
  // go to the print button on the right, by the recipe), for as long as their
  // bubble's up
  var leaner = null, LEAN_R = 4.6;
  function leanIn(who) {
    return {
      key: "lean",
      enter: function () {
        var end = G.recipe.y - G.scroll < 40;
        if (!leaner || leaner.who !== who || (end && leaner.side > 0)) leaner = { who: who, side: hand.x < 50 && !end ? 1 : -1, k: 0 };
      },
      at: function () { return leaner ? { x: leaner.side > 0 ? 95 : 5, y: leanY() - LEAN_R * (leaner.who === "chef" ? 2.3 : 1.4) } : null; }
    };
  }
  function leanY() { return HY - 15; }
  function tickLeaner(dt) {
    if (!leaner) return;
    var up = bubbles.some(function (b) { return b.key === "lean"; });
    leaner.k = clamp(leaner.k + (up ? dt / 0.18 : -dt / 0.22), 0, 1);
    if (!up && !leaner.k) leaner = null;
  }

  // The author reads her headings out as they come onto the screen, whether
  // you're reading or not (the words go rust as she does, drawQuote). A long
  // one the far side of a banner or a video waits until you've met it, so the
  // chef gets his say, and she drops one that's gone by before she could get
  // to it.
  function narrate() {
    if (G.jump || talking() || modal() || bannerNear(G.scroll, 12)) return;
    var from = Math.min(READ_FROM, VH - HY - 9), chef = false;
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i], to = it.y - G.scroll;
      if (to > from) return;
      if (it.kind === "banner" && it.state !== "gone" && to + it.row > 0) chef = true;
      if (it.kind === "video" && !it.gone && to > 0) chef = true;
      if (it.kind !== "story" || to < READ_TO) continue;
      for (var k = 0; k < it.blocks.length; k++) {
        var b = it.blocks[k];
        if (b.type !== "quote" || b.said) continue;
        if (!chef || lasts("author", b.text) < PATIENCE - 0.2) b.said = readOut(b.text);
        return;
      }
    }
  }
  // Starts reading something out: { from, takes }, and stop if a Jump cuts it
  // short (0 to 1). Null if there's no recording, or not yet.
  function readOut(words, polite) {
    var takes = speak("author", words, polite);
    if (!takes) return null;
    return (G.reading = { from: audioNow(), takes: takes, stop: null });
  }
  function saidSoFar(r) { return !r ? 0 : r.stop != null ? r.stop : clamp((audioNow() - r.from) / r.takes, 0, 1); }

  // The family, as you skip their photos, and the author, if you stop to read
  var readWait = 0;
  function chatter(dt) {
    talkWait -= dt;
    readWait -= dt;
    if (G.wadeT > 1.2 && readWait <= 0 && !talking()) {
      readWait = 8;
      say(leanIn("author"), "author", SAY.author.read);
      return;
    }
    if (talkWait > 0) return;
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i];
      if (it.kind !== "story" || it.said || it.y > G.scroll + 14) continue;
      // they've until you're a third of the way past to get a word in
      var past = it.y + it.h * 0.3 < G.scroll;
      if (!past && (talking() || G.jump)) continue;
      it.said = true;
      if (past) continue;
      var ph = null;
      it.blocks.forEach(function (b) { if (b.type === "photo") ph = b; });
      var lines = ph && (ph.says || (SAY[ph.who] && SAY[ph.who].photo));
      if (!lines || Math.random() < 0.25) continue;
      (function (row, b) {
        // over the top of the photo: the gap beside it is where your hand goes
        say({ key: "photo", at: function () { return { x: (b.x0 + b.x1) / 2, y: HY + row.y - G.scroll + 1 }; } }, b.who, lines);
        b.bubble = bubbles[bubbles.length - 1];
      })(it, ph);
      talkWait = 3;
      break;
    }
  }

  // ---------------------------------------------------------------------------
  // Sound that carries on: mumbling while you read, and the autoplay jingle
  // ---------------------------------------------------------------------------
  var JINGLE = [523, 659, 784, 659, 587, 698, 880, 698];
  function noises(dt) {
    // both pipe down while someone's talking
    var voice = talking() > 0;
    mumble -= dt;
    if (G.wade && G.v > 1 && mumble <= 0 && !voice) {
      mumble = 0.13 + Math.random() * 0.08;
      shell.sound.tone(150 + Math.random() * 90, 0.07, { type: "square", vol: 0.035 });
    }
    // the autoplay jingle: the most annoying sound in the game, and still
    // going, quieter, from the corner after the video gives up
    var v = G.video;
    if (v && v.state !== "close") {
      jingle -= dt;
      if (jingle <= 0) {
        jingle = 0.19;
        v.note = ((v.note || 0) + 1) % JINGLE.length;
        shell.sound.tone(JINGLE[v.note], 0.12, { type: "square", vol: (v.state === "rise" || v.state === "dock" ? 0.07 : 0.03) * (voice ? 0.4 : 1) });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Effects
  // ---------------------------------------------------------------------------
  function puff(x, y) {
    for (var i = 0; i < 6; i++) {
      var a = Math.random() * Math.PI * 2;
      fx.push({ kind: "puff", x: x, y: y, vx: Math.cos(a) * 14, vy: Math.sin(a) * 10 - 4, r: 1.4 + Math.random() * 1.6, t: 0, life: 0.45 });
    }
  }

  function tickFx(dt) {
    fx.forEach(function (e) {
      e.t += dt;
      if (e.kind === "puff") { e.x += e.vx * dt; e.y += e.vy * dt; e.vx *= 0.9; e.vy *= 0.9; }
    });
    fx = fx.filter(function (e) { return e.t < e.life; });
    bubbles.forEach(function (b) { b.t += dt; });
    bubbles = bubbles.filter(function (b) { return b.t < b.life; });
    tickLeaner(dt);
    shake = Math.max(0, shake - dt * 3);
    if (G && G.shifted) G.shifted = Math.max(0, G.shifted - dt);
    G && G.items.forEach(function (it) { if (it.kind === "advert" && it.pop < 1) it.pop = Math.min(1, it.pop + dt * 6); });
  }

  // ---------------------------------------------------------------------------
  // The notice for each course, up with the countdown so it's read before Go
  // ---------------------------------------------------------------------------
  // how the player last pressed something, so the first notice of a round
  // started with a mouse click says click, not Space
  var lastPress = "keys";
  root.addEventListener("pointerdown", function (e) { lastPress = e.pointerType === "mouse" ? "mouse" : "touch"; }, true);
  document.addEventListener("keydown", function () { lastPress = "keys"; }, true);
  function how() {
    var m = shell.input.mode;
    if (m === "keys" && lastPress === "mouse") m = "mouse";
    return m;
  }
  // The first notice is the goal, the move and the cost, and nothing else.
  // The rest is taught by the pointer as it comes up.
  function notice() {
    var m = how();
    var move = m === "touch" ? "Tap the tiny Reject all." : m === "mouse" ? "Click the tiny Reject all."
      : "Steer onto the tiny Reject all and press " + (m === "pad" ? "A." : "Space.");
    var x = m === "touch" ? "tap the little X" : m === "mouse" ? "click the little X" : "close the little X";
    var texts = [
      "Get to the recipe at the bottom, fast. " + move + " Everything else on the page costs you time.",
      "Pop-ups land where you are: move, or " + x + ". Adverts jump open late and can't be closed. Go round.",
      "Videos follow you: keep away until the X turns up. Some Jump buttons are adverts. One banner hides Reject all under Manage."
    ];
    shell.brief({ title: ["Course one: starter", "Course two: main", "Course three: pudding"][G.n], text: texts[G.n], ms: 5200 });
  }

  // ---------------------------------------------------------------------------
  // HUD: the course top left, the clock and the story skipped top right
  // ---------------------------------------------------------------------------
  function buildHud() {
    shell.hud.innerHTML =
      '<div class="kit-hud-tl">' +
        '<p class="kit-stat"><span data-course>Starter</span> <small data-of>1/3</small></p>' +
        '<p class="kit-stat" data-minor><small>Page</small><span data-page>0%</span></p>' +
      '</div>' +
      '<div class="kit-hud-tr">' +
        '<p class="kit-stat kit-stat-big" data-time>0:00</p>' +
      '</div>';
    hudEls = {
      course: shell.hud.querySelector("[data-course]"),
      of: shell.hud.querySelector("[data-of]"),
      page: shell.hud.querySelector("[data-page]"),
      time: shell.hud.querySelector("[data-time]")
    };
  }
  function setText(node, text) { if (node.textContent !== text) node.textContent = text; }
  function paintHud() {
    // once the page is over the HUD keeps what it last said in play
    if (!hudEls || !G || G.over) return;
    var s = Math.floor(run.time);
    setText(hudEls.course, G.def.name);
    setText(hudEls.of, (G.n + 1) + "/3");
    setText(hudEls.page, pct(clamp((G.scroll - START) / (G.recipe.y - START), 0, 1)));
    setText(hudEls.time, Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60));
  }
  // how much life story is above the fingertip so far this page
  function passedStory() {
    var n = 0;
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i];
      if (it.y > G.scroll) break;
      if (it.kind === "story") n += Math.min(it.h, G.scroll - it.y);
    }
    return n;
  }

  // ---------------------------------------------------------------------------
  // Drawing. The page is black (dark mode, naturally), the words are white
  // bars, and everything trying to sell you something is a paper card with
  // an ink outline and a rust halftone shadow. Four inks (DESIGN.md, 7).
  // ---------------------------------------------------------------------------
  function resize(w, h, dpr) {
    W = w; H = h; DPR = dpr;
    U = Math.min(W / VIEW_W, H / VIEW_H);
    VW = W / U; VH = H / U;
    OX = (W - 100 * U) / 2;
    MARGIN = (VW - 100) / 2;
    // the fingertip sits two fifths of the way down, so a tall phone screen
    // (full-window) sees a little more of what's coming, not all of it
    HY = clamp(VH * 0.4, 44, 95);
    placeCallouts();
    ctx = (shell ? shell.canvas : root.querySelector("canvas")).getContext("2d");
    if (T) CA.init(T, U * DPR);
    boxes = null;
  }

  // In-game stamps land between the pause bar and the top of the fist, over
  // the page you've already read: never on the hand or on what's coming
  // (just-the-recipe.css reads --jtr-callouts).
  function placeCallouts() {
    // only the pause bar is above them, and the strip the HUD sits on when
    // it's over the page: otherwise its corners are off to the sides
    boxes = null;
    var top = 8, bar = root.querySelector(".kit-bar");
    var r = bar && bar.getBoundingClientRect(), base = root.getBoundingClientRect();
    if (r && r.height) top = r.bottom - base.top;
    top = Math.max(top, stripDepth());
    var fist = (HY - 23) * U;
    var y = Math.max(top + 6, Math.min((top + fist) / 2 - 22, fist - 50));
    root.style.setProperty("--jtr-callouts", Math.round(y) + "px");
    // the countdown goes above the title, or on the photo of the dish where
    // there isn't the room (a laptop). On a phone on its side the notice is
    // over the photo, so it goes out on the desk, above the sidebar advert
    var title = (HY - START + 17) * U, desk = H < 450 && OX > 110;
    root.style.setProperty("--jtr-count", desk ? "2.5rem" : title - top < 130 ? Math.round((HY - START + 43) * U) + "px" : "max(7%, 3.2rem)");
    root.style.setProperty("--jtr-count-right", desk ? Math.round(W - OX) + "px" : "0px");
    boxes = null;
  }

  // Page space: x across the column, y down the page. Screen space: x across
  // the column, y down the screen.
  function pageSpace(c, sx, sy) { c.setTransform(DPR * U, 0, 0, DPR * U, DPR * (OX + sx), DPR * (U * (HY - G.scroll) + sy)); }
  function screenSpace(c, sx, sy) { c.setTransform(DPR * U, 0, 0, DPR * U, DPR * (OX + sx), DPR * sy); }

  // Text never smaller than 12px
  // Text is set at its real size in pixels, never under 12, and drawn
  // unscaled: a tiny canvas font blown up spaces its letters badly.
  // font() returns the size it set, in units.
  function font(c, size, face, weight) {
    var px = Math.max(12, size * U);
    c.font = (weight ? weight + " " : "") + px.toFixed(2) + "px " + (face || T.display);
    return px / U;
  }
  function textW(c, t) { return c.measureText(t).width / U; }
  function text(c, t, x, y, maxW, stroke) {
    c.save();
    c.translate(x, y);
    c.scale(1 / U, 1 / U);
    if (stroke) c.strokeText(t, 0, 0);
    else if (maxW) c.fillText(t, 0, 0, maxW * U);
    else c.fillText(t, 0, 0);
    c.restore();
  }
  // Into as few lines as it takes, and never a word on its own at the end if
  // the line above can spare one
  function wrap(c, str, maxW) { return wrapBy(function (t) { return textW(c, t); }, str, maxW); }
  function wrapBy(width, str, max) {
    var lines = [""];
    str.split(" ").forEach(function (w) {
      var tryLine = lines[lines.length - 1] ? lines[lines.length - 1] + " " + w : w;
      if (width(tryLine) > max && lines[lines.length - 1]) lines.push(w);
      else lines[lines.length - 1] = tryLine;
    });
    var n = lines.length;
    if (n === 2) return twoLines(width, str, max) || lines;
    if (n > 2 && lines[n - 1].indexOf(" ") < 0) {
      var up = lines[n - 2].split(" "), last = up.pop() + " " + lines[n - 1];
      if (up.length && width(last) <= max) { lines[n - 2] = up.join(" "); lines[n - 1] = last; }
    }
    return lines;
  }
  // On one line if it fits, or two: broken after a sentence where there is
  // one ("1988." then "Nothing much happened.") or a comma ("But first,"), or
  // else about halfway. Null if it takes more than that.
  function twoLines(width, str, max) {
    if (width(str) <= max) return [str];
    var words = str.split(" "), best = null, bd = Infinity;
    for (var i = 1; i < words.length; i++) {
      var a = words.slice(0, i).join(" "), b = words.slice(i).join(" "), wa = width(a), wb = width(b);
      if (wa > max || wb > max) continue;
      var d = Math.abs(wa - wb) - (/[.?]$|.{4},$/.test(a) ? max : 0);
      if (d < bd) { bd = d; best = [a, b]; }
    }
    return best;
  }
  // Display text, upper case, shrunk to fit a width but never below 12px
  function fitText(c, str, x, y, maxW, size, align, colour) {
    var s = font(c, size);
    var t = str.toUpperCase();
    var w = textW(c, t);
    if (w > maxW) { s = Math.max(12 / U, s * maxW / w); font(c, s); }
    c.textAlign = align || "left";
    c.fillStyle = colour || T.ink;
    text(c, t, x, y);
    return s;
  }

  function card(c, x, y, w, h, opts) {
    opts = opts || {};
    // the shadow: rust halftone, offset down and right
    c.fillStyle = CA.dots(c, T.accent, true);
    c.fillRect(x + 1.6, y + 1.6, w, h);
    CA.rrect(c, x, y, w, h, opts.r != null ? opts.r : 1.2);
    c.fillStyle = opts.fill || T.paper;
    c.fill();
    CA.ink(c, opts.line || 0.55, opts.edge || T.ink);
    c.stroke();
  }

  function render() {
    if (!ctx || !G || !run) return;
    if (!noticed && (shell.state() === "countdown" || shell.state() === "playing")) { noticed = true; notice(); placeCallouts(); }
    if (!hudEls) { buildHud(); paintHud(); }
    if (!T) return;
    // the author reads the title out during the countdown, once the file's
    // here and the Clerk's done with the last page's stamp
    var top0 = G.items[0];
    if (!top0.said && shell.state() === "countdown") top0.said = readOut(G.def.dish, true);
    var c = ctx;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.fillStyle = T.ink;
    c.fillRect(0, 0, W, H);
    var sx = 0, sy = 0;
    if (shake > 0 && !shell.reduceMotion) { sx = (Math.random() - 0.5) * 7 * shake; sy = (Math.random() - 0.5) * 7 * shake; }

    pageSpace(c, sx, sy);
    var top = G.scroll - HY - 6, bottom = G.scroll - HY + VH + 6;
    drawMargins(c, top, bottom);
    wordsPath = new Path2D();
    readPath = new Path2D();
    for (var i = 0; i < G.items.length; i++) {
      var it = G.items[i];
      if (it.y > bottom) break;
      if (it.y + Math.max(it.h, it.full || 0) < top || it.dead) continue;
      drawItem(c, it);
    }
    // nothing else on the page overlaps the words, so they go on last
    c.fillStyle = T.paper;
    c.fill(wordsPath);
    c.fillStyle = T.accent;
    c.fill(readPath);

    screenSpace(c, sx, sy);
    if (G.jump && !shell.reduceMotion) drawRush(c);
    drawSideAds(c);
    drawStrip(c);
    drawVideo(c);
    drawPopups(c);
    if (!G.tab) drawLeaner(c);

    // speech bubbles, in CSS pixels, like the pointer. They keep off the hand,
    // and it goes over any it catches up with
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (++boxAge > 60) { boxes = null; boxAge = 0; }
    var placed = keepClear();
    var ring = hint && shell.state() === "playing" && !G.tab ? (hint.rect || rectOf(hint.hv)) : null;
    if (ring) placed.push({ x: OX + (ring.x0 - 3) * U, y: (ring.y0 - 9) * U, w: (ring.x1 - ring.x0 + 6) * U, h: (ring.y1 - ring.y0 + 11) * U });
    if (!G.tab) bubbles.forEach(function (b) { drawBubble(c, b, placed); });

    screenSpace(c, sx, sy);
    drawHover(c, G.hover);
    drawHover(c, armed);
    if (!G.tab) drawHand(c);
    drawFx(c);
    drawScrollbar(c);
    drawTab(c);

    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (ring) drawRing(c, OX + ring.x0 * U, ring.y0 * U, (ring.x1 - ring.x0) * U, (ring.y1 - ring.y0) * U, hint.word, false);
    else if (tags.length && tags[0].age >= 0 && hudEls && shell.state() === "playing" && !G.tab) {
      var el = shell.hud.querySelector(tags[0].el), base = root.getBoundingClientRect();
      var hr = el && el.parentNode.getBoundingClientRect();
      if (hr && hr.width) drawRing(c, hr.left - base.left, hr.top - base.top, hr.width, hr.height, tags[0].word, true);
    }
    drawVerdict(c);
    // between courses and on the results the page goes dark under a heavy
    // ink halftone, so nothing on it reads through the panel's words
    var st = shell.state();
    if (st === "interlude" || st === "results") {
      c.setTransform(DPR, 0, 0, DPR, 0, 0);
      c.fillStyle = CA.dots(c, T.ink, "heavy");
      c.fillRect(0, 0, W, H);
    }
  }

  // ---------- the strip the HUD sits on ----------
  // On a phone and an upright iPad the HUD's corners are over the page, and
  // white on a white wall of words can't be read. So there, and only there,
  // the browser has a black bar across the top. In CSS pixels; 0 is none.
  function stripDepth() {
    var depth = 0;
    hudBoxes().forEach(function (r) { if (r.corner && r.left < OX + 100 * U && r.right > OX) depth = Math.max(depth, r.bottom + 6); });
    return depth;
  }
  function drawStrip(c) {
    var d = stripDepth() / U;
    if (!d) return;
    c.fillStyle = T.ink;
    c.fillRect(-MARGIN - 2, -2, VW + 4, d + 2);
    c.fillStyle = T.ash;
    c.fillRect(-MARGIN - 2, d, VW + 4, 0.5);
  }

  // ---------- whoever's leaning in ----------
  function drawLeaner(c) {
    if (!leaner) return;
    var k = shell.reduceMotion ? 1 : ease(leaner.k), s = leaner.side;
    CA.person(c, leaner.who, s > 0 ? 107 - k * 11 : -7 + k * 11, leanY(), LEAN_R, { look: [-s * 0.8, 0.5], mood: mood("lean") });
  }

  // ---------- the desk round the page ----------
  function drawMargins(c, top, bottom) {
    if (MARGIN > 0.5) {
      c.fillStyle = CA.dots(c, T.ash, true);
      c.fillRect(-MARGIN - 2, top, MARGIN + 2, bottom - top);
      c.fillRect(100, top, MARGIN + 2, bottom - top);
    }
    c.fillStyle = T.ash;
    c.fillRect(-0.6, top, 0.6, bottom - top);
    c.fillRect(100, top, 0.6, bottom - top);
  }

  // Sticky sidebar adverts, where there's room: they stay put below the HUD
  // and swap themselves for a new one every so often, with a little jump.
  var SIDE_ADS = [["onion", "This onion will make you cry"], ["kettle", "Kettles hate this one trick"], ["book", "The book of the website"],
                  ["fridge", "Win a fridge. Probably."], ["spoon", "A spoon. Wow."], ["pan", "Pans near you"]];
  function drawSideAds(c) {
    if (MARGIN < 15) return;
    var w = Math.min(MARGIN - 4, 26), h = 46, y = clamp(VH * 0.44, 30, VH - h - 4);
    [0, 1].forEach(function (side) {
      var at = G.scroll + side * 90;
      var k = Math.floor(at / 180) * 2 + side + 1, since = (at % 180) / 180;
      var x = side ? 100 + (MARGIN - w) / 2 : -MARGIN + (MARGIN - w) / 2;
      c.save();
      if (since < 0.06 && !shell.reduceMotion) {
        var q = 0.85 + 0.15 * ease(since / 0.06);
        c.translate(x + w / 2, y + h / 2);
        c.scale(q, q);
        c.translate(-(x + w / 2), -(y + h / 2));
      }
      sideAd(c, x, y, w, h, k);
      c.restore();
    });
  }

  function sideAd(c, x, y, w, h, k) {
    var ad = SIDE_ADS[(k * 7 + G.n * 3) % SIDE_ADS.length];
    var head = run.accepted && k % 2 ? "Still thinking about soup" : ad[1];
    card(c, x, y, w, h);
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    c.fillStyle = CA.dots(c, T.accent, true);
    c.fillRect(x, y + h * 0.5, w, h * 0.5);
    CA.product(c, ad[0], x + w / 2, y + h * 0.72, Math.min(w * 0.3, 8));
    var s = font(c, 3.4);
    c.fillStyle = T.ink;
    c.textAlign = "center";
    c.textBaseline = "top";
    wrap(c, head.toUpperCase(), w - 3).slice(0, 3).forEach(function (l, i) { text(c, l, x + w / 2, y + 2.4 + i * s * 1.02); });
    c.restore();
  }

  // ---------- Jump to recipe: white speed lines rushing up the page ----------
  function drawRush(c) {
    for (var k = 0; k < 9; k++) {
      var x = (k * 37 + 11) % 100;
      var y = VH + 20 - ((clock * 260 + k * 53) % (VH + 40));
      CA.seg(c, [[x, y], [x, y + 16]], 1.4, T.ink);
      CA.seg(c, [[x, y], [x, y + 16]], 0.7, T.paper);
    }
  }

  function drawItem(c, it) {
    if (it.kind === "story") drawStory(c, it);
    else if (it.kind === "banner") drawBanner(c, it);
    else if (it.kind === "advert") drawAdvert(c, it);
    else if (it.kind === "jump") drawJump(c, it);
    else if (it.kind === "video" && !it.gone) drawVideoBox(c, (it.x0 + it.x1) / 2, it.y, 0, false);
    else if (it.kind === "head") drawHead(c, it);
    else if (it.kind === "recipe") drawRecipe(c, it);
  }

  // ---------- the top of the page ----------
  function drawHead(c, it) {
    var def = it.def;
    c.textBaseline = "alphabetic";
    fitText(c, "A recipe site", 2, 8, 40, 5.2, "left", T.paper);
    fitText(c, "My story  My book  Shop", 98, 7.6, 52, 3, "right", T.paper);
    c.fillStyle = T.accent;
    c.fillRect(0, 11, 100, 0.9);
    // the title, with the accent bar the house puts over every title
    var s = font(c, 8.6);
    var lines = wrap(c, def.dish.toUpperCase(), 94);
    c.fillStyle = T.paper;
    c.textAlign = "left";
    readAloud(c, lines.slice(0, 2), 3, 24, s * 0.92, it.said);
    c.fillStyle = T.paper;
    var y = 24 + (Math.min(2, lines.length) - 1) * s * 0.92;
    font(c, 3.4, T.body, "600");
    c.fillStyle = T.paper;
    text(c, def.sub, 3, y + 6.2);
    // a rating, from two people, one of whom is the author
    for (var k = 0; k < 5; k++) star(c, 5 + k * 5, y + 11.5, 1.9, k < 4 ? T.red : null);
    font(c, 3, T.body, "600");
    c.fillStyle = T.paper;
    text(c, "From 2 ratings", 30, y + 12.6);
    // the photo of the dish
    var py = y + 17, ph = it.h - py - 2;
    card(c, 14, py, 72, ph, { r: 1.5 });
    c.save();
    CA.rrect(c, 14, py, 72, ph, 1.5);
    c.clip();
    c.fillStyle = T.accent;
    c.fillRect(14, py, 72, ph);
    c.fillStyle = CA.dots(c, T.ink, true);
    c.fillRect(14, py + ph * 0.62, 72, ph * 0.38);
    CA.dish(c, def.art, 50, py + ph * 0.58, Math.min(16, ph * 0.36));
    c.restore();
  }

  function star(c, x, y, r, fill) {
    c.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      if (i) c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    CA.ink(c, 0.4, T.paper);
    c.stroke();
  }

  // ---------- the life story ----------
  function drawStory(c, row) {
    row.blocks.forEach(function (b) {
      if (b.type === "text") drawText(c, row, b);
      else if (b.type === "quote") drawQuote(c, row, b);
      else drawPhoto(c, row, b);
    });
  }

  function bars(row, b) {
    if (b.bars) return b.bars;
    var r = N.seeded(b.seed * 7919 + G.n * 104729 + Math.round(b.x0 * 13));
    var out = [];
    var lines = Math.max(1, Math.floor((row.h - 2.6) / 3.3) + 1);
    for (var l = 0; l < lines; l++) {
      var ly = 1.6 + l * 3.3;
      if (ly + 1.3 > row.h - 0.6) break;
      var x = b.x0 + 1, end = b.x1 - 1 - (l === lines - 1 ? r() * (b.x1 - b.x0) * 0.4 : r() * 3);
      while (x < end - 1.5) {
        var w = Math.min(1.8 + r() * 6.5, end - x);
        out.push([x, ly, w]);
        x += w + 1.3;
      }
    }
    b.bars = out;
    return out;
  }

  // The words of the life story go into one path, filled once a frame, and
  // the ones you've read into another, in rust, like a highlighter
  var wordsPath = null, readPath = null;
  function drawText(c, row, b) {
    var list = bars(row, b);
    for (var i = 0; i < list.length; i++) (list[i][3] ? readPath : wordsPath).rect(list[i][0], row.y + list[i][1], list[i][2], 1.25);
  }

  // A heading: as big as it can be on two lines, since it's the joke
  function drawQuote(c, row, b) {
    var x0 = b.x0 + 1.5, w = b.x1 - b.x0 - 3;
    c.fillStyle = T.accent;
    c.fillRect(x0, row.y + 1.4, 1, row.h - 2.8);
    var s, lines, str = b.text.toUpperCase(), width = function (t) { return textW(c, t); };
    [6.4, 5.6, 4.8, 4].some(function (size) {
      s = font(c, size);
      lines = twoLines(width, str, w - 4);
      return lines;
    });
    if (!lines) lines = wrap(c, str, w - 4).slice(0, 3);
    c.textAlign = "left";
    c.textBaseline = "top";
    readAloud(c, lines, x0 + 3, row.y + (row.h - lines.length * s) / 2 + 0.3, s, b.said);
    c.textBaseline = "alphabetic";
  }

  // Words the author's reading out go rust as she gets to them, like the
  // ones you've read yourself (said: what readOut returned)
  function readAloud(c, lines, x, y, lh, said) {
    var left = 0;
    lines.forEach(function (l) { left += l.length + 1; });
    left *= saidSoFar(said);
    lines.forEach(function (l, i) {
      // the whole line's words, up to the one she's on
      var words = l.split(" "), n = 0;
      while (n < words.length && left > words[n].length * 0.4) { left -= words[n].length + 1; n++; }
      if (n < words.length) left = 0;
      var read = words.slice(0, n).join(" "), rest = words.slice(n).join(" ");
      if (read) { c.fillStyle = T.accent; text(c, read, x, y + i * lh); }
      if (rest) { c.fillStyle = T.paper; text(c, rest, x + (read ? textW(c, read + " ") : 0), y + i * lh); }
    });
  }
  function drawPhoto(c, row, b) {
    var x = b.x0, y = row.y + 1, w = b.x1 - b.x0, h = row.h - 2;
    var tilt = (b.x0 < 50 ? -1 : 1) * 0.03;
    c.save();
    c.translate(x + w / 2, y + h / 2);
    c.rotate(tilt);
    c.translate(-(x + w / 2), -(y + h / 2));
    card(c, x, y, w, h, { r: 0.6 });
    // the caption, at least 12px, on two lines if it must
    var s = font(c, 3, T.body, "700");
    var lines = wrap(c, b.cap, w - 3).slice(0, 2);
    var capH = lines.length * s * 1.08 + 1.4;
    var px = x + 1.6, py = y + 1.6, pw = w - 3.2, phh = h - 3.2 - capH;
    var look = [clamp((hand.x - (x + w / 2)) / 30, -1, 1), clamp((HY - (HY + y - G.scroll)) / 40, -1, 1)];
    CA.photo(c, b.who, px, py, pw, phh, { look: look, mood: b.bubble ? mood(b.bubble) : null, food: G.def.art });
    CA.ink(c, 0.4);
    c.strokeRect(px, py, pw, phh);
    font(c, 3, T.body, "700");
    c.fillStyle = T.ink;
    c.textAlign = "center";
    c.textBaseline = "top";
    lines.forEach(function (l, i) { text(c, l, x + w / 2, py + phh + 0.9 + i * s * 1.08); });
    c.textBaseline = "alphabetic";
    c.restore();
  }

  // ---------- cookie banners ----------
  function drawBanner(c, b) {
    var fold = b.state === "gone" ? ease(b.t / 0.28) : 0;
    var y = b.y, h = b.h, line = y + b.row;
    c.save();
    if (fold) {
      if (shell.reduceMotion) c.globalAlpha = 1 - fold;
      else {
        c.translate(0, line);
        c.scale(1, 1 - fold);
        c.translate(0, -line);
      }
    }
    // the chef, peeking over the top of a banner stretched across the whole page
    var cx = chefX(b);
    if (!fold) CA.chef(c, cx, y - 2.6, 4.6, { look: [clamp((hand.x - cx) / 30, -1, 1), 0.6], mood: mood("chef") });
    card(c, -1.5, y, 103, h, { r: 0.8 });
    if (!fold) {
      CA.blob(c, cx - 3.6, y + 0.4, 1.4, 1.3, T.paper, 0.4);
      CA.blob(c, cx + 3.6, y + 0.4, 1.4, 1.3, T.paper, 0.4);
    }
    // the words go on the side away from Reject all (or Manage), so the
    // hand on its way there doesn't sit on them
    var aim = null;
    b.buttons.forEach(function (k) { if (k.type === "reject" || (k.type === "manage" && !aim)) aim = k; });
    var right = aim && (aim.x0 + aim.x1) / 2 < 50, tx = right ? 98 : 2;
    c.textBaseline = "alphabetic";
    fitText(c, b.title, tx, y + 7.4, 76, 4.4, right ? "right" : "left", T.ink);
    font(c, 2.8, T.body, "600");
    c.fillStyle = T.ink;
    c.textAlign = right ? "right" : "left";
    var lineW = textW(c, b.line);
    if (lineW <= 96) text(c, b.line, tx, y + 11.6);
    else greek(c, right ? 22 : 2, y + 10, 76, 1);
    // the buttons
    if (b.state === "wait") {
      fitText(c, "Loading your preferences", 50, line + 6, 90, 3.6, "center", T.ink);
      for (var k = 0; k < 3; k++) {
        var on = Math.floor(clock * 4) % 3 === k;
        CA.blob(c, 40 + k * 4 - 4, line + 8.6, 0.9, 0.9, on ? T.accent : T.ink);
      }
    } else {
      b.buttons.forEach(function (btn) { drawButton(c, btn, line, b.rowH); });
    }
    // the small print, which nobody reads
    greek(c, 2, line + b.rowH + 3.2, 96, 2);
    c.restore();
  }

  function greek(c, x, y, w, lines) {
    c.fillStyle = T.ink;
    for (var l = 0; l < lines; l++) {
      var xx = x, end = x + w - (l === lines - 1 ? w * 0.3 : 0), k = l * 5 + 1;
      while (xx < end - 1) {
        var ww = Math.min(1.5 + ((k * 37) % 50) / 10, end - xx);
        c.fillRect(xx, y + l * 2.6, ww, 0.9);
        xx += ww + 1;
        k++;
      }
    }
  }

  var LABELS = { accept: "Accept all", manage: "Manage", reject: "Reject all", confirm: "Confirm choices" };
  function drawButton(c, btn, y, h) {
    var w = btn.x1 - btn.x0, mid = (btn.x0 + btn.x1) / 2;
    c.textBaseline = "middle";
    if (btn.type === "accept") {
      // the one they want you to press: huge, and in a lovely colour
      CA.rrect(c, btn.x0, y - 1.6, w, h + 3.2, 1.6);
      c.fillStyle = T.accent;
      c.fill();
      CA.ink(c, 0.6);
      c.stroke();
      fitText(c, LABELS.accept, mid, y + h / 2 + 0.3, w - 3, 5.6, "center", T.ink);
    } else if (btn.type === "reject") {
      // the one they don't: small, plain, underlined, and trying not to be found
      var s = fitText(c, LABELS.reject, mid, y + h / 2 + 0.2, w, 2.6, "center", T.ink);
      var tw = Math.min(w, textW(c, LABELS.reject.toUpperCase()));
      c.fillRect(mid - tw / 2, y + h / 2 + s * 0.5, tw, 0.35);
    } else {
      CA.rrect(c, btn.x0, y + 0.8, w, h - 1.6, 1);
      c.fillStyle = T.paper;
      c.fill();
      CA.ink(c, 0.45);
      c.stroke();
      var label = LABELS[btn.type];
      font(c, 3);
      if (btn.type === "confirm" && textW(c, label.toUpperCase()) > w - 4) label = "Confirm";
      fitText(c, label, mid, y + h / 2 + 0.2, w - 3, 3, "center", T.ink);
    }
    c.textBaseline = "alphabetic";
  }

  // ---------- adverts ----------
  function drawAdvert(c, a) {
    var w = a.x1 - a.x0;
    if (!a.loaded) {
      // not loaded yet: a thin dashed strip, and three dots that mean trouble
      c.setLineDash([1.2, 1]);
      CA.ink(c, 0.4, T.smoke);
      c.strokeRect(a.x0 + 0.5, a.y + 0.5, w - 1, a.h - 1);
      c.setLineDash([]);
      c.textBaseline = "middle";
      var s = fitText(c, run.mods.adblock ? "Advert blocked" : "Advertisement", a.x0 + 2.5, a.y + a.h / 2 + 0.2, w * 0.6, 2.6, "left", T.smoke);
      if (!run.mods.adblock) {
        var tw = textW(c, (run.mods.adblock ? "Advert blocked" : "Advertisement").toUpperCase());
        for (var k = 0; k < 3; k++) {
          var on = Math.floor(clock * 5) % 3 === k;
          CA.blob(c, a.x0 + 5 + tw + k * 2.4, a.y + a.h / 2, 0.6, 0.6, on ? T.accent : T.smoke);
        }
      }
      c.textBaseline = "alphabetic";
      return s;
    }
    var pop = shell.reduceMotion ? 1 : a.pop;
    c.save();
    if (pop < 1) {
      var k2 = 0.82 + 0.18 * ease(pop) + Math.sin(pop * Math.PI) * 0.06;
      c.translate((a.x0 + a.x1) / 2, a.y);
      c.scale(k2, k2);
      c.translate(-(a.x0 + a.x1) / 2, -a.y);
    }
    card(c, a.x0 + 0.3, a.y, w - 0.6, a.h, { r: 0.8 });
    c.save();
    CA.rrect(c, a.x0 + 0.3, a.y, w - 0.6, a.h, 0.8);
    c.clip();
    var artLeft = a.x0 > 0;
    var ax = artLeft ? a.x0 + 0.3 : a.x1 - 0.3 - Math.min(26, w * 0.4);
    var aw = Math.min(26, w * 0.4);
    c.fillStyle = T.accent;
    c.fillRect(ax, a.y, aw, a.h);
    c.fillStyle = CA.dots(c, T.ink, true);
    c.fillRect(ax, a.y + a.h * 0.6, aw, a.h * 0.4);
    CA.product(c, a.art, ax + aw / 2, a.y + a.h * 0.55, Math.min(aw * 0.32, a.h * 0.32));
    // the label that makes it legal, at its real size, then the headline
    // under it and a red button, each clear of the last
    var tx = artLeft ? ax + aw + 2.5 : a.x0 + 3, tw = w - aw - 5.5;
    c.textBaseline = "top";
    c.textAlign = "left";
    c.fillStyle = T.ink;
    var ls = font(c, 2.2, T.body, "700");
    text(c, textW(c, "Advertisement") <= tw ? "Advertisement" : "Ad", tx, a.y + 0.9);
    var hy = a.y + Math.max(4.6, 1.5 + ls), by = a.y + a.h - 8.2;
    var s = font(c, 4.4);
    var lines = wrap(c, a.head.toUpperCase(), tw);
    if (lines.length > 2 || hy + lines.length * s * 0.98 > by - 0.6) { s = font(c, 3.4); lines = wrap(c, a.head.toUpperCase(), tw); }
    lines = lines.slice(0, Math.max(1, Math.floor((by - 0.6 - hy) / (s * 0.98))));
    c.fillStyle = T.ink;
    lines.forEach(function (l, i) { text(c, l, tx, hy + i * s * 0.98); });
    CA.rrect(c, tx, by, Math.min(tw, 22), 5.4, 1);
    c.fillStyle = T.red;
    c.fill();
    CA.ink(c, 0.4);
    c.stroke();
    c.textBaseline = "middle";
    fitText(c, "Shop now", tx + Math.min(tw, 22) / 2, by + 2.9, Math.min(tw, 22) - 2, 3, "center", T.paper);
    c.restore();
    c.restore();
    c.textBaseline = "alphabetic";
  }

  // ---------- Jump to recipe ----------
  function drawJump(c, j) {
    var w = j.x1 - j.x0, h = j.h, used = j.used && !j.fake;
    c.save();
    if (used) c.globalAlpha = 0.45;
    CA.rrect(c, j.x0 + 1.2, j.y + 1.2, w, h, h / 2);
    c.fillStyle = CA.dots(c, T.paper);
    c.fill();
    CA.rrect(c, j.x0, j.y, w, h, h / 2);
    c.fillStyle = j.fake ? T.red : T.accent;
    c.fill();
    CA.ink(c, 0.6);
    c.stroke();
    c.textBaseline = "middle";
    fitText(c, j.fake ? "Jump to recipes" : "Jump to recipe", j.x0 + w / 2 - 2.5, j.y + h / 2 + 0.3, w - 10, 3.8, "center", j.fake ? T.paper : T.ink);
    // a little down arrow
    var ax = j.x1 - 5, ay = j.y + h / 2;
    c.beginPath();
    c.moveTo(ax - 1.6, ay - 1);
    c.lineTo(ax + 1.6, ay - 1);
    c.lineTo(ax, ay + 1.4);
    c.closePath();
    c.fillStyle = j.fake ? T.paper : T.ink;
    c.fill();
    if (j.fake) {
      // the tiny tag that gives it away
      var tx = j.x1 - 3, ty = j.y - 2.2;
      var s = font(c, 2.4, T.display);
      var tw = textW(c, "AD") + 1.6;
      c.fillStyle = T.paper;
      c.fillRect(tx - tw / 2, ty - s / 2 - 0.4, tw, s + 0.8);
      CA.ink(c, 0.35);
      c.strokeRect(tx - tw / 2, ty - s / 2 - 0.4, tw, s + 0.8);
      c.fillStyle = T.ink;
      c.textAlign = "center";
      text(c, "AD", tx, ty + 0.2);
    }
    c.textBaseline = "alphabetic";
    c.restore();
  }

  // ---------- the recipe, at last ----------
  // Which is the punchline, so it's in the biggest type the card will take.
  var LAST_X = 23, PRINT_X = 87.6, PRINT_Y = 7.4;   // (the finger lands clear of the words)
  function drawRecipe(c, it) {
    var def = it.def, r = def.recipe, x = 8, y = it.y, w = 84, h = it.h;
    drawLast(c, y);
    card(c, x, y, w, h, { r: 1.5 });
    if (G.last && G.endT > G.last.at) lastHands(c, y);
    c.fillStyle = T.accent;
    c.fillRect(x + 0.3, y + 0.3, w - 0.6, 2.2);
    c.textBaseline = "alphabetic";
    fitText(c, "The recipe", x + 4, y + 10.4, 34, 6, "left", T.ink);
    fitText(c, def.dish, x + 4, y + 15.8, w - 8, 3.4, "left", T.ink);
    // print it, if you've the paper
    font(c, 3);
    var bw = textW(c, "PRINT (46 PAGES)") + 5;
    CA.rrect(c, x + w - 3 - bw, y + PRINT_Y - 3.2, bw, 6.4, 1);
    if (G.over && G.endT > PRINT_AT) { c.fillStyle = T.accent; c.fill(); }
    CA.ink(c, 0.45);
    c.stroke();
    c.textBaseline = "middle";
    fitText(c, "Print (46 pages)", x + w - 3 - bw / 2, y + PRINT_Y + 0.25, bw, 3, "center", T.ink);
    c.textBaseline = "alphabetic";
    c.fillStyle = T.ink;
    c.fillRect(x + 4, y + 18.4, w - 8, 0.45);
    // what you need, then what to do with it
    var s, lines = r.need.concat(r.steps), gap = 2.4, room = h - 21;
    [7.4, 6.6, 5.8, 5.2, 4.6, 4, 3.6, 3.2].some(function (size) {
      s = font(c, size, T.body, "600");
      return lines.length * s * 1.24 + gap <= room && lines.every(function (l) { return textW(c, l) <= w - 9 - s * 1.2; });
    });
    var ty = y + 19 + (room - lines.length * s * 1.24 - gap) / 2 + s * 0.95;
    c.fillStyle = T.ink;
    c.textAlign = "left";
    lines.forEach(function (l, i) {
      var step = i - r.need.length, ly = ty + i * s * 1.24 + (step >= 0 ? gap : 0);
      if (step < 0) CA.blob(c, x + 4.8 + s * 0.2, ly - s * 0.32, s * 0.2, s * 0.2, T.ink);
      else text(c, (step + 1) + ".", x + 4.4, ly);
      text(c, l, x + 4.4 + s * 1.2, ly);
    });
    // and below it the comments, from people who've made it
    font(c, 3, T.body, "600");
    c.fillStyle = T.paper;
    text(c, "342 comments", x, y + h + 6.4);
    for (var k = 0; k < 5; k++) star(c, x + 1.8 + k * 4.4, y + h + 11.2, 1.7, k ? null : T.red);
    s = font(c, 3, T.body, "600");
    c.fillStyle = T.paper;
    c.textAlign = "left";
    // beside the stars, as far as the card goes (or the page, if there's desk
    // past the end of it), or under them on the smallest phones
    var along = (MARGIN > 3 ? 100 : x + w) - x - 24, beside = textW(c, r.review) <= along * 1.08;
    if (beside) text(c, r.review, x + 24, y + h + 12.3, along);
    else text(c, r.review, x, y + h + 12.3 + s * 1.6, w);
  }

  // Whoever has the last word, looking over the top of the card, and their
  // hands on it
  var LAST_R = 5.4;
  function drawLast(c, y) {
    var l = G.last;
    if (!l || G.endT < l.at - 0.25) return;
    var k = shell.reduceMotion ? 1 : ease((G.endT - l.at + 0.25) / 0.25);
    // (the kids are standing on something)
    var up = l.who === "kids" ? 5.4 : 3.4;
    CA.person(c, l.who, LAST_X, y + LAST_R * 1.6 - k * (LAST_R * 1.6 + up), LAST_R, { look: [0.7, 0.4], mood: mood("last") });
  }
  function lastHands(c, y) {
    [-1, 1].forEach(function (s) { CA.blob(c, LAST_X + s * LAST_R * 1.25, y + 0.4, 1.7, 1.5, T.paper, 0.45); });
  }

  // ---------- the loose video, and the embed it came from ----------
  // mini: shrunk into the corner, so no words (they'd be under 12px)
  function drawVideoBox(c, cx, y, t, loose, mini) {
    var x = cx - VIDEO_W / 2, w = VIDEO_W, h = VIDEO_H;
    card(c, x, y, w, h, { fill: T.ink, edge: T.paper, line: 0.7, r: 1 });
    c.save();
    CA.rrect(c, x, y, w, h, 1);
    c.clip();
    // the chef, mid-sentence, with today's dish
    CA.chef(c, cx - 5, y + 16.4, 5, { mood: Math.floor(clock * 6) % 2 ? "shout" : "glare", look: [clamp((hand.x - cx) / 20, -1, 1), -0.6] });
    CA.dish(c, G.def.art, cx + 10, y + 17.6, 4.2);
    c.restore();
    // the play bar, in red, as is traditional
    c.fillStyle = T.paper;
    c.fillRect(x + 2, y + h - 2.6, w - 4, 0.8);
    c.fillStyle = T.red;
    c.fillRect(x + 2, y + h - 2.6, (w - 4) * ((t * 0.07) % 1), 0.8);
    if (mini) return;
    c.textBaseline = "top";
    font(c, 2.4, T.body, "700");
    c.fillStyle = T.paper;
    c.textAlign = "left";
    text(c, loose && t >= VIDEO_X ? "Buffering" : "Autoplay", x + 1.8, y + 1.1);
    c.textBaseline = "alphabetic";
    if (!loose) {
      // a play button, though it's already playing
      c.beginPath();
      c.moveTo(cx + 9, y + 4);
      c.lineTo(cx + 13.6, y + 6.6);
      c.lineTo(cx + 9, y + 9.2);
      c.closePath();
      c.fillStyle = T.paper;
      c.fill();
    }
  }

  function drawVideo(c) {
    var v = G.video;
    if (!v) return;
    var y = HY + v.off;
    // the corner it sulks in: bottom left, in the desk where there's room
    var MINI = 0.4, cxm = MARGIN > VIDEO_W * MINI + 4 ? -MARGIN / 2 : VIDEO_W * MINI / 2 + 2, cym = VH - VIDEO_H * MINI - 3;
    if (v.state === "sulk") {
      c.save();
      if (shell.reduceMotion) c.globalAlpha = Math.min(1, v.lt / 0.3);
      c.translate(cxm, cym);
      c.scale(MINI, MINI);
      c.translate(-v.x, -y);
      drawVideoBox(c, v.x, y, v.t, true, true);
      c.restore();
      return;
    }
    c.save();
    if (v.state === "leave") {
      var k = ease(v.lt / 0.5);
      if (shell.reduceMotion) c.globalAlpha = 1 - k;
      else {
        // off to sulk in the corner
        c.translate(v.x + (cxm - v.x) * k, y + (cym - y) * k);
        c.scale(1 - k * (1 - MINI), 1 - k * (1 - MINI));
        c.translate(-v.x, -y);
      }
    } else if (v.state === "close") {
      c.globalAlpha = 1 - ease(v.lt / 0.3);
    }
    drawVideoBox(c, v.x, y, v.t, true, v.state === "leave");
    // the X, after it's made you wait
    var s = videoX(v), xr = s[1];
    c.textBaseline = "middle";
    if (v.state === "leave") { /* no X: it's going */ }
    else if (v.t < VIDEO_X) {
      // a black tab as big as its words, so the number never gets lost
      var label = ("Close in " + Math.ceil(VIDEO_X - v.t)).toUpperCase();
      var fs = font(c, 2.6), bw = textW(c, label) + 2, bh = fs + 1.4;
      c.fillStyle = T.ink;
      c.fillRect(xr - bw, y + 0.6, bw, bh);
      c.fillStyle = T.paper;
      c.textAlign = "center";
      text(c, label, xr - bw / 2, y + 0.6 + bh / 2 + 0.15);
    } else if (v.state === "dock" || v.state === "rise") {
      closeBox(c, s[0], y - 0.4, s[1] - s[0]);
    }
    c.textBaseline = "alphabetic";
    c.restore();
  }

  function closeBox(c, x, y, w) {
    CA.rrect(c, x, y, w, w, 0.6);
    c.fillStyle = T.ink;
    c.fill();
    CA.ink(c, 0.5, T.paper);
    c.stroke();
    CA.seg(c, [[x + w * 0.28, y + w * 0.28], [x + w * 0.72, y + w * 0.72]], 0.7, T.paper);
    CA.seg(c, [[x + w * 0.72, y + w * 0.28], [x + w * 0.28, y + w * 0.72]], 0.7, T.paper);
  }

  // ---------- newsletter pop-ups ----------
  function drawPopups(c) {
    var open = openPopup();
    if (open) {
      // the page behind goes dim: ink halftone over everything
      c.fillStyle = CA.dots(c, T.ink, true);
      c.fillRect(-MARGIN - 2, 0, VW + 4, VH);
    }
    G.popups.forEach(function (p) {
      var y = HY - (p.kind === "confirm" ? SURE_TOP : POP_TOP);
      if (p.state === "warn") {
        // where it'll land, and the cat, peeking in
        c.setLineDash([1.6, 1.2]);
        CA.ink(c, 0.5, T.paper);
        c.strokeRect(p.cx - p.w / 2, y, p.w, POP_H);
        c.setLineDash([]);
        var peek = shell.reduceMotion ? 1 : ease(p.t / 0.25);
        if (p.kind === "news") {
          var catX0 = p.side > 0 ? 100 + 7 - peek * 9 : -7 + peek * 9;
          CA.cat(c, catX0, HY + 8, 4.6, { look: [-p.side, 0], mood: "shout" });
        }
        return;
      }
      var k = 1, cx = p.cx, alpha = 1, sc = 1;
      if (p.state === "fly") {
        k = ease(p.t / POP_FLY);
        if (shell.reduceMotion) alpha = k;
        else cx = (p.side > 0 ? 100 + p.w / 2 + 6 : -p.w / 2 - 6) * (1 - k) + p.cx * k;
      } else if (p.state === "miss") {
        alpha = 1 - ease(p.t / 0.45);
        if (!shell.reduceMotion) cx = p.cx - p.side * p.t * 60;
      } else if (p.state === "close") {
        sc = 1 - ease(p.t / 0.22);
      }
      c.save();
      c.globalAlpha = alpha;
      if (sc < 1) {
        var s = closeSpan(p);
        c.translate(s[1], y);
        c.scale(sc, sc);
        c.translate(-s[1], -y);
      }
      drawPopupCard(c, p, cx, y);
      c.restore();
    });
  }

  function drawPopupCard(c, p, cx, y) {
    var x = cx - p.w / 2, w = p.w;
    var h = p.kind === "confirm" ? SURE_TOP + 5 : POP_H, strip = p.kind === "confirm" ? 6.6 : 7.4;
    card(c, x, y, w, h, { r: 1.2 });
    c.fillStyle = T.accent;
    c.fillRect(x + 0.3, y + 0.3, w - 0.6, strip);
    c.fillStyle = T.ink;
    c.fillRect(x + 0.3, y + strip, w - 0.6, 0.45);
    c.textBaseline = "middle";
    var s = p.kind === "confirm" ? null : closeSpan({ cx: cx, w: w, kind: p.kind });
    if (p.kind === "news") {
      font(c, 3.6);
      var title = textW(c, "DON'T MISS A RECIPE") * 12 / Math.max(12, 3.6 * U) <= w - 12 ? "Don't miss a recipe" : "Don't go";
      fitText(c, title, x + (w - 9) / 2 + 1, y + 4.1, w - 12, 3.6, "center", T.ink);
      CA.rrect(c, x + 3, y + 11, w - 6, 5.6, 0.6);
      c.fillStyle = T.paper;
      c.fill();
      CA.ink(c, 0.4);
      c.stroke();
      font(c, 2.8, T.body, "600");
      c.fillStyle = T.ink;
      c.textAlign = "left";
      text(c, "Your email", x + 4.5, y + 13.9);
      CA.rrect(c, x + 3, y + 18.4, w - 6, 5.6, 1);
      c.fillStyle = T.red;
      c.fill();
      CA.ink(c, 0.4);
      c.stroke();
      fitText(c, "Subscribe", cx, y + 21.3, w - 10, 3.4, "center", T.paper);
      font(c, 2.5, T.body, "600");
      c.fillStyle = T.ink;
      c.textAlign = "center";
      text(c, p.no, cx, y + 27, w - 2);
      // the cat, hanging on to the top
      if (p.state !== "close") {
        CA.cat(c, catX({ cx: cx, w: w }), y - 3.2, 4.4, { look: [clamp((hand.x - cx) / 20, -1, 1), 0.5], paws: true, mood: mood("cat") });
      }
    } else if (p.kind === "adblock") {
      fitText(c, "Ad blocker detected", x + w / 2, y + 4.1, w - 16, 3.6, "center", T.ink);
      font(c, 3, T.body, "600");
      c.fillStyle = T.ink;
      c.textAlign = "center";
      text(c, "Please turn it off. We have saucepans to sell.", cx, y + 12.6, w - 6);
      CA.rrect(c, cx - 18, y + 17, 36, 6.4, 1);
      c.fillStyle = T.red;
      c.fill();
      CA.ink(c, 0.4);
      c.stroke();
      fitText(c, "Turn it off", cx, y + 20.3, 32, 3.4, "center", T.paper);
      if (p.state !== "close") CA.chef(c, x + 10, y - 2.2, 4.2, { look: [0.5, 0.5], mood: mood("chef") });
    } else {
      // the question over the Yes, the big red No under your finger
      var sb = sureBox(p), row = y + SURE_TOP;
      fitText(c, "Leaving so soon?", sb.title, y + 3.5, 28, 3.6, sb.align, T.ink);
      CA.rrect(c, sb.no[0], row - 3.2, sb.no[1] - sb.no[0], 6.4, 1.2);
      c.fillStyle = T.red;
      c.fill();
      CA.ink(c, 0.4);
      c.stroke();
      fitText(c, "No, take me back", (sb.no[0] + sb.no[1]) / 2, row + 0.3, sb.no[1] - sb.no[0] - 3, 3.4, "center", T.paper);
      var ys = fitText(c, "Yes", (sb.yes[0] + sb.yes[1]) / 2, row + 0.2, sb.yes[1] - sb.yes[0], 2.6, "center", T.ink);
      var yw = textW(c, "YES");
      c.fillRect((sb.yes[0] + sb.yes[1]) / 2 - yw / 2, row + ys * 0.5, yw, 0.3);
    }
    if (s) closeBox(c, s[0], y + 0.6, s[1] - s[0]);
    c.textBaseline = "alphabetic";
  }

  // ---------- you're on it: a ring round whatever the fingertip would click ----------
  // (and the same ring round a button tapped on its way up, armAt)
  function drawHover(c, hv) {
    if (!hv || shell.state() !== "playing") return;
    var r = rectOf(hv);
    if (!r) return;
    var x0 = r.x0, x1 = r.x1, y0 = r.y0, y1 = r.y1;
    CA.rrect(c, x0 - 1.2, y0 - 1.2, x1 - x0 + 2.4, y1 - y0 + 2.4, 1.6);
    CA.ink(c, 1.6, T.ink);
    c.stroke();
    CA.ink(c, 0.8, T.paper);
    c.stroke();
  }

  // ---------- the hand ----------
  // Where it's drawn: its fingertip on the line, except before Go, when it
  // waits beside the photo with the title and the reading time left showing,
  // and at the end, when it goes and prints the recipe.
  function handSpot() {
    var x = hand.x, k, to;
    if (G.over && !run.expired) {
      k = shell.reduceMotion ? 1 : ease(G.endT / 0.7);
      to = [PRINT_X, HY + G.recipe.y + PRINT_Y - G.scroll];
    } else {
      k = !G.clock ? 1 : shell.reduceMotion ? 0 : 1 - ease(G.clock / 0.4);
      to = [93.5, HY + 36];
    }
    return { x: x + (to[0] - x) * k, y: HY + (to[1] - HY) * k };
  }
  function drawHand(c) {
    var wob = 0;
    if (G.wade && !shell.reduceMotion) wob = Math.sin(clock * 22) * 0.06;
    // wading: little wake lines either side of the fingertip
    if (G.wade && G.v > 1) {
      [-1, 1].forEach(function (s) {
        CA.seg(c, [[hand.x + s * 2.4, HY - 0.6], [hand.x + s * 4.2, HY - 3]], 0.9, T.ink);
        CA.seg(c, [[hand.x + s * 2.4, HY - 0.6], [hand.x + s * 4.2, HY - 3]], 0.45, T.accent);
      });
    }
    var at = handSpot();
    CA.hand(c, at.x, at.y, 0.95, { press: hand.press, squash: hand.squash, tilt: hand.tilt + wob });
    // stopped: impact lines
    if (G.blocked && !shell.reduceMotion && G.blockT < 0.5) {
      [-1, 1].forEach(function (s) {
        CA.seg(c, [[hand.x + s * 3, HY + 0.4], [hand.x + s * 5.4, HY + 0.4]], 0.5, T.paper);
      });
    }
  }

  function drawFx(c) {
    fx.forEach(function (e) {
      var k = e.t / e.life;
      if (e.kind === "ring") {
        c.beginPath();
        c.arc(e.x, e.y, 1 + k * 4, 0, Math.PI * 2);
        c.globalAlpha = 1 - k;
        CA.ink(c, 0.5, T.paper);
        c.stroke();
        c.globalAlpha = 1;
      } else if (e.kind === "spark") {
        var r0 = 2 + k * 3, r1 = r0 + 2;
        CA.seg(c, [[e.x + Math.cos(e.a) * r0, e.y + Math.sin(e.a) * r0 * 0.6], [e.x + Math.cos(e.a) * r1, e.y + Math.sin(e.a) * r1 * 0.6]], 0.45, T.paper);
      } else if (e.kind === "mark") {
        // a tick or a cross, just over what you clicked
        var my = e.y - 5 - (shell.reduceMotion ? 0 : k * 2), m = 2.2;
        c.globalAlpha = k < 0.6 ? 1 : (1 - k) / 0.4;
        c.beginPath();
        if (e.ok) { c.moveTo(e.x - m, my); c.lineTo(e.x - m * 0.3, my + m * 0.75); c.lineTo(e.x + m, my - m * 0.75); }
        else { c.moveTo(e.x - m * 0.8, my - m * 0.8); c.lineTo(e.x + m * 0.8, my + m * 0.8); c.moveTo(e.x + m * 0.8, my - m * 0.8); c.lineTo(e.x - m * 0.8, my + m * 0.8); }
        c.lineCap = "round";
        CA.ink(c, 1.6, T.ink);
        c.stroke();
        CA.ink(c, 0.9, e.ok ? T.right : T.red);
        c.stroke();
        c.globalAlpha = 1;
      } else if (e.kind === "pill") {
        drawPill(c, e, k);
      } else if (e.kind === "puff") {
        var r = e.r * (1 - k * 0.5);
        c.globalAlpha = 1 - k;
        CA.blob(c, e.x + 0.5, e.y + 0.5, r, r, T.accent);
        CA.blob(c, e.x, e.y, r, r, T.paper);
        c.globalAlpha = 1;
      }
    });
  }

  // What a click did, in a few words beside the fingertip, on the side with
  // more room, in green or red
  function drawPill(c, e, k) {
    var s = font(c, 3, T.display), t = e.word.toUpperCase(), w = textW(c, t) + 3.4, h = s + 2.4;
    var left = e.x < 50, x = left ? e.x + 6 : e.x - 6 - w;
    x = clamp(x, -MARGIN + 1, 100 + MARGIN - w - 1);
    var y = e.y + 3.5 - (shell.reduceMotion ? 0 : ease(k) * 2);
    c.globalAlpha = k < 0.75 ? 1 : (1 - k) / 0.25;
    CA.rrect(c, x, y, w, h, 1);
    c.fillStyle = e.ok ? T.right : T.red;
    c.fill();
    CA.ink(c, 0.5);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = e.ok ? T.ink : T.paper;
    text(c, t, x + w / 2, y + h / 2 + 0.2);
    c.textBaseline = "alphabetic";
    c.globalAlpha = 1;
  }

  // The page's own scrollbar: a long page means a tiny thumb
  function drawScrollbar(c) {
    var hud = 0;
    hudBoxes().forEach(function (r) { hud = Math.max(hud, r.bottom); });
    var x = MARGIN > 3 ? 101.6 : 98.6, top = hud / U + 1.5, len = VH - top - 2;
    c.fillStyle = T.ash;
    c.fillRect(x - 0.4, top, 0.8, len);
    var p = clamp((G.scroll - START) / Math.max(1, G.len - START), 0, 1);
    var th = Math.max(3.5, len * VH / (G.len + VH));
    CA.rrect(c, x - 0.8, top + p * (len - th), 1.6, th, 0.8);
    c.fillStyle = T.paper;
    c.fill();
  }

  // ---------- a new tab, opened by an advert ----------
  function drawTab(c) {
    var tb = G.tab;
    if (!tb) return;
    var k = shell.reduceMotion ? 1 : ease(Math.min(tb.t, tb.life - tb.t) / 0.15);
    var x = -MARGIN, w = VW, y = (1 - k) * VH;
    // the browser's ink strip, as deep as the HUD, with the tab hanging
    // off its bottom edge like a real one
    var hud = 0;
    hudBoxes().forEach(function (r) { hud = Math.max(hud, r.bottom); });
    var strip = Math.max(9, hud / U + 7.5);
    c.save();
    c.globalAlpha = shell.reduceMotion ? Math.min(1, Math.min(tb.t, tb.life - tb.t) / 0.15) : 1;
    c.fillStyle = T.paper;
    c.fillRect(x, y, w, VH);
    c.fillStyle = T.ink;
    c.fillRect(x, y, w, strip);
    c.fillStyle = T.paper;
    CA.rrect(c, 4, y + strip - 6, 34, 7, 1);
    c.fill();
    c.textBaseline = "middle";
    fitText(c, "A new tab", 21, y + strip - 2.7, 30, 2.8, "center", T.ink);
    // the advert, at full size, which is what it always wanted
    c.fillStyle = CA.dots(c, T.accent, true);
    c.fillRect(x, y + VH * 0.55, w, VH * 0.45);
    var s = font(c, 7);
    var lines = wrap(c, tb.ad.head.toUpperCase(), 90);
    c.fillStyle = T.ink;
    c.textAlign = "center";
    lines.slice(0, 3).forEach(function (l, i) { text(c, l, 50, y + strip + 13 + i * s); });
    if (tb.ad.dish) CA.dish(c, tb.ad.art, 50, y + VH * 0.62, 11);
    else CA.product(c, tb.ad.art, 50, y + VH * 0.62, 11);
    fitText(c, "Closing it for you", 50, y + VH - 8, 80, 3.2, "center", T.ink);
    c.textBaseline = "alphabetic";
    c.restore();
  }

  // ---------- bubbles and the arrow ----------
  // Where a bubble goes: where it wants to be, or the nearest spot above,
  // below or beside whatever's in the way (or below one thing and beside
  // another), nearest to where it was if it's being moved on, so it's nudged
  // along and doesn't hop from side to side. Never under the HUD.
  function clash(x, y, w, h, placed) {
    for (var k = 0; k < placed.length; k++) {
      var o = placed[k];
      if (x < o.x + o.w + 4 && x + w + 4 > o.x && y < o.y + o.h + 4 && y + h + 4 > o.y) return o;
    }
    return null;
  }
  function fit(x, y, w, h) {
    x = clamp(x, 4, W - w - 4);
    var topY = 4;
    hudBoxes().forEach(function (r) { if (x < r.right + 4 && x + w > r.left - 4) topY = Math.max(topY, r.bottom + 4); });
    return [x, clamp(y, topY, H - h - 4)];
  }
  function placeBubble(want, was, w, h, placed) {
    if (!was && !clash(want[0], want[1], w, h, placed)) return want;
    var from = was || want, best = null, bd = Infinity, xs = [want[0], from[0]], ys = [want[1], from[1]];
    placed.forEach(function (o) {
      xs.push(o.x - w - 8, o.x + o.w + 8);
      ys.push(o.y - h - 8, o.y + o.h + 8);
    });
    xs.forEach(function (tryX) {
      ys.forEach(function (tryY) {
        var at = fit(tryX, tryY, w, h), d = Math.abs(at[0] - from[0]) + Math.abs(at[1] - from[1]);
        if (d < bd && !clash(at[0], at[1], w, h, placed)) { bd = d; best = at; }
      });
    });
    return best || want;
  }

  function drawBubble(c, b, placed) {
    var a = b.at();
    if (!a) return;
    var ax = OX + a.x * U, ay = a.y * U;
    var size = clamp(U * 3.4, 13, 28);
    c.font = size + "px " + T.display;
    var lines = wrapBy(function (t) { return t.length; }, b.text.toUpperCase(), 20);
    var tw = 0;
    lines.forEach(function (l) { tw = Math.max(tw, c.measureText(l).width); });
    var pad = size * 0.5, lh = size * 1.02;
    var bw = tw + pad * 2, bh = lines.length * lh + pad * 1.3;
    // ...and never on the speaker's own face, just under where it points
    var f = a.face || { x: a.x - 6, y: a.y, w: 12, h: 11 };
    var face = { x: OX + f.x * U, y: f.y * U + 1, w: f.w * U, h: f.h * U };
    var wantX = ax - bw / 2, wantY = ay - bh - size * 0.7;
    // the last word leaves the recipe showing: beside the pause bar, on a
    // short screen, where there's no room under it
    if (b.key === "last") hudBoxes().forEach(function (r) {
      if (ax < r.left - 20 && wantX + bw > r.left - 8 && wantY < r.bottom + 4) wantX = r.left - 8 - bw;
    });
    var taken = placed.concat([face]), spot = null;
    // whoever's leaning in by the recipe keeps off its words, and off where
    // they're about to stop (ending)
    if (b.key === "lean" && G.recipe.y - G.scroll < 40) {
      var top = (Math.min(HY + G.recipe.y - G.scroll, VH * 0.5 - 23) + 4.5) * U;
      taken.push({ x: OX + 8 * U, y: top, w: 84 * U, h: H - top });
    }
    // it stays where it's put for as long as it can, or it's hard to read, and
    // the hand can brush past it. If it's ended up nowhere near who's talking,
    // it goes back once there's room
    var home = fit(wantX, wantY, bw, bh);
    if (!b.off) spot = placeBubble(home, null, bw, bh, taken);
    else {
      spot = fit(ax + b.off[0], ay + b.off[1], bw, bh);
      var gap = Math.max(0, face.x - spot[0] - bw, spot[0] - face.x - face.w) + Math.max(0, face.y - spot[1] - bh, spot[1] - face.y - face.h);
      if (!clash(spot[0], spot[1], bw, bh, placed.slice(0, 1))) b.clear = b.t;
      if (b.key === "photo" && spot[1] > ay + b.off[1] + 0.5) {
        // a photo scrolling up under the HUD takes its bubble with it
        b.life = Math.min(b.life, b.t + 0.3);
        spot = [ax + b.off[0], ay + b.off[1]];
      } else if (gap > 40 && !clash(home[0], home[1], bw, bh, taken)) spot = home;
      else if (b.t - b.clear > 0.3 || clash(spot[0], spot[1], bw, bh, taken.slice(1))) spot = placeBubble(home, spot, bw, bh, taken);
    }
    b.off = [spot[0] - ax, spot[1] - ay];
    var bx = spot[0], by = spot[1];
    placed.push({ x: bx, y: by, w: bw, h: bh });
    var tailX = clamp(ax, bx + 12, bx + bw - 12);
    var pop = shell.reduceMotion ? 1 : clamp(b.t * 8, 0, 1);
    c.globalAlpha = Math.min(pop, clamp((b.life - b.t) * 3, 0, 1));
    c.beginPath();
    var r = Math.min(9, bh / 2);
    var under = by > ay;
    c.moveTo(bx + r, by);
    if (under) { c.lineTo(tailX - 5, by); c.lineTo(tailX - 2, by - size * 0.7); c.lineTo(tailX + 6, by); }
    c.arcTo(bx + bw, by, bx + bw, by + bh, r);
    c.arcTo(bx + bw, by + bh, bx, by + bh, r);
    if (!under) { c.lineTo(tailX + 6, by + bh); c.lineTo(tailX - 2, by + bh + size * 0.7); c.lineTo(tailX - 5, by + bh); }
    c.arcTo(bx, by + bh, bx, by, r);
    c.arcTo(bx, by, bx + bw, by, r);
    c.closePath();
    c.fillStyle = T.paper;
    c.fill();
    c.lineWidth = 2.4;
    c.lineJoin = "round";
    c.strokeStyle = T.ink;
    c.stroke();
    c.fillStyle = T.ink;
    c.textAlign = "center";
    c.textBaseline = "top";
    lines.forEach(function (l, i) { c.fillText(l, bx + bw / 2, by + pad * 0.75 + i * lh); });
    c.textBaseline = "alphabetic";
    c.globalAlpha = 1;
  }

  // What speech bubbles keep clear of, in CSS pixels: the fist (always first),
  // the row of buttons on a banner you're at, and the callout that's showing
  var calloutEl = null, calloutBox = null;
  function keepClear() {
    var at = handSpot(), out = [{ x: OX + (at.x - 8) * U, y: (at.y - 24) * U, w: 16 * U, h: 26 * U }];
    var b = bannerNear(G.scroll, 40);
    if (b) out.push({ x: OX - 1.5 * U, y: (HY + b.y + b.row - G.scroll - 2) * U, w: 103 * U, h: (b.rowH + 4) * U });
    var el = root.querySelector(".kit-callouts .stamp-label");
    if (el !== calloutEl) {
      calloutEl = el;
      calloutBox = null;
      if (el) {
        var base = root.getBoundingClientRect(), box = el.parentNode.getBoundingClientRect();
        var w = el.offsetWidth + 8, h = el.offsetHeight + 12;
        calloutBox = { x: box.left - base.left + (box.width - w) / 2, y: box.top - base.top - 6, w: w, h: h };
      }
    }
    if (calloutBox) out.push(calloutBox);
    return out;
  }

  var boxes = null, boxAge = 0;
  function hudBoxes() {
    if (boxes) return boxes;
    var base = root.getBoundingClientRect();
    boxes = [];
    Array.prototype.forEach.call(root.querySelectorAll(".kit-hud-tl, .kit-hud-tr, .kit-bar"), function (el) {
      var r = el.getBoundingClientRect();
      if (r.width) boxes.push({ left: r.left - base.left, right: r.right - base.left, bottom: r.bottom - base.top, corner: !el.classList.contains("kit-bar") });
    });
    return boxes;
  }

  // The pointer: a dashed ring round something, in CSS pixels, with its word
  // on the ring's top edge (or under it, for the HUD's numbers)
  function drawRing(c, x, y, w, h, word, below) {
    var calm = shell.reduceMotion, p = 5;
    // kept on the screen, whatever it's round
    var x0 = Math.max(x - p, 3), x1 = Math.min(x + w + p, W - 3);
    c.save();
    CA.rrect(c, x0, y - p, x1 - x0, h + p * 2, 6);
    c.lineWidth = 4;
    c.strokeStyle = T.ink;
    c.stroke();
    c.lineWidth = 2.5;
    c.strokeStyle = T.paper;
    c.setLineDash([7, 5]);
    c.lineDashOffset = calm ? 0 : -clock * 20;
    c.stroke();
    c.setLineDash([]);
    var px = Math.round(clamp(2.6 * U, 13, 20));
    c.font = "400 " + px + "px " + T.display;
    var t = word.toUpperCase(), tw = c.measureText(t).width + 14, th = px + 9;
    var tx = clamp(x + w / 2 - tw / 2, 4, W - tw - 4);
    var ty = (below ? y + h + p + 3 : y - p - th / 2) + (calm ? 0 : Math.sin(clock * 6) * 1.5);
    CA.rrect(c, tx, ty, tw, th, 4);
    c.fillStyle = T.ink;
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = T.paper;
    c.stroke();
    c.fillStyle = T.paper;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(t, tx + tw / 2, ty + th / 2 + 1);
    c.restore();
  }

  // The edge of the screen flashes with the last click's result
  function drawVerdict(c) {
    if (!verdict) return;
    var a = clock - verdict.born, len = 0.5;
    if (a > len || shell.state() !== "playing") { verdict = null; return; }
    c.save();
    c.globalAlpha = 0.85 * (shell.reduceMotion ? 1 : 1 - a / len);
    c.strokeStyle = verdict.ok ? T.right : T.red;
    c.lineWidth = 10;
    c.strokeRect(5, 5, W - 10, H - 10);
    c.restore();
  }

  // ---------------------------------------------------------------------------
  // Start it up
  // ---------------------------------------------------------------------------
  shell = N.createGame({
    root: root,
    slug: "just-the-recipe",
    title: "Just the Recipe",
    stamp: "Rejected",
    tilt: -5,
    note: "Three courses. Three recipes. About nine thousand words in the way.",
    pitch: "Scroll down to the recipe. The page has other ideas.",
    hints: {
      keys: "Steer with the arrows or the mouse. Reject all: Space or a click. P to pause.",
      touch: "Drag to steer. Tap the tiny Reject all on cookie banners."
    },
    againLabel: "Scroll again",
    aim: true,
    clickAction: true,
    pad: { action: [0, 2] },
    daily: true,
    smallCallouts: true,
    fullOnTouch: true,
    touch: [{ key: "action", label: "Click", icon: "Click", side: "right" }],
    reset: reset,
    update: function (dt, input) { update(dt, input); },
    render: function () { render(); },
    resize: resize
  });
  T = shell.tokens;
  CA.init(T, U * DPR);

  // The canvas font may arrive after the first frame
  if (document.fonts && document.fonts.load) document.fonts.load("12px " + T.display);

  if (DEBUG) {
    window.__recipe = {
      G: function () { return G; },
      run: function () { return run; },
      hand: function () { return hand; },
      armed: function () { return armed; },
      hint: function () { return hint; },
      // who's saying what, for checking they take turns
      speech: function () { return { talking: talking(), waiting: waiting, bubbles: bubbles, leaner: leaner, reading: G && G.reading }; },
      state: function () { return shell.state(); },
      view: function () { return { U: U, HY: HY, VH: VH, OX: OX, W: W, H: H }; },
      seed: function () { return shell.seed; },
      // for scripted test scenes
      press: function () { press(); },
      setX: function (x) { hand.x = x; },
      choose: function (k) { CHOICES[k].apply(run.mods); run.picked.push(k); startCourse(G.n); },
      // what the autopilot would do now, for test players that use real input
      advice: function () {
        if (!G || shell.state() !== "playing" || G.over) return null;
        var cd = autoCd, o = pilot(0);
        autoCd = cd;
        return { x: o.x, click: o.click || null, hand: hand.x, U: U, OX: OX, HY: HY };
      }
    };
  }
})();
