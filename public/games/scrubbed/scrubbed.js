// Scrubbed: Space Billionaire's reusable rocket comes back down tail first,
// and you land it. A lander game.
//
// THE JOKE. Billionaire space races, and the PR that comes with them. He
// films the whole thing from a boat, live, and whatever happens he calls it
// a success: a rocket that lands is his ("I did that."), and a rocket that
// turns into a large fire is "Good data." Once a round, at least, the
// stream drops, and off air he's less relaxed about it. He is the invented
// Space Billionaire from Thonglets (DESIGN.md, section 2), never a real
// person: the same rocket, the same face in its porthole, the same
// sunglasses.
//
// HIS STREAM. He's on screen big as his own live stream: a phone in the
// sky under the HUD, on the side away from where the rocket comes in, with
// his selfie-cam close-up on it (art.js, selfie). It's a fixed screen
// element, so it reads at every size and in the clip frame, and it shows
// the actual joke: he's filming himself, not the rocket. Smug while it
// falls, wincing when the tag goes red, arms up for a landing, pointing at
// the fire behind him for "Good data.", static and then shouting when it
// goes off air. On Mars it's fourteen minutes old and reacts to the wrong
// thing. His bubbles come from it, and stay where they were put so they can
// be read. It crosses the screen just before the next booster arrives, never
// over the top of one.
//
// HIS VOICE. Every line he has is recorded (voice/, and DESIGN.md, section
// 9), and his mouth moves with the recording. One line at a time (`mouth`).
// Coming down, one way or another, cuts him off, because that's what he'll
// talk about next; anything else waits for him to finish, a second and a
// half at most. A beat runs on a little so he can get his words out before
// the next booster, the stream drops as he finishes his sentence, and the
// engine dips while he talks. On Mars it's the same voice, by dish. With the
// sound off, or a line not here yet, nothing waits for anything.
//
// THE CONTROLS. Thrust (Up, W, Space, the Thrust button, a held mouse
// button, A or the right trigger) pushes along the rocket. Left and right
// (arrows, A and D, the arrow buttons, the stick) lean it, at a steady rate,
// and it stays where you leave it; leaning only moves it while the engine
// is on. With a mouse, the pointer is where to go: it leans to head there,
// easing off as it arrives, and comes upright near the deck (the
// autopilot's own rule), but only gets there under thrust. Thrust is all or
// nothing, so you feather it.
//
// THE PHYSICS. World units, about a metre and a half each: the rocket is 13
// tall. Gravity 7.5 a second a second (Mars 3). The engine pushes 18 along
// the rocket's axis, so it can hover with room to spare and stops a fall in
// a couple of seconds, but not instantly. Leaning turns at 1.6 radians a
// second (about 90 degrees), eased in over a few hundredths so a tap makes
// a small lean; it stops at 69 degrees. Air drag is light (0.12 a second
// sideways), so a sideways drift keeps going until you lean the other way:
// that's the skill. Wind pushes through that same drag, harder higher up,
// in gusts. Each booster has eight seconds of full thrust. Every booster
// starts high (60 to 95 up), off to one side, falling and drifting, so the
// first second is about catching it. Learnable in ten seconds (hold to
// slow, lean to move, let go to fall), skilful after that: a good landing
// falls most of the way and burns late, comes in straight over the cross,
// and keeps fuel back. Slower than real rockets on purpose: people react in
// a quarter of a second, and the numbers were set against test players who
// do (see THE LADDER).
//
// LANDING AND CRASHING. The legs come down below 28 up. A landing is the
// legs touching a flat bit (the deck, the lawn, the pad) going down no
// faster than 6 (relative to the deck, which moves in a swell), sideways no
// faster than 4, within 17 degrees of the deck's own lean, and with both
// feet on it. Anything else: a crash. Too hard, too fast sideways or too
// leant on the deck is a fire. Off the deck is the sea. A gentle landing
// with a foot over the edge stands for a moment, then tips over. On Mars
// there's no air, so no fire: a dent. Every crash is over quickly: a burst,
// a fire, his line, and the next booster is on its way in two seconds
// (press thrust to skip the last of it), when he has another rocket,
// obviously, so it's plain the round goes on. The first fire of a run is
// always "Scrubbed" and "Good data."; the one where his stream drops runs
// three and a half seconds, so his off-air line can be read.
//
// THE RECEIPT. Every booster that comes down is written up on a paper
// receipt beside it (drawReceipt): what a landing paid, or, in red, what a
// crash broke, with the limit next to it ("Speed 11", "Max 6"), or how far
// off it came down. The total of a crash is "Data". It goes straight to
// where the camera is about to stop, on the side away from his stream, and
// stands still.
//
// THE CAMERA. It frames the rocket and the landing area together (barge,
// his boat, the windsock), with the HUD clear above and the touch buttons
// clear below (between them, on a landscape phone). It keeps a box that
// grows at once when a booster comes in high and shrinks smoothly as it
// comes down, so it eases in, and the scene always stands on the bottom of
// the free space. After a crash or a landing it pushes in on the rocket. It
// never goes so far out that the scene is a sliver: a rocket higher than
// that waits off the top, and its tag waits at the top of the screen with
// an arrow up and the height. A tall screen leaves out the ends that don't
// matter. While the notice is up the scene stands on top of it, and the
// sky above it is his stream's. The countdown's stamps step aside for the
// rocket (countAside), rather than land on it.
//
// THE STAGES. Eight boosters over five stages, each new thing with a notice:
//   1. The barge (two boosters). A big barge called Told You So, calm sea.
//      Both boosters come in close and straight down; the first low,
//      nearly at rest and on the left (clear of the countdown's stamps),
//      with arrows to teach thrust, lean and the cross, and the Thrust
//      button pulsing on a touch screen. The notice gives the one number:
//      touch down at speed 6 or less.
//   2. Weather (two). Wind, stronger higher up, in gusts, shown by streaks
//      and the windsock. A smaller barge.
//   3. Swell (two). The deck heaves and rolls on the waves: land as it
//      sinks, not as it rises (the tag says "Deck rising"). Smaller again,
//      with some wind.
//   4. Launch party (one). His own lawn, between a marquee and a heated
//      pool, his guests filming from the terrace. Balloons drift up through
//      the descent and nudge you. The marquee and the cake can catch fire;
//      the guests duck long before anything gets near them.
//   5. Mars (one). Low gravity and next to no air, coming in fast and
//      sideways, so nothing stops you but you. Worth double. Nobody is
//      watching: his messages come through a dish fourteen minutes late, so
//      they're always about the wrong thing.
//
// BETWEEN STAGES (shell.interlude) he offers three of seven upgrades, each
// with a cost (UPGRADES): bigger tanks (more fuel, weaker push), a bigger
// engine (more push, thirstier), grid fins (half the wind, slower to lean),
// wider legs (lands harder and more leant, less fuel), cheaper legs (more
// fuel, only a gentle landing), self-landing beta (straightens itself when
// you let go, takes a fifth of every landing) and a PR team (a crash is a
// test worth 250, every landing pays a fifth less).
//
// SCORING. A landing: 400, plus up to 250 for soft and upright, up to 300
// for how close to the cross, and up to 250 for fuel left. Mars doubles it.
// A crash: nothing (250 with the PR team).
//
// THE LADDER (calibrated against test players with human reaction times:
// see the numbers at the end of this comment). The stamp goes by the
// flying: the landings' points before the beta and the PR team take their
// cut, so those cost points and the best score, never the stamp. Approved:
// seven or more of the eight landed, Mars among them, and at least 7,200
// points of flying: all eight, or a very good seven. Pending review: five
// landed. Not approved: at least one. Rejected: nothing landed ("Every
// rocket is now data."). The results say what the upgrades took, and when
// seven or eight landed but it wasn't Approved, what it still needed.
//
// TODAY'S RUN. Everything that decides the run comes from shell.random at
// the start of each stage, from that stage's own stream: where each booster
// starts and how it's moving, the wind and its gusts, the swell, the
// balloons, the ground on Mars and the upgrades offered. What he says is
// left to chance.
//
// THE AUTOPILOT (?autopilot, ?clip) flies a profile: a descent speed for
// each height that slows to a walk at the deck, a sideways speed that heads
// for the cross, and a lean to get it, allowing for the wind. It reacts
// every tenth of a second or so, aims a little off the cross, and now and
// then misjudges the wind or burns late, so it lands most of the time but
// not all of it.
//
// ?debug exposes window.__scrubbed for test players, and takes &stage=N to
// start at stage N, &take=beta,pr to start with those upgrades, &seed=N and
// &fly=late|drift|sea to make the autopilot fly badly on purpose, &aim=X
// to send it somewhere else, or &offair to drop his stream on every fire
// after the first.
//
// Built on the shared kit (/games/kit/kit.js): the intro, screens,
// controls, sound and saving. art.js draws everything.
//
// THE NUMBERS. Scripted test players (outside the repo) see the game only
// as it was 200 to 450ms ago, misjudge speed and height, aim off, overshoot
// their lean taps, and play through real key presses, real touches on the
// buttons, or a real mouse; skilled ones time the swell as the notice says.
// 77 rounds, October 2026, after the review's fixes:
//   good and expert, normal speed, 31 rounds over keys, touch and mouse:
//     2,400 to 8,200, three to eight landed. Approved 7 times in 31 (keys
//     3 in 11, touch 3 in 11, mouse 1 in 9): all four that landed all
//     eight, and three of the seven sevens with Mars. Mars and the swell
//     are the walls (each landed a little over half the time); the rest
//     about five times in six.
//   average: 500 to 5,400, none to six landed. Not approved or Pending.
//   novice: 0 to 1,800, none or one landed. Rejected or Not approved.
//   first-timers who keep the speed shown under 6, as the notice says,
//     land the first booster every time (and little else); ones who only
//     thrust while the tag is red crash it.
// Keys, mouse and touch come out about the same. A round takes two minutes
// or so.
(function () {
  "use strict";

  var N = window.Notaste;
  var A = window.ScrubbedArt;
  var root = document.getElementById("game-root");
  if (!N || !A || !root) return;

  var VOICE_DIR = ((document.currentScript && document.currentScript.src) || "/games/scrubbed/scrubbed.js").replace(/scrubbed\.js(\?.*)?$/, "voice/");
  var params = new URLSearchParams(window.location.search);
  var AUTO = N.flags.autopilot;
  var DEBUG = params.has("debug");
  var FIRST = DEBUG ? Math.max(0, Math.min(4, (parseInt(params.get("stage"), 10) || 1) - 1)) : 0;
  var FORCE = DEBUG ? params.get("fly") : null;   // the autopilot on purpose: late (burns too late), drift (ignores the wind), sea (aims off the deck)
  var OFFAIR = DEBUG && params.has("offair");     // every fire after the first drops the stream

  // ---------------------------------------------------------------------------
  // Tuning
  // ---------------------------------------------------------------------------
  var RH = 13, RK = RH / 86;     // the rocket's height; art.js draws it 86 tall
  var METRES = 1.5;              // what one world unit is called when he's told how far off it was
  var THRUST = 18;               // the engine's push, along the rocket
  var TURN = 1.6;                // radians a second, leaning
  var TURN_EASE = 14;            // how quickly leaning gets up to speed
  var MAX_TILT = 1.2;
  var FUEL = 8;                  // seconds of full thrust a booster
  var SPOOL = 0.07;              // seconds for the engine to light or go out
  var SAFE_VY = 6, SAFE_VX = 4, SAFE_TILT = 0.3;
  var SOFT = 1.0;                // under this it's feather light
  var CROSS_R = 6;               // cross points run out this far from the cross
  var PTS = { land: 400, soft: 250, cross: 300, fuel: 250 };
  var SEA_DROP = 2.7;            // the waterline, under the deck (and under the barge's name)
  var LEGS_AT = 28;
  var BEAT = { landed: 2.4, crash: 2.2, splash: 2.0, lost: 1.6 };
  var SKIP_AFTER = 0.9, SKIP_CRASH = 1.2;   // thrust skips the rest from here: a crash's receipt gets a moment to be read
  var SLIDE = 0.45;              // his stream starts across this long before the next booster arrives
  var RUN_ON = 0.8;              // how much longer a beat can last to let him finish his line
  var STEP = 1 / 120;

  var STAGES = [
    { id: "barge", name: "The barge", boosters: 2, scene: "sea", deck: 34, barge: "Told you so",
      wind: 0, gust: 0, swell: 0.18, roll: 0.008, period: 4.2, g: 7.5, drag: 0.12,
      start: { h: [52, 58], dx: [8, 12], vx: 0, vy: [2.5, 3.5], tilt: 0 } },
    { id: "weather", name: "Weather", boosters: 2, scene: "sea", deck: 28, barge: "Trust me",
      wind: 6.5, gust: 5, swell: 0.3, roll: 0.012, period: 4, g: 7.5, drag: 0.12,
      start: { h: [66, 76], dx: [12, 24], vx: 4, vy: [8, 12], tilt: 0.18 } },
    { id: "swell", name: "Swell", boosters: 2, scene: "sea", deck: 24, barge: "Cost saving",
      wind: 4, gust: 3.5, swell: 1.0, roll: 0.06, period: 3.4, g: 7.5, drag: 0.12,
      start: { h: [66, 76], dx: [12, 24], vx: 4, vy: [8, 12], tilt: 0.18 } },
    { id: "party", name: "Launch party", boosters: 1, scene: "party",
      wind: 2.5, gust: 2, swell: 0, roll: 0, period: 4, g: 7.5, drag: 0.12,
      start: { h: [70, 78], dx: [16, 24], vx: 4, vy: [8, 11], tilt: 0.18 } },
    { id: "mars", name: "Mars", boosters: 1, scene: "mars", mult: 2, fuel: 0.9,
      wind: 0, gust: 0, swell: 0, roll: 0, period: 4, g: 3, drag: 0.025,
      start: { h: [86, 96], dx: [30, 38], vx: [7, 10], vy: [4, 6], tilt: 0.3, inbound: true } }
  ];
  var LAST = STAGES.length - 1;
  var TOTAL = STAGES.reduce(function (n, s) { return n + s.boosters; }, 0);
  var APPROVE = 7200;            // the flying (landings before the upgrades' cut), with seven or more landed, Mars among them

  // Between stages: what it does, then what it costs
  var UPGRADES = [
    { id: "tanks", label: "Bigger tanks", detail: "More fuel. Heavier, so a weaker push.",
      apply: function (m) { m.fuel *= 1.33; m.thrust *= 0.84; m.tanks = true; } },
    { id: "engine", label: "Bigger engine", detail: "Pushes harder. Burns fuel faster.",
      apply: function (m) { m.thrust *= 1.2; m.burn *= 1.33; m.engine = true; } },
    { id: "fins", label: "Grid fins", detail: "The wind barely moves you. Slower to lean.", calm: "There's no wind on Mars. Slower to lean.",
      apply: function (m) { m.windK *= 0.5; m.turn *= 0.8; m.fins = true; } },
    { id: "legs", label: "Wider legs", detail: "Survives a faster, wonkier landing. Less fuel.",
      apply: function (m) { m.safeVy *= 1.33; m.safeTilt *= 1.35; m.fuel *= 0.8; m.legs = true; m.cheap = false; } },
    { id: "cheap", label: "Cheaper legs", detail: "More fuel. Only survives a gentle landing.",
      apply: function (m) { m.fuel *= 1.25; m.safeVy *= 0.7; m.cheap = !m.legs; } },
    { id: "beta", label: "Self-landing (beta)", detail: "Straightens up when you let go. Landings pay less: it takes the credit.",
      apply: function (m) { m.level = true; m.pay *= 0.8; m.beta = true; } },
    { id: "pr", label: "PR team", detail: "A crash is a test, worth 250. Landings pay less.",
      apply: function (m) { m.crashPay = 250; m.pay *= 0.8; m.pr = true; } }
  ];

  // ---------------------------------------------------------------------------
  // What everyone says. He insults your flying, never you (DESIGN.md, 2).
  // ---------------------------------------------------------------------------
  var BOSS = {
    first: ["Bring it home. Gently. It's mine.", "Everyone's watching. Mostly me.", "Land it, then I'll say I landed it."],
    start: ["Don't scratch it. It's my favourite.", "Millions watching. Do the landing.", "Smile for the stream.",
            "This one's going in the advert.", "Land it. I've already posted that it landed."],
    again: ["We have more rockets. Obviously.", "Next one. Same, but landing.", "Plenty more where that came from."],
    weather: ["I'll buy the wind.", "The wind's not in the plan.", "Smaller barge. Same rocket. Efficiency."],
    swell: ["Someone tell the sea to stop.", "The sea's doing this on purpose."],
    landed: ["Obviously.", "I did that.", "That was me.", "Post that. Twice.", "Told you.", "Book the parade.",
             "Ten out of ten. I'm the judge.", "Easy. I'll take it from here."],
    perfect: ["Flawless. Like me.", "That's going on a stamp.", "I'll be doing interviews."],
    offcross: ["The cross was in the wrong place.", "We'll move the cross."],
    firm: ["Firm. Like my handshake.", "Landed. Mostly."],
    crash: ["That counts.", "Delete that.", "Rapid unscheduled success.", "Exactly as planned.",
            "We learned loads.", "Technically, it landed.", "Clip that. Not that bit.", "They're all tests.",
            "Nominal.", "Most of it is on the barge."],
    sea: ["Water landing. On purpose.", "The sea was in the way.", "It'll wash up. Probably mine.", "Delete that."],
    edge: ["It was nearly on.", "That's a landing. Then a swim."],
    tipped: ["It stood up for a bit. Count it.", "Upright, then flat. Both count."],
    fuel: ["Fuel is a mindset.", "We're testing gravity now."],
    lost: ["It's in orbit now. Probably.", "Gone to a better place. Mine."],
    offair: ["Who was flying that, you plonker.", "Find out who that was.", "That was my favourite, you pillock.",
             "I can see the share price from here.", "Don't clip that, you absolute weapon."],
    party: ["Everyone important is here. Land it nicely.", "Land it by the cake. For the photos.", "Mind the pool. It's heated."],
    partyCrash: ["Good data. Good party.", "Nobody tell the insurance.", "Fireworks. As planned."],
    marquee: ["The marquee was old anyway.", "That marquee was rented, you lemon."],
    flee: ["Stay calm. I'm leaving first.", "Keep the stream on. I'm running."],
    pool: ["Pool landing. Very exclusive.", "That pool was heated, you plonker."],
    cake: ["The cake was a test as well."],
    balloon: ["Those balloons were for the photos.", "Mind the balloons, you lemon."]
  };
  var GUESTS = ["Is it meant to do that.", "Getting this for my story.", "He said there'd be nibbles.",
                "Is the cake safe.", "I flew here for this.", "Is that the one from the advert."];
  var DUCK = ["Mind the hats.", "Not the hats.", "Get down."];
  // Mars: his messages, fourteen minutes old, so always about the wrong thing
  var EARTH = {
    start: ["Is it filming yet.", "Plant the flag first. For the photo.", "Tell them I'm on my way."],
    landed: ["Good data.", "Delete that.", "We'll call it a test."],
    crash: ["Flawless. Like me.", "Told you. Easy.", "Book the parade."]
  };
  var CALL = {
    landed: "Landed", perfect: "Bang on the cross", feather: "Feather light", firm: "Firm", off: "Off the cross",
    crash: ["Disassembled", "Unscheduled", "Lit", "On fire. Nominally"],
    sea: "Sea: entered", edge: "Over the edge", pool: "Pool: entered", marquee: "Party: lit", cake: "Cake: lost",
    dent: "No air. No fire", tip: "Tipped over", fuel: "Fuel: none", lost: "Gone", balloon: "Balloon: popped",
    nobody: "Nobody saw that"
  };
  var CLEAR = {
    all: ["He announced both landings before they happened.", "He's told everyone he was flying them. He was on a boat.",
          "Both landed. He's sold the footage to himself."],
    one: ["He announced the landing. He's announced the other one as data.", "One landed. The other is being described as research.",
          "One landed. He's cropped out the other."],
    none: ["Nothing landed. He has called it a historic day.", "Nothing landed. He's described it as content.",
           "Nothing landed. He's very proud of both of them."],
    partyAll: ["It landed by the cake. He's told the guests he did it with his mind."],
    partyNone: ["The party is now a fire. The guests filmed all of it. He's calling it the launch of the season."],
    partyPool: ["It's in the pool. The guests filmed all of it. He's calling it a pool party."]
  };
  var RANKS = [
    "Every one came home. The best was on Mars, where nobody saw it. He has announced he flew them himself, from a boat.",
    "Most of them came back. The rest are being described as data.",
    "A lot of good data. The barge is mostly scorch marks now. He calls it a success.",
    "Every rocket is now data. He is calling it the most successful test in history."
  ];

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  var shell = null, ctx = null, T = null;
  var W = 1, H = 1, DPR = 1;
  var run = null;              // the whole round
  var st = null;               // this stage: its scene, wind, swell, plan
  var rk = null;               // the rocket in the air
  var phase = "fly";           // fly | beat | wrap
  var beatT = 0, beatKind = "", clock = 0, vis = 0, acc = 0;
  var beatLen = 2.2, skipAfter = SKIP_AFTER;   // how long this outcome lasts, and when thrust can skip it
  var cam = { x: 0, y: 30, z: 4, snap: true, box: null };
  var fx = [], debris = [], puffs = [], streaks = [], bubbles = [], balloons = [];
  var receipt = null, shake = 0, wreck = null;
  var hudEls = null, hudBox = null, hudAge = 0;
  var noticed = false, lastMode = "keys", held = false, heldId = null;
  var hint = null, said = {};
  var boss = { pose: "film", mood: "smug", air: true, t: 0, soot: 0, viewers: 2.1, mars: "film" };
  // his live stream, in a phone in the sky: which side it's on (away from
  // where the rocket comes in), where it is now (it slides across), static
  var pip = { side: 1, x: null, y: null, staticT: 0, rect: null };
  var PIP_STATIC = 0.4;
  // what he's saying: when he'll have said it, by the sound's own clock (a
  // pause stops it, a count doesn't), and the line that's waiting its turn
  var mouth = { until: null, next: null };
  var guests = [];
  var auto = {};
  var stars = [];
  var prevUp = false;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  // Lines come off a shuffled pile, so nothing is said twice until the rest of the pile has been
  function pick(list) {
    if (!list.pile || !list.pile.length) {
      var p = list.pile = list.slice();
      for (var i = p.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = p[i]; p[i] = p[j]; p[j] = t; }
      if (p.length > 1 && p[p.length - 1] === list.last) p.unshift(p.pop());
    }
    return (list.last = list.pile.pop());
  }
  function fmt(n) { return Math.round(n).toLocaleString("en-GB"); }
  function touching() { return root.classList.contains("kit-touching") && !N.flags.clip; }
  function stage() { return STAGES[run.stage]; }

  // ---------------------------------------------------------------------------
  // The round
  // ---------------------------------------------------------------------------
  function newMods() {
    return { fuel: 1, thrust: 1, burn: 1, turn: 1, windK: 1, safeVy: 1, safeTilt: 1, pay: 1, crashPay: 0, level: false };
  }

  function reset(sh) {
    shell = sh;
    T = sh.tokens;
    A.init(T);
    if (DEBUG && params.get("seed")) { sh.seed = parseInt(params.get("seed"), 10) || 1; sh.random = N.seeded(sh.seed); }
    run = { stage: FIRST, mods: newMods(), score: 0, landed: 0, flown: 0, crashes: 0, taken: [], closest: null,
            stageScore: 0, stageLanded: 0, daily: sh.daily, marsLanded: false, fuelLeft: 0,
            flight: 0, cut: 0, tests: 0, scrubbed: false, fires: 0, offairs: 0, landedSince: false, lastOff: false };
    // ?debug&take=beta,pr starts with those upgrades
    if (DEBUG && params.get("take")) params.get("take").split(",").forEach(function (id) {
      UPGRADES.forEach(function (u) { if (u.id === id) { run.taken.push(id); u.apply(run.mods); } });
    });
    said = {};
    noticed = false;
    held = false;
    timers = []; fx = []; debris = []; puffs = []; streaks = []; bubbles = []; balloons = [];
    cutOff();
    shake = 0; acc = 0; prevUp = true;
    boss.viewers = 1.8 + Math.random() * 0.8;
    thrustSound(0);
    startStage();
    if (!hudEls) buildHud();
    paintHud();
  }

  // Each stage draws from its own seeded stream, so nothing a player does
  // in one stage changes what the next one deals.
  function stageRandom(i) { return N.seeded((shell.seed + (i + 1) * 104729) | 0); }

  function startStage() {
    var s = stage(), r = stageRandom(run.stage);
    loadVoice(run.stage);
    st = {
      s: s, rand: r, booster: 0, t: 0,
      windDir: r() < 0.5 ? -1 : 1, windPhase: r() * 6.28, gusts: [],
      swellPhase: r() * 6.28, starts: [], scorch: [], balloonAt: [], earthAt: r() * 3 + 2,
      biasSeed: r()
    };
    // gusts: every few seconds, a push in the wind's direction (now and then against it)
    var t = 1 + r() * 2;
    while (t < 200) {
      st.gusts.push({ t: t, size: s.gust * (0.6 + r() * 0.8) * (r() < 0.15 ? -0.6 : 1), dur: 1.2 + r() * 1.4 });
      t += 2.5 + r() * 3.5;
    }
    for (var b = 0; b < s.boosters; b++) {
      var side = r() < 0.5 ? -1 : 1;
      var dx = lerp(s.start.dx[0], s.start.dx[1], r());
      var vxs = s.start.vx;
      var vx = Array.isArray(vxs) ? -side * lerp(vxs[0], vxs[1], r()) : (r() - 0.5) * 2 * vxs;
      var p = {
        x: side * dx, y: lerp(s.start.h[0], s.start.h[1], r()), vx: vx, vy: -lerp(s.start.vy[0], s.start.vy[1], r()),
        a: s.start.inbound ? -side * s.start.tilt * (0.6 + r() * 0.4) : (r() - 0.5) * 2 * s.start.tilt,
        bias: (r() - 0.5) * 2.4, sloppy: r()
      };
      // stage 1 is for learning: the first comes in close, low and nearly at
      // rest, on the left, clear of the countdown's stamps in the middle; the
      // second close and straight down
      if (run.stage === 0 && b === 0) { p.x = -8; p.y = 40; p.vx = 0; p.vy = -0.5; p.a = 0; }
      st.starts.push(p);
    }
    if (s.scene === "party") {
      for (var k = 0; k < 14; k++) st.balloonAt.push({ t: 0.6 + k * 1.7 + r() * 1.2, x: 22 + r() * 10, c: k % 3 });
    }
    if (s.scene === "mars") buildMars(r);
    balloons = [];
    guests = s.scene === "party" ? [
      { x: 26.2, look: "hat", top: T.paper, duck: 0, gaze: -0.6, phone: true },
      { x: 28.8, look: "perm", top: T.accent, duck: 0, gaze: -0.6, phone: true },
      { x: 31.4, look: "hat", top: T.paper, duck: 0, gaze: -0.6, phone: false },
      { x: 33.6, look: "tache", top: T.red, duck: 0, gaze: -0.6, phone: true }
    ] : [];
    run.stageScore = 0;
    run.stageLanded = 0;
    clock = 0;
    noticed = false;
    st.cake = true;
    st.lit = false;
    st.flee = false;
    st.bossX = 23.6;
    spawn();
  }

  // Mars: a flat pad in the middle, rough ground with rocks either side
  function buildMars(r) {
    var g = [], rocks = [], craters = [];
    for (var x = -90; x <= 90; x += 3) {
      var y;
      if (Math.abs(x) <= 9) y = 0;
      else {
        var edge = Math.min(1, (Math.abs(x) - 9) / 6);
        y = edge * (0.6 + Math.sin(x * 0.21 + r() * 0.5) * 1.3 + (r() - 0.5) * 1.8 + Math.abs(x) * 0.012);
      }
      g.push({ x: x, y: y });
    }
    // the pad's edges, exactly, and flat ground out past anything the camera shows
    g.push({ x: -9, y: 0 }, { x: 9, y: 0 });
    g.sort(function (a, b) { return a.x - b.x; });
    g.unshift({ x: -400, y: g[0].y });
    g.push({ x: 400, y: g[g.length - 1].y });
    for (var i = 0; i < 16; i++) {
      var rx = (r() < 0.5 ? -1 : 1) * (12 + r() * 60);
      rocks.push({ x: rx, y: marsY(g, rx), s: 0.6 + r() * 1.2 });
    }
    for (var j = 0; j < 6; j++) craters.push({ x: (r() - 0.5) * 140, y: 0, r: 2 + r() * 4 });
    st.mars = { ground: g, rocks: rocks, craters: craters, pad: [-9, 9] };
  }
  function marsY(g, x) {
    for (var i = 1; i < g.length; i++) {
      if (g[i].x >= x) {
        var a = g[i - 1], b = g[i];
        return b.x === a.x ? b.y : a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x);
      }
    }
    return g[g.length - 1].y;
  }

  function spawn() {
    var p = st.starts[st.booster];
    var m = run.mods, s = stage();
    rk = {
      x: p.x, y: p.y, vx: p.vx, vy: p.vy, a: p.a, va: 0,
      fuel: FUEL * m.fuel * (s.fuel || 1), cap: FUEL * m.fuel * (s.fuel || 1),
      thrust: 0, legs: 0, squash: 0, state: "fly", t: 0, burned: 0, leaned: 0, warn: 0,
      bias: p.bias, sloppy: p.sloppy
    };
    phase = "fly";
    beatT = 0;
    wreck = null;
    timers = [];
    receipt = null;
    cam.snap = cam.snap || st.booster === 0;
    auto = { t: 0, out: { up: false, steer: 0 }, bias: p.bias * (AUTO ? 1 : 0),
             windSense: p.sloppy < 0.1 || FORCE === "drift" ? 0.2 : 0.85, late: p.sloppy > 0.88 || FORCE === "late", prevUp: false };
    if (FORCE === "sea") auto.bias = (p.x > 0 ? 1 : -1) * ((stage().deck || 30) / 2 + 3);
    if (DEBUG && params.get("aim")) auto.bias = parseFloat(params.get("aim")) || 0;
    boss.pose = "film"; boss.mood = "smug"; boss.mars = "film";
    tag = null;
    if (!boss.air) { pip.staticT = 0.2; sfx.back(); }          // back on air
    boss.air = true;
    pip.side = pipSide(st.booster);
    if (s.scene === "mars" && st.booster === 0) pip.staticT = PIP_STATIC;   // the signal arriving from Earth
  }

  // His stream sits on the other side from where a booster comes in
  function pipSide(b) { return st.starts[b].x > 0 ? -1 : 1; }

  // ---------------------------------------------------------------------------
  // The world: wind, swell, and what's under the rocket
  // ---------------------------------------------------------------------------
  function windAt(t, h) {
    var s = stage();
    if (!s.wind) return 0;
    var w = s.wind * (1 + 0.22 * Math.sin(t * 0.8 + st.windPhase));
    for (var i = 0; i < st.gusts.length; i++) {
      var g = st.gusts[i];
      if (g.t > t) break;
      var u = (t - g.t) / g.dur;
      if (u < 1) w += g.size * Math.sin(u * Math.PI);
    }
    var lift = h == null ? 1 : 0.5 + 0.5 * clamp(h / 70, 0, 1);
    return st.windDir * w * lift;
  }
  // the swell: the deck heaves and rolls; the sea's surface is the same wave
  function swell(t) {
    var s = stage(), w = Math.PI * 2 / s.period, ph = w * t + st.swellPhase;
    return {
      y: s.swell * Math.sin(ph), vy: s.swell * w * Math.cos(ph),
      roll: s.roll * Math.sin(ph + 1.1), vroll: s.roll * w * Math.cos(ph + 1.1)
    };
  }
  function seaY(x, t) {
    var s = stage(), w = Math.PI * 2 / s.period;
    return -SEA_DROP + s.swell * Math.sin(w * t + st.swellPhase - x * 0.07) + 0.12 * Math.sin(t * 2.1 + x * 0.6);
  }

  // What's under x: { kind, y, vy, angle, land (a flat bit), x0, x1 (its edges) }
  function under(x, t) {
    var s = stage();
    if (s.scene === "sea") {
      var half = s.deck / 2, sw = swell(t);
      if (x >= -half && x <= half) {
        return { kind: "deck", y: sw.y + Math.tan(sw.roll) * x, vy: sw.vy + sw.vroll * x, angle: sw.roll, land: true, x0: -half, x1: half };
      }
      return { kind: "sea", y: seaY(x, t), vy: 0, angle: 0, land: false };
    }
    if (s.scene === "party") {
      var P = A.PARTY;
      if (x >= P.marquee[0] - 0.6 && x <= P.marquee[1] + 0.6) {
        var mid = (P.marquee[0] + P.marquee[1]) / 2, half2 = (P.marquee[1] - P.marquee[0]) / 2 + 0.6;
        return { kind: "marquee", y: 8.5 + 3.7 * (1 - Math.abs(x - mid) / half2), vy: 0, angle: 0, land: false };
      }
      if (st.cake && Math.abs(x - P.cake) < 1.5) return { kind: "cake", y: 5.2, vy: 0, angle: 0, land: false };
      if (x >= P.pool[0] && x <= P.pool[1]) return { kind: "pool", y: -0.4, vy: 0, angle: 0, land: false };
      if (x >= P.terrace[0] && x <= P.terrace[1]) return { kind: "terrace", y: 1.4, vy: 0, angle: 0, land: false };
      if (x < P.marquee[0]) return { kind: "lawn", y: 0, vy: 0, angle: 0, land: true, x0: -200, x1: P.marquee[0] - 0.6 };
      if (x > P.terrace[1]) return { kind: "lawn", y: 0, vy: 0, angle: 0, land: true, x0: P.terrace[1], x1: 200 };
      return { kind: "lawn", y: 0, vy: 0, angle: 0, land: true, x0: st.cake && x < P.cake ? P.marquee[1] + 0.6 : st.cake ? P.cake + 1.5 : P.marquee[1] + 0.6,
               x1: st.cake && x < P.cake ? P.cake - 1.5 : P.pool[0] };
    }
    // mars
    var M = st.mars;
    if (x >= M.pad[0] && x <= M.pad[1]) return { kind: "pad", y: 0, vy: 0, angle: 0, land: true, x0: M.pad[0], x1: M.pad[1] };
    var y = marsY(M.ground, x), y2 = marsY(M.ground, x + 0.5);
    return { kind: "rough", y: y, vy: 0, angle: Math.atan2(y2 - y, 0.5), land: false };
  }
  function crossX() { return 0; }

  // The rocket's feet and its other low points, in the world
  function feet(r) {
    var m = run.mods, spread = (m.legs ? A.LEG_WIDE : A.LEG_X);
    var d = r.legs;
    var fx = (10.5 + (spread - 10.5) * d) * RK, fy = (9 - 9 * d) * RK;
    var c = Math.cos(r.a), s = Math.sin(r.a);
    function at(lx, ly) { return { x: r.x + lx * c + ly * s, y: r.y - lx * s + ly * c }; }
    return [at(-fx, fy), at(fx, fy), at(-19 * RK, 15 * RK), at(19 * RK, 15 * RK), at(0, RH)];
  }
  function heightAbove(r) {
    var u = under(r.x, clock);
    return r.y - u.y;
  }

  // ---------------------------------------------------------------------------
  // Flying
  // ---------------------------------------------------------------------------
  function steerFrom(input) {
    var m = run.mods;
    if (AUTO) return { up: auto.out.up, rate: auto.out.steer * TURN * m.turn };
    var up = input.up || input.action || held;
    // a mouse: the pointer is where to go. The rocket leans to head there,
    // easing off as it arrives (as the autopilot does), and comes upright
    // near the deck, so it never arrives leaning; the engine does the
    // moving, so it only gets there while the button is held
    if (input.mode === "mouse" && input.aim.on && !input.left && !input.right) {
      lastMode = "mouse";
      // the sideways speed it heads for drops as it comes down, so it arrives slow
      var h = heightAbove(rk), dx = cam.x + (input.aim.x - W / 2) / cam.z - rk.x;
      var most = clamp(h * 0.2 + 0.5, 1.5, 9);
      var vxWant = clamp(dx * (h < 10 ? 0.3 : 0.42), -most, most);
      var lean = Math.asin(clamp((vxWant - rk.vx) * 1.1 / (THRUST * m.thrust), -0.55, 0.55));
      var tilt = h < 4 ? 0.04 : h < 12 ? 0.18 : 0.5;
      lean = clamp(lean, -tilt, tilt);
      var diff = lean - rk.a;
      return { up: up, rate: Math.abs(diff) < 0.02 ? 0 : clamp(diff * 7, -1, 1) * TURN * m.turn, aimed: true };
    }
    if (input.mode === "touch") lastMode = "touch"; else if (input.mode === "pad") lastMode = "pad"; else if (input.left || input.right || input.up) lastMode = "keys";
    var steer = input.steer || ((input.right ? 1 : 0) - (input.left ? 1 : 0));
    var rate = steer * TURN * m.turn;
    if (!steer && m.level) rate = clamp(-rk.a * 5, -TURN * m.turn * 0.8, TURN * m.turn * 0.8);
    return { up: up, rate: rate };
  }

  function fly(dt, ctl) {
    var r = rk, s = stage(), m = run.mods;
    r.t += dt;
    // leaning
    r.va += (ctl.rate - r.va) * Math.min(1, dt * TURN_EASE);
    r.a = clamp(r.a + r.va * dt, -MAX_TILT, MAX_TILT);
    if (Math.abs(r.a) >= MAX_TILT) r.va = 0;
    if (Math.abs(ctl.rate) > 0.3 && !ctl.aimed) r.leaned += dt;
    if (ctl.aimed && Math.abs(r.a) > 0.15) r.leaned += dt;
    // the engine
    var on = ctl.up && r.fuel > 0;
    r.thrust = clamp(r.thrust + (on ? dt : -dt) / SPOOL, 0, 1);
    if (r.thrust > 0) {
      r.fuel = Math.max(0, r.fuel - r.thrust * m.burn * dt);
      r.burned += dt * r.thrust;
      if (r.fuel <= 0 && !r.dry) { r.dry = true; shell.callout(CALL.fuel, { ms: 1100 }); bossSay(BOSS.fuel, "next"); }
    }
    var push = THRUST * m.thrust * r.thrust;
    var h = heightAbove(r);
    var wind = windAt(clock, h) * m.windK;
    var ax = push * Math.sin(r.a) - s.drag * (r.vx - wind);
    var ay = push * Math.cos(r.a) - s.g - 0.03 * r.vy;
    r.vx += ax * dt;
    r.vy += ay * dt;
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.legs = clamp(r.legs + (h < LEGS_AT ? dt / 0.6 : 0), 0, 1);
    if (h < LEGS_AT && !r.legSound) { r.legSound = true; sfx.legs(); }
    // gone: too far off to come back
    var u = under(r.x, clock);
    if (Math.abs(r.x) > 140 || r.y > 260) return outcome("lost", u);
    // touching anything?
    var pts = feet(r);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], below = under(p.x, clock);
      if (p.y <= below.y) return touch(p, below, i);
    }
  }

  // First contact: a landing, or which kind of crash
  function touch(p, below, which) {
    var r = rk, m = run.mods;
    var mid = under(r.x, clock);
    if (DEBUG) (run.log = run.log || []).push({ s: run.stage, b: st.booster, kind: below.kind, which: which, impact: +(-(r.vy - below.vy)).toFixed(2),
      side: +Math.abs(r.vx).toFixed(2), lean: +Math.abs(r.a + below.angle).toFixed(3), x: +r.x.toFixed(2), legs: +r.legs.toFixed(2), fuel: +r.fuel.toFixed(2) });
    var impact = -(r.vy - below.vy);
    var side = Math.abs(r.vx);
    var lean = Math.abs(r.a + below.angle);
    var safeVy = SAFE_VY * m.safeVy, safeTilt = SAFE_TILT * m.safeTilt;
    if (below.kind === "sea" || below.kind === "pool") return outcome(below.kind === "pool" ? "pool" : "splash", below, missed());
    if (below.kind === "marquee") { st.lit = true; return outcome("marquee", below, missed()); }
    if (below.kind === "cake") { st.cake = false; return outcome("cake", below, missed()); }
    var legsOn = which < 2 && r.legs > 0.85;
    // both feet on the flat bit?
    var pts = feet(r);
    var onFlat = mid.land && pts[0].x >= mid.x0 - 0.2 && pts[1].x <= mid.x1 + 0.2;
    var centreOn = mid.land;
    var gentle = impact <= safeVy && side <= SAFE_VX && lean <= safeTilt && legsOn;
    if (gentle && onFlat) return land(impact, lean, mid);
    // what it broke, for the receipt: as the tag shows it (rounded up), against the limit (rounded down)
    var why = [], deg = 180 / Math.PI;
    if (impact > safeVy) why.push(["Speed " + Math.ceil(impact), "Max " + Math.floor(safeVy)]);
    if (impact > safeVy && below.vy > 0.5 && impact - below.vy <= safeVy) why.push(["Deck rising", "+" + Math.max(1, Math.round(below.vy))]);
    if (side > SAFE_VX) why.push(["Drift " + Math.ceil(side), "Max " + SAFE_VX]);
    if (lean > safeTilt) why.push(["Lean " + Math.ceil(lean * deg), "Max " + Math.floor(safeTilt * deg)]);
    if (!centreOn) why = below.land ? why.concat(missed()) : missed();
    else if (!onFlat && gentle) why = [["Feet on the " + mid.kind, "1 of 2"]];
    // gentle enough, but not all of it on the flat: it stands for a moment, then goes over
    if (gentle || (stage().scene === "mars" && impact <= safeVy * 1.3 && side <= SAFE_VX * 1.5)) return outcome("tip", centreOn ? mid : below, why);
    return outcome(stage().scene === "mars" ? "dent" : "crash", below, why);
  }

  // How far off it came down: from the edge of the barge or the pad, or from the
  // cross on his lawn
  function missed() {
    var s = stage(), half = s.scene === "sea" ? s.deck / 2 : s.scene === "mars" ? st.mars.pad[1] : 0;
    var m = Math.max(1, Math.round((Math.abs(rk.x - crossX()) - half) * METRES));
    return [["Missed by", m + (m === 1 ? " metre" : " metres")]];
  }

  function land(impact, lean, surf) {
    var r = rk, m = run.mods, s = stage();
    r.state = "landed";
    r.thrust = 0;
    r.squash = 1;
    r.onX = r.x;
    r.y = surf.y;
    r.a = -surf.angle;
    r.vx = r.vy = r.va = 0;
    var safeVy = SAFE_VY * m.safeVy, safeTilt = SAFE_TILT * m.safeTilt;
    var dx = Math.abs(r.x - crossX());
    var soft = PTS.soft * clamp(1 - (impact - SOFT) / (safeVy - SOFT), 0, 1) * (1 - 0.5 * clamp(lean / safeTilt, 0, 1));
    var cross = PTS.cross * Math.pow(clamp(1 - dx / CROSS_R, 0, 1), 1.2);
    var fuel = PTS.fuel * clamp(r.fuel / r.cap, 0, 1);
    var base = PTS.land + soft + cross + fuel;
    var total = Math.round(base * (s.mult || 1) * m.pay);
    // the flying itself, before the upgrades take their cut: what the stamp goes by
    run.flight += Math.round(base * (s.mult || 1));
    run.cut += Math.round(base * (s.mult || 1)) - total;
    run.landedSince = true;
    run.score += total;
    run.stageScore += total;
    run.landed++;
    run.stageLanded++;
    run.fuelLeft += r.fuel / r.cap;
    if (run.closest == null || dx < run.closest) run.closest = dx;
    if (s.scene === "mars") run.marsLanded = true;
    if (DEBUG && run.log && run.log.length) run.log[run.log.length - 1].out = "landed";
    said.landed = true;
    // the receipt: each part, then what Mars adds and what the upgrades take
    var rows = [["Landed", Math.round(PTS.land)], ["Soft", Math.round(soft)], ["Cross", Math.round(cross)], ["Fuel", Math.round(fuel)]];
    var sum = rows.reduce(function (n, row) { return n + row[1]; }, 0), v = base;
    if (s.mult) { var add = Math.round(base * (s.mult - 1)); rows.push(["Mars x2", add, "+"]); sum += add; v = base * s.mult; }
    var cuts = [];
    if (m.beta) cuts.push("Credit taken");
    if (m.pr) cuts.push("PR fee");
    cuts.forEach(function (label, i) {
      var cut = i === cuts.length - 1 ? total - sum : -Math.round(v * 0.2);
      v *= 0.8; sum += cut;
      rows.push([label, cut]);
    });
    receipt = { t: 0, life: BEAT.landed - 0.1, total: "+" + fmt(total), rows: rows };
    var word = dx < 0.5 ? CALL.perfect : impact < SOFT ? CALL.feather : dx > 4 ? CALL.off : impact > safeVy * 0.8 ? CALL.firm : CALL.landed;
    if (s.scene === "mars") word = CALL.nobody;
    shell.callout(word, { ms: 1500 });
    sfx.land(word === CALL.perfect || word === CALL.feather);
    shake = Math.max(shake, clamp(impact / 10, 0.05, 0.3));
    for (var i = 0; i < 8; i++) puffAt(r.x + rand(-4, 4), r.y + rand(0.2, 1), rand(0.8, 1.6), (Math.random() < 0.5 ? -1 : 1) * rand(2, 5), rand(0.3, 1.2), 1.4);
    if (s.scene === "party") guests.forEach(function (g) { g.cheer = 1.5; });
    phase = "beat"; beatKind = "landed"; beatT = 0; beatLen = BEAT.landed; skipAfter = SKIP_AFTER;
    // what he says: once the thump's out of the way
    if (s.scene === "mars") earthSay(EARTH.landed, "point", { delay: 0.3 });
    else {
      boss.pose = "cheer"; boss.mood = "grin";
      bossSay(word === CALL.perfect || word === CALL.feather ? BOSS.perfect : word === CALL.off ? BOSS.offcross : word === CALL.firm ? BOSS.firm : BOSS.landed, "now", { delay: 0.25 });
    }
  }

  // Everything that isn't a landing
  function outcome(kind, surf, why) {
    var r = rk, s = stage(), m = run.mods;
    var fire = kind === "crash" || kind === "marquee" || kind === "cake";
    r.state = kind;
    r.thrust = 0;
    beatLen = BEAT[kind === "splash" || kind === "pool" ? "splash" : kind === "lost" ? "lost" : "crash"];
    skipAfter = SKIP_CRASH;
    if (DEBUG) { run.log = run.log || []; if (kind === "lost" || !run.log.length || run.log[run.log.length - 1].out) run.log.push({ s: run.stage, b: st.booster, kind: kind }); run.log[run.log.length - 1].out = kind; }
    run.crashes++;
    if (m.crashPay) { run.score += m.crashPay; run.stageScore += m.crashPay; run.tests += m.crashPay; }
    var word;
    if (kind === "splash") word = CALL.sea;
    else if (kind === "pool") word = CALL.pool;
    else if (kind === "tip") word = stage().scene === "sea" ? CALL.edge : CALL.tip;
    else if (kind === "marquee") word = CALL.marquee;
    else if (kind === "cake") word = CALL.cake;
    else if (kind === "dent") word = CALL.dent;
    else if (kind === "lost") word = CALL.lost;
    // the first fire of a run is always the joke the game is named for
    var firstFire = kind === "crash" && !run.scrubbed;
    if (firstFire) { run.scrubbed = true; word = "Scrubbed"; }
    else if (!word) word = pick(CALL.crash);
    // the receipt: what it broke, then what it's worth, which is data (or a test, with the PR team)
    var rows = (why || []).map(function (w) { return [w[0], w[1], "", true]; });
    if (m.crashPay) rows.push(["Test", m.crashPay]);
    if (rows.length) receipt = { t: kind === "tip" ? 0 : -0.3, life: Math.min(2.4, beatLen - 0.3) + (kind === "tip" ? 0.9 : 0), total: m.crashPay ? "+" + fmt(m.crashPay) : "Data", rows: rows };
    shell.callout(word, { ms: 1500 });
    if (kind === "tip") {
      // it stands for a moment, then goes over: off the nearer edge, or the way it leans
      if (surf.land) r.tipDir = r.x - surf.x0 < surf.x1 - r.x ? -1 : 1;
      else r.tipDir = Math.abs(r.a) > 0.05 ? (r.a > 0 ? 1 : -1) : (r.x >= 0 ? 1 : -1);
      r.tip = 0; r.vx = r.vy = 0; r.onX = r.x; r.onY = r.y;
      sfx.creak();
    } else if (kind === "splash" || kind === "pool") {
      splash(r.x, kind === "pool" ? -0.4 : seaY(r.x, clock), 1);
      r.sink = 0;
    } else if (kind === "lost") {
      r.gone = true;
    } else {
      explode(r.x, Math.max(r.y, surf.y), kind === "dent", kind === "marquee");
    }
    // what he says, once he's stopped saying whatever he was
    if (kind !== "tip" && kind !== "lost") cutOff();
    if (s.scene === "mars") earthSay(EARTH.crash, "cheer", { delay: 0.35 });
    else {
      boss.pose = "point"; boss.mood = "smug";
      var list = kind === "splash" ? BOSS.sea : kind === "pool" ? BOSS.pool : kind === "tip" ? (s.scene === "sea" ? BOSS.edge : BOSS.tipped) :
                 kind === "marquee" ? BOSS.marquee : kind === "cake" ? BOSS.cake : kind === "lost" ? BOSS.lost :
                 r.dry ? BOSS.fuel : s.scene === "party" ? BOSS.partyCrash : BOSS.crash;
      if (firstFire) list = "Good data.";
      var off = false;
      after(kind === "tip" ? 1.0 : 0.35, function () {
        var secs = bossSay(list, "now");
        if (off) dropStream(secs);
      });
      boss.viewers *= 1.4 + Math.random() * 0.5;   // a fire gets the views
      // the stream drops and, off air, he's less relaxed: once a round for
      // certain (the first fire after a landing, or the third fire if nothing
      // has landed), then now and then, never twice running
      if (fire) {
        off = !firstFire && (OFFAIR || (!run.offairs ? (run.landedSince || run.fires >= 2) : (!run.lastOff && Math.random() < 0.3)));
        run.fires++;
        run.landedSince = false;
        run.lastOff = off;
        if (off) run.offairs++;
      }
    }
    if (s.scene === "party" && (fire || kind === "pool")) guests.forEach(function (g) { g.duck = Math.max(g.duck, 1.6); });
    phase = "beat"; beatKind = kind === "splash" || kind === "pool" ? "splash" : kind === "lost" ? "lost" : "crash"; beatT = 0;
    if (kind === "tip") beatT = -0.9;     // the tip takes a moment
  }

  // The stream drops as he finishes his sentence (or a second after the crash,
  // with the sound off): static, then him, off air, turning on the camera. This
  // beat runs longer so it can be read, and can't be skipped until it has been,
  // or until he's said it (the best word is always the last one).
  function dropStream(secs) {
    var at = Math.max(0.65, secs + 0.1), angry = beatT + at + PIP_STATIC;
    after(at, function () { boss.air = false; pip.staticT = PIP_STATIC; sfx.drop(); });
    after(at + PIP_STATIC, function () {
      boss.pose = "shout"; boss.mood = "shout";
      skipAfter = Math.max(skipAfter, beatT + bossSay(BOSS.offair, "now", { offair: true }));
    });
    beatLen = angry + 2.1; skipAfter = angry + 1;
  }

  var timers = [];
  function after(sec, fn) { timers.push({ t: sec, fn: fn }); }
  function tickTimers(dt) {
    for (var i = timers.length - 1; i >= 0; i--) {
      timers[i].t -= dt;
      if (timers[i].t <= 0) { var f = timers[i].fn; timers.splice(i, 1); f(); }
    }
  }

  // A burst, a fire and bits flying off. Mars has no air: a dent and dust.
  function explode(x, y, dust, marquee) {
    var r = rk;
    var side = stage().scene === "sea" ? (x > 0 ? -1 : 1) : (r.a >= 0 ? 1 : -1);
    // at the party, a fire on the right-hand side spreads left, away from the
    // terrace, and one on the marquee lies along its roof, dug in
    if (stage().scene === "party" && x > 0) side = -1;
    if (marquee) { side = x > (A.PARTY.marquee[0] + A.PARTY.marquee[1]) / 2 ? -1 : 1; y = 8.6; }
    // anywhere else it comes to rest on the highest thing it's lying across
    else y = Math.max.apply(null, [2, 6, 10].map(function (d) { return under(x + side * d, clock).y; }));
    // (on is the bit of deck it's lying on: it rides the swell with it)
    wreck = { x: x, y: y, a: side * Math.PI / 2 * 0.94, t: 0, dust: dust, side: side, on: x + side * 6, up: y - under(x + side * 6, clock).y, tilt: 0 };
    r.gone = true;
    if (!dust) {
      fx.push({ kind: "burst", x: x, y: y + 3, t: 0, life: 0.6 });
      fx.push({ kind: "ring", x: x, y: y + 0.3, t: 0, life: 0.7, big: true });
    }
    shake = shell.reduceMotion ? 0 : 1;
    sfx.crash(dust);
    // the nose cone, the fins and a leg
    ["nose", "fin", "fin", "leg"].forEach(function (what, i) {
      debris.push({ what: what, x: x + rand(-1, 1), y: y + 4 + i, vx: rand(-9, 9), vy: rand(9, 18), a: 0, va: rand(-9, 9), t: 0, rest: false });
    });
    for (var k = 0; k < (dust ? 12 : 5); k++) {
      puffAt(x + rand(-4, 4), y + rand(dust ? 0.5 : 4, dust ? 3 : 7), rand(1, dust ? 2.4 : 1.8), rand(-3, 3), rand(1, 4), 1.8, dust, true);
    }
    if (stage().scene === "sea") st.scorch.push({ x: clamp(x, -stage().deck / 2 + 2, stage().deck / 2 - 2), r: 1 });
  }

  function splash(x, y, big) {
    sfx.splash();
    for (var i = 0; i < 26; i++) {
      fx.push({ kind: "drop", x: x + rand(-2.5, 2.5), y: y, vx: rand(-7, 7), vy: rand(8, 22) * big, t: 0, life: 1.6, r: rand(0.3, 0.7) });
    }
    fx.push({ kind: "ring", x: x, y: y, t: 0, life: 1.4 });
  }

  function puffAt(x, y, r, vx, vy, life, dust, back) {
    puffs.push({ x: x, y: y, r: r, vx: vx, vy: vy, t: 0, life: life, dust: !!dust, back: back != null ? back : Math.random() < 0.5 });
  }

  // ---------------------------------------------------------------------------
  // The update
  // ---------------------------------------------------------------------------
  function update(dt, input) {
    var state = shell.state();
    if (state === "playing") {
      if (AUTO) autopilot(dt);
      var ctl = rk ? steerFrom(input) : { up: false, rate: 0 };
      acc += dt;
      while (acc >= STEP) {
        acc -= STEP;
        clock += STEP;
        if (phase === "fly" && rk.state === "fly") fly(STEP, ctl);
        else rideDeck();
      }
      tickTimers(dt);
      if (phase === "fly" && rk.state === "fly") {
        warnings(dt);
        thrustSound(rk.thrust);
      } else thrustSound(0);
      var pressed = ctl.up && !prevUp;
      prevUp = ctl.up;
      if (phase === "fly" && rk && !rk.boomed) { rk.boomed = true; sfx.boom(); }
      if (phase === "beat") beat(dt, pressed);
      pickHint();
      party(dt);
      if (stage().scene === "mars" && phase === "fly") marsTalk();
    } else {
      thrustSound(0);
      // the last one of a stage keeps riding the swell until the next screen's up
      if (state === "ending") for (acc += dt; acc >= STEP; acc -= STEP) { clock += STEP; rideDeck(); }
    }
    if (state === "playing" || state === "ending" || state === "results") {
      tickFx(dt);
      tickBubbles(dt);
      tickMouth(dt);
      bossTick(dt);
    }
    paintHud(dt);
  }

  // A landed rocket rides the deck, and so does a wreck; a tipping one goes over
  function rideDeck() {
    var r = rk;
    if (!r) return;
    if (wreck && stage().scene === "sea") { var w = under(wreck.on, clock); wreck.y = w.y + wreck.up; wreck.tilt = -w.angle; }
    if (r.state === "landed") {
      var u = under(r.onX, clock);
      r.x = r.onX; r.y = u.y; r.a = -u.angle;
      r.squash = Math.max(0, r.squash - STEP * 4);
    } else if (r.state === "tip") {
      r.tip += STEP;
      var k = clamp(r.tip / 0.9, 0, 1);
      r.a = r.tipDir * (0.12 + k * k * (Math.PI / 2 - 0.12));
      r.x = r.onX + r.tipDir * k * k * 1.5;
      var u2 = under(r.onX, clock);
      r.y = Math.max(u2.y, r.onY - k * 1.5);
      if (r.tip >= 0.9 && !r.over) {
        r.over = true;
        // whatever is out there where the nose comes down
        var nx = r.onX + r.tipDir * RH * 0.7, far = under(nx, clock);
        if (far.kind === "sea" || far.kind === "pool") {
          splash(nx, far.y, 1);
          r.gone = true;
          rk.state = far.kind === "pool" ? "pool" : "splash";
          rk.sink = 0;
          if (far.kind === "pool") shell.callout(CALL.pool, { ms: 1200 });
        } else explode(r.onX + r.tipDir * 2, u2.y, stage().scene === "mars");
      }
    } else if (r.state === "splash" || r.state === "pool") {
      r.sink += STEP;
      r.y -= STEP * (4 + r.sink * 6);
      r.a += (r.a >= 0 ? 1 : -1) * STEP * 0.6;
    }
  }

  // After an outcome: let it land, then the next booster (or the stage's end)
  function beat(dt, pressed) {
    beatT += dt;
    var skip = pressed && beatT > skipAfter && !AUTO;
    // the next one comes in from the other side: his stream crosses before it arrives, not over the top of it
    if (st.booster + 1 < stage().boosters && beatT > beatLen - SLIDE && pip.side !== pipSide(st.booster + 1)) {
      pip.side = pipSide(st.booster + 1);
      bubbles.forEach(function (b) { if (b.who === "boss") b.life = Math.min(b.life, b.t + Math.max(0, wordsLeft()) + 0.25); });
      if (receipt) receipt.life = Math.min(receipt.life, receipt.t + 0.25);
    }
    if (beatT >= beatLen || skip) {
      run.flown++;
      st.booster++;
      if (st.booster < stage().boosters) {
        // back on air: that's the end of whatever he was saying off it
        if (!boss.air) { cutOff(); bubbles = bubbles.filter(function (b) { return !b.offair; }); }
        // after a crash he always says there's another one, so it's clear the round goes on
        var crashed = rk.state !== "landed";
        spawn();
        if (stage().scene !== "mars" && (crashed || Math.random() < 0.6)) bossSay(crashed ? BOSS.again : BOSS.start, "next");
      } else {
        phase = "wrap";
        stageEnd();
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Warnings near the deck, and the arrow (DESIGN.md, section 10)
  // ---------------------------------------------------------------------------
  // The tag: the speed, and the one thing that's wrong, in words. Below 20 up
  // any speed over the landing limit is too fast; higher up, only when
  // stopping in time would take half the engine or more.
  var tag = null;
  function warnings(dt) {
    var r = rk, m = run.mods, h = heightAbove(r), u = under(r.x, clock);
    var fall = -(r.vy - u.vy), limit = SAFE_VY * m.safeVy;
    tag = null;
    var stop = THRUST * m.thrust * Math.cos(r.a) - stage().g;
    var need = (fall * fall - Math.pow(limit * 0.8, 2)) / (2 * Math.max(0.5, h - 0.5));
    if (fall > limit && (h < 20 || need > stop * 0.5)) tag = { word: "Too fast: speed " + Math.ceil(fall), bad: true, fast: true };
    else if (h < 18 && Math.abs(r.a + u.angle) > SAFE_TILT * m.safeTilt) tag = { word: "Not upright", bad: true };
    else if (h < 14 && Math.abs(r.vx) > SAFE_VX) tag = { word: "Drifting", bad: true };
    else if (h < 9 && u.vy > 0.9) tag = { word: "Deck rising", bad: true };
    else if (fall < -1) tag = { word: "Rising", bad: false };
    else tag = { word: "Speed " + Math.max(0, h < 20 ? Math.min(Math.round(fall), Math.floor(limit)) : Math.round(fall)), bad: false };
    if (tag.bad && h < 20) {
      r.warn -= dt;
      if (r.warn <= 0) { r.warn = 0.32; sfx.warn(); }
    }
    if (r.fuel > 0 && r.fuel / r.cap < 0.2) {
      r.lowT = (r.lowT || 0) - dt;
      if (r.lowT <= 0) { r.lowT = 0.6; sfx.low(); }
    }
  }

  // On a touch screen the Thrust button pulses along with the first arrow (and
  // through the countdown before it), until it's been used
  var thrustPad = null;
  function teachPad(state) {
    thrustPad = thrustPad || root.querySelector('.kit-pad[data-key="up"]');
    if (!thrustPad) return;
    var on = !AUTO && run.stage === 0 && st.booster === 0 && phase === "fly" && rk && rk.burned < 0.6 && (state === "countdown" || state === "playing");
    if (thrustPad.classList.contains("is-teach") !== !!on) thrustPad.classList.toggle("is-teach", !!on);
  }

  function pickHint() {
    hint = null;
    if (phase !== "fly" || !rk) return;
    var r = rk, i = run.stage, b = st.booster, h = heightAbove(r);
    var mode = touching() ? "touch" : lastMode;
    if (i === 0 && b === 0 && r.burned < 0.6 && !AUTO) {
      hint = { at: "rocket", word: mode === "touch" ? "Hold Thrust" : mode === "mouse" ? "Hold the mouse button" : mode === "pad" ? "Hold A" : "Hold Up arrow" };
      return;
    }
    // (not close to the deck: a lean that late is a crash)
    if (i === 0 && b === 0 && h > 16 && r.leaned < 0.3 && Math.abs(r.x - crossX()) > 3 && !AUTO) {
      hint = { at: "rocket", word: mode === "mouse" ? "Point where to go" : r.x < crossX() ? "Lean right" : "Lean left" };
      return;
    }
    if (i === 0 && b === 0 && h < 50 && h > 14 && !said.landed) { hint = { at: "cross", word: "Land here" }; return; }
    if (i === 1 && b === 0 && clock < 3.5 && h > 20) { hint = { at: "sock", word: "Wind" }; return; }
    if (h < 14) return;
    if (i === 2 && b === 0 && clock < 3.5) { hint = { at: "cross", word: "It moves" }; return; }
    if (i === 3 && clock < 3.5) { hint = { at: "cross", word: "Land here" }; return; }
    if (i === 4 && clock < 3.5) { hint = { at: "cross", word: "The pad" }; return; }
  }

  // ---------------------------------------------------------------------------
  // The party: balloons up through the descent, guests duck and cheer
  // ---------------------------------------------------------------------------
  function party(dt) {
    if (stage().scene !== "party") return;
    while (st.balloonAt.length && st.balloonAt[0].t <= clock) {
      var b = st.balloonAt.shift();
      balloons.push({ x: b.x, y: 4, c: b.c, t: 0, popped: 0 });
    }
    balloons = balloons.filter(function (b) {
      b.t += dt;
      if (b.popped) { b.popped += dt; return b.popped < 0.4; }
      b.y += 3.1 * dt;
      b.x += (windAt(clock, b.y) * 0.4 - 1.6) * dt + Math.sin(b.t * 1.7 + b.c) * 0.6 * dt;
      if (rk && rk.state === "fly") {
        // the rocket's body, as a line from its feet to its nose
        var c = Math.cos(rk.a), s = Math.sin(rk.a);
        var ax = rk.x + s * 2, ay = rk.y + c * 2, bx = rk.x + s * RH, by = rk.y + c * RH;
        var t = clamp(((b.x - ax) * (bx - ax) + (b.y - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay)), 0, 1);
        var px = ax + (bx - ax) * t, py = ay + (by - ay) * t;
        if (Math.hypot(b.x - px, b.y - py) < 2.6) {
          b.popped = 0.01;
          var dir = b.x < px ? 1 : -1;
          rk.vx += dir * 2.2;
          rk.va += dir * 0.9;
          sfx.pop();
          if (!said.balloon) { said.balloon = true; shell.callout(CALL.balloon, { ms: 1000, sound: false }); bossSay(BOSS.balloon, "next"); }
        }
      }
      return b.y < 140;
    });
    // coming down over the terrace: everyone runs for it, still filming, so
    // nobody at the party is ever under it
    if (!st.flee && rk && rk.state === "fly" && rk.x > 16 && heightAbove(rk) < 34) {
      st.flee = true;
      bossSay(BOSS.flee, "next");
    }
    if (st.flee) {
      // they stop at the edge of the open screen (clear of the buttons),
      // still filming, in a huddle
      // (or off it, if the edge is too near where the rocket is coming down)
      var edge = cam.x + (W / 2 - (cam.right || 10)) / cam.z - 1.4, near = (rk ? rk.x : 0) + 9;
      var go = function (x, v, spot) { var stop = edge - spot * 2.3; return stop < near ? x + dt * v : Math.max(x, Math.min(x + dt * v, stop)); };
      st.bossX = go(st.bossX, 6, 4);
      guests.forEach(function (g, i) { g.x = go(g.x, 6.5 + i * 0.8, 3 - i); g.duck = 1; });
    }
    guests.forEach(function (g) {
      // duck when it comes anywhere near the terrace
      if (rk && rk.state === "fly" && rk.x > 14 && rk.y < 32) {
        if (g.duck <= 0.2 && !said.duck) { said.duck = true; guestSay(g, pick(DUCK)); }
        g.duck = Math.max(g.duck, 0.8);
      }
      g.duck = Math.max(0, g.duck - dt * 0.6);
      if (g.cheer) g.cheer = Math.max(0, g.cheer - dt);
    });
    // somebody else gets a word in, once he's finished
    if (phase === "fly" && rk && rk.t > 2.2 && rk.t < 4 && !said.guest && !talking()) {
      said.guest = true;
      guestSay(guests[1], pick(GUESTS));
    }
  }

  function marsTalk() {
    if (!said.earth && clock > st.earthAt) { said.earth = true; earthSay(EARTH.start, "film"); }
  }

  // ---------------------------------------------------------------------------
  // The end of a stage, and of the round
  // ---------------------------------------------------------------------------
  // The next screen's Clerk doesn't read its stamp over him: it waits for his
  // last word, two seconds at most
  function lastWords(ms) { return clamp(wordsLeft() * 1000 + 100, ms, 2000); }
  function stageEnd() {
    var s = stage(), n = s.boosters;
    if (run.stage === LAST) { end(); return; }
    var all = run.stageLanded === n, none = run.stageLanded === 0;
    var next = run.stage + 1;
    var offers = offer();
    var stats = [
      { label: "Landed", value: run.stageLanded + " of " + n },
      { label: "Points", value: fmt(run.stageScore) },
      { label: "Total", value: fmt(run.score) }
    ];
    shell.interlude({
      stamp: all ? "Approved" : none ? "Not approved" : "Pending review",
      tilt: all ? -5 : 4,
      heading: "Stage " + (run.stage + 1) + (none ? " over." : " complete."),
      line: pick(s.id === "party" ? (all ? CLEAR.partyAll : rk && rk.state === "pool" ? CLEAR.partyPool : CLEAR.partyNone) : all ? CLEAR.all : none ? CLEAR.none : CLEAR.one),
      stats: stats,
      ask: "Stage " + (next + 1) + ": " + STAGES[next].name + ". He's offering upgrades.",
      choices: offers.map(function (u) { return { label: u.label, detail: u.calm && !STAGES[next].wind ? u.calm : u.detail }; }),
      delay: lastWords(1200)
    }).then(function (i) {
      var u = offers[i] || offers[0];
      if (u) { run.taken.push(u.id); u.apply(run.mods); }
      run.stage = next;
      bubbles = [];
      cutOff();
      fx = []; debris = []; puffs = [];
      cam.snap = true;
      startStage();
      // the HUD only repaints in play, so show the new stage before its countdown
      paintHud(0);
      shell.next();
    });
  }

  // Three upgrades not taken yet, from the stage's own stream
  function offer() {
    var r = N.seeded((shell.seed + 7 + run.stage * 7919) | 0);
    var pool = UPGRADES.filter(function (u) {
      if (run.taken.indexOf(u.id) >= 0) return false;
      if (u.id === "cheap" && run.taken.indexOf("legs") >= 0) return false;
      if (u.id === "legs" && run.taken.indexOf("cheap") >= 0) return false;
      return true;
    });
    var out = [];
    while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    return out;
  }

  function end() {
    var score = Math.round(run.score);
    var rec = shell.record(score);
    // The stamp goes by the flying: the landings before the upgrades take
    // their cut, so the beta and the PR team cost points, never the stamp
    var rank;
    var near = run.landed >= TOTAL - 1 && run.marsLanded;
    if (near && run.flight >= APPROVE) rank = 1;
    else if (run.landed >= 5) rank = 2;
    else if (run.landed >= 1) rank = 3;
    else rank = 4;
    var heading = run.landed === TOTAL ? "All " + TOTAL + " landed." : run.landed ? "Landed " + run.landed + " of " + TOTAL + "." : "Nothing landed.";
    var line = RANKS[rank - 1];
    if (rank === 1 && run.landed < TOTAL) line = "Seven came home, and the best was on Mars, where nobody saw it. The other is data. He has announced he flew them himself, from a boat.";
    if (rank === 2 && run.landed === TOTAL) line = "Every one came home, a bit bent. He has announced they came home perfect.";
    else if (rank === 2 && run.marsLanded) line = "Most of them came back, and one landed on Mars, where nobody saw it. The rest are being described as data.";
    else if (rank === 3 && run.landed === 1) line = "One landed. He has had it framed. The rest are data.";
    var stats = [
      { label: "Score", value: fmt(score) },
      { label: "Landed", value: run.landed + " of " + TOTAL }
    ];
    // what the upgrades took, said out loud
    if (run.cut > 0) stats.push({ label: run.taken.indexOf("beta") >= 0 && run.taken.indexOf("pr") >= 0 ? "Taken by upgrades" : run.taken.indexOf("beta") >= 0 ? "Credit taken" : "PR fee", value: fmt(run.cut) });
    // nearly there: how far off Approved it was
    if (rank === 2 && run.landed >= TOTAL - 1) stats.push({ label: "Approved needs", value: !run.marsLanded ? "Mars" : fmt(APPROVE - run.flight) + " more" });
    else if (run.closest != null) stats.push({ label: "Closest to the cross", value: (run.closest * METRES).toFixed(1) + "m" });
    stats.push({ label: rec.isNew ? (run.daily ? "New best today" : "New best") : (run.daily ? "Best today" : "Best"),
                 value: fmt(rec.isNew ? score : rec.best || 0), highlight: rec.isNew });
    if (run.daily) stats.unshift({ label: "Run", value: shell.today });
    var data = TOTAL - run.landed;
    shell.finish({
      place: rank, total: 4, heading: heading, line: line, stats: stats, delay: lastWords(1300),
      share: run.landed + " of " + TOTAL + " landed, " + (data ? data + " described as data, " : "") + fmt(score) + " points"
    });
  }

  // ---------------------------------------------------------------------------
  // The autopilot (?autopilot and ?clip): a descent speed for every height, a
  // sideways speed towards the cross, and a lean to get it. It reacts every
  // tenth of a second or so, aims a little off, and now and then misjudges
  // the wind or leaves the burn too late.
  // ---------------------------------------------------------------------------
  function autopilot(dt) {
    auto.t -= dt;
    if (auto.t > 0 || !rk || rk.state !== "fly") { if (phase !== "fly") auto.out = { up: false, steer: 0 }; return; }
    auto.t = rand(0.06, 0.14);
    var r = rk, s = stage(), m = run.mods;
    var push = THRUST * m.thrust;
    var tx = crossX() + auto.bias;
    var u = under(tx, clock);
    var h = r.y - u.y;
    var dx = tx - r.x;
    // sideways: a speed towards the cross, gentler close in
    var vxWant = clamp(dx * 0.42, -9, 9);
    if (h < 10) vxWant = clamp(dx * 0.3, -2, 2);
    var wind = windAt(clock, h) * m.windK * auto.windSense;
    var axWant = (vxWant - r.vx) * 1.1 - s.drag * (wind - r.vx);
    var lean = Math.asin(clamp(axWant / push, -0.55, 0.55));
    var limit = h < 4 ? 0.04 : h < 12 ? 0.18 : 0.5;
    lean = clamp(lean, -limit, limit);
    // down: fall most of the way, then slow to a walk at the deck
    var brake = (push * Math.cos(r.a) - s.g) * (auto.late ? (FORCE === "late" ? 2.6 : 1.8) : 0.62);
    var vyWant = -(1.4 + Math.sqrt(Math.max(0, 2 * brake * Math.max(0, h - 1.2))) * 0.82);
    if (Math.abs(dx) > 6 && h < 26) vyWant = Math.max(vyWant, -2.5);   // hold off until it's over the deck
    var fall = r.vy - u.vy;
    var up = fall < vyWant - 0.2 ? true : fall > vyWant + 0.2 ? false : auto.prevUp;
    if (r.fuel / r.cap < 0.08 && h > 6) up = fall < -4.5;
    auto.prevUp = up;
    var diff = lean - r.a;
    auto.out = { up: up, steer: Math.abs(diff) < 0.035 ? 0 : clamp(diff * 7, -1, 1) };
  }

  // ---------------------------------------------------------------------------
  // Talking
  // ---------------------------------------------------------------------------
  // His lines download as they're needed: what he could say in any stage at
  // sea first, then each stage's own, a stage ahead
  var LINES = [
    [BOSS.first, ["Good data."], BOSS.crash, BOSS.landed, BOSS.again, BOSS.sea, BOSS.perfect, BOSS.offcross, BOSS.firm,
     BOSS.edge, BOSS.fuel, BOSS.start, BOSS.offair, BOSS.lost],
    [BOSS.weather], [BOSS.swell],
    [BOSS.party, BOSS.partyCrash, BOSS.marquee, BOSS.flee, BOSS.pool, BOSS.cake, BOSS.balloon, BOSS.tipped],
    [EARTH.start, EARTH.landed, EARTH.crash]
  ];
  function loadVoice(i) {
    for (var n = 0; n <= Math.min(i + 1, LAST); n++) snd.cast(VOICE_DIR, { boss: [].concat.apply([], LINES[n]) });
  }

  // How long until he's said it, in seconds; below nothing, he has
  function wordsLeft() {
    var c = snd.ctx();
    return c && mouth.until != null ? mouth.until - c.currentTime : -1;
  }
  // Out loud, or getting his breath back
  function talking() { return wordsLeft() > -0.25; }

  // His bubble, and his voice (or blips, with no recording to play). Returns
  // how long until he's said it, or 0 for blips.
  function say(who, text, o) {
    bubbles = bubbles.filter(function (b) { return b.who !== who; });
    var b = { who: who, text: text, t: 0, life: (who === "earth" ? 2.6 : 2.2) + text.length * 0.03, offair: !!o.offair };
    bubbles.push(b);
    mouth.next = null;
    // (a booster turns up with two booms: he lets them go first)
    var delay = phase === "fly" && rk && rk.t < 0.5 ? 0.5 - rk.t : o.delay || 0;
    var secs = snd.speak("boss", text, { delay: delay, dest: who === "earth" ? dish() : null });
    if (!secs) {
      if (wordsLeft() > 0) snd.hush();
      mouth.until = null;
      voice(who, text);
      moveLips(text, null, 0);
      return 0;
    }
    if (who === "earth") crackle(delay, secs);
    moveLips(text, snd.line("boss-" + snd.slug(text)), delay);
    secs += delay;
    mouth.until = snd.ctx().currentTime + secs;
    b.life = Math.max(b.life, secs + 0.25);
    // with another booster to come, it waits for him, up to a point
    if (phase === "beat" && st.booster + 1 < stage().boosters) {
      var more = clamp(beatT + secs + SLIDE - beatLen, 0, RUN_ON);
      beatLen += more;
      if (receipt) receipt.life += more;
    }
    return secs;
  }
  // when: "now" cuts across whatever he's saying, "next" waits for him to
  // finish, and nothing at all is a passing remark, only made if he's quiet
  // and his last bubble has gone
  function bossSay(list, when, o) {
    if (when !== "now" && talking()) {
      if (when === "next") mouth.next = { list: list, t: 1.5 };
      return 0;
    }
    if (!when && bubbles.some(function (b) { return b.who === "boss"; })) return 0;
    return say("boss", typeof list === "string" ? list : pick(list), o || {});
  }
  // Mars: what he says, and how he looks saying it, fourteen minutes ago
  function earthSay(list, pose, o) {
    boss.mars = pose || "film";
    say("earth", pick(list), o || {});
  }
  function guestSay(g, text) {
    if (!g) return;
    bubbles = bubbles.filter(function (b) { return b.who !== "guest"; });
    bubbles.push({ who: "guest", g: g, text: text, t: 0, life: 2.2 });
    // never blips over his voice, and he waits for theirs
    if (talking()) return;
    voice("guest", text);
    if (snd.ctx() && !snd.isMuted()) mouth.until = snd.ctx().currentTime + syllables(text) * 0.075;
  }
  // Mid-sentence, and it doesn't matter now
  function cutOff() {
    if (wordsLeft() > 0) {
      snd.hush();
      bubbles.forEach(function (b) { if (b.who !== "guest") b.life = Math.min(b.life, b.t + 0.2); });
    }
    mouth.until = null; mouth.next = null; lips.env = null;
  }
  // A line that's waiting goes as soon as he's finished, or not at all
  function tickMouth(dt) {
    if (!mouth.next) return;
    mouth.next.t -= dt;
    if (!talking()) bossSay(mouth.next.list, "next");
    else if (mouth.next.t <= 0) mouth.next = null;
  }
  function tickBubbles(dt) {
    bubbles = bubbles.filter(function (b) { b.t += dt; return b.t < b.life; });
    // quiet on the final approach: nobody down there talks over the landing
    // (his stream is up in the sky, out of the way)
    if (phase === "fly" && rk && heightAbove(rk) < 20) bubbles.forEach(function (b) { if (b.who === "guest" && b.t < b.life - 0.4) b.life = b.t + 0.4; });
  }
  function bossTick(dt) {
    boss.t += dt;
    pip.staticT = Math.max(0, pip.staticT - dt);
    if (phase === "fly" && rk && rk.t > 0.6 && rk.t < 0.7 && !said["s" + run.stage + "b" + st.booster] && stage().scene !== "mars") {
      said["s" + run.stage + "b" + st.booster] = true;
      var s = stage();
      if (st.booster === 0) {
        var list = run.stage === 0 ? BOSS.first : s.id === "weather" ? BOSS.weather :
                   s.id === "swell" ? BOSS.swell : s.id === "party" ? BOSS.party : BOSS.start;
        bossSay(list);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Effects
  // ---------------------------------------------------------------------------
  function tickFx(dt) {
    shake = Math.max(0, shake - dt * 2.4);
    if (wreck) wreck.t += dt;
    if (receipt) receipt.t += dt;
    fx = fx.filter(function (f) {
      f.t += dt;
      if (f.kind === "drop") { f.vy -= 22 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
      return f.t < f.life;
    });
    debris.forEach(function (d) {
      if (d.rest) { if (!d.sunk && stage().scene === "sea") d.y = under(d.x, clock).y + 0.3; return; }
      d.t += dt;
      d.vy -= stage().g * 1.6 * dt;
      d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.va * dt;
      var u = under(d.x, clock);
      if (d.y <= u.y + 0.3) {
        if (u.kind === "sea" || u.kind === "pool") { d.rest = true; d.sunk = true; splashSmall(d.x, u.y); }
        else if (d.vy < -4) { d.vy *= -0.3; d.vx *= 0.5; d.va *= 0.5; d.y = u.y + 0.3; }
        // never left lying on the cross, where the next one has to see it: it hops off
        else if (u.land && Math.abs(d.x - crossX()) < 5.5) { d.y = u.y + 0.3; d.vy = 4; d.vx = d.x < crossX() ? -5 : 5; d.va = d.vx; }
        else { d.rest = true; d.y = u.y + 0.3; d.a = d.what === "nose" ? 0 : d.a; }
      }
    });
    puffs = puffs.filter(function (p) {
      p.t += dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= Math.pow(0.4, dt); p.vy *= Math.pow(0.6, dt);
      p.r += dt * 1.2;
      return p.t < p.life;
    });
    // smoke off a fire, and a little dust or spray off the engine near the ground
    if (wreck && !wreck.dust && wreck.t > 0.3 && wreck.t < 2.6 && Math.random() < dt * 7) {
      puffAt(wreck.x + wreck.side * rand(1, 10), wreck.y + rand(4.5, 6), rand(0.7, 1.3), rand(-1, 1) + windAt(clock, 10) * 0.3, rand(3, 5), 1.6, false, true);
    }
    if (rk && rk.state === "fly" && rk.thrust > 0.5) {
      var h = heightAbove(rk);
      if (h < 12 && Math.random() < dt * 30 * (1 - h / 12)) {
        var u = under(rk.x, clock);
        var dir = Math.random() < 0.5 ? -1 : 1;
        puffAt(rk.x + dir * rand(1, 3), u.y + 0.6, rand(0.6, 1.2), dir * rand(5, 10), rand(0.2, 1.2), 0.9, stage().scene === "mars");
      }
    }
    // wind streaks across the sky
    var wind = stage().wind ? windAt(clock, 60) : 0;
    if (Math.abs(wind) > 1 && Math.random() < dt * Math.abs(wind) * 1.6 && streaks.length < 40) {
      var vw = W / cam.z, vh = H / cam.z;
      streaks.push({ x: cam.x + rand(-0.6, 0.5) * vw * (wind > 0 ? 1 : -1), y: cam.y + rand(-0.3, 0.45) * vh, t: 0, life: rand(0.8, 1.5), v: wind * rand(1.6, 2.4) });
    }
    streaks = streaks.filter(function (s) { s.t += dt; s.x += s.v * dt; return s.t < s.life; });
  }
  function splashSmall(x, y) {
    for (var i = 0; i < 6; i++) fx.push({ kind: "drop", x: x, y: y, vx: rand(-3, 3), vy: rand(4, 9), t: 0, life: 0.9, r: rand(0.2, 0.4) });
  }

  // ---------------------------------------------------------------------------
  // Sound, all made in code (DESIGN.md, section 9)
  // ---------------------------------------------------------------------------
  var snd = N.sound;
  var engine = null;
  function thrustSound(level) {
    var c = snd.ctx();
    if (!c || c.state !== "running") return;
    if (!engine) {
      if (level <= 0) return;
      // a looped rumble: low-passed noise and a buzzing saw, faded with the thrust
      var buf = c.createBuffer(1, c.sampleRate, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 520; lp.Q.value = 0.9;
      var saw = c.createOscillator(); saw.type = "sawtooth"; saw.frequency.value = 52;
      var sg = c.createGain(); sg.gain.value = 0.18;
      var gain = c.createGain(); gain.gain.value = 0;
      var dip = c.createGain();
      src.connect(lp); lp.connect(gain); saw.connect(sg); sg.connect(gain); gain.connect(dip); dip.connect(snd.out());
      src.start(); saw.start();
      engine = { gain: gain, saw: saw, lp: lp, dip: dip };
    }
    engine.dip.gain.setTargetAtTime(wordsLeft() > 0 ? 0.6 : 1, c.currentTime, 0.08);     // quieter while he's talking
    engine.gain.gain.setTargetAtTime(level * 0.42, c.currentTime, 0.03);
    engine.saw.frequency.setTargetAtTime(48 + level * 14 + Math.random() * 4, c.currentTime, 0.05);
  }
  var sfx = {
    boom: function () { snd.tone(70, 0.3, { type: "sine", slide: 32, vol: 0.32 }); snd.noise(0.25, { freq: 300, vol: 0.18 }); snd.tone(64, 0.3, { type: "sine", slide: 30, vol: 0.28, delay: 0.24 }); snd.noise(0.22, { freq: 280, vol: 0.14, delay: 0.24 }); },
    legs: function () { snd.tone(200, 0.07, { type: "square", slide: 120, vol: 0.05 }); snd.tone(160, 0.07, { type: "square", slide: 100, vol: 0.05, delay: 0.12 }); },
    land: function (great) {
      snd.tone(90, 0.22, { type: "sine", slide: 50, vol: 0.32 }); snd.noise(0.12, { freq: 500, vol: 0.12 });
      snd.tone(784, 0.12, { type: "triangle", vol: 0.07, delay: 0.25 }); snd.tone(1047, 0.2, { type: "triangle", vol: 0.07, delay: 0.36 });
      if (great) snd.tone(1568, 0.3, { type: "triangle", vol: 0.06, delay: 0.5 });
    },
    crash: function (dust) {
      snd.noise(dust ? 0.5 : 1.1, { freq: dust ? 400 : 700, vol: dust ? 0.3 : 0.42 });
      snd.tone(110, 0.6, { type: "sine", slide: 28, vol: 0.45 });
      if (!dust) for (var i = 0; i < 8; i++) snd.noise(0.05, { type: "highpass", freq: 2500, vol: 0.06, delay: 0.3 + i * 0.13 + Math.random() * 0.08 });
    },
    splash: function () { snd.noise(0.7, { type: "bandpass", freq: 1300, q: 0.7, vol: 0.3 }); snd.tone(500, 0.4, { type: "triangle", slide: 160, vol: 0.05 }); },
    creak: function () { snd.tone(140, 0.7, { type: "sawtooth", slide: 90, vol: 0.05 }); },
    warn: function () { snd.tone(988, 0.07, { type: "square", vol: 0.035 }); },
    low: function () { snd.tone(440, 0.06, { type: "square", vol: 0.03 }); },
    pop: function () { snd.noise(0.06, { type: "highpass", freq: 1800, vol: 0.25 }); },
    drop: function () { snd.noise(PIP_STATIC + 0.1, { type: "highpass", freq: 1800, vol: 0.07 }); },
    back: function () { snd.noise(0.2, { type: "highpass", freq: 2400, vol: 0.04 }); }
  };
  // Mars: his voice comes by dish, so the top and bottom of it are missing...
  var dishIn = null;
  function dish() {
    var c = snd.ctx();
    if (dishIn || !c) return dishIn;
    dishIn = c.createBiquadFilter(); dishIn.type = "highpass"; dishIn.frequency.value = 600;
    var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2300;
    var up = c.createGain(); up.gain.value = 1.1;
    dishIn.connect(lp); lp.connect(up); up.connect(snd.out());
    return dishIn;
  }
  // ...and it crackles
  function crackle(delay, secs) {
    snd.noise(0.12, { type: "highpass", freq: 3000, vol: 0.04, delay: Math.max(0, delay - 0.1) });
    for (var i = 1; i < 4; i++) snd.noise(0.03, { type: "highpass", freq: 3000, vol: 0.03, delay: delay + secs * (i - Math.random()) / 3 });
    snd.noise(0.12, { type: "highpass", freq: 3000, vol: 0.04, delay: delay + secs });
  }
  // His mouth: how far open it is, 24 times a second, from the recording
  // itself, or a syllable at a time to go with the blips
  var LIPS = 24, lips = { at: 0, env: null };
  function moveLips(text, buf, delay) {
    var c = snd.ctx(), env = [], top = 0;
    if (!c) return;
    if (buf) {
      var d = buf.getChannelData(0), n = Math.floor(buf.sampleRate / LIPS);
      for (var i = 0; i + n <= d.length; i += n) {
        for (var sum = 0, j = i; j < i + n; j += 6) sum += d[j] * d[j];
        env.push(Math.sqrt(sum));
        top = Math.max(top, env[env.length - 1]);
      }
      env = env.map(function (v) { return clamp(v / top * 1.5 - 0.12, 0, 1); });
    } else for (var k = syllables(text); k > 0; k--) env.push(0.7, 0.15);
    lips = { at: c.currentTime + delay, env: env };
  }
  function lipsNow() {
    var c = snd.ctx();
    if (!c || !lips.env) return null;
    var i = Math.floor((c.currentTime - lips.at) * LIPS);
    // (off air he shuts it when he's done; on air it goes back to a smirk)
    return i < lips.env.length || boss.air ? lips.env[i] : 0;
  }
  // Everyone else, and anything not recorded, is blips, one a syllable (as in Unexpected Item)
  function syllables(text) { return Math.min(14, (text.match(/[aeiouy]+/gi) || []).length); }
  function voice(who, text) {
    var syl = syllables(text);
    var base = who === "boss" ? 175 : who === "earth" ? 330 : 262;
    var type = who === "boss" ? "sawtooth" : who === "earth" ? "square" : "triangle";
    var gap = who === "boss" ? 0.085 : 0.075;
    for (var i = 0; i < syl; i++) {
      var f = base * (1 + 0.1 * Math.sin(i * 1.9 + text.length) + (i === syl - 1 ? -0.1 : 0));
      snd.tone(f, gap * 0.8, { type: type, vol: who === "earth" ? 0.022 : 0.03, delay: i * gap + (who === "earth" ? 0.05 : 0) });
    }
    if (who === "earth") snd.noise(0.12, { type: "highpass", freq: 3000, vol: 0.04 });
  }

  // ---------------------------------------------------------------------------
  // HUD: stage and fuel top left; points and rockets top right
  // ---------------------------------------------------------------------------
  function buildHud() {
    shell.hud.innerHTML =
      '<div class="kit-hud-tl">' +
        '<p class="kit-stat"><small>Stage</small><span data-stage>1/5</span></p>' +
        '<p class="kit-meter scrubbed-fuel" data-fuel><span class="kit-meter-label" data-fuel-label>Fuel</span><span class="kit-meter-bar"><span data-fuel-bar></span></span></p>' +
      '</div>' +
      '<div class="kit-hud-tr">' +
        '<p class="kit-stat kit-stat-big"><span data-score>0</span></p>' +
        '<p class="kit-stat"><small>Rocket</small><span data-rocket>1/2</span></p>' +
      '</div>';
    hudEls = {};
    ["stage", "fuel", "fuel-label", "fuel-bar", "score", "rocket"].forEach(function (k) {
      hudEls[k] = shell.hud.querySelector("[data-" + k + "]");
    });
  }
  function setText(node, value) { if (node && node.textContent !== value) node.textContent = value; }
  var shown = 0;
  function paintHud(dt) {
    if (!hudEls || !run) return;
    shown += (run.score - shown) * Math.min(1, (dt || 1) * 6);
    if (Math.abs(run.score - shown) < 1) shown = run.score;
    setText(hudEls.stage, (run.stage + 1) + "/" + STAGES.length);
    setText(hudEls.score, fmt(shown));
    setText(hudEls.rocket, Math.min(st.booster + 1, stage().boosters) + "/" + stage().boosters);
    var share = rk ? clamp(rk.fuel / rk.cap, 0, 1) : 1;
    var w = Math.round(share * 100) + "%";
    if (hudEls["fuel-bar"].style.width !== w) hudEls["fuel-bar"].style.width = w;
    var low = rk && rk.state === "fly" && share < 0.2;
    setText(hudEls["fuel-label"], rk && rk.fuel <= 0 ? "Fuel: none" : low ? "Fuel: low" : "Fuel");
    hudEls.fuel.classList.toggle("is-low", !!low || !!(rk && rk.fuel <= 0));
    shell.padFill("up", share);
  }

  // ---------------------------------------------------------------------------
  // The camera: the rocket and the whole landing area together, clear of the
  // HUD above and the buttons below, easing in as the rocket comes down
  // ---------------------------------------------------------------------------
  // On a tall screen the far ends that don't matter (the windsock's end of
  // the deck, most of the marquee, the back of his boat) are left out, so
  // everything else is bigger; the rocket brings them back if it goes there.
  function sceneBox() {
    var s = stage(), tall = H > W * 1.25;
    if (s.scene === "sea") return { x0: -s.deck / 2 - (tall ? 1 : 4), x1: tall ? boatX() + 4.2 : Math.max(s.deck / 2 + 4, boatX() + 6.5), y0: -SEA_DROP - 1.6, y1: 9 };
    if (s.scene === "party") return { x0: tall ? -18 : A.PARTY.marquee[0] - 1.5, x1: A.PARTY.terrace[1] + 1, y0: -2.2, y1: 13.5 };
    return { x0: -20, x1: 17, y0: -2.4, y1: 9 };
  }
  function boatX() { return stage().deck / 2 + 9.5; }
  // The free space: under the HUD, over the touch buttons (or between them
  // on a landscape phone, where they sit in the corners), and over the
  // notice while it's up
  var briefEl = null, countEl = null;
  function margins() {
    var boxes = hudBoxes(), M = { top: 8, bottom: 10, left: 10, right: 10, brief: false };
    boxes.forEach(function (b) { if (!b.pad) M.top = Math.max(M.top, b.bottom + 8); });
    if (touching()) {
      if (W > H * 1.3) {
        boxes.forEach(function (b) {
          if (!b.pad) return;
          if (b.left < W / 2) M.left = Math.max(M.left, b.right + 8); else M.right = Math.max(M.right, W - b.left + 8);
        });
      } else M.bottom = 92;
    }
    briefEl = briefEl || root.querySelector(".kit-brief");
    if (briefEl && briefEl.classList.contains("is-on")) {
      var base = root.getBoundingClientRect(), r = briefEl.getBoundingClientRect();
      if (r.height) { M.bottom = Math.max(M.bottom, base.bottom - r.top + 8); M.brief = true; }
    }
    return M;
  }
  // Where the countdown's stamp is while one is up (it lands high in the middle)
  function countBox() {
    countEl = countEl || root.querySelector(".kit-count");
    var cs = countEl && countEl.firstElementChild;
    return cs ? { left: cs.offsetLeft, right: cs.offsetLeft + cs.offsetWidth, top: cs.offsetTop, bottom: cs.offsetTop + cs.offsetHeight } : null;
  }
  // The stamps land high in the middle, which on a wide screen is where a
  // rocket comes in: each one steps aside, just far enough to leave the rocket
  // and its arrow (or its tag) clear, and keeps off his stream.
  var countWas = null;
  function countAside() {
    var cb = countBox(), el = cb && countEl.firstElementChild;
    if (!cb || el === countWas || !rk) return;
    countWas = el;
    var half = (cb.right - cb.left) / 2 + 10, P = pipTarget(), a = toScreen(rk.x, rk.y + RH), b = toScreen(rk.x, rk.y);
    var room = run.stage === 0 && st.booster === 0 && rk.burned < 0.6 ? 92 : 64, mid = W / 2;
    if (b.y + 50 > cb.top && a.y - 50 < cb.bottom && Math.abs(a.x - mid) < room + half) {
      [a.x + room + half, a.x - room - half].forEach(function (x) {
        if (x - half < 0 || x + half > W || x + half > P.x && x - half < P.x + P.w) return;
        if (mid === W / 2 || Math.abs(x - W / 2) < Math.abs(mid - W / 2)) mid = x;
      });
    }
    countEl.style.paddingLeft = Math.max(0, mid - W / 2) * 2 + "px";
    countEl.style.paddingRight = Math.max(0, W / 2 - mid) * 2 + "px";
  }
  // The camera keeps a box that must be on screen: the landing area and the
  // rocket. It grows at once (the rocket is never off screen) and shrinks
  // smoothly (easing in as it comes down). Zoom and position both come from
  // that box, so the scene always stands on the bottom of the free space.
  //
  // After a crash or a landing it pushes in on the rocket (the big moment,
  // big) and stays there until the next one, or the next screen, is up. It
  // never goes out so far that the scene is a sliver: a rocket still higher
  // than that waits off the top, with its tag at the top of the screen
  // pointing up at it.
  function closeBox() {
    var b = sceneBox(), at = rk.gone && wreck || rk, half = rk.state === "landed" ? 17 : 13;
    return { x0: at.x - half, x1: at.x + half, y0: b.y0, y1: Math.max(b.y1, at.y + RH + 4) };
  }
  // Where a box ends up on screen: its scale, and the middle of the view, so
  // that it stands on the bottom of the free space, in the middle
  function fit(B, M, mt, mb, share, close) {
    var b = sceneBox();
    var aw = Math.max(40, W - M.left - M.right), ah = Math.max(40, H - mt - mb);
    var zMax = Math.min(W, H) / (close ? 26 : 34), zFloor = Math.max(Math.min(W, H) / 300, share * aw / (b.x1 - b.x0));
    var z = clamp(Math.min(aw / (B.x1 - B.x0), ah / (B.y1 - B.y0)), zFloor, Math.max(zMax, zFloor));
    return { z: z, x: (B.x0 + B.x1) / 2 - (M.left + aw / 2 - W / 2) / z, y: B.y0 + (H / 2 - mb) / z };
  }
  // Where the camera is heading after an outcome, so what's written up beside
  // the rocket can go straight to its place and be read standing still
  function settled(x, y) {
    var M = margins(), F = fit(closeBox(), M, M.top, M.bottom, 0.3, true);
    return { x: W / 2 + (x - F.x) * F.z, y: H / 2 - (y - F.y) * F.z, z: F.z };
  }
  function frame(dt) {
    if (!rk) return;
    var b = sceneBox(), M = margins(), at = rk.gone && wreck || rk;
    var close = rk.state !== "lost" && (phase === "wrap" ? shell.state() === "ending" : phase === "beat" && beatT > 0.1);
    var want = close ? closeBox() : { x0: Math.min(b.x0, at.x - 5), x1: Math.max(b.x1, at.x + 5), y0: b.y0, y1: Math.max(b.y1, at.y + RH + 3) };
    var B = cam.box;
    if (!B || cam.snap || !dt) { B = cam.box = { x0: want.x0, x1: want.x1, y0: want.y0, y1: want.y1 }; cam.snap = false; }
    else {
      var k = 1 - Math.exp(-dt * (close ? 2.6 : 2.2));
      B.x0 = Math.min(want.x0, B.x0 + (want.x0 - B.x0) * k);
      B.x1 = Math.max(want.x1, B.x1 + (want.x1 - B.x1) * k);
      B.y1 = Math.max(want.y1, B.y1 + (want.y1 - B.y1) * k);
      B.y0 = want.y0;
    }
    // the free space can move (the notice or the countdown going), so the
    // margins are eased too
    var ease = 1 - Math.exp(-dt * 5);
    var mb = cam.mb == null || !dt ? M.bottom : cam.mb + (M.bottom - cam.mb) * ease;
    var mt = cam.mt == null || !dt ? M.top : cam.mt + (M.top - cam.mt) * ease;
    cam.mb = mb; cam.mt = mt; cam.right = M.right;
    // never so far out that the scene is a sliver: it fills at least 30% of
    // the width (42% while the notice is up, when the rocket hasn't moved yet)
    var share = M.brief ? 0.42 : 0.3;
    cam.share = cam.share == null || !dt ? share : cam.share + (share - cam.share) * ease;
    var F = fit(B, M, mt, mb, cam.share, close);
    cam.z = F.z; cam.x = F.x; cam.y = F.y;
  }
  function toScreen(x, y) { return { x: W / 2 + (x - cam.x) * cam.z, y: H / 2 - (y - cam.y) * cam.z }; }

  // Where the HUD and the buttons sit over the canvas, in CSS pixels
  function hudBoxes() {
    if (hudBox) return hudBox;
    var base = root.getBoundingClientRect();
    hudBox = [];
    Array.prototype.forEach.call(root.querySelectorAll(".kit-hud-tl, .kit-hud-tr, .kit-bar, .kit-pad"), function (el) {
      var r = el.getBoundingClientRect();
      if (r.width) hudBox.push({ left: r.left - base.left, right: r.right - base.left, bottom: r.bottom - base.top, top: r.top - base.top, pad: el.classList.contains("kit-pad") });
    });
    // the HUD not laid out yet (the first frames of a round): measure again next frame
    var found = hudBox;
    if (!found.some(function (b) { return !b.pad; })) hudBox = null;
    return found;
  }

  // ---------------------------------------------------------------------------
  // Drawing
  // ---------------------------------------------------------------------------
  var MAX_PIXELS = 640000;      // a full-window phone at 2x is 1.2 million: too many to fill at 60fps
  function resize(w, h, dpr) {
    var canvas = shell ? shell.canvas : root.querySelector("canvas");
    // a big canvas (a phone gone full-window) draws at a little under 2x
    if (w * h * dpr * dpr > MAX_PIXELS) {
      dpr = Math.max(1, Math.sqrt(MAX_PIXELS / (w * h)));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      dpr = canvas.width / w;
    }
    W = w; H = h; DPR = dpr;
    ctx = canvas.getContext("2d");
    hudBox = null;
    cam.snap = true;
    stars = [];
    for (var i = 0; i < 70; i++) stars.push({ u: Math.random(), v: Math.random(), s: Math.random(), k: Math.random() < 0.12 });
  }

  var jolt = { x: 0, y: 0 };
  function world(c) {
    var sx = jolt.x, sy = jolt.y;
    c.setTransform(DPR * cam.z, 0, 0, DPR * cam.z, DPR * (W / 2 - cam.x * cam.z + sx), DPR * (H / 2 + cam.y * cam.z + sy));
    A.setView(DPR, cam.z);
  }

  function render(dt) {
    if (!ctx || !run) return;
    vis += dt || 0;
    var state = shell.state();
    if (!noticed && (state === "countdown" || state === "playing")) { noticed = true; notice(); }
    if (state === "paused") held = false;
    teachPad(state);
    if (!hudEls) { buildHud(); paintHud(0); }
    if (++hudAge > 60) { hudBox = null; hudAge = 0; }
    frame(dt);
    countAside();
    jolt.x = jolt.y = 0;
    if (shake > 0 && !shell.reduceMotion) { jolt.x = (Math.random() - 0.5) * 7 * shake; jolt.y = (Math.random() - 0.5) * 7 * shake; }
    var c = ctx, s = stage();
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.fillStyle = T.ink;
    c.fillRect(0, 0, W, H);
    drawSky(c);
    world(c);
    if (s.scene === "sea") drawSea(c);
    else if (s.scene === "party") drawParty(c);
    else drawMars(c);
    drawStreaks(c);
    drawPuffs(c, true);
    // his live stream: over the sky, under the rocket, so the rocket is
    // never lost behind it
    var live = state !== "interlude" && state !== "results";
    if (live) { c.setTransform(DPR, 0, 0, DPR, 0, 0); drawPip(c, dt); world(c); }
    drawRocket(c);
    drawWreck(c);
    drawDebris(c);
    drawPuffs(c, false);
    drawFx(c);
    if (s.scene === "sea") drawNearSea(c);
    // screen things: the arrow, the tag, the receipt, the bubbles
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (!live) return;
    var placed = [];
    var rr = rocketRect();
    if (rr) placed.push(rr);
    // a landed rocket: also where it'll be once the camera has closed in, so
    // his bubble goes straight to somewhere clear of it
    if (phase === "beat" && rk && rk.state === "landed") {
      var hi = settled(rk.x, rk.y + RH + 1), lo = settled(rk.x, rk.y - 1);
      placed.push({ x: hi.x - 4 * hi.z, y: hi.y, w: 8 * hi.z, h: lo.y - hi.y });
    }
    if (pip.rect) placed.push({ x: pip.rect.x - 4, y: pip.rect.y - 4, w: pip.rect.w + 8, h: pip.rect.h + 8, solid: true });
    var cb = calloutBox(), go = countBox();
    if (cb) placed.push(cb);
    if (go) placed.push({ x: go.left - 6, y: go.top - 6, w: go.right - go.left + 12, h: go.bottom - go.top + 12, solid: true });
    var arrow = drawHint(c, placed);
    drawTag(c, placed);
    drawReceipt(c, placed);
    bubbles.forEach(function (b) { drawBubble(c, b, placed); });
    if (arrow) arrow();
  }

  // The stamp callout, if one is up, so words keep off it
  var calloutEl = null;
  function calloutBox() {
    calloutEl = calloutEl || root.querySelector(".kit-callouts");
    var s = calloutEl && calloutEl.firstElementChild;
    if (!s) return null;
    var base = root.getBoundingClientRect(), r = s.getBoundingClientRect();
    return { x: r.left - base.left - 6, y: r.top - base.top - 6, w: r.width + 12, h: r.height + 12, solid: true };
  }

  // ---------------------------------------------------------------------------
  // His live stream (the picture-in-picture): a phone in the sky under the
  // HUD, on the side away from where the rocket came in, showing his
  // selfie-cam. Smug while it falls, wincing when the tag goes red, arms up
  // for a landing, pointing at the fire for "Good data.", static and then
  // shouting when the stream drops. On Mars it's fourteen minutes old and
  // reacts to the wrong thing. His bubbles come from it.
  // ---------------------------------------------------------------------------
  function pipTarget() {
    var short = H < 460;
    var w = Math.round(clamp(Math.min(W, H) * (short ? 0.25 : 0.28), 80, 150));
    var h = Math.round(w * (short ? 1.3 : 1.55));
    var x = pip.side < 0 ? 10 : W - w - 10, top = 8;
    hudBoxes().forEach(function (b) {
      if (!b.pad && b.right > x - 8 && b.left < x + w + 8) top = Math.max(top, b.bottom + 10);
    });
    return { x: x, y: top, w: w, h: h };
  }
  function pipPose() {
    if (stage().scene === "mars") return boss.mars;
    if (!boss.air) return "shout";
    if ((phase === "beat" || phase === "wrap") && rk) return rk.state === "landed" ? "cheer" : rk.state === "lost" ? "film" : "point";
    if (st.flee) return "flee";
    if (phase === "fly" && tag && tag.bad && shell.state() === "playing") return "wince";
    return "film";
  }
  function drawPip(c, dt) {
    var to = pipTarget();
    // it slides across between boosters; anywhere else it just sits where it belongs
    if (pip.x == null || !dt || shell.reduceMotion || shell.state() !== "playing") { pip.x = to.x; pip.y = to.y; }
    else { var k = 1 - Math.exp(-dt * 6); pip.x += (to.x - pip.x) * k; pip.y += (to.y - pip.y) * k; }
    var s = stage(), pose = pipPose(), still = shell.reduceMotion;
    var sway = still ? 0 : Math.sin(vis * 1.3) * 1.2 + (pose === "flee" ? Math.sin(vis * 23) * 2.5 : pose === "wince" ? Math.sin(vis * 31) * 0.8 : 0);
    var fire = s.scene === "party" ? st.lit : !!(wreck && !wreck.dust && wreck.t < 3.5);
    A.setView(DPR, 1);
    var scr = A.selfie(c, {
      x: pip.x, y: pip.y, w: to.w, h: to.h, pose: pose, dir: pip.x + to.w / 2 > W / 2 ? -1 : 1,
      scene: s.scene === "mars" ? "earth" : s.scene, fire: fire, t: still ? 0 : vis, sway: sway,
      noise: pip.staticT > 0, seed: still ? 7 : 1 + Math.floor(vis * 24), bands: s.scene === "mars" && !still, talk: still ? null : lipsNow()
    });
    pip.rect = { x: pip.x, y: pip.y, w: to.w, h: to.h, screen: scr };
    // the tag on his screen: Live and the viewers, Off air, or how old it is
    var size = 12;
    c.font = size + "px " + T.display;
    c.textBaseline = "middle";
    c.textAlign = "left";
    if (s.scene === "mars") {
      var l1 = "EARTH:", l2 = "14 MINUTES AGO";
      var mw = Math.max(c.measureText(l1).width, c.measureText(l2).width) + 10;
      A.rrect(c, scr.x + 3, scr.y + 3, mw, 31, 3);
      c.fillStyle = T.paper; c.fill(); c.lineWidth = 1.5; c.strokeStyle = T.ink; c.stroke();
      c.fillStyle = T.ink;
      c.fillText(l1, scr.x + 8, scr.y + 11);
      c.fillText(l2, scr.x + 8, scr.y + 25);
      return;
    }
    var onAir = boss.air;
    var text = onAir ? "LIVE " + boss.viewers.toFixed(1) + "M" : "OFF AIR";
    var tw = c.measureText(text).width + (onAir ? 22 : 12);
    A.rrect(c, scr.x + 3, scr.y + 3, tw, 18, 3);
    c.fillStyle = onAir ? T.red : T.paper; c.fill();
    c.lineWidth = 1.5; c.strokeStyle = T.ink; c.stroke();
    c.fillStyle = onAir ? T.paper : T.ink;
    if (onAir) {
      c.beginPath(); c.arc(scr.x + 11, scr.y + 12, 3, 0, Math.PI * 2);
      if (Math.floor(vis * 2) % 2 || still) c.fill();
    }
    c.fillText(text, scr.x + (onAir ? 18 : 9), scr.y + 13);
  }

  // The night: stars and sparkles that drift a little with the camera
  function drawSky(c) {
    var s = stage();
    stars.forEach(function (p) {
      var x = ((p.u * W - cam.x * cam.z * 0.04) % W + W) % W, y = ((p.v * H * 0.75 + cam.y * cam.z * 0.04) % H + H) % H;
      if (p.k) A.sparkle(c, x, y, 3 + p.s * 3, p.s < 0.3 ? T.accent : T.paper);
      else { c.fillStyle = T.paper; c.globalAlpha = 0.35 + p.s * 0.5; c.fillRect(x, y, 1.6, 1.6); c.globalAlpha = 1; }
    });
    // the moon (an accent one), or on Mars a small sun and a far-off Earth
    var m = moonAt();
    var mx = m.x, my = m.y;
    var r = Math.min(W, H) * (s.scene === "mars" ? 0.03 : 0.045);
    c.save();
    c.translate(mx, my);
    A.setView(DPR, 1);
    A.oval(c, 0, 0, r, r, T.accent, 2, T.ink);
    if (s.scene !== "mars") {
      c.save(); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.clip();
      c.fillStyle = A.dots(c, T.ink, 5); c.beginPath(); c.arc(r * 0.45, r * 0.1, r * 0.9, 0, Math.PI * 2); c.fill();
      c.restore();
    } else {
      A.oval(c, -r * 4.5, r * 2.2, 3.2, 3.2, T.paper);
      A.sparkle(c, -r * 4.5, r * 2.2, 7, T.paper);
    }
    c.restore();
  }

  // the moon (or Mars's sun) keeps to the other side from his stream
  function moonAt() {
    var mars = stage().scene === "mars";
    // (on a tall screen, under his stream instead: that's the side the
    // rocket isn't coming in on)
    if (pip.rect && H > W * 1.3) return { x: pip.x + pip.rect.w * 0.5 - cam.x * cam.z * 0.03, y: pip.y + pip.rect.h + H * 0.09 + cam.y * cam.z * 0.02 };
    var across = pip.rect ? 1 - (pip.x + pip.rect.w / 2) / W : 0.8;
    return { x: W * clamp(across, 0.15, 0.85) - cam.x * cam.z * 0.03, y: H * (mars ? 0.3 : 0.27) + cam.y * cam.z * 0.02 };
  }
  function drawSea(c) {
    var s = stage(), sw = swell(clock);
    var v = view();
    // the far sea, from the horizon down, with a halftone haze along it
    var hy = -(-SEA_DROP + 7);
    c.fillStyle = T.ink;
    c.fillRect(v.x0, hy, v.x1 - v.x0, v.y1 - hy + 2);
    c.fillStyle = A.dots(c, T.paper, 0.9);
    c.fillRect(v.x0, hy, v.x1 - v.x0, 1.4);
    A.ink(c, A.thick(0.1, 1), T.paper);
    c.beginPath(); c.moveTo(v.x0, hy); c.lineTo(v.x1, hy); c.stroke();
    waveRows(c, v, hy + 1.2, -(-SEA_DROP) - 0.6, 5);
    // the boat and him, then the barge
    var bx = boatX();
    var by = seaY(bx, clock);
    c.save();
    c.translate(bx, -by);
    c.rotate(Math.sin(clock * 1.7 + 1) * 0.03 + (seaY(bx + 2, clock) - seaY(bx - 2, clock)) * -0.2);
    A.boat(c, {});
    c.save(); c.translate(2.2, A.BOAT_DECK + 0.1);
    drawBoss(c);
    c.restore();
    c.restore();
    c.save();
    c.translate(0, -sw.y);
    c.rotate(-sw.roll);
    A.barge(c, { w: s.deck, name: s.barge, wind: windAt(clock, 8) * run.mods.windK, t: vis, scorch: st.scorch, cross: crossX() });
    c.restore();
    bargeName(c, s);
  }
  function drawNearSea(c) {
    var v = view();
    waveRows(c, v, -(-SEA_DROP) + 0.4, v.y1, 4, true);
  }
  // rows of little paper waves, following the swell
  function waveRows(c, v, yTop, yBot, rows, near) {
    var s = stage();
    if (near) {
      // the sea in front of the hull
      c.beginPath();
      c.moveTo(v.x0, v.y1 + 2);
      for (var x = v.x0; x <= v.x1 + 2; x += 1.5) c.lineTo(x, -seaY(x, clock));
      c.lineTo(v.x1 + 2, v.y1 + 2);
      c.closePath();
      c.fillStyle = T.ink;
      c.fill();
      A.ink(c, A.thick(0.12, 1.2), T.paper);
      c.beginPath();
      for (var x2 = v.x0; x2 <= v.x1 + 2; x2 += 1.5) { if (x2 === v.x0) c.moveTo(x2, -seaY(x2, clock)); else c.lineTo(x2, -seaY(x2, clock)); }
      c.stroke();
    }
    var w = Math.PI * 2 / s.period;
    for (var i = 0; i < rows; i++) {
      var k = (i + 0.5) / rows;
      var y = yTop + (yBot - yTop) * k;
      // full-strength paper, thinner and sparser further off (never a grey)
      var gap = (near ? 3 : 4) + k * 4, len = (near ? 0.8 : 0.6) + k * 1.4;
      A.ink(c, A.thick(near ? 0.08 + k * 0.08 : 0.04 + k * 0.08, 1), T.paper);
      c.beginPath();
      var off = (i * 1.7 + vis * (0.4 + k)) % gap;
      for (var x3 = Math.floor(v.x0 / gap) * gap - off; x3 < v.x1 + gap; x3 += gap) {
        var bob = s.swell * Math.sin(w * clock + st.swellPhase - x3 * 0.07) * (near ? 1 : 0.4);
        var xx = x3 + (i % 2) * gap * 0.5;
        c.moveTo(xx - len, y - bob);
        c.quadraticCurveTo(xx, y - bob - len * 0.45, xx + len, y - bob);
      }
      c.stroke();
    }
  }
  // The barge's name on its hull, above the waterline, rolling with it: in
  // screen pixels, if it can be 12px
  function bargeName(c, s) {
    var sw = swell(clock), x = -s.deck * 0.2;
    var p = toScreen(x, sw.y + Math.tan(sw.roll) * x - 1.92);
    var size = 1.0 * cam.z;
    if (size < 12) return;
    c.save();
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.translate(p.x, p.y);
    c.rotate(-sw.roll);
    c.font = Math.min(size, 20) + "px " + T.display;
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = T.paper;
    c.fillText(s.barge.toUpperCase(), 0, 0);
    c.restore();
    world(c);
  }

  function drawParty(c) {
    var v = view(), P = A.PARTY;
    // his house, set back behind the lawn: long, low, glass along the front
    var hx0 = -8, hx1 = 20, hy = -9.5;
    c.fillStyle = T.ink;
    c.fillRect(hx0, hy, hx1 - hx0, -hy);
    c.fillStyle = A.dots(c, T.paper, 0.9);
    c.fillRect(hx0, hy, hx1 - hx0, 1.2);
    A.ink(c, A.thick(0.12, 1), T.paper);
    c.strokeRect(hx0, hy, hx1 - hx0, -hy);
    c.strokeRect(hx0 - 1, hy - 0.6, hx1 - hx0 + 2, 0.6);
    for (var wx = hx0 + 1.2; wx < hx1 - 1.5; wx += 3.4) {
      var lit = ((wx * 7) | 0) % 3 === 0;
      c.fillStyle = lit ? T.accent : T.ink;
      c.fillRect(wx, hy + 2.4, 2.6, 4.6);
      c.strokeRect(wx, hy + 2.4, 2.6, 4.6);
    }
    A.lawn(c, v.x0 - 2, v.x1 + 2, v.y1 + 2);
    A.party(c, { t: vis, lit: st.lit, cake: st.cake });
    // him on the terrace with his guests
    var hop = function (i) { return st.flee && !shell.reduceMotion ? -Math.abs(Math.sin(vis * 11 + i * 1.3)) * 0.35 : 0; };
    c.save(); c.translate(st.bossX, -1.4 + hop(9)); drawBoss(c, st.flee ? 1 : -1); c.restore();
    guests.forEach(function (g, i) {
      c.save(); c.translate(g.x, -1.4 + hop(i)); c.scale(0.95, 0.95);
      A.guest(c, { look: g.look, top: g.top, duck: clamp(g.duck, 0, 1), gaze: g.gaze, phone: g.phone && !g.cheer, mood: g.cheer ? "calm" : "cross" });
      c.restore();
    });
    balloons.forEach(function (b) {
      if (b.popped) {
        A.ink(c, A.thick(0.12, 1.2), T.paper);
        c.beginPath();
        for (var i = 0; i < 6; i++) {
          var a = i / 6 * Math.PI * 2, r0 = 0.6 + b.popped * 4, r1 = r0 + 0.8;
          c.moveTo(b.x + Math.cos(a) * r0, -b.y + Math.sin(a) * r0); c.lineTo(b.x + Math.cos(a) * r1, -b.y + Math.sin(a) * r1);
        }
        c.stroke();
      } else A.balloon(c, b.x, -b.y, 1.1, [T.red, T.paper, T.accent][b.c], vis + b.c);
    });
  }

  function drawMars(c) {
    var v = view();
    // far hills: dark, red halftone on black, so the ground in front reads as near
    c.fillStyle = T.ink;
    c.beginPath();
    c.moveTo(v.x0 - 2, -2);
    for (var x = Math.floor(v.x0 / 4) * 4 - 4; x < v.x1 + 4; x += 4) c.lineTo(x, -6 - 3 * Math.abs(Math.sin(x * 0.07 + 1)) - 2 * Math.sin(x * 0.19));
    c.lineTo(v.x1 + 2, -2);
    c.closePath();
    c.fill();
    c.save(); c.clip(); c.fillStyle = A.dots(c, T.red, 0.6); c.fillRect(v.x0 - 2, -16, v.x1 - v.x0 + 4, 16); c.restore();
    A.ink(c, A.thick(0.1, 1), T.red);
    c.beginPath();
    for (var x2 = Math.floor(v.x0 / 4) * 4 - 4; x2 < v.x1 + 4; x2 += 4) {
      var hy2 = -6 - 3 * Math.abs(Math.sin(x2 * 0.07 + 1)) - 2 * Math.sin(x2 * 0.19);
      if (x2 === Math.floor(v.x0 / 4) * 4 - 4) c.moveTo(x2, hy2); else c.lineTo(x2, hy2);
    }
    c.stroke();
    A.mars(c, st.mars, v.x0 - 2, v.x1 + 2, v.y1 + 2);
    A.flag(c, -13, -marsY(st.mars.ground, -13));
    var sy = marsY(st.mars.ground, -16.6);
    A.sign(c, -16.6, -sy, 5.6, 3.4);
    signText(c, -16.6, sy + 2.8 + 1.7, ["Private", "planet"], 5.6, 3.4);
    A.dish(c, 13, -marsY(st.mars.ground, 13), vis);
  }
  // Words on a sign, in screen pixels, if they can be 12px; if not, ink
  // lines where they'd be, so the sign never stands blank
  function signText(c, x, y, lines, w, h) {
    var lh = h / lines.length, n = lines.length;
    c.save();
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.font = "100px " + T.display;
    var widest = 0;
    lines.forEach(function (l) { widest = Math.max(widest, c.measureText(l.toUpperCase()).width / 100); });
    var size = Math.min(lh * 0.8 * cam.z, w * 0.84 * cam.z / widest);
    if (size >= 12) {
      var p = toScreen(x, y);
      c.font = size + "px " + T.display;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = T.ink;
      lines.forEach(function (l, i) { c.fillText(l.toUpperCase(), p.x, p.y + 1 + (i - (n - 1) / 2) * lh * cam.z); });
      c.restore();
      world(c);
      return;
    }
    c.restore();
    world(c);
    var longest = Math.max.apply(null, lines.map(function (l) { return l.length; }));
    A.ink(c, A.thick(0.22, 1.5));
    c.beginPath();
    lines.forEach(function (l, i) {
      var ly = -y + (i - (n - 1) / 2) * lh, half = w * 0.36 * l.length / longest;
      c.moveTo(x - half, ly); c.lineTo(x + half, ly);
    });
    c.stroke();
  }

  function drawBoss(c, face) {
    var f = face || -1;
    var p = boss.pose;
    A.billionaire(c, { pose: p, mood: boss.mood, face: f, gaze: p === "shout" ? 0 : 0.7, soot: false });
  }

  // the part of the world the camera can see, in world units (y down)
  function view() {
    var hw = W / 2 / cam.z, hh = H / 2 / cam.z;
    return { x0: cam.x - hw - 2, x1: cam.x + hw + 2, y0: -cam.y - hh - 2, y1: -cam.y + hh + 2 };
  }

  function drawRocket(c) {
    var r = rk;
    if (!r || r.gone) return;
    c.save();
    c.translate(r.x, -r.y);
    c.rotate(r.a);
    A.rocket(c, { k: RK, legs: r.legs, flame: r.thrust, t: vis, mods: run.mods, squash: r.squash, wreck: r.state !== "fly" && r.state !== "landed" });
    c.restore();
  }

  function drawWreck(c) {
    if (!wreck) return;
    var w = wreck, lw = A.thick(0.14, 1.2);
    c.save();
    c.translate(w.x, -w.y - 1.4);
    c.rotate(w.a + w.tilt);
    c.scale(1, 0.92);
    A.rocket(c, { k: RK * 0.92, legs: 0.3, flame: 0, t: vis, mods: run.mods, wreck: true });
    c.restore();
    if (!w.dust) {
      // the fire along the wreck, dying down
      var n = 5, life = clamp(1 - (w.t - 1.6) / 1.2, 0.25, 1);
      for (var i = 0; i < n; i++) {
        var fx0 = w.x + w.side * (1.6 + i * 2.3);
        A.fire(c, fx0, -w.y - 0.6, (3.2 + Math.sin(vis * 7 + i * 2) * 0.8 + (i === 2 ? 1.6 : 0)) * life * (shell.reduceMotion ? 1 : 1), 1.1 + (i % 2) * 0.4, vis + i, lw);
      }
    }
  }

  function drawDebris(c) {
    var lw = A.thick(0.12, 1.1);
    debris.forEach(function (d) {
      if (d.sunk) return;
      c.save();
      c.translate(d.x, -d.y);
      c.rotate(d.a);
      if (d.what === "nose") {
        c.beginPath(); c.moveTo(0, -1.7); c.quadraticCurveTo(1.2, -0.6, 1.3, 0.6); c.lineTo(-1.3, 0.6); c.quadraticCurveTo(-1.2, -0.6, 0, -1.7); c.closePath();
        c.fillStyle = T.red; c.fill(); A.ink(c, lw); c.stroke();
      } else if (d.what === "fin") {
        c.beginPath(); c.moveTo(-0.8, -1.2); c.lineTo(1.2, 1); c.lineTo(-0.6, 0.5); c.closePath();
        c.fillStyle = T.red; c.fill(); A.ink(c, lw); c.stroke();
      } else {
        A.ink(c, lw * 3); c.beginPath(); c.moveTo(-1.6, 0); c.lineTo(1.6, 0); c.stroke();
        A.ink(c, lw, T.paper); c.stroke();
      }
      c.restore();
    });
  }

  function drawFx(c) {
    var lw = A.thick(0.14, 1.2);
    fx.forEach(function (f) {
      var k = f.t / f.life;
      if (f.kind === "burst") {
        var r = (shell.reduceMotion ? 6 : 2 + 9 * Math.sqrt(k)) * (1 - k * 0.3);
        c.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4;
        A.burst(c, f.x, -f.y, r, 9, f.t, lw);
        c.globalAlpha = 1;
      } else if (f.kind === "drop") {
        A.oval(c, f.x, -f.y, f.r, f.r * 1.3, T.paper, lw * 0.6);
      } else if (f.kind === "ring") {
        c.globalAlpha = 1 - k;
        A.ink(c, lw * (f.big ? 2 : 1), T.paper);
        var rr = f.big ? 2 + Math.sqrt(k) * 16 : 1 + k * 7;
        c.beginPath(); c.ellipse(f.x, -f.y, rr, rr * (f.big ? 0.22 : 0.2) + 0.4, 0, 0, Math.PI * 2); c.stroke();
        c.globalAlpha = 1;
      }
    });
  }

  function drawPuffs(c, back) {
    puffs.forEach(function (p) {
      if (p.back !== back) return;
      var k = p.t / p.life;
      A.puff(c, p.x, -p.y, p.r, 1 - k * k, p.dust ? T.accent : T.paper, p.dust ? T.red : T.accent);
    });
  }

  function drawStreaks(c) {
    if (!streaks.length) return;
    A.ink(c, A.thick(0.1, 1.2), T.paper);
    // full-strength paper dashes that grow and shrink, rather than fading through grey
    streaks.forEach(function (s) {
      var k = s.t / s.life;
      c.beginPath();
      c.moveTo(s.x, -s.y);
      c.lineTo(s.x - s.v * 0.3 * Math.sin(k * Math.PI), -s.y);
      c.stroke();
    });
  }

  // The rocket's box on screen, so words keep off it
  function rocketRect() {
    if (!rk || rk.gone) return null;
    var a = toScreen(rk.x - 3.2, rk.y + RH + 1), b = toScreen(rk.x + 3.2, rk.y - 1);
    return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y, mine: true };
  }

  // Words over the game: never under 12px, and a little bigger on a big screen (an iPad)
  function type(share, most) { var m = Math.min(W, H); return clamp(m * share, 12, Math.max(most, m * 0.023)); }
  // The bottom of whatever HUD is over this stretch of the screen
  function roof(x, half) {
    return hudBoxes().reduce(function (low, b) { return !b.pad && b.right > x - half && b.left < x + half ? Math.max(low, b.bottom) : low; }, 0);
  }
  // Off the top of the screen, or most of it up behind the HUD: its tag waits under there for it
  function offTop() {
    var p = toScreen(rk.x, rk.y + RH * 0.45);
    return p.y < roof(p.x, 2.5 * cam.z) + 4;
  }
  // Most of it behind the countdown's stamp: where to point up at it from,
  // clear of them both (or 0 if it can be seen)
  function behindCount() {
    var cb = countBox();
    if (!cb) return 0;
    var a = toScreen(rk.x - 2, rk.y + RH), b = toScreen(rk.x + 2, rk.y);
    var w = Math.min(b.x, cb.right) - Math.max(a.x, cb.left), h = Math.min(b.y, cb.bottom) - Math.max(a.y, cb.top);
    return w > 0 && h > 0 && w * h > (b.x - a.x) * (b.y - a.y) * 0.4 ? Math.max(b.y, cb.bottom) + 8 : 0;
  }

  // A tag beside the rocket: its speed, or what's wrong. On whichever side
  // keeps it clear of his stream and the arrow. When the rocket is above the
  // top of the screen, it waits at the top with an arrow up and the height.
  function drawTag(c, placed) {
    var state = shell.state();
    if (phase !== "fly" || !rk || rk.state !== "fly" || (state !== "playing" && state !== "countdown")) return;
    var p = toScreen(rk.x, rk.y + RH * 0.5);
    var size = type(0.036, 15);
    c.font = size + "px " + T.display;
    // above the screen, or hidden behind the countdown's stamp
    var above = offTop(), top = cam.mt != null ? cam.mt : 8, behind = !above && behindCount();
    if (behind) { above = true; top = behind; }
    // during the countdown, only the marker for a rocket above the screen
    if (state === "countdown") { if (!above) return; tag = tag || { word: "Speed " + Math.round(-rk.vy), bad: false }; }
    if (!tag) return;
    var text = (above ? Math.round(heightAbove(rk)) + " up, " + (tag.fast ? "too fast" : tag.word) : tag.word).toUpperCase();
    var tw = c.measureText(text).width;
    var w = tw + size * 0.9, h = size * 1.45;
    var x, y;
    if (above) {
      // off the top: the tag waits under the HUD, an arrow pointing up at
      // it, beside anything already there (the arrow, his stream)
      x = clamp(p.x - w / 2, 4, W - w - 4);
      y = top + 18;
      placed.forEach(function (o) {
        if (!o.solid || x + w + 4 < o.x || x > o.x + o.w + 4 || y + h + 4 < o.y || y - 18 > o.y + o.h) return;
        var r = o.x + o.w + 6, l = o.x - w - 6;
        x = clamp(Math.abs(r - x) < Math.abs(l - x) && r + w < W - 4 ? r : l, 4, W - w - 4);
      });
      var ax = clamp(p.x, x + 8, x + w - 8);
      c.beginPath();
      c.moveTo(ax, y - 16); c.lineTo(ax + 8, y - 5); c.lineTo(ax + 3, y - 5); c.lineTo(ax + 3, y); c.lineTo(ax - 3, y); c.lineTo(ax - 3, y - 5); c.lineTo(ax - 8, y - 5); c.closePath();
      c.fillStyle = T.paper; c.fill(); c.lineWidth = 2; c.strokeStyle = T.ink; c.lineJoin = "round"; c.stroke();
    } else {
      var right = p.x + 3.6 * cam.z + 6, left = p.x - 3.6 * cam.z - 6 - w;
      y = clamp(p.y - h / 2, 8, H - h - 8);
      var hud = hudBoxes().map(function (b) { return { x: b.left, y: b.top, w: b.right - b.left, h: b.bottom - b.top, solid: !b.pad }; });
      var crowd = function (xx) {
        var sum = 0;
        xx = clamp(xx, 4, W - w - 4);
        placed.concat(hud).forEach(function (o) {
          if (!o.solid) return;
          var ow = Math.min(xx + w, o.x + o.w) - Math.max(xx, o.x), oh = Math.min(y + h, o.y + o.h) - Math.max(y, o.y);
          if (ow > 0 && oh > 0) sum += ow * oh;
        });
        return sum;
      };
      var first = p.x > W * 0.62 ? left : right, second = first === right ? left : right;
      x = clamp(crowd(second) < crowd(first) ? second : first, 4, W - w - 4);
      if (y < roof(x + w / 2, w / 2)) y = roof(x + w / 2, w / 2) + 4;
    }
    A.rrect(c, x, y, w, h, 4);
    c.fillStyle = tag.bad ? T.red : T.paper;
    c.fill();
    c.lineWidth = 2; c.strokeStyle = T.ink; c.stroke();
    c.fillStyle = tag.bad ? T.paper : T.ink;
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(text, x + w / 2, y + h / 2 + 1);
    placed.push({ x: x, y: y, w: w, h: h, solid: true, mine: true });
  }

  // The bobbing arrow at the one thing to deal with (DESIGN.md, section 10).
  // Drawn last, but placed first, so the tag and the bubbles keep off it.
  // Over the rocket's nose, or, when the HUD is in the way up there or the
  // rocket is off the top, under its engine (or its tag) and pointing up.
  function drawHint(c, placed) {
    if (!hint || shell.state() !== "playing") return null;
    var p, fromBelow = null, k = type(0.036, 14) / 14;
    if (hint.at === "rocket") {
      if (!rk || rk.gone) return null;
      p = toScreen(rk.x, rk.y + RH + 1.5);
      if (offTop()) fromBelow = cam.mt + 18 + type(0.036, 15) * 1.45 + 14;
      // (and once it's under there, it stays there, clear of the flame)
      else if (rk.low || p.y - 52 * k < roof(p.x, 60 * k)) { rk.low = true; fromBelow = toScreen(rk.x, rk.y - 1 - 6 * rk.thrust).y + 6; }
    }
    else if (hint.at === "cross") {
      var u = under(crossX(), clock);
      p = toScreen(crossX(), u.y + 1.2);
    } else if (hint.at === "sock") {
      var sw = swell(clock);
      p = toScreen(-stage().deck / 2 + 1.8, sw.y + 6.6);
    }
    if (!p) return null;
    var bob = shell.reduceMotion ? 0 : -Math.abs(Math.sin(vis * 4)) * 5;
    k = Math.max(1, k);
    var half = Math.max(40, hint.word.length * 4.2) * k, x = clamp(p.x, half, W - half);
    if (fromBelow != null) {
      placed.push({ x: x - half - 6, y: fromBelow - 4, w: half * 2 + 12, h: 50 * k, solid: true, mine: true });
      return function () { A.arrow(c, x, fromBelow - bob, hint.word, k, true); };
    }
    var y = Math.max(44 * k, p.y - 4);
    placed.push({ x: x - half - 6, y: y - 46 * k, w: half * 2 + 12, h: 50 * k, solid: true, mine: true });
    return function () { A.arrow(c, x, y + bob, hint.word, k); };
  }

  // A speech bubble, drawn in screen pixels so it stays readable on a phone.
  // His come from his stream (beside it, or under it); the guests' from
  // over their heads. Two short lines at most.
  function drawBubble(c, b, placed) {
    var fromPip = b.who === "boss" || b.who === "earth";
    var P = pip.rect, ax, ay;
    if (fromPip) { if (!P) return; }
    else if (b.who === "guest" && b.g) { var g = toScreen(b.g.x, 1.4 + 6.4); ax = g.x; ay = g.y; }
    else return;
    var size = type(0.04, N.flags.clip ? 18 : 16);
    c.font = size + "px " + T.display;
    var words = b.text.toUpperCase().split(" "), lines = [""];
    var maxChars = W < 420 ? 22 : 24;
    words.forEach(function (w) {
      var line = lines[lines.length - 1] ? lines[lines.length - 1] + " " + w : w;
      if (line.length > maxChars && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = line;
    });
    var tw = 0;
    lines.forEach(function (l) { tw = Math.max(tw, c.measureText(l).width); });
    var pad = size * 0.5, lh = size * 1.02;
    var bw = tw + pad * 2, bh = lines.length * lh + pad * 1.3;
    var boxes = hudBoxes();
    function topAt(x) {
      var t = 6;
      boxes.forEach(function (r) { if (!r.pad && x < r.right + 4 && x + bw > r.left - 4) t = Math.max(t, r.bottom + 4); });
      return t;
    }
    function overlap(x, y) {
      var sum = 0;
      placed.forEach(function (o) {
        var w = Math.min(x + bw + 4, o.x + o.w + 4) - Math.max(x, o.x), h = Math.min(y + bh + 4, o.y + o.h + 4) - Math.max(y, o.y);
        // (the rocket, its tag and the arrow are what's being played: never covered)
        if (w > 0 && h > 0) sum += w * h + (o.mine ? bw * bh : 0);
      });
      return sum;
    }
    var spots = [];
    if (fromPip) {
      // beside his stream, level with his mouth, the tail to the frame; or under it
      var onLeft = P.x + P.w / 2 < W / 2, inner = onLeft ? 1 : -1, mouth = P.y + P.h * 0.68;
      var sx = inner > 0 ? P.x + P.w + 12 : P.x - 12 - bw, ex = inner > 0 ? P.x + P.w + 1 : P.x - 1;
      spots.push({ x: sx, y: mouth - bh * 0.6, tail: { dir: inner > 0 ? "left" : "right", x: ex, y: mouth } });
      spots.push({ x: sx, y: P.y + 2, tail: { dir: inner > 0 ? "left" : "right", x: ex, y: mouth } });
      spots.push({ x: sx, y: mouth + 6, tail: { dir: inner > 0 ? "left" : "right", x: ex, y: mouth } });
      spots.push({ x: onLeft ? P.x : P.x + P.w - bw, y: P.y + P.h + 12, tail: { dir: "up", x: P.x + P.w * 0.5, y: P.y + P.h + 1 } });
    } else {
      var want = { x: ax - bw / 2, y: ay - bh - 12 };
      [want, { x: want.x - bw * 0.6, y: want.y }, { x: want.x + bw * 0.6, y: want.y }, { x: want.x, y: want.y - bh - 8 }].forEach(function (s) {
        spots.push({ x: s.x, y: s.y, tail: { dir: "down", x: ax, y: ay } });
      });
      placed.forEach(function (o) {
        spots.push({ x: want.x, y: o.y - bh - 6, tail: { dir: "down", x: ax, y: ay } });
      });
    }
    var best = null, first = spots[0];
    spots.forEach(function (s, i) {
      var x = clamp(s.x, 4, W - bw - 4);
      var y = clamp(s.y, topAt(x), H - bh - 4), over = overlap(x, y);
      var cost = over * 50 + Math.abs(x - first.x) + Math.abs(y - first.y) * 1.2 + i * 6;
      // his stays where it was put, so it can be read, unless something really gets in its way
      if (fromPip && b.spot === i && over < bw * bh * 0.15) cost = -1;
      if (!best || cost < best.cost) best = { x: x, y: y, cost: cost, tail: s.tail, spot: i };
    });
    b.spot = best.spot;
    var bx = best.x, by = best.y, tail = best.tail;
    placed.push({ x: bx, y: by, w: bw, h: bh, solid: true });
    var pop = shell.reduceMotion ? 1 : clamp(b.t * 8, 0, 1);
    c.globalAlpha = Math.min(pop, clamp((b.life - b.t) * 3, 0, 1));
    var r = Math.min(8, bh / 2);
    // the tail only where it can reach: a side tail needs the bubble beside
    // the frame, a down tail needs the speaker below it
    if (tail.dir === "down" && !(by + bh < tail.y - 4)) tail = null;
    else if (tail.dir === "left" && bx < tail.x + 4) tail = null;
    else if (tail.dir === "right" && bx + bw > tail.x - 4) tail = null;
    else if (tail.dir === "up" && by < tail.y + 4) tail = null;
    c.beginPath();
    c.moveTo(bx + r, by);
    if (tail && tail.dir === "up") {
      var t1 = clamp(tail.x, bx + r + 7, bx + bw - r - 7);
      c.lineTo(t1 - 6, by); c.lineTo(clamp(tail.x, t1 - 8, t1 + 8), Math.max(tail.y, by - size * 0.9)); c.lineTo(t1 + 6, by);
    }
    c.arcTo(bx + bw, by, bx + bw, by + bh, r);
    if (tail && tail.dir === "right") {
      var t2 = clamp(tail.y, by + r + 6, by + bh - r - 6);
      c.lineTo(bx + bw, t2 - 6); c.lineTo(Math.min(tail.x, bx + bw + size), clamp(tail.y, t2 - 8, t2 + 8)); c.lineTo(bx + bw, t2 + 6);
    }
    c.arcTo(bx + bw, by + bh, bx, by + bh, r);
    if (tail && tail.dir === "down") {
      var t3 = clamp(tail.x, bx + 12, bx + bw - 12);
      c.lineTo(t3 + 6, by + bh); c.lineTo(clamp(tail.x, t3 - 8, t3 + 8), Math.min(tail.y - 2, by + bh + size * 0.9)); c.lineTo(t3 - 5, by + bh);
    }
    c.arcTo(bx, by + bh, bx, by, r);
    if (tail && tail.dir === "left") {
      var t4 = clamp(tail.y, by + r + 6, by + bh - r - 6);
      c.lineTo(bx, t4 + 6); c.lineTo(Math.max(tail.x, bx - size), clamp(tail.y, t4 - 8, t4 + 8)); c.lineTo(bx, t4 - 6);
    }
    c.arcTo(bx, by, bx + bw, by, r);
    c.closePath();
    c.fillStyle = T.paper;
    c.fill();
    c.lineWidth = 2.2;
    c.lineJoin = "round";
    c.strokeStyle = T.ink;
    c.stroke();
    if (b.offair) {
      // off air: a red rule along the top, so it's clearly not for the stream
      c.fillStyle = T.red;
      c.fillRect(bx + 3, by + 2, bw - 6, 3);
    }
    c.fillStyle = T.ink;
    c.textAlign = "center";
    c.textBaseline = "top";
    lines.forEach(function (l, i) { c.fillText(l, bx + bw / 2, by + pad * 0.75 + i * lh + (b.offair ? 2 : 0)); });
    c.globalAlpha = 1;
  }

  // The paper receipt beside the rocket: what a landing paid, or what a crash
  // broke. It goes straight to where the camera is closing in, on the side
  // away from his stream, clear of the stamp, and stands still to be read.
  function drawReceipt(c, placed) {
    var R = receipt, k = R && R.t;
    if (!R || k < 0 || k > R.life || !rk) return;
    var size = type(0.034, 14);
    var rows = R.rows.map(function (row) {
      var v = row[1];
      return [row[0].toUpperCase(), typeof v === "number" ? (v < 0 ? "-" + fmt(-v) : (row[2] || "") + fmt(v)) : String(v).toUpperCase(), row[3]];
    });
    var total = R.total.toUpperCase();
    c.font = size + "px " + T.display;
    var wl = 0, wn = c.measureText(total).width;
    rows.concat([["TOTAL", ""]]).forEach(function (row) { wl = Math.max(wl, c.measureText(row[0]).width); wn = Math.max(wn, c.measureText(row[1]).width); });
    var lh = size * 1.25;
    var w = Math.max(size * 8.6, wl + wn + size * 2), h = (rows.length + 1) * lh + size * 0.9;
    if (!R.at || R.at.W !== W || R.at.H !== H) {
      var x0 = rk.onX != null ? rk.onX : wreck ? wreck.x : rk.x, p = settled(x0, under(x0, clock).y + RH * 0.75);
      var gap = (rk.state === "crash" || rk.state === "dent" ? 1.5 : 4.8) * p.z + 8;
      var x = clamp(pip.side > 0 ? p.x - gap - w : p.x + gap, 4, W - w - 4), y = clamp(p.y - h / 2 - 8, 8, H - h - 8);
      var sb = stampBox();
      if (sb && x < sb.right + 8 && x + w > sb.left - 8 && y < sb.bottom + 10 && y + h > sb.top - 10) y = sb.bottom + 10;
      R.at = { x: x, y: y, W: W, H: H };
    }
    var rx = R.at.x, ry = R.at.y;
    c.globalAlpha = clamp(k * 6, 0, 1) * clamp((R.life - k) * 3, 0, 1);
    A.rrect(c, rx, ry, w, h, 3);
    c.fillStyle = T.paper; c.fill();
    c.lineWidth = 2; c.strokeStyle = T.ink; c.stroke();
    c.fillStyle = T.accent; c.fillRect(rx + 1, ry + 1, w - 2, 4);
    c.textBaseline = "middle";
    function line(l, v, yy, bad) {
      c.fillStyle = bad ? T.red : T.ink;
      c.textAlign = "left"; c.fillText(l, rx + size * 0.6, yy);
      c.fillStyle = T.ink;
      c.textAlign = "right"; c.fillText(v, rx + w - size * 0.6, yy);
    }
    rows.forEach(function (row, i) { line(row[0], row[1], ry + size * 0.7 + lh * (i + 0.5), row[2]); });
    var foot = ry + size * 0.7 + lh * rows.length;
    c.fillStyle = T.ink; c.fillRect(rx + size * 0.5, foot + 1, w - size, 1.5);
    line("TOTAL", total, foot + lh * 0.6);
    c.globalAlpha = 1;
    placed.push({ x: rx, y: ry, w: w, h: h });
  }
  // Where the stamp callout comes to rest, whatever its animation is doing
  function stampBox() {
    var el = root.querySelector(".kit-callouts .stamp-label"), row = el && el.offsetParent;
    if (!row) return null;
    var x = row.offsetLeft + el.offsetLeft, y = row.offsetTop + el.offsetTop;
    return { left: x, right: x + el.offsetWidth, top: y, bottom: y + el.offsetHeight };
  }

  // The stage's notice goes up with the countdown and comes down soon after Go
  function notice() {
    var s = stage(), title = "Stage " + (run.stage + 1) + ": " + s.name;
    var go = 250 + 3 * (shell.reduceMotion ? 650 : 700);
    if (N.flags.clip) { shell.brief({ title: title, ms: go }); return; }
    var how = touching() ? "touch" : lastMode;
    var text = {
      barge: how === "touch" ? "Hold Thrust to slow down. Touch down at speed 6 or less, upright, on the cross. To move sideways, lean with the arrows, then thrust."
           : how === "mouse" ? "Hold the mouse button to slow down. Touch down at speed 6 or less, upright, on the cross. Point where you want it to go, and thrust to get there."
           : "Hold Up or Space to slow down. Touch down at speed 6 or less, upright, on the cross. To move sideways, lean with left and right, then thrust.",
      weather: "Wind, stronger higher up. The streaks and the windsock show which way. Lean into it. A smaller barge.",
      swell: "The deck rides the waves. Land as it sinks, not as it rises. Smaller again.",
      party: "His own lawn. Land on the cross, not the marquee or the pool. Balloons give you a shove.",
      mars: "A third of the gravity and no air to slow you, coming in sideways. Worth double. Nobody is watching."
    }[s.id];
    shell.brief({ title: title, text: text, ms: go + 1100 });
  }

  // ---------------------------------------------------------------------------
  // The mouse: held down anywhere on the open screen fires the engine
  // ---------------------------------------------------------------------------
  root.addEventListener("pointerdown", function (e) {
    var s = shell && shell.state();
    // pressing start with a mouse: the first notice talks about the mouse
    if (e.pointerType === "mouse" && s === "title") lastMode = "mouse";
    if (s !== "playing" && s !== "countdown") return;
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    if (e.target && e.target.closest && e.target.closest(".kit-panel, .kit-bar, .kit-pad, button, a")) return;
    held = true;
    heldId = e.pointerId;
    lastMode = "mouse";
  });
  function letGo(e) { if (e.pointerId === heldId) { held = false; heldId = null; } }
  window.addEventListener("pointerup", letGo);
  window.addEventListener("pointercancel", letGo);
  window.addEventListener("blur", function () { held = false; heldId = null; });

  // ---------------------------------------------------------------------------
  // Start it up
  // ---------------------------------------------------------------------------
  shell = N.createGame({
    root: root,
    slug: "scrubbed",
    title: "Scrubbed",
    stamp: "Good data",
    tilt: -6,
    note: "Eight rockets. A barge that keeps getting smaller.",
    hints: {
      keys: "Up, W or Space to thrust. Left and right, or A and D, to lean. Or point where it should go and hold the mouse button to thrust. P to pause.",
      touch: "Hold Thrust. Lean with the arrows."
    },
    againLabel: "Fly again",
    aim: true,
    keys: {
      up: ["ArrowUp", "KeyW", "Space"], down: ["ArrowDown", "KeyS"], left: ["ArrowLeft", "KeyA"], right: ["ArrowRight", "KeyD"],
      action: []
    },
    pad: { up: [0, 7, 5] },
    daily: true,
    fullOnTouch: true,
    countIn: true,      // back from a pause: 3, 2, 1, Go, not straight into a landing
    pitch: "Land a billionaire's reusable rocket on a barge. He'll call it a success either way.",
    touch: [
      { key: "left", label: "Lean left", icon: "left", side: "left" },
      { key: "right", label: "Lean right", icon: "right", side: "left" },
      { key: "up", label: "Thrust", icon: "Thrust", side: "right" }
    ],
    reset: reset,
    update: function (dt, input) { update(dt, input); },
    render: function (dt) { render(dt); },
    resize: resize
  });
  T = shell.tokens;
  A.init(T);

  // The canvas font may arrive after the first frame
  if (document.fonts && document.fonts.load) document.fonts.load("12px " + T.display);

  if (DEBUG) {
    window.__scrubbed = {
      state: function () { return shell.state(); },
      run: function () { return run; },
      mouth: function () { return { left: wordsLeft(), next: mouth.next && mouth.next.t, lips: lipsNow() }; },
      talk: function () { return bubbles.map(function (b) { return { who: b.who, text: b.text, offair: b.offair, t: b.t }; }); },
      view: function () {
        if (!rk || !run) return null;
        var u = under(rk.x, clock), cu = under(crossX(), clock), m = run.mods, s = stage();
        var sp = toScreen(rk.x, rk.y + RH * 0.5);
        return {
          phase: phase, stage: run.stage, booster: st.booster, clock: clock,
          x: rk.x, y: rk.y, vx: rk.vx, vy: rk.vy, a: rk.a, fuel: rk.fuel, cap: rk.cap, legs: rk.legs, state: rk.state,
          h: rk.y - u.y, hCross: rk.y - cu.y, surfVy: cu.vy, surfAngle: cu.angle, cross: crossX(),
          g: s.g, drag: s.drag, push: THRUST * m.thrust, turn: TURN * m.turn, wind: windAt(clock, rk.y - u.y) * m.windK,
          safeVy: SAFE_VY * m.safeVy, safeTilt: SAFE_TILT * m.safeTilt, scene: s.scene, deck: s.deck || 18,
          screen: { x: sp.x, y: sp.y, w: W, h: H }, cam: { x: cam.x, z: cam.z }, tag: tag && tag.word, score: run.score, landed: run.landed, flown: run.flown,
          flight: run.flight, pip: pip.rect && { x: pip.rect.x, y: pip.rect.y, w: pip.rect.w, h: pip.rect.h, side: pip.side }
        };
      }
    };
  }
})();
