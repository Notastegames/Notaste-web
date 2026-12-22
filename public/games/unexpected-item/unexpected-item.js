// Unexpected Item: a self-checkout, and a timing game.
//
// THE JOKE. Shops replaced the staff with machines, and the machines think
// you're stealing. Till 4 (Bev calls it Dennis) is the comedian: it accuses
// you, apologises, and accuses you again. You, the shopper, are never the
// joke; you're just trying to buy some beans. The one assistant, Bev, covers
// every till in the shop. She walks over slowly and swipes her card without
// looking.
//
// THE CORE LOOP. Your shopping rides along the belt towards the scanner.
// 1. Scan (Space, the Scan button, a click or a tap) as each barcode crosses
//    the red line. Red brackets mark a barcode while it can be scanned. Dead
//    centre is a perfect scan. Too early or too late is a mistimed scan: a
//    rude beep, and the machine gets more suspicious. Anything that gets past
//    the scanner drops down the chute and comes round again.
// 2. The scanned item jumps into your hand. Bag it (B, the Bag button, or a
//    click on the bag). One item at a time: you can't scan the next until
//    this one's in the bag.
// 3. Every time something goes in the bag, the scale wobbles and settles. It
//    says Wait, then OK. Touch the bag while it says Wait and there is an
//    UNEXPECTED ITEM IN THE BAGGING AREA. The till freezes, its light goes
//    on, and Bev sets off. You can fix it yourself with the ritual everyone
//    knows: lift the bag, put it back, each time the scale says OK. Rush the
//    ritual and it accuses you again. Or just wait for Bev.
// One rule for the bag, everywhere: never touch it while the scale says Wait.
//
// THE FALSE ALARM. The machine accuses people who have done nothing wrong.
// In the basket it always does, once, after the second thing has gone in
// and the scale has said OK: the calm moment to learn the ritual. After
// that it's down to its suspicion. Every time the scale says OK it may
// decide there's an unexpected item anyway, and the more suspicious it is,
// the likelier that is. Every accusation stops the till until it's fixed,
// breaks your streak and costs the shop's clean record bonus (the basket's
// false alarm is the machine's own mistake and doesn't count against you).
//
// SUSPICION. The till's face is a meter (and five lights under the screen
// spell it out). From the trolley on, mistimed scans, things going round again and wrong fruit
// make it suspicious, and it doesn't forget quickly; perfect scans calm it
// down. Calm (no more than one light), it never accuses you. When it fills,
// it accuses you on the spot. On Christmas Eve it gets more nervous by the
// second, so only perfect scans keep it in hand.
//
// THE STAGES. Four shops, each a fresh day with its own closing time. The
// clock starts when the belt does, and the belt waits for the notice to go.
// 1. A basket. Six things. Learn to scan and bag, and meet the accusation.
// 2. A trolley. Ten things. Adds loose fruit: no barcode, so the belt stops
//    and the till asks ("Lime, lemon, lime or lime."). Pick the matching
//    picture (1 to 4, the arrows and Space, or a tap) before it guesses.
//    Its guesses are always wrong.
// 3. The big shop. Thirteen things, and a narrower red line. Adds age checks
//    (cooking wine, scissors, a large candle): they need Bev's approval. Scan
//    them and carry on; you can't pay until she's been, so the earlier you
//    scan them the better. Heavy things (rice, bleach) take the scale longer.
// 4. Christmas Eve. Fifteen things on a fast belt, a narrow red line, and the
//    shop shuts early. Adds a machine on edge. The queue behind you has
//    opinions. A turkey.
// Between shops you pick one way of shopping from three (shell.interlude).
// Each helps and costs, and none of them wins for everyone: a loyalty card
// scores more, but the machine starts every shop suspicious of you; waving
// at the camera calms it, for fewer points; holding it very still widens the
// red line but speeds up the belt; and so on.
//
// CLEAR IN THE FIRST SECONDS. Two moves, each with one name everywhere (the
// notice, the pointer, the title's hint, How to play): "Scan on the line"
// and "Bag on OK". The basket's notice says the goal, the moves and the cost
// in three sentences. Then the pointer (a dashed ring and a word) teaches in
// play, one thing at a time: "Scan on the line" round the first barcode,
// "Bag on OK" round the scale, the shop's clock ("Pay before 0:00") once
// that first thing's in the bag, "Bag all 6" round the items, the ritual
// when the machine first accuses you, and from the trolley the suspicion
// lights ("Five lit: accused") the first time one comes on. A meter's ring
// never flashes up between two moves. A mistake brings its ring back next
// time, three times a round at most. Every scan, bag and fruit says right or
// wrong at once, where you're looking: a green tick or a red cross on the
// thing, the screen's edge flashing for anything perfect or wrong, and what
// it did written under it ("Early. Suspicious", "Round again. Suspicious",
// "Bagged on Wait"). Every
// accusation says why, by the scale. Green and red mean right and wrong (and
// OK and Wait) and nothing else: the shopping is white own-brand packs with
// one small print each, the bag's print is a leaf, and the look-up's frame
// for the arrow keys is ink, and only there for keys or a pad. The basket is
// for finding your feet: nothing in it makes the machine suspicious, so the
// only accusations are its false alarm and bagging on Wait.
//
// TODAY'S RUN. Everyone gets the same shopping in the same order, the same
// fruit pictures in the same places and the same ways of shopping offered
// (planRun). Each shop deals from its own seeded streams, so nothing a player
// does, like letting an item go round again, changes what the next shop
// deals. What the machine and Bev say is left to chance.
//
// WHO TALKS WHEN. Dennis, Bev and the queue take turns: one voice at a time,
// and people finish. Every line is recorded (voice/<who>-<the line>.mp3), so a
// new or reworded one needs its recording in the same change. See "Speech".
//
// THE SCREEN. A round fills a touch screen. A tall one comes in closer, with
// Dennis talking over his own head and Bev beside her, under his mouth, so
// nobody's words cover his face. See layout() and anchor().
//
// SCORING. Each item scanned: 100, plus 200 for a perfect scan, plus a streak
// bonus for perfect scans in a row (15 for each one before it, up to 300;
// anything less than perfect, a miss, something going round again, wrong
// fruit or an accusation starts it again, and it carries from shop to shop).
// Bagging: 10. Fruit picked right: 150, plus up to 100 for being quick. Each
// shop paid for: 20 a second left on the clock, and 500 for a clean record
// (nobody accused you). If the shop shuts before you've paid, the run is over.
//
// THE LADDER (DESIGN.md, section 6). Approved: every shop paid for, at least
// 17,500 points, and accused no more than once (the basket's false alarm).
// Pending review: every shop paid for. Not approved: a later shop shut on
// you. Rejected: the basket beat you.
//
// Built on the shared kit (/games/kit/kit.js): the intro, the screens,
// controls, sound and saving. sprites.js draws the shopping and the people.
(function () {
  "use strict";

  var N = window.Notaste;
  var S = window.UnexpectedSprites;
  var root = document.getElementById("game-root");
  if (!N || !S || !root) return;

  var params = new URLSearchParams(window.location.search);
  var AUTOPILOT = N.flags.autopilot;   // ?autopilot or ?clip: the computer does the big shop
  var DEBUG = params.has("debug");
  var FIRST = DEBUG ? Math.max(0, Math.min(3, (parseInt(params.get("stage"), 10) || 1) - 1)) : 0;

  // ---------------------------------------------------------------------------
  // Tuning. The world is 100 units across the screen's shorter side.
  // ---------------------------------------------------------------------------
  // A barcode still counts this far either side of the red line, by shop: a
  // generous line for the basket and the trolley, about 0.15s either side
  // of it for the big shop and Christmas Eve.
  var LINE_TOL = [0.75, 0.75, 0.05, 0.3];
  var PERFECT = 1.15;         // ...and this close to its centre is a perfect scan
  var SETTLE = 0.8;           // seconds the scale takes to settle after something goes in
  var HEAVY = 2.3;            // heavy things take this many times longer
  var RITUAL_SETTLE = 0.55;   // lifting the bag or putting it back
  var HOP = 0.26;             // scanner to hand
  var DROP = 0.2;             // hand to bag
  var SCAN_LOCK = 0.35;       // after a mistimed scan, so mashing doesn't work
  var BELT_WAIT = 2.6;        // the belt starts this long after Go...
  var BELT_AFTER = 0.7;       // ...and never sooner than this after the notice has gone
  var SUS_MISS = 12, SUS_ROUND = 8, SUS_WRONG = 24, SUS_GUESS = 16;
  var SUS_DRAIN = 0.5;        // a second, in the first three shops: it doesn't forget quickly
  var SUS_EDGE = 1.6;         // a second, up, on Christmas Eve
  var SUS_PERFECT = 8;        // down, for a perfect scan
  var SUS_GOOD = 2;           // up, for one that wasn't: it saw you fumble
  var SUS_AFTER = 25;         // where it's left after an accusation is sorted
  var PERFECT_PTS = 200;      // on top of 100 for any scan
  var STREAK_PTS = 15, STREAK_CAP = 20;   // a perfect scan in a row: 15 more for each before it, up to 20
  var ALARM_FROM = 20;        // suspicion over this, and the scale saying OK may set it off...
  var ALARM_MAX = 0.65;       // ...this likely when it's full
  var FIRST_ALARM = 2;        // the basket's false alarm comes after this many things are bagged
  var TIME_BONUS = 20, CLEAN_BONUS = 500;
  var K = 1.25;               // the shopping is drawn this much bigger than sprites.js draws it
  var APPROVED = 17500;

  // What goes in which trolley. No real brands anywhere.
  var POOLS = {
    basket: ["beans", "milk", "bread", "eggs", "tea", "jam", "loo", "cheese"],
    trolley: ["beans", "milk", "bread", "eggs", "tea", "jam", "loo", "cheese", "cereal", "washing", "pasta", "crisps", "catfood", "biscuits"],
    big: ["cereal", "washing", "pasta", "crisps", "catfood", "biscuits", "milk", "bread", "loo", "baguette", "tea", "beans", "eggs"],
    xmas: ["pies", "wrap", "choc", "tape", "baguette", "milk", "cheese", "biscuits", "crisps", "pies", "choc"]
  };

  // Loose fruit, in sets of four lookalikes, and how the till asks. The joke
  // pictures (the bitten apple, the stone) are only ever wrong answers: what
  // you put on the scale is always something a shop would sell you.
  var SETS = {
    lime: { q: "Lime, lemon, lime or lime.", opts: ["lime", "lemon", "limeLeaf", "limeSad"] },
    onion: { q: "Onion, onion, shallot or onion.", opts: ["onion", "redOnion", "shallot", "garlic"] },
    apple: { q: "Apple, apple, apple or tomato.", opts: ["apple", "greenApple", "bittenApple", "tomato"], joke: "bittenApple" },
    potato: { q: "Potato, potato, potato or stone.", opts: ["potato", "sweetPotato", "newPotatoes", "stone"], joke: "stone" },
    banana: { q: "Banana, banana, banana or banana.", opts: ["banana", "greenBanana", "bananas", "plantain"] },
    sprout: { q: "Sprout, sprout, sprout or small cabbage.", opts: ["sprout", "cabbage", "sproutNervous", "sprouts"] }
  };

  // time: seconds from the belt starting to the shop shutting
  var STAGES = [
    { name: "A basket", count: 6, belt: 10.5, gap: [15, 25], time: 40, walk: 4, pool: "basket",
      sets: [], fruit: 0, age: [], heavy: [],
      brief: "Pay for it all before the shop shuts. Scan on the line, then bag on OK. Bag on Wait and the till locks.",
      clear: "One basket. The machine has opened a file on you.",
      hello: "Scan your first item. I'm watching." },
    { name: "A trolley", count: 10, belt: 12.5, gap: [12, 22], time: 52, walk: 5, pool: "trolley",
      sets: ["lime", "onion", "apple", "potato", "banana"], fruit: 3, age: [], heavy: [],
      brief: "Loose fruit has no barcode: pick its picture before the till guesses. Mistakes now light its suspicion. The more lights, the likelier it accuses you.",
      clear: "Every {fruit} accounted for. The machine has kept a note about the {fruit}.",
      hello: "Hello again. I remember you." },
    { name: "The big shop", count: 13, belt: 14.5, gap: [10, 20], time: 62, walk: 6, pool: "big",
      sets: ["lime", "onion", "apple", "potato", "banana"], fruit: 2, age: ["wine", "scissors", "candle"], heavy: ["rice", "bleach"],
      brief: "Scissors, candles and cooking wine need Bev's approval: scan them and carry on, you can't pay until she's been. The red line is narrower now.",
      clear: "The candle has been approved. Nobody looked at the candle.",
      hello: "Welcome back. Your file is open." },
    { name: "Christmas Eve", count: 15, belt: 16, gap: [9, 18], time: 40, walk: 7, pool: "xmas", edge: true, xmas: true,
      sets: ["sprout", "potato", "apple"], fruit: 2, age: ["crackers", "candle"], heavy: ["turkey"],
      brief: "The machine is on edge: its suspicion rises on its own, and only perfect scans calm it down. The shop shuts early.",
      clear: "",
      hello: "Merry Christmas. Scan it slowly." }
  ];

  // Ways of shopping, picked between stages. Something good, something bad,
  // and none of them the best for everyone.
  var CHOICES = [
    { id: "bags", label: "Bring your own bags", detail: "The scale settles twice as fast, even when you're accused. Everything you put in looks a bit suspicious.",
      apply: function (m) { m.settle *= 0.5; m.bagSus += 2; } },
    { id: "card", label: "Use a loyalty card", detail: "Every item scores a tenth more. It knows who you are, so it starts every shop suspicious.",
      apply: function (m) { m.points *= 1.1; m.susStart = 45; } },
    { id: "bev", label: "Make eye contact with Bev", detail: "Bev comes over twice as fast. Then she has a chat.",
      apply: function (m) { m.walk *= 0.45; m.chat += 1.6; } },
    { id: "glasses", label: "Wear your reading glasses", detail: "The machine waits twice as long before guessing your fruit. The belt runs a bit faster.",
      apply: function (m) { m.lookup *= 2; m.belt *= 1.1; } },
    { id: "mean", label: "Scan like you mean it", detail: "Perfect scans score a third more. Anything less than perfect looks very suspicious.",
      apply: function (m) { m.perfect *= 4 / 3; m.goodSus += 6; } },
    { id: "quiet", label: "Come back when it's quieter", detail: "Fifteen more seconds before the shop shuts, though they don't score. Bev's on her break, so she takes longer.",
      apply: function (m) { m.time += 15; m.walk *= 1.4; } },
    { id: "wave", label: "Wave at the camera", detail: "Suspicion wears off three times as fast. Every item scores a tenth less.",
      apply: function (m) { m.drain *= 3; m.points *= 0.9; } },
    { id: "still", label: "Hold it very still", detail: "Barcodes scan a little way off the red line, but perfect is still perfect. The belt runs faster.",
      apply: function (m) { m.tol += 0.8; m.belt *= 1.12; } },
    { id: "staffed", label: "Ask for a staffed till", detail: "There isn't one. Nothing happens. It costs nothing.",
      apply: function () {} }
  ];

  // ---------------------------------------------------------------------------
  // What they say. The machine accuses, apologises, accuses again. Bev has
  // seen it all. Nobody is the joke but the machine (DESIGN.md, section 2).
  // ---------------------------------------------------------------------------
  var SAY = {
    scanned: ["Thank you.", "Noted.", "Item accepted. You are pending.", "Good. Suspiciously good.", "Beep. That's me being polite."],
    streak: ["Five in a row. What are you hiding.", "Very smooth. Too smooth."],
    streak12: ["Nobody scans like that. Nobody honest.", "Twelve in a row. I'm calling someone."],
    early: ["Too early. It wasn't there yet.", "Early. You scanned the belt.", "Early. Keen, aren't you.", "Too early. What's the rush."],
    late: ["Too late. It'll come round again.", "Late. That one's gone past.", "Late. I watched it go.", "Late. We both saw that."],
    missed: ["I didn't see a barcode.", "That was the belt.", "Please scan the item, not the air.", "Scanning nothing is suspicious.", "Was that a barcode. No."],
    fruitMiss: ["Fruit and veg have no barcode. Wait.", "No barcode on that. Hold on."],
    holding: ["Place the item in the bagging area.", "Bag that one first.", "One thing at a time. I'm watching both."],
    round: ["That one's going round again.", "Have you scanned your item.", "It'll be back. They always come back."],
    accuse: "Unexpected item in the bagging area.",
    accuseWatch: ["I've seen enough. Unexpected item.", "I've been watching. Unexpected item."],
    // you touched the bag while the scale said Wait
    accuseBag: ["I said wait. Unexpected item.", "Not yet. Unexpected item.", "Too soon. Unexpected item."],
    lift: "Remove the item from the bagging area.",
    back: "Replace the item in the bagging area.",
    again: ["Unexpected item in the bagging area.", "No. Unexpected item. Again.", "Still unexpected."],
    sorry: ["Sorry. Item: expected.", "My mistake. I'll remember it.", "Apologies. It won't happen again. It will.", "That was my fault. Don't tell Bev."],
    coming: ["Assistance is on its way.", "Assistance is on its way. Slowly.", "Help is coming. Eventually."],
    arrive: ["She's here. You're in trouble.", "Bev. Search them."],
    // (candle2 is the second candle of the day)
    age: { wine: "Cooking wine. For cooking, is it.", scissors: "Scissors. Approval needed.", candle: "A large candle. Why so large.",
           crackers: "Crackers. They go bang.", candle2: "Another candle. I'm making a list." },
    right: ["{name}. If you say so.", "{name}. I'll allow it.", "{name}. I was going to say that."],
    wrong: ["Noted. Charged as {wrong}.", "{name}. If you insist."],
    guessed: ["I've gone with {wrong}."],
    heavy: ["Heavy item. Please wait.", "Heavy item. Please wait. Longer."],
    turkey: "Turkey detected. Please wait.",
    high: ["I'm watching you.", "Smile. You're on camera.", "I've seen this before.", "Hmm."],
    bagFirst: "Bag your item first. I'm good at waiting.",
    waitApproval: "Bev's on her way. Probably.",
    tenLeft: "Ten seconds. Then I lock you in.",
    paid: ["Paid. You may go. I'll be watching.", "Payment accepted. I counted it twice.", "Thank you. Goodbye. I know your face."],
    // the end of the run: this, one last accusation, and this
    thanks: "Thank you for shopping. Take your receipt.",
    receipt: "Sorry. That was your receipt.",
    shut: "We're closed. You're staying."
  };
  var BEV = {
    // why she came, said about the machine, never about you
    bag: ["Dennis needs his OK. He's like that.", "He wants the OK first. Every time."],
    watch: ["Dennis has been staring at you. He does that.", "He's been on edge all day, Dennis."],
    freeze: ["It does that.", "Not again, Dennis.", "Behave, Dennis.", "It's done that all day.",
             "Dennis thinks everyone's a thief. Even me.", "I've got nine of these. Dennis is the worst."],
    approve: ["Approved. Didn't look.", "You look over twenty-five. Or under. Either way.", "Approved. I've seen your face. It's fine."],
    // and when she knows what it was
    what: { scissors: "It's scissors, Dennis. Calm down.", candle: "It's a candle, Dennis. It's not a weapon. Probably.",
            wine: "It's for cooking, Dennis. It says so.", crackers: "They're crackers, Dennis. They barely bang.",
            candle2: "It's a candle, Dennis. It's Christmas." },
    both: ["Two for one. Lovely.", "While I'm here. Approved. Sorted."],
    never: ["Never mind, then.", "Fixed it yourself. Lovely.", "Don't call me if it's fixed."],
    chat: ["Busy today. It's always busy today.", "I used to be on the tills. The real ones.",
           "They're getting eight more of these. Just me, though."],
    xmas: ["Merry Christmas. Don't touch the bag.", "Dennis gets like this at Christmas."]
  };
  // wait: while you're shopping. stuck: while the till is. {veg} is something
  // loose on your belt today ("a sprout", "an apple")
  var QUEUE = {
    wait: ["Any time today.", "It's {veg}, not a bomb.", "Scan it, you lemon.", "I've got a turkey in the car.",
           "Merry Christmas. Hurry up.", "Get a move on, melon."],
    stuck: ["It did that to me. Twice.", "Behave, Dennis.", "Is there a staffed till. No. Course not.",
            "Lift the bag. Everyone knows. Lift the bag."]
  };

  var RANKS = [
    { line: "The machine has no further questions. It's thinking of some." },
    { line: "Everything's paid for. The machine has kept your picture, for training purposes." },
    { line: "The shop shut with you still in it. Bev turned the lights off on her way out." },
    { line: "The machine has kept your shopping. It says it's evidence." }
  ];

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  var shell = null, T = null, ctx = null;
  var W = 1, H = 1, DPR = 1, U = 1, WW = 100, WH = 100;
  var L = {};                                    // the layout, in world units
  // Today's run gives everyone the same shopping. The run's seeded random
  // (shell.random) is drawn from once, at the start, to give each shop four
  // streams of its own: its shopping list, the gaps between things on the
  // belt, the order of the fruit pictures, and the ways of shopping offered
  // after it. Nothing a player does draws from them out of turn, so an item
  // going round again, a slow look-up or a different choice can't change
  // what comes down the belt in the next shop.
  var plan = [], streams = null;
  function planRun(random) {
    function seed() { return Math.floor(random() * 4294967296) | 0; }
    plan = STAGES.map(function () {
      return { list: N.seeded(seed()), gap: N.seeded(seed()), look: N.seeded(seed()), offer: N.seeded(seed()) };
    });
  }
  var run = null;                                // the whole run's tallies
  var mods = null;                               // the ways of shopping picked so far
  var stage = 0, phase = "play", clock = 0, timeLeft = 0, beltWait = 0, beltPos = 0;
  var pending = [], belt = [], falls = [], drops = [], hand = null;
  var bag = null, scale = null, frozen = null, look = null, bev = null, queue = [];
  var sus = 0, susCalled = false, streak = 0, scanLock = 0, bagGrace = 0, approvals = 0, approvalNames = [];
  var st = null;                                 // this stage's tallies
  var bubbles = [], floats = [], fx = [];
  var talk = { t: 0, who: "", what: null, from: 0, until: 0 }, turns = [], nagged = -9;   // who has the floor, who's next, and when it last passed a remark
  var prev = {}, taps = [], tiles = [], auto = null;
  var learned = freshLearned();
  var verdict = null, marks = [];                // right or wrong: the screen's edge, and ticks and crosses
  var ringWord = "";                             // ?debug: what the pointer says this frame
  var told = {}, ptag = null, tagQ = [];          // the meter rings, once a run
  var shake = 0, sorryT = 0, blinkT = 3, flashT = 0, clearT = 0, shutter = 0;
  var encore = 0;                                // the last accusation, after the last shop's paid for: 1 while it's made, 2 once it's sorry
  var hudEls = null, back = null, front = null, noticed = false;
  var noticeEnd = 0;                             // when this shop's notice lifts (performance.now), so the belt can wait
  var lastMode = "";                             // keys, mouse, touch or pad: the hints say the right thing
  var boxes = null, boxAge = 0;
  var wraps = {};                                // how each bubble's words fall into lines, for this screen
  var dlog = [];                                 // ?debug: what each shop dealt out, to check today's run

  // What the pointer still needs to teach. A mistake brings a ring back for
  // the next go, up to three times a round for each move.
  function freshLearned() { return { scan: 0, bag: 0, ritual: false, redoScan: false, redoBag: false, againScan: 0, againBag: 0 }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function fmt(n) { return Math.round(n).toLocaleString("en-GB"); }
  function rpick(list, r) { return list[Math.floor(r() * list.length)]; }
  function shuffle(list, r) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1)), t = list[i];
      list[i] = list[j]; list[j] = t;
    }
    return list;
  }
  function now() { return window.performance ? window.performance.now() : Date.now(); }
  function touching() { return root.classList.contains("kit-touching"); }
  function info() { return STAGES[stage]; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3); }

  // ---------------------------------------------------------------------------
  // Layout: where everything sits for this screen shape. A round fills a
  // phone or an iPad; it's 4:3 on a desktop page, 4:5 in the clip frame, and
  // square on a phone's page if you leave the full window. The scene is built
  // round the red line.
  // ---------------------------------------------------------------------------
  function layout() {
    // a tall screen's extra height: most of it goes above the belt, less of
    // it the taller the screen gets
    var extra = Math.max(0, WH - 100), tall = Math.max(0, extra - 48);
    var oy = extra * 0.7 - tall * 0.2;
    var phone = window.matchMedia && window.matchMedia("(max-width: 39.99rem)").matches;
    var coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    var barPx = N.flags.clip ? 0 : phone ? 40 : 46;   // the pause, sound and fullscreen buttons
    L.top = barPx / U + 0.8;
    // the top of the belt and the counter: higher on touch screens, where
    // the buttons take the bottom corners
    L.belt = (coarse && !N.flags.clip ? 62 : 66) + oy;
    L.floor = WH - 3;
    L.compact = coarse && !N.flags.clip;
    L.sx = WW / 2 + 3 + L.near * 3;      // the red line
    L.kx = L.sx - 14;                    // the till
    L.beltEnd = L.sx + 6;
    L.chute = L.beltEnd + 2.4;
    L.counter = L.beltEnd + 5;
    L.bagX = L.sx + 27 - L.near * 4;
    L.bagW = 19;
    L.bagH = 15;
    L.handY = L.belt - 16.5;             // the bottom of whatever's in your hand
    L.scrB = L.belt - 21;
    // a taller screen when there's room (the clip frame, a phone)
    L.scrT = Math.max(L.top + 7, L.scrB - 26 - Math.min(extra * 0.6, 12 + tall * 0.2));
    L.narrow = W < 520;
    // On a tall phone there's room over Dennis's head for what he says, in
    // bigger words than would fit beside him (the clip frame has no buttons
    // along the top, but its numbers are still up there)
    var over = (N.flags.clip ? 56 / U : L.top) + 20.5;
    L.over = L.narrow && L.scrB - over >= 27;
    if (L.over) L.scrT = Math.max(L.scrT, over);
    L.kTop = L.scrT - 2.4;
    L.kW = 36;
    L.reader = { x: L.kx - L.kW / 2 + 2.2, y: L.belt - 12 };
    L.tmin = 12 / U;                     // 12px, the smallest canvas text, in world units
    L.roundSign = L.tmin <= 2.6;         // room for the "Round again" sign by the chute
    // the basket (or trolley) stands on the floor, left of the till; on a
    // touch screen it's clear of the Bag button, or between the two buttons if
    // there's the height for it under the card machine
    var left = Math.max(14, L.sx - 53);
    L.basketX = !L.compact || (left - 15) * U > 88 ? left : L.floor - L.belt >= 40 ? WW / 2 : 0;
    // Bev, and the Christmas queue, come a little smaller on a narrow screen,
    // so nobody stands half off the edge of it
    L.bevK = L.narrow ? 0.85 : 1;
    L.bevX = L.reader.x - 13 * L.bevK;
    L.bevOff = -16;
    L.lineTop = L.belt - 20;
    // Dennis talks from the speaker on his right (or over his head, above).
    // On a narrow screen his bubble starts at the edge of his screen, so two
    // lines are enough.
    L.dennis = L.over ? { x: L.kx, y: L.kTop - 3.8 }
      : { x: L.narrow ? L.kx + L.kW / 2 - 2.6 : L.kx + L.kW / 2 + 0.5, y: L.scrT + 5 };
    // the face's size (as drawScreen draws it), and how far into the screen a
    // long line's bubble may come on a very small screen without covering it
    var sh = L.scrB - L.scrT, strip = Math.max(Math.min(5.2, sh * 0.22), L.tmin + 1);
    L.faceR = Math.min((L.kW - 6) * 0.47, (sh - strip) * 0.55);
    // On a tall screen Bev's words go beside her, under his mouth (his face is
    // a bit higher, to fit them in): over her head they'd be over his face
    L.chin = L.near > 0.5 || N.flags.clip;
    L.faceY = L.scrT + (sh - strip) * (L.chin ? 0.44 : 0.48);
    L.mouthB = L.faceY + L.faceR * 0.7 + 0.4;
    L.bevSays = (L.mouthB + L.scrB - strip) / 2;
    L.dennisIn = L.kx + L.faceR * 0.85 + 1.2;
  }

  // where each of the Christmas queue stands, and how big
  function queueSpot(i) {
    if (L.narrow) return { x: 6.5 - L.near + i * (9.5 - L.near), y: L.belt - 3 - i * 1.6, k: 0.62 - i * 0.05 };
    return { x: L.bevX - 7 - i * 14, y: L.belt + 1 - i * 1.4, k: 0.82 - i * 0.06 };
  }

  // ---------------------------------------------------------------------------
  // The run and its stages
  // ---------------------------------------------------------------------------
  function freshMods() {
    return { settle: 1, bagSus: 0, points: 1, susStart: 0, walk: 1, chat: 0, lookup: 1, belt: 1,
             perfect: 1, goodSus: 0, time: 0, drain: 1, tol: 0 };
  }

  function reset(sh) {
    shell = sh;
    T = sh.tokens;
    planRun(sh.random);
    dlog = [];
    run = { score: 0, scanned: 0, perfect: 0, accused: 0, falseAlarms: 0, round: 0, fruitRight: 0, fruit: 0, approved: 0,
            shops: 0, taken: [], daily: sh.daily, roundCalled: false, heavyCalled: false, candles: 0 };
    mods = freshMods();
    learned = freshLearned();
    told = {}; tagQ = [];
    auto = { cool: 0, think: 0, guessed: false, wrong: false };
    streak = 0;
    nagged = -9;
    hush();
    stage = FIRST;
    startStage();
    if (!hudEls) buildHud();
    paintHud();
  }

  // the first loose thing dealt in this shop, for the queue to be rude about
  var VEG = { sprout: "a sprout", potato: "a potato", apple: "an apple", lime: "a lime", onion: "an onion", banana: "a banana" };

  function startStage() {
    var s = info();
    phase = "play";
    clock = 0;
    timeLeft = s.time + mods.time;
    beltWait = BELT_WAIT;
    belt = []; falls = []; drops = []; hand = null; frozen = null; look = null;
    streams = plan[stage];
    pending = shoppingList(stage);
    if (DEBUG) dlog.push("stage " + (stage + 1) + ": " + pending.map(function (p) { return p.fruit ? p.answer : p.id; }).join(" "));
    bag = { items: [], up: 0, lift: 0 };
    scale = { t: 0, total: 1, kind: "bag", justOk: false };
    bev = { state: "off", x: L.bevOff, phase: 0, t: 0, reach: 0 };
    // Christmas Eve starts nervous; a loyalty card means it knows who you are
    sus = Math.max(stage === 3 ? 25 : 0, mods.susStart);
    susCalled = false;
    scanLock = 0; approvals = 0; approvalNames = [];
    var firstVeg = pending.filter(function (p) { return p.fruit; })[0];
    st = { dealt: pending.slice(), accused: 0, fault: 0, done: 0, perfect: 0, score: 0, heavySaid: false, tenSaid: false, turkeySaid: false,
           tutor: stage !== 0, alarmIn: 0, veg: firstVeg ? VEG[firstVeg.fruit] : "a turkey" };
    bubbles = []; turns = []; floats = []; fx = []; marks = []; verdict = null; ptag = null;
    queue = s.xmas ? [{ hat: "santa", coat: T.red }, { hat: "bobble", coat: T.paper, tache: true }] : [];
    shutter = 0; clearT = 0; encore = 0; sorryT = 0;
    loadStage();
    noticed = false;
    noticeEnd = 0;
    // the first couple of things are already on the belt, waiting, the first
    // one's barcode close to the red line so the first scan comes soon after
    // the notice (the first thing always has one)
    var x = L.sx - 24;
    for (var i = 0; i < 2 && pending.length; i++) {
      var it = makeItem(pending.shift());
      it.x = i === 0 && it.bar ? L.sx - 16 - it.bar.off : x - it.w / 2;
      it.gap = gapNext();
      belt.push(it);
      x = it.x - it.w / 2 - it.gap;
    }
    back = null;
    front = null;
  }

  function gapNext() {
    var g = info().gap;
    return g[0] + streams.gap() * (g[1] - g[0]);
  }

  // Everything for this shop, in the order it comes down the belt, drawn
  // from the shop's own stream (in today's run, the same for everyone).
  function shoppingList(si) {
    var s = STAGES[si], r = streams.list;
    var list = [];
    s.age.forEach(function (id) { list.push({ id: id }); });
    s.heavy.forEach(function (id) { list.push({ id: id }); });
    shuffle(s.sets.slice(), r).slice(0, s.fruit).forEach(function (set) {
      var real = SETS[set].opts.filter(function (o) { return o !== SETS[set].joke; });
      list.push({ fruit: set, answer: rpick(real, r) });
    });
    var pool = shuffle(POOLS[s.pool].slice(), r);
    for (var i = 0; list.length < s.count; i++) list.push({ id: pool[i % pool.length] });
    shuffle(list, r);
    // age checks come early, in the first half (Bev needs a head start)
    var n = list.length;
    function aged(spec) { return !!(spec.id && S.ITEMS[spec.id].age); }
    function special(spec) { return !!spec.fruit || aged(spec); }
    function swap(a, b) { var t = list[a]; list[a] = list[b]; list[b] = t; }
    var early = list.filter(aged);
    list = list.filter(function (spec) { return !aged(spec); });
    early.forEach(function (spec) { list.splice(1 + Math.floor(r() * Math.floor(n * 0.45)), 0, spec); });
    // the first thing is always plain, so the first scan is just a scan
    if (special(list[0])) {
      for (var q = 1; q < n; q++) if (!special(list[q])) { swap(0, q); break; }
    }
    // the trolley's first fruit turns up third, while the notice is still fresh
    if (si === 1) {
      for (var f = 0; f < n; f++) if (list[f].fruit) { if (f > 2) swap(2, f); break; }
    }
    return list;
  }

  function makeItem(spec) {
    if (spec.fruit) {
      return { spec: spec, id: "fruit:" + spec.answer, fruit: spec.fruit, answer: spec.answer,
               name: S.FRUIT[spec.answer].name, w: 10.4 * K, h: 10 * K, bar: null, x: 0 };
    }
    var d = S.ITEMS[spec.id];
    return { spec: spec, id: spec.id, name: d.name, w: d.w * K, h: d.h * K, age: !!d.age, heavy: !!d.heavy,
             bar: { off: (-d.w / 2 + d.bar.x * d.w) * K, half: d.bar.w / 2 * K, y: d.bar.y * K }, x: 0 };
  }

  // ---------------------------------------------------------------------------
  // Speech: one voice at a time, and people finish (DESIGN.md, Unexpected
  // Item, "Who talks when"). A remark is only made if nobody's talking. What
  // has to be said waits its turn, a couple of seconds at most, and isn't said
  // if it's no longer true. Three things cut anybody off: the alarm, the
  // shutters, and you answering the till's question before it's read out all
  // four. A line has the floor for as long as its recording, or, with no
  // recording or the sound off, for as long as it takes to read, so a bubble
  // is never whipped away either.
  // ---------------------------------------------------------------------------
  var WAIT = 2.2;                 // the longest a line waits for its turn, in seconds
  function talking() { return Math.max(0, talk.until - talk.t); }      // for how much longer
  // nobody's talking, or about to, and nobody has been for secs
  function quiet(secs) { return !turns.length && talk.t - talk.until >= (secs || 0); }
  // is somebody saying this, or waiting to
  function saying(what) {
    return (talking() > 0 && talk.what === what) || turns.some(function (n) { return n.what === what; });
  }

  // what, everywhere: the words, or a list to deal them from
  function utter(who, what) {
    var text = (typeof what === "string" ? what : deal(what)).replace("{veg}", st.veg);
    var takes = voice(who, text);
    talk.who = who; talk.what = what; talk.from = talk.t;
    talk.until = talk.t + takes + 0.15;       // and a breath
    bubbles = bubbles.filter(function (b) { return b.who !== who; });
    if (bubbles.length >= 3) bubbles.shift();
    bubbles.push({ who: who, text: text, t: 0, life: Math.max(1.8 + text.length * 0.045, takes + 0.4) });
  }
  // A remark, if nobody's talking (and nobody has been for gap seconds).
  // True if it was made.
  function remark(who, what, gap) {
    if (!quiet(gap)) return false;
    utter(who, what);
    return true;
  }
  // What it thinks of your scanning: once every few seconds, not every time
  function nag(what) {
    if (talk.t - nagged > 3.5 && remark("dennis", what)) nagged = talk.t;
  }
  // Something that has to be said: now, or as soon as they've finished, if
  // that's within wait seconds and still() says it's still true
  function say(who, what, wait, still) {
    if (quiet()) utter(who, what);
    else turns.push({ who: who, what: what, at: 0, by: talk.t + (wait || WAIT), still: still });
  }
  // The alarm goes, and whoever's talking stops. What the till has to say
  // about it comes after seconds later, so the alarm doesn't drown it.
  function cutIn(what, after) {
    hush();
    turns.push({ who: "dennis", what: what, at: talk.t + after, by: Infinity });
    takeTurns();
  }
  // whoever's talking stops, mid-word...
  function cutOff() {
    if (talking()) snd.hush();
    talk.until = Math.min(talk.until, talk.t);
    bubbles.forEach(function (b) { if (b.who === talk.who) b.life = Math.min(b.life, b.t + 0.25); });
  }
  // ...and nobody else gets their turn either
  function hush() { cutOff(); turns = []; }
  function takeTurns() {
    while (turns.length && !talking() && turns[0].at <= talk.t) {
      var n = turns.shift();
      if (talk.t <= n.by && (!n.still || n.still())) utter(n.who, n.what);
    }
  }

  // Lines come off a shuffled pile, a pile to a list, so nobody repeats one
  // until the rest have been heard, or says the same thing twice running
  var piles = [];
  function deal(list) {
    var p = piles.filter(function (x) { return x.list === list; })[0];
    if (!p) piles.push(p = { list: list, left: [], last: null });
    if (!p.left.length) {
      p.left = shuffle(list.slice(), Math.random);
      if (p.left.length > 1 && p.left[p.left.length - 1] === p.last) p.left.unshift(p.left.pop());
    }
    return (p.last = p.left.pop());
  }
  function fill(line, o) {
    return line.replace("{name}", o.name || "").replace("{wrong}", (o.wrong || "").toLowerCase());
  }

  // ---------------------------------------------------------------------------
  // Sound, all made in code (DESIGN.md, section 9). The scanner's beep and the
  // alarm are the stars. (Voices are below: recorded, not made in code.)
  // ---------------------------------------------------------------------------
  var snd = N.sound;
  var sfx = {
    beep: function () { snd.tone(1870, 0.1, { type: "square", vol: 0.07 }); },
    perfect: function () { snd.tone(1870, 0.08, { type: "square", vol: 0.07 }); snd.tone(2490, 0.1, { type: "square", vol: 0.05, delay: 0.08 }); },
    error: function () { snd.tone(210, 0.13, { type: "square", vol: 0.08 }); snd.tone(150, 0.2, { type: "square", vol: 0.08, delay: 0.12 }); },
    refuse: function () { snd.tone(330, 0.12, { type: "triangle", vol: 0.06 }); snd.tone(262, 0.14, { type: "triangle", vol: 0.06, delay: 0.1 }); },
    rustle: function () { snd.noise(0.18, { type: "bandpass", freq: 2600, q: 0.6, vol: 0.14 }); snd.tone(110, 0.09, { type: "sine", vol: 0.12 }); },
    thud: function () { snd.tone(80, 0.2, { type: "sine", slide: 50, vol: 0.2 }); snd.noise(0.12, { freq: 400, vol: 0.12 }); },
    ok: function () { snd.tone(990, 0.05, { type: "square", vol: 0.025 }); },
    alarm: function () {
      for (var i = 0; i < 4; i++) snd.tone(i % 2 ? 660 : 880, 0.16, { type: "square", vol: 0.065, delay: i * 0.18 });
    },
    nag: function () { snd.tone(880, 0.08, { type: "square", vol: 0.03 }); },
    swipe: function () {
      snd.noise(0.16, { type: "highpass", freq: 3200, vol: 0.12 });
      snd.tone(1320, 0.09, { type: "triangle", vol: 0.06, delay: 0.2 });
      snd.tone(1760, 0.16, { type: "triangle", vol: 0.06, delay: 0.3 });
    },
    lift: function () { snd.tone(300, 0.12, { type: "triangle", slide: 520, vol: 0.05 }); snd.noise(0.1, { type: "bandpass", freq: 2200, vol: 0.08 }); },
    lower: function () { snd.tone(520, 0.12, { type: "triangle", slide: 300, vol: 0.05 }); snd.noise(0.1, { type: "bandpass", freq: 2200, vol: 0.08 }); },
    pick: function () { snd.tone(1200, 0.04, { vol: 0.04 }); },
    right: function () { snd.tone(1568, 0.08, { type: "square", vol: 0.06 }); snd.tone(2093, 0.12, { type: "square", vol: 0.05, delay: 0.08 }); },
    wrong: function () { snd.tone(300, 0.3, { type: "sawtooth", slide: 140, vol: 0.06 }); },
    guess: function () { snd.tone(523, 0.12, { type: "square", vol: 0.05 }); snd.tone(392, 0.12, { type: "square", vol: 0.05, delay: 0.13 }); snd.tone(262, 0.3, { type: "square", vol: 0.05, delay: 0.26 }); },
    step: function () { snd.tone(95, 0.05, { type: "sine", vol: 0.06 }); },
    motor: function () { snd.tone(70, 0.5, { type: "sawtooth", slide: 110, vol: 0.04 }); },
    fall: function () { snd.tone(700, 0.3, { type: "triangle", slide: 200, vol: 0.04 }); },
    paid: function () {
      for (var i = 0; i < 7; i++) snd.noise(0.03, { type: "bandpass", freq: 3000, vol: 0.06, delay: i * 0.05 });
      snd.tone(1568, 0.35, { type: "triangle", vol: 0.07, delay: 0.4 });
      snd.tone(2093, 0.5, { type: "triangle", vol: 0.06, delay: 0.52 });
    },
    shutter: function () { snd.noise(1, { freq: 300, vol: 0.18 }); snd.tone(90, 0.9, { type: "sawtooth", slide: 50, vol: 0.06 }); }
  };

  // Recorded voices (DESIGN.md, section 9): everything Dennis, Bev and the
  // queue can say. They're fetched in the order a round needs them, and what
  // only one shop needs (its fruit, the queue) waits for that shop. A new or
  // reworded line needs its recording too, or the page asks for a file that
  // isn't there. One that hasn't arrived yet is blips.
  var VOICE_DIR = ((document.currentScript && document.currentScript.src) || "/games/unexpected-item/unexpected-item.js").replace(/unexpected-item\.js(\?.*)?$/, "voice/");
  function flat(v) { return typeof v === "string" ? [v] : Array.isArray(v) ? [].concat.apply([], v.map(flat)) : v ? flat(Object.keys(v).map(function (k) { return v[k]; })) : []; }
  function fixed(v) { return flat(v).filter(function (t) { return t.indexOf("{") < 0; }); }
  (function () {
    var hello = STAGES.map(function (s) { return s.hello; });
    snd.cast(VOICE_DIR, { dennis: fixed([hello[0], SAY.accuse, SAY.back, SAY.lift, SAY.sorry, SAY.early, SAY.late, SAY.accuseBag, SAY.paid]), bev: fixed([BEV.never, BEV.freeze]) });
    snd.cast(VOICE_DIR, { dennis: fixed([hello, SAY]), bev: fixed(BEV) });
  })();
  // everything the till might say about a kind of fruit: the question, and
  // what it makes of your answer (the right one, any wrong one, or its guess)
  function fruitLines(kind, answer) {
    var out = [SETS[kind].q];
    SETS[kind].opts.forEach(function (o) {
      var name = { name: S.FRUIT[o].name, wrong: S.FRUIT[o].name };
      (o === answer ? SAY.right : SAY.wrong.concat(SAY.guessed)).forEach(function (l) { out.push(fill(l, name)); });
    });
    return out;
  }
  function loadStage() {
    st.dealt.forEach(function (p) { if (p.fruit) snd.cast(VOICE_DIR, { dennis: fruitLines(p.fruit, p.answer) }); });
    if (queue.length) {
      var said = flat(QUEUE).map(function (t) { return t.replace("{veg}", st.veg); });
      snd.cast(VOICE_DIR, { q0: said, q1: said });
    }
  }

  // How far open the mouth of whoever's talking is, 24 times a second: from
  // the recording itself, or a syllable at a time to go with the blips
  var LIPS = 24, lips = [];
  function moveLips(id, syl) {
    var buf = snd.line(id), top = 0;
    lips = [];
    if (!buf || !buf.getChannelData) { while (syl-- > 0) lips.push(0.9, 0.1); return; }
    var d = buf.getChannelData(0), n = Math.floor(buf.sampleRate / LIPS);
    for (var i = 0; i + n <= d.length; i += n) {
      for (var sum = 0, j = i; j < i + n; j += 6) sum += d[j] * d[j];
      lips.push(Math.sqrt(sum));
      top = Math.max(top, lips[lips.length - 1]);
    }
    lips = lips.map(function (v) { return clamp(v / top * 1.5 - 0.12, 0, 1); });
  }
  function mouth(who) {
    if (talk.who !== who || !talking()) return 0;
    return shell.reduceMotion ? 0.5 : lips[Math.floor((talk.t - talk.from) * LIPS)] || 0;
  }

  // Out loud: the recording, or a blip a syllable, with a bit of a tune.
  // Returns how long it takes, or, with no recording to play, how long it
  // takes to read.
  function voice(who, text) {
    var syl = Math.min(16, (text.match(/[aeiouy]+/gi) || []).length);
    var takes = snd.speak(who, text, { vol: who === "dennis" ? 0.8 : 0.9 });
    moveLips(who + "-" + snd.slug(text), syl);
    if (takes) return takes;
    var base = who === "dennis" ? 440 : who === "bev" ? 196 : 262;
    var type = who === "dennis" ? "square" : who === "bev" ? "triangle" : "sawtooth";
    var gap = who === "bev" ? 0.1 : 0.075;
    var vol = who === "dennis" ? 0.026 : 0.035;
    for (var i = 0; i < syl; i++) {
      var f = base * (1 + 0.12 * Math.sin(i * 1.7 + text.length) + (i === syl - 1 ? -0.12 : 0));
      snd.tone(f, gap * 0.8, { type: type, vol: vol, delay: i * gap });
    }
    return 0.7 + text.length * 0.03;
  }

  // ---------------------------------------------------------------------------
  // Playing: input
  // ---------------------------------------------------------------------------
  function edge(name, now) {
    var e = now && !prev[name];
    prev[name] = now;
    return e;
  }

  function readInput(input) {
    var p = { scan: edge("action", input.action), bag: edge("bag", input.bag), pick: -1,
              left: edge("left", input.left), right: edge("right", input.right), mode: input.mode };
    ["one", "two", "three", "four"].forEach(function (k, i) { if (edge(k, input[k])) p.pick = i; });
    // taps and clicks on the screen: a fruit picture, the bag, or anywhere to scan
    while (taps.length) {
      var t = taps.shift();
      if (look) {
        for (var i = 0; i < tiles.length; i++) {
          var r = tiles[i];
          if (t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h) p.pick = i;
        }
        continue;
      }
      var wx = t.x / U, wy = t.y / U;
      if (Math.abs(wx - L.bagX) < L.bagW / 2 + 4 && wy > L.handY - 14 && wy < L.belt + 12) p.bag = true;
      else p.scan = true;
    }
    return p;
  }

  // ---------------------------------------------------------------------------
  // Playing: the frame
  // ---------------------------------------------------------------------------
  function update(dt, input) {
    var playing = shell.state() === "playing";
    if (playing || shell.state() === "ending") animate(dt);
    if (!playing) return;
    if (phase === "clear") {
      clearT += dt;
      tickBev(dt);
      if (stage < STAGES.length - 1) {
        // the stamp comes down once everyone's had their last word
        if (clearT > 1 && !turns.length && talking() < 0.9) stageDone();
      } else if (!encore) {
        // the end of the run: one last accusation on the way out
        if (clearT > 1.3 && quiet()) { encore = 1; sfx.alarm(); flashT = 0; if (!shell.reduceMotion) shake = 0.6; cutIn(SAY.accuse, 0.35); }
      } else if (encore === 1) {
        if (quiet()) { encore = 2; sfx.ok(); utter("dennis", SAY.receipt); }
      } else if (talking() < 0.5) stageDone();
      return;
    }
    if (phase !== "play") return;
    if (!st.hello) { st.hello = true; say("dennis", info().hello); }
    // the clock, as the first notice lifts and before the belt moves
    if (noticeEnd && now() >= noticeEnd) tell("clock", "Pay before 0:00", 0);
    clock += dt;
    bagGrace = Math.max(0, bagGrace - dt);
    var p = readInput(input);
    if (AUTOPILOT) {
      var a = autopilot(dt);
      p = { scan: a.scan, bag: a.bag, pick: a.pick, left: false, right: false };
    }

    // the shop's clock starts when the belt does
    if (beltWait <= 0) timeLeft = Math.max(0, timeLeft - dt);
    if (timeLeft <= 10 && !st.tenSaid) { st.tenSaid = true; say("dennis", SAY.tenLeft); }
    if (timeLeft <= 0) { closed(); return; }

    scanLock = Math.max(0, scanLock - dt);

    var wasFrozen = !!frozen;
    if (frozen) tickFrozen(dt, p);
    else if (look) tickLook(dt, p);
    else tickBelt(dt, p);

    if (p.bag && !wasFrozen && !look) pressBag();
    tickSuspicion(dt);
    tickAlarm(dt);
    tickBev(dt);
    tickQueue(dt);

    if (!frozen && !look && !hand && !drops.length && !falls.length && !belt.length && !pending.length && approvals === 0 && st.tutor) {
      paid();
    } else if (approvals && !hand && !belt.length && !pending.length && !drops.length && !frozen && Math.random() < dt * 0.5) {
      remark("dennis", SAY.waitApproval, 0.5);
    }
    paintHud();
  }

  // Things that move whatever's happening: hops, drops, bubbles, Bev's legs
  function animate(dt) {
    // the scale settles whatever else is going on
    var wasSettling = scale.t > 0;
    scale.t = Math.max(0, scale.t - dt);
    if (wasSettling && scale.t <= 0 && phase === "play") { sfx.ok(); scale.justOk = true; }
    if (hand && hand.t < 1) hand.t = Math.min(1, hand.t + dt / HOP);
    for (var i = drops.length - 1; i >= 0; i--) {
      var d = drops[i];
      d.t += dt / DROP;
      if (d.t >= 1) {
        drops.splice(i, 1);
        bag.items.push(d.item.id);
        if (bag.items.length > 6) bag.items.shift();
        if (!shell.reduceMotion) fx.push({ kind: "puff", x: L.bagX + (Math.random() - 0.5) * 6, y: L.belt - L.bagH + 1, t: 0, life: 0.45 });
      }
    }
    for (var j = falls.length - 1; j >= 0; j--) {
      var f = falls[j];
      f.t += dt;
      if (f.t > 0.55) {
        falls.splice(j, 1);
        pending.push(f.item.spec);
        run.round++;
      }
    }
    bag.up += ((frozen && frozen.up ? 1 : 0) - bag.up) * Math.min(1, dt * 14);
    talk.t += dt;
    takeTurns();
    for (var k = bubbles.length - 1; k >= 0; k--) {
      bubbles[k].t += dt;
      if (bubbles[k].t > bubbles[k].life) bubbles.splice(k, 1);
    }
    for (var m = floats.length - 1; m >= 0; m--) {
      floats[m].t += dt;
      if (floats[m].t > floats[m].life) floats.splice(m, 1);
    }
    for (var q = marks.length - 1; q >= 0; q--) {
      marks[q].t += dt;
      if (marks[q].t > 0.6) marks.splice(q, 1);
    }
    if (verdict && (verdict.t += dt) > 0.5) verdict = null;
    if (!ptag && tagQ.length) ptag = tagQ.shift();
    if (ptag && (ptag.t += dt) > TAG_LEN) ptag = null;
    for (var n = fx.length - 1; n >= 0; n--) {
      fx[n].t += dt;
      if (fx[n].t > fx[n].life) fx.splice(n, 1);
    }
    shake = Math.max(0, shake - dt * 4);
    sorryT = Math.max(0, sorryT - dt);
    flashT += dt;
    blinkT -= dt;
    if (blinkT < -0.14) blinkT = 2 + Math.random() * 3;
    if (phase === "over") shutter = shell.reduceMotion ? 1 : Math.min(1, shutter + dt * 1.4);
  }

  // The belt: everything moves along, things drop down the chute at the end,
  // and loose fruit stops at the red line to be looked up
  function tickBelt(dt, p) {
    if (beltWait > 0) {
      beltWait -= dt;
      // the notice covers the belt on a phone, so the belt waits for it to go
      if (beltWait <= 0 && now() < noticeEnd + BELT_AFTER * 1000) beltWait = 0.01;
      if (beltWait <= 0) sfx.motor();
    } else {
      var v = info().belt * mods.belt;
      var stop = false;
      belt.forEach(function (it) {
        if (it.fruit && !it.looked && it.x >= L.sx - 0.2) stop = true;
      });
      if (!stop) {
        beltPos += v * dt;
        belt.forEach(function (it) { it.x += v * dt; });
      }
      // a fruit at the line: look it up as soon as your hand is free
      for (var i = 0; i < belt.length; i++) {
        var f = belt[i];
        if (f.fruit && !f.looked && f.x >= L.sx - 0.2) {
          f.x = Math.max(f.x, L.sx);
          if (!hand && !drops.length) openLook(f);
          else if (!f.waitSaid && remark("dennis", SAY.bagFirst)) f.waitSaid = true;
          break;
        }
      }
      // the next thing on
      var last = belt.length ? belt[belt.length - 1] : null;
      if (pending.length && (!last || last.x - last.w / 2 > (last.gap || 0) - 1)) {
        var it = makeItem(pending.shift());
        it.x = -it.w / 2 - 1;
        it.gap = gapNext();
        belt.push(it);
      }
      // off the end and down the chute
      for (var j = belt.length - 1; j >= 0; j--) {
        var b = belt[j];
        if (b.x - b.w / 2 > L.beltEnd - 1.5) {
          belt.splice(j, 1);
          falls.push({ item: b, x: b.x, t: 0 });
          sfx.fall();
          // something got past unscanned: the machine noticed, and says so
          // where it went, unless it's only just told you that one was late
          suspect(SUS_ROUND);
          streak = 0;
          var said = stage > 0 ? "Round again. Suspicious" : "Round again";
          if (!b.late) {
            wrongAt(L.chute, L.belt + 5);
            if (run.roundCalled) float(L.sx, L.belt + 11, said, "miss");
            if (learned.scan && learned.againScan < 3 && !learned.redoScan) { learned.redoScan = true; learned.againScan++; }
          }
          if (!run.roundCalled) { run.roundCalled = true; shell.callout(said, { sound: false, ms: 1100 }); }
          else if (Math.random() < 0.5) nag(SAY.round);
        }
      }
    }
    if (p.scan) pressScan();
  }

  // ---------------------------------------------------------------------------
  // Scanning
  // ---------------------------------------------------------------------------
  function barCentre(it) { return it.x + it.bar.off; }
  function onLine(it) {
    if (!it.bar) return false;
    var c = barCentre(it), tol = LINE_TOL[stage] + mods.tol;
    return L.sx >= c - it.bar.half - tol && L.sx <= c + it.bar.half + tol;
  }
  function scannable() {
    for (var i = 0; i < belt.length; i++) if (onLine(belt[i])) return belt[i];
    return null;
  }
  function canScan() { return !hand && !frozen && !look && beltWait <= 0; }

  function pressScan() {
    if (scanLock > 0 || frozen || look) return;
    var it = scannable();
    if (it && hand) {
      sfx.refuse();
      nag(SAY.holding);
      scanLock = SCAN_LOCK;
      return;
    }
    if (!it) {
      // too early, too late, or nothing there at all
      var near = null, dist = 99;
      belt.forEach(function (b) {
        var c = b.bar ? barCentre(b) : b.x;
        if (Math.abs(c - L.sx) < dist) { dist = Math.abs(c - L.sx); near = b; }
      });
      sfx.error();
      scanLock = SCAN_LOCK;
      if (hand) { nag(SAY.holding); return; }
      if (beltWait > 0) return;
      streak = 0;
      if (near && near.fruit && dist < 14) { nag(SAY.fruitMiss); return; }
      suspect(SUS_MISS);
      var word = !near || dist > 14 ? "Nothing there" : (near.bar ? barCentre(near) : near.x) < L.sx ? "Early" : "Late";
      // what it did, said where you're looking
      float(L.sx, L.belt + 11, stage > 0 ? word + ". Suspicious" : word, "miss");
      wrongAt(L.sx, L.belt + 5);
      if (learned.scan && learned.againScan < 3 && !learned.redoScan) { learned.redoScan = true; learned.againScan++; }
      if (word === "Early") nag(SAY.early);
      else if (word === "Late") { near.late = true; nag(SAY.late); }
      else nag(SAY.missed);
      return;
    }
    scan(it);
  }

  function scan(it) {
    var perfect = Math.abs(barCentre(it) - L.sx) <= PERFECT;
    belt.splice(belt.indexOf(it), 1);
    hand = { item: it, t: 0, from: { x: it.x, y: L.belt } };
    // the streak is perfect scans in a row
    streak = perfect ? streak + 1 : 0;
    run.scanned++;
    learned.scan++;
    var bonus = perfect ? PERFECT_PTS * mods.perfect : 0, run1 = perfect ? STREAK_PTS * Math.min(streak - 1, STREAK_CAP) : 0;
    var pts = Math.round((100 + bonus + run1) * mods.points / 10) * 10;
    addScore(pts, "scan", (100 + bonus) * mods.points, run1 * mods.points);
    if (perfect) { run.perfect++; st.perfect++; sfx.perfect(); sus -= SUS_PERFECT; }
    else { sfx.beep(); suspect(SUS_GOOD + mods.goodSus); }
    sus = Math.max(0, sus);
    learned.redoScan = false;
    float(L.sx, L.belt + 11, (perfect ? "Perfect " : "") + "+" + pts, perfect ? "perfect" : "good");
    // a tick on the red line, just under the belt; perfect flashes the screen's edge too
    marks.push({ x: L.sx, y: L.belt + 5, ok: true, t: 0 });
    if (perfect) judge(true);
    if (!shell.reduceMotion) fx.push({ kind: "flash", t: 0, life: 0.25 });
    if (it.age) {
      var aged = it.id === "candle" && run.candles++ ? "candle2" : it.id;
      approvals++;
      approvalNames.push(aged);
      shell.callout("Approval needed", { ms: 1300 });
      say("dennis", SAY.age[aged]);
      callBev();
    } else if (streak === 5 || streak === 12) {
      var row = streak;
      say("dennis", row === 5 ? SAY.streak : SAY.streak12, 1.5, function () { return streak >= row; });
      shell.callout(row === 5 ? "Five in a row" : "Twelve in a row. Suspicious", { sound: false, ms: 1200 });
    } else if (Math.random() < 0.12) {
      remark("dennis", SAY.scanned);
    }
  }

  // The machine gets more suspicious. Not in the basket, which is for
  // finding your feet: there only bagging on Wait gets you accused.
  function suspect(n) { if (stage > 0) sus += n; }

  // Right or wrong, at once (DESIGN.md, section 3): the screen's edge flashes
  // green or red, and a tick or a cross lands on the thing itself
  function judge(ok) { verdict = { ok: ok, t: 0 }; }
  function wrongAt(x, y) { marks.push({ x: x, y: y, ok: false, t: 0 }); judge(false); }

  // part: what it was for (?debug keeps a tally, to tune the scoring by)
  function addScore(pts, part, a, b) {
    run.score += pts;
    st.score += pts;
    if (DEBUG) {
      var p = run.parts || (run.parts = {});
      if (part === "scan") { p.scan = (p.scan || 0) + a; p.streak = (p.streak || 0) + b; }
      else p[part] = (p[part] || 0) + pts;
    }
  }

  function float(x, y, text, kind) {
    floats.push({ x: x, y: y, text: text, kind: kind, t: 0, life: 0.9 });
    if (floats.length > 3) floats.shift();
  }

  // ---------------------------------------------------------------------------
  // Bagging, and the scale
  // ---------------------------------------------------------------------------
  function settling() { return scale.t > 0; }

  function pressBag() {
    if (bagGrace > 0) return;
    if (settling()) { accuse("bag"); return; }
    if (!hand) { sfx.pick(); return; }
    if (hand.t < 0.6) return;
    var it = hand.item;
    hand = null;
    drops.push({ item: it, t: 0 });
    var k = it.heavy ? HEAVY : 1;
    scale.total = scale.t = SETTLE * mods.settle * k;
    scale.kind = "bag";
    st.alarmIn = 0;              // a new thing in the bag: the machine starts its sums again
    suspect(mods.bagSus);        // your own bag, which it has never seen before
    learned.redoBag = false;
    var sm = scaleMark(); marks.push({ x: sm.x, y: sm.y, ok: true, t: 0 });
    if (learned.bag === 0) tell("items", "Bag all " + info().count, 0.5);
    bagGrace = 0.22;
    st.done++;
    learned.bag++;
    addScore(10, "bag");
    if (it.heavy) {
      sfx.thud();
      if (!shell.reduceMotion) shake = 0.5;
      if (it.id === "turkey" && !st.turkeySaid) { st.turkeySaid = true; say("dennis", SAY.turkey, 1.2); }
      else if (!st.heavySaid) { st.heavySaid = true; say("dennis", SAY.heavy, 1.2); }
      if (!run.heavyCalled) { run.heavyCalled = true; shell.callout("Heavy item", { sound: false, ms: 1100 }); }
    } else sfx.rustle();
  }

  // ---------------------------------------------------------------------------
  // Unexpected item in the bagging area: the till freezes, the light goes on
  // and Bev sets off. Fix it yourself (lift the bag, put it back, each time
  // the scale says OK) or wait for her.
  // cause: "bag" (you touched it while the scale said Wait), "false" (you
  // didn't: the machine just decided), "watch" (its suspicion ran out).
  // ---------------------------------------------------------------------------
  function accuse(cause) {
    if (frozen) return;
    // the basket's false alarm is the machine's own mistake, and the only one
    // that doesn't cost you the shop's clean record
    var itsMistake = cause === "false" && !st.tutor;
    st.tutor = true;
    st.alarmIn = 0;
    frozen = { cause: cause, step: "lift", up: false, tries: 0 };
    run.accused++;
    st.accused++;
    if (!itsMistake) st.fault++;
    if (cause === "false") run.falseAlarms++;
    streak = 0;
    // the stamp says why, under the belt where you're looking: your fault in
    // red at the edge of the screen, the machine's mistake with no flash
    var lit = Math.ceil(sus / 20 - 0.001);
    var why = cause === "bag" ? "Bagged on Wait" : cause === "watch" ? "Suspicion: full" :
      itsMistake ? "False alarm. Not you" : "Suspicion: " + lit + (lit === 1 ? " light" : " lights");
    shell.callout(why, { ms: 1800 });
    if (cause === "bag") {
      wrongAt(scaleMark().x, scaleMark().y);
      if (learned.bag && learned.againBag < 3 && !learned.redoBag) { learned.redoBag = true; learned.againBag++; }
    } else if (!itsMistake) judge(false);
    // and the lights get their ring, if they haven't had it
    if (!itsMistake && cause !== "bag") tell("sus", "Five lit: accused", 0.4);
    bev.cause = cause;
    sfx.alarm();
    cutIn(cause === "watch" ? SAY.accuseWatch : cause === "bag" ? SAY.accuseBag : SAY.accuse, 0.45);
    if (!shell.reduceMotion) shake = 1;
    flashT = 0;
    callBev();
  }

  function tickFrozen(dt, p) {
    frozen.t = (frozen.t || 0) + dt;
    frozen.nag = (frozen.nag || 0) - dt;
    if (frozen.nag <= 0) { frozen.nag = 1.2; sfx.nag(); }
    // still not lifted it: it tells you to, once it's finished accusing you
    if (frozen.step === "lift" && !frozen.liftSaid && frozen.t > 1.7 && remark("dennis", SAY.lift, 0.4)) frozen.liftSaid = true;
    if (frozen.step === "check" && !settling()) {
      // the ritual worked. This time.
      frozen = null;
      sorryT = 2.6;
      learned.ritual = true;
      sus = Math.min(sus, SUS_AFTER);
      shell.callout("Item: expected", { sound: false, ms: 1200 });
      say("dennis", SAY.sorry, 3);
      sfx.ok();
      return;
    }
    if (p.bag) ritual();
    if (p.scan) { sfx.refuse(); }
  }

  function ritual() {
    var wobble = RITUAL_SETTLE * mods.settle;
    scale.kind = "ritual";
    if (settling()) {
      // rushed it: accused again
      frozen.step = "lift";
      frozen.up = false;
      frozen.tries++;
      scale.total = scale.t = wobble;
      shell.callout("Too soon. Wait for OK", { ms: 1400 });
      wrongAt(scaleMark().x, scaleMark().y);
      sfx.alarm();
      // (if it's still busy with the last accusation, that'll do)
      if (![SAY.accuse, SAY.accuseBag, SAY.accuseWatch, SAY.again].some(saying)) cutIn(SAY.again, 0.45);
      if (!shell.reduceMotion) shake = 0.6;
      return;
    }
    if (frozen.step === "lift") {
      frozen.up = true;
      frozen.step = "back";
      scale.total = scale.t = wobble;
      sfx.lift();
      say("dennis", SAY.back, WAIT, function () { return frozen && frozen.step === "back"; });
    } else if (frozen.step === "back") {
      frozen.up = false;
      frozen.step = "check";
      scale.total = scale.t = wobble;
      sfx.lower();
    }
  }

  // ---------------------------------------------------------------------------
  // Loose fruit: no barcode, so the till asks what it is
  // ---------------------------------------------------------------------------
  function openLook(it) {
    var set = SETS[it.fruit];
    var opts = shuffle(set.opts.slice(), streams.look);
    if (DEBUG) dlog.push("look: " + opts.join(" "));
    look = { item: it, set: set, opts: opts, answer: opts.indexOf(it.answer), t: 0,
             limit: (stage === 3 ? 4 : stage === 2 ? 4.5 : 5) * mods.lookup, sel: 0, result: null };
    sfx.nag();
    // it reads the question out, unless you've answered it by then
    say("dennis", set.q, 1, function () { return look && look.set === set && !look.result; });
    // the pictures are canvas only, so read the question and the four out
    shell.announce(set.q + " " + opts.map(function (o, i) { return (i + 1) + ": " + S.FRUIT[o].name + "."; }).join(" "));
    run.fruit++;
    if (AUTOPILOT) auto.think = 0.7 + Math.random() * 0.5;
  }

  function tickLook(dt, p) {
    look.t += dt;
    if (look.result) {
      look.result.t += dt;
      if (look.result.t > 0.7) closeLook();
      return;
    }
    if (p.left) { look.sel = (look.sel + 3) % 4; sfx.pick(); }
    if (p.right) { look.sel = (look.sel + 1) % 4; sfx.pick(); }
    // the arrow keys' frame only shows to someone playing on keys or a pad:
    // to a finger or a mouse it would look like the till's suggestion
    look.focus = p.mode === "pad" || (lastMode === "keys" && !touching());
    // Space (or the pad's button) picks the highlighted one, but not in the
    // first moment, in case you were still scanning, and not from the Scan button
    var confirm = p.scan && look.t > 0.35 && (p.mode === "keys" || p.mode === "pad" || AUTOPILOT);
    var chosen = p.pick >= 0 ? p.pick : confirm ? look.sel : -1;
    if (chosen >= 0) { decide(chosen, false); return; }
    if (look.t >= look.limit) {
      // the machine guesses, and it's always wrong
      var wrong = (look.answer + 1 + Math.floor(Math.random() * 3)) % 4;
      decide(wrong, true);
    }
  }

  function decide(i, guessed) {
    var right = i === look.answer;
    var name = S.FRUIT[look.opts[look.answer]].name;
    var wrong = S.FRUIT[look.opts[i]].name;
    look.sel = i;
    look.result = { i: i, ok: right, guessed: guessed, t: 0 };
    if (talk.what === look.set.q) cutOff();      // (it only stops the question: Bev gets to finish)
    if (right) {
      var quick = Math.max(0, 1 - look.t / look.limit);
      var pts = Math.round((150 + 100 * quick) * mods.points / 10) * 10;
      addScore(pts, "fruit");
      run.fruitRight++;
      sus = Math.max(0, sus - 5);
      sfx.right();
      judge(true);
      float(L.sx, L.belt - 17, "+" + pts, "perfect");
      look.stamp = { text: name + ": confirmed", opts: { sound: false, ms: 1100 } };
    } else {
      streak = 0;
      suspect(guessed ? SUS_GUESS : SUS_WRONG);
      judge(false);
      if (guessed) { sfx.guess(); look.stamp = { text: "Guessed: " + wrong.toLowerCase(), opts: { ms: 1300 } }; }
      else { sfx.wrong(); look.stamp = { text: "Charged as " + wrong.toLowerCase(), opts: { ms: 1300 } }; }
    }
    look.say = fill(deal(right ? SAY.right : guessed ? SAY.guessed : SAY.wrong), { name: right ? name : wrong, wrong: wrong });
  }

  function closeLook() {
    var it = look.item, line = look.say;
    // the stamp lands once the card has gone, so it doesn't cover the answer
    if (look.stamp) shell.callout(look.stamp.text, look.stamp.opts);
    it.looked = true;
    belt.splice(belt.indexOf(it), 1);
    hand = { item: it, t: 0, from: { x: it.x, y: L.belt } };
    look = null;
    tiles = [];
    run.scanned++;
    say("dennis", line);
  }

  // ---------------------------------------------------------------------------
  // Suspicion: the till's mood. Full, and it accuses you on the spot.
  // ---------------------------------------------------------------------------
  function tickSuspicion(dt) {
    if (frozen || look || beltWait > 0) return;
    if (info().edge) sus += SUS_EDGE / mods.drain * dt;
    else sus -= SUS_DRAIN * mods.drain * dt;
    sus = clamp(sus, 0, 100);
    if (sus > 50 && !susCalled && remark("dennis", SAY.high, 0.3)) susCalled = true;
    if (stage > 0 && sus > 0.5) tell("sus", "Five lit: accused", 0.7);
    if (sus < 30) susCalled = false;
    if (sus >= 100) accuse("watch");
  }
  function afterAccuse() { sus = Math.min(sus, SUS_AFTER); }

  // How likely the machine is to call an unexpected item when the scale says
  // OK: never while it's calm (no more than a light lit), likelier as it fills
  function alarmChance() { return clamp((sus - ALARM_FROM) / (100 - ALARM_FROM), 0, 1) * ALARM_MAX; }

  // The false alarm. Each time the scale settles after something goes in, the
  // machine may decide there's an unexpected item anyway. It waits for a calm
  // moment (nothing in your hand, the scale on OK), so it's plainly wrong.
  // The basket's comes for sure, after the second thing, to teach the ritual.
  function tickAlarm(dt) {
    if (scale.justOk) {
      scale.justOk = false;
      if (!frozen && scale.kind === "bag") {
        if (!st.tutor) { if (st.done >= FIRST_ALARM) st.alarmIn = 0.6; }
        else if (Math.random() < alarmChance()) st.alarmIn = 0.25 + Math.random() * 0.35;
      }
    }
    if (st.alarmIn <= 0 || frozen || look) return;
    st.alarmIn -= dt;
    if (st.alarmIn > 0) return;
    if (!hand && !drops.length && !settling()) accuse("false");
    else if (!st.tutor) st.alarmIn = 0.1;     // the basket's waits for its calm moment
    else st.alarmIn = 0;                      // you were too quick for it this time
  }

  // ---------------------------------------------------------------------------
  // Bev: walks over slowly, swipes without looking, walks off quickly
  // ---------------------------------------------------------------------------
  function needed() { return !!frozen || approvals > 0; }
  function walkTime() { return info().walk * mods.walk; }

  function callBev() {
    if (bev.state !== "off" && bev.state !== "out" && bev.state !== "stay") return;
    bev.state = "in";
    bev.walking = true;
    bev.told = Math.random() < 0.4;        // the till isn't going to say she's coming
    bev.seen = Math.random() < 0.5;        // ...or that she's here
    bev.t = 0;
  }

  function tickBev(dt) {
    var speedIn = (L.bevX - L.bevOff) / walkTime(), speedOut = speedIn * 2.2;
    var wasStep = Math.floor(bev.phase / Math.PI);
    if (bev.walking) bev.phase += dt * (bev.state === "out" ? 9 : 5);
    bev.t += dt;
    if (bev.state === "in") {
      if (!needed()) {
        // sorted without her. If she's got as far as the shop floor she stops,
        // lets Dennis finish saying sorry, and has her say before she goes.
        if (bev.x < -2) bev.state = "out";
        else {
          stay();
          say("bev", BEV.never, 4, function () { return bev.state === "stay"; });
        }
      } else {
        bev.x = Math.min(L.bevX, bev.x + speedIn * dt);
        var left = (L.bevX - bev.x) / speedIn;       // seconds until she's here
        // the till says she's coming, and says when it can see her, if there's
        // time to say it before she gets there
        if (!bev.told && !frozen && bev.t > 1.4 && (left < 1.6 || remark("dennis", SAY.coming, 0.3))) bev.told = true;
        if (!bev.seen && left < 2.1) { bev.seen = true; if (!mods.chat) remark("dennis", SAY.arrive, 0.2); }
        if (!left) {
          bev.state = mods.chat ? "chat" : "swipe";
          bev.walking = false;
          bev.t = 0;
          if (mods.chat) say("bev", BEV.chat, 1.2);
        }
      }
    } else if (bev.state === "chat") {
      if (bev.t > mods.chat) { bev.state = "swipe"; bev.t = 0; }
    } else if (bev.state === "swipe") {
      bev.reach = clamp(bev.t < 0.3 ? bev.t / 0.3 : bev.t > 0.85 ? 1 - (bev.t - 0.85) / 0.25 : 1, 0, 1);
      if (bev.t >= 0.55 && !bev.done) {
        bev.done = true;
        sfx.swipe();
        var froze = !!frozen, ok = approvals > 0;
        var what = ok && Math.random() < 0.65 ? BEV.what[approvalNames[approvalNames.length - 1]] : null;
        if (frozen) { frozen = null; afterAccuse(); sorryT = 0; }
        if (approvals) { run.approved += approvals; approvals = 0; approvalNames = []; }
        var why = bev.cause === "bag" ? BEV.bag : bev.cause === "watch" ? BEV.watch : BEV.freeze;
        // (if she's still telling you about her day, she doesn't stop for this)
        if (!saying(BEV.chat)) say("bev", froze && ok ? BEV.both : ok ? what || BEV.approve : info().xmas && Math.random() < 0.5 ? BEV.xmas : why, 4);
        // (she's said it, so with the fruit up there's no stamp on top of it)
        if (!look) shell.callout(ok ? "Approved. Didn't look" : "Sorted. Didn't look", { sound: false, ms: 1300 });
      }
      if (bev.t >= 1.1) { bev.done = false; bev.reach = 0; stay(); }
    } else if (needed()) {
      callBev();          // wanted again before she'd got away
    } else if (bev.state === "stay") {
      // she goes once she's said it, or near enough to finish on the way
      var mine = turns.some(function (n) { return n.who === "bev"; });
      var over = talk.who !== "bev" || talking() < (bev.x - L.bevOff) / speedOut * 0.6;
      if (bev.t > 0.4 && !mine && over) { bev.state = "out"; bev.walking = true; }
    } else if (bev.state === "out") {
      bev.x = Math.max(L.bevOff, bev.x - speedOut * dt);
      if (bev.x <= L.bevOff) { bev.state = "off"; bev.walking = false; }
    }
    if (bev.walking && Math.floor(bev.phase / Math.PI) !== wasStep && bev.x > -4) sfx.step();
  }

  // where she is, standing there with her tea
  function stay() { bev.state = "stay"; bev.walking = false; bev.t = 0; }

  // The queue on Christmas Eve: they tut, and now and then, when it's gone
  // quiet, one of them says something
  function tickQueue(dt) {
    if (!queue.length || beltWait > 0 || Math.random() > (frozen ? 0.5 : 0.2) * dt) return;
    remark("q" + Math.floor(Math.random() * queue.length), frozen ? QUEUE.stuck : QUEUE.wait, 0.6);
  }

  // ---------------------------------------------------------------------------
  // Paying, closing, and the stage in between
  // ---------------------------------------------------------------------------
  function paid() {
    if (phase !== "play") return;
    phase = "clear";
    clearT = 0;
    run.shops++;
    var secs = Math.ceil(timeLeft);
    // the extra seconds from coming back when it's quieter don't score
    var scored = Math.max(0, Math.ceil(timeLeft - mods.time));
    var bonus = scored * TIME_BONUS + (st.fault ? 0 : CLEAN_BONUS);
    addScore(scored * TIME_BONUS, "time");
    addScore(st.fault ? 0 : CLEAN_BONUS, "clean");
    st.bonus = bonus;
    st.secs = secs;
    if (DEBUG) dlog.push("paid " + (stage + 1) + ": " + timeLeft.toFixed(1) + "s left, accused " + st.accused + ", fault " + st.fault + ", sus " + Math.round(sus));
    sfx.paid();
    say("dennis", stage === 3 ? SAY.thanks : SAY.paid, 6);     // (after Bev, if she's mid-sentence)
    shell.callout(stage === 3 ? "Paid. Reluctantly" : "Paid", { sound: false, ms: 1300 });
  }

  // called a moment after paying: the stage break, or the end of the run
  function stageDone() {
    if (stage >= STAGES.length - 1) { end("paid"); return; }
    var next = stage + 1;
    var offers = offer();
    if (DEBUG) dlog.push("offers: " + offers.map(function (c) { return c.id; }).join(" "));
    // the shop's stamp: the basket's false alarm was the machine's mistake
    var stamp = st.fault === 0 ? "Approved" : st.fault === 1 ? "Pending review" : "Not approved";
    var stats = [
      { label: "Items", value: String(info().count) },
      { label: "Perfect", value: String(st.perfect) },
      { label: "Accused", value: times(st.accused) },
      { label: "Time left", value: st.secs + "s" },
      { label: "Score", value: fmt(run.score) }
    ];
    shell.interlude({
      stamp: stamp,
      tilt: stage % 2 ? 4 : -4,
      heading: ["Basket: paid for.", "Trolley: paid for.", "Big shop: paid for."][stage],
      // the trolley names a fruit you actually bought
      line: stage === 0 && run.falseAlarms && !st.fault ? "One basket, one false alarm. The machine has opened a file on you." :
        info().clear.replace(/\{fruit\}/g, (st.dealt.filter(function (p) { return p.fruit; })[0] || { fruit: "lime" }).fruit),
      stats: stats,
      ask: "Stage " + (next + 1) + ": " + STAGES[next].name + ". How are you shopping.",
      choices: offers.map(function (c) { return { label: c.label, detail: c.detail }; })
    }).then(function (i) {
      var c = offers[i] || offers[0];
      if (c) { run.taken.push(c.id); c.apply(mods); }
      stage = next;
      startStage();
      paintHud();
      shell.next();
    });
  }

  // three ways of shopping not yet taken, from the run's seed
  function offer() {
    var pool = CHOICES.filter(function (c) { return run.taken.indexOf(c.id) < 0; });
    var out = [];
    while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(streams.offer() * pool.length), 1)[0]);
    return out;
  }

  function times(n) { return n === 0 ? "Never" : n === 1 ? "Once" : n === 2 ? "Twice" : n + " times"; }

  // the shop shut before you'd paid
  function closed() {
    if (phase !== "play") return;
    phase = "over";
    if (DEBUG) dlog.push("shut " + (stage + 1) + ": " + st.done + "/" + info().count + " bagged, accused " + st.accused);
    cutIn(SAY.shut, 0);
    paintHud();
    sfx.shutter();
    // no stamp: the Closed sign on the shutters is the moment
    end("shut");
  }

  function end(why) {
    var score = Math.round(run.score);
    var rec = shell.record(score);
    var all = why === "paid";
    // Approved: everything paid for, enough points, and accused no more than
    // the once everybody is (the basket's false alarm)
    var enough = score >= APPROVED;
    var rank = all ? (enough && run.accused <= 1 ? 1 : 2) : stage >= 1 ? 3 : 4;
    var heading = rank === 1 ? "All paid for." : rank === 2 ? (enough ? "Paid. Under suspicion." : "Paid. Slowly.") : "Shutters down.";
    var line = RANKS[rank - 1].line;
    if (rank === 2 && enough) line = "Everything's paid for. Accused " + times(run.accused).toLowerCase() + ", so it's gone to review.";
    if (rank === 3 && stage === 3) line = "Christmas Eve got you. The machine said merry Christmas through the shutter.";
    var stats = [
      { label: "Score", value: fmt(score) },
      { label: "Paid for", value: run.shops + " of 4" },
      { label: "Accused", value: times(run.accused) },
      { label: rec.isNew ? (run.daily ? "New best today" : "New best") : (run.daily ? "Best today" : "Best"),
        value: fmt(rec.isNew ? score : rec.best || 0), highlight: rec.isNew }
    ];
    if (run.daily) stats.unshift({ label: "Run", value: shell.today });
    var accused = run.accused === 0 ? "never accused" : "accused " + times(run.accused).toLowerCase();
    shell.finish({
      place: rank, total: 4,
      heading: heading,
      line: line,
      stats: stats,
      delay: all ? 1000 : Math.max(1800, talking() * 1000 + 100),
      share: fmt(score) + " points, " + (all ? "paid for everything" : "stage " + (stage + 1) + " of 4") + ", " + accused
    });
    if (all) phase = "over-paid";
  }

  // ---------------------------------------------------------------------------
  // The autopilot (?autopilot, ?clip): a good shopper, who does the ritual
  // when it's accused. The machine supplies the accusations itself.
  // ---------------------------------------------------------------------------
  function autopilot(dt) {
    var out = { scan: false, bag: false, pick: -1 };
    auto.cool -= dt;
    if (auto.cool > 0) return out;
    if (frozen) {
      if (!settling()) { out.bag = true; auto.cool = 0.35; }
      return out;
    }
    if (look) {
      // once a run (the trolley's first fruit) it dithers and lets the machine guess
      if (look.dither == null) { look.dither = stage === 1 && !auto.guessed; if (look.dither) auto.guessed = true; }
      if (!look.result && !look.dither && look.t > auto.think) {
        out.pick = look.answer;
        auto.cool = 0.3;
      }
      return out;
    }
    if (hand && hand.t >= 1) {
      if (!settling()) { out.bag = true; auto.cool = 0.1; }
      return out;
    }
    if (canScan()) {
      for (var i = 0; i < belt.length; i++) {
        var it = belt[i];
        if (!it.bar) continue;
        var c = barCentre(it);
        if (c >= L.sx - 0.45 && c <= L.sx + it.bar.half) { out.scan = true; auto.cool = 0.15; break; }
      }
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // HUD: stage and the clock top left, items top right. The score isn't
  // there: it doesn't change what you do next (the results say it)
  // ---------------------------------------------------------------------------
  function buildHud() {
    shell.hud.innerHTML =
      '<div class="kit-hud-tl">' +
        '<p class="kit-stat"><small>Stage</small><span data-stage>1/4</span></p>' +
        '<p class="kit-stat"><small>Shuts in</small><span data-time>0:45</span></p>' +
      '</div>' +
      '<div class="kit-hud-tr">' +
        '<p class="kit-stat kit-stat-big"><span data-items>0/6</span><small>bagged</small></p>' +
      '</div>';
    hudEls = {};
    ["stage", "time", "items"].forEach(function (k) { hudEls[k] = shell.hud.querySelector("[data-" + k + "]"); });
  }
  function setText(node, text) { if (node && node.textContent !== text) node.textContent = text; }
  function paintHud() {
    if (!hudEls || !run) return;
    var s = Math.ceil(timeLeft);
    setText(hudEls.stage, (stage + 1) + "/4");
    setText(hudEls.time, Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60));
    setText(hudEls.items, st.done + "/" + info().count);
    if (shell.padFill) shell.padFill("bag", settling() ? 1 - scale.t / scale.total : 1);
  }

  // ---------------------------------------------------------------------------
  // Drawing (DESIGN.md, section 7): thick ink outlines, flat fills, halftone,
  // the four inks. The shop and the till are cached; everything else is drawn
  // fresh each frame.
  // ---------------------------------------------------------------------------
  function resize(w, h, dpr) {
    W = w; H = h; DPR = dpr;
    // A tall phone sees a little less of the shop, so everything in it is
    // bigger: 86 units across, where a square is 100
    L.near = N.flags.clip ? 0 : clamp((H / W - 1) / 0.4, 0, 1);
    U = Math.min(W / (100 - 14 * L.near), H / 100);
    WW = W / U; WH = H / U;
    ctx = (shell ? shell.canvas : root.querySelector("canvas")).getContext("2d");
    var oldSx = L.sx;
    layout();
    S.init(T || N.tokens(root), U * DPR);
    back = null; front = null; boxes = null; wraps = {};
    // in-game stamps land under the belt, clear of the till's face, its
    // instructions and the scale (the kit's callout position), and under the
    // "Round again" sign when it's there
    root.style.setProperty("--kit-callouts-top", Math.round((L.belt + (L.roundSign ? 18.6 : 12)) * U) + "px");
    // keep the belt where it was, relative to the red line
    if (oldSx != null && oldSx !== L.sx) {
      belt.forEach(function (it) { it.x += L.sx - oldSx; });
      if (bev && bev.state !== "off") bev.x = Math.min(bev.x, L.bevX);
    }
  }

  function newCanvas() {
    var cv = document.createElement("canvas");
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    var c = cv.getContext("2d");
    c.scale(DPR * U, DPR * U);
    return { cv: cv, c: c };
  }

  // The shop behind: shelves, the other tills, and ours
  function buildBack() {
    var b = newCanvas(), c = b.c;
    c.fillStyle = T.ink;
    c.fillRect(0, 0, WW, WH);
    // the back wall: shelves in halftone, so it's a shop and not a void
    var r = seeded(11 + stage * 7);
    for (var y = L.belt - 30; y > -10; y -= 11) {
      c.fillStyle = T.ash;
      c.fillRect(0, y, WW, 0.8);
      for (var x = -2; x < WW; ) {
        var w = 3 + r() * 6, h = 4 + r() * 5;
        c.fillStyle = S.dots(c, T.ash, 1.1);
        c.fillRect(x, y - h, w, h);
        x += w + 0.8 + r() * 2;
      }
    }
    gaugeLayout(c);
    // the other tills: one assistant, all of them
    [-1, 1].forEach(function (side) {
      var x0 = L.kx + side * 52;
      tillShape(c, x0, true);
    });
    tillShape(c, L.kx, false);
    // the card reader, where Bev swipes
    var rd = L.reader;
    S.solid(c, S.rr(rd.x - 2.4, rd.y - 3, 4.8, 6, 0.6), T.paper, 0.6);
    c.fillStyle = T.ink;
    c.fillRect(rd.x - 1.6, rd.y - 1.8, 3.2, 0.8);
    S.solid(c, S.ell(rd.x, rd.y + 1.4, 0.6, 0.6), T.accent, 0.3);
    if (info().xmas) S.hat(c, L.kx - L.kW / 2 + 5, L.kTop + 0.4, 5.4, "santa");
    back = b.cv;
  }

  // A till: a green kiosk with a screen. Ours is drawn in full; the others
  // are shapes in the dark.
  function tillShape(c, x, far) {
    var w = L.kW, top = L.kTop;
    var body = S.rr(x - w / 2, top, w, L.belt + 4 - top, 2);
    if (far) {
      c.fillStyle = S.dots(c, T.ash, 1.1);
      c.fill(body);
      S.ink(c, 0.5, T.ash);
      c.stroke(body);
      c.fillStyle = T.ink;
      c.fillRect(x - w / 2 + 3, L.scrT, w - 6, L.scrB - L.scrT);
      S.ink(c, 0.5, T.ash);
      c.strokeRect(x - w / 2 + 3, L.scrT, w - 6, L.scrB - L.scrT);
      return;
    }
    S.solid(c, body, T.accent, 1);
    S.shade(c, body, S.rr(x + w * 0.26, top, w, WH, 0), 1.1);
    S.ink(c, 1);
    c.stroke(body);
    // the screen's bezel
    S.solid(c, S.rr(x - w / 2 + 2, L.scrT - 1, w - 4, L.scrB - L.scrT + 2, 1.2), T.ink, 0.6);
    // speaker grille on the right, where its voice comes from
    for (var i = 0; i < 4; i++) S.line(c, [[x + w / 2 - 1.2, L.scrT + 3 + i * 1.3], [x + w / 2 - 0.4, L.scrT + 3 + i * 1.3]], 0.45);
    // the lamp's stalk
    c.fillStyle = T.ink;
    c.fillRect(x - 0.7, top - 1.6, 1.4, 1.8);
    var g = L.gauge;
    // its name, on a plate under the screen, where there's room to read it
    if (g.name) {
      S.solid(c, S.rr(g.name.x, g.y, g.name.w, g.h, 0.5), T.paper, 0.4);
      S.text(c, "Till 4", g.name.x + g.name.w / 2, g.y + g.h / 2 + 0.15, g.name.size);
    }
    // the suspicion gauge's frame
    S.solid(c, S.rr(g.x, g.y, g.w, g.h, 0.5), T.ink, 0.4);
  }

  // The plate under the till's screen: "Suspicion" and five lights, and the
  // till's name if both fit at a readable size (never under 12px)
  function gaugeLayout(c) {
    var size = Math.max(2, L.tmin);
    var light = Math.max(1.1, size * 0.42), step = light + 0.35;
    var labelW = S.measure(c, "Suspicion", size);
    var g = { x: L.kx - L.kW / 2 + 2, y: L.scrB + 1.2, h: Math.max(3.4, size + 1.3), size: size, light: light, step: step, labelW: labelW };
    g.w = 0.6 + labelW + 0.7 + 5 * step + 0.3;
    // the name plate goes next to it, if it fits before the red line
    var nameSize = Math.max(2.4, L.tmin), nameW = S.measure(c, "Till 4", nameSize) + 1.2;
    var nx = g.x + g.w + 0.5;
    if (nx + nameW <= L.sx - 0.8) g.name = { x: nx, w: nameW, size: nameSize };
    L.gauge = g;
  }

  // The counter in front: the belt's housing, the chute, the bagging shelf
  function buildFront() {
    var b = newCanvas(), c = b.c;
    var y = L.belt;
    // the belt housing, below the belt
    var housing = S.rr(-4, y + 1.4, L.beltEnd + 4, WH - y, 0);
    c.fillStyle = T.ink;
    c.fill(housing);
    c.fillStyle = S.dots(c, T.ash, 1.2);
    c.fillRect(-4, y + 6, L.beltEnd + 4, WH - y);
    // rollers
    for (var x = 2; x < L.beltEnd - 1; x += 8) {
      S.solid(c, S.ell(x, y + 3.6, 1.4, 1.4), T.paper, 0.4);
      c.fillStyle = T.ink;
      c.beginPath(); c.arc(x, y + 3.6, 0.45, 0, 7); c.fill();
    }
    S.ink(c, 0.6, T.paper);
    c.beginPath(); c.moveTo(-4, y + 5.6); c.lineTo(L.beltEnd, y + 5.6); c.stroke();
    // the scanner: a glass window at the red line
    S.solid(c, S.rr(L.sx - 6, y + 1.4, 12, 5, 0.8), T.paper, 0.6);
    S.solid(c, S.rr(L.sx - 4.6, y + 2.4, 9.2, 2.2, 0.4), T.ink, 0.3);
    c.fillStyle = T.red;
    c.fillRect(L.sx - 0.3, y + 2.4, 0.6, 2.2);
    // the chute: anything not scanned goes round again
    var cx = L.chute;
    c.fillStyle = T.ink;
    c.fillRect(L.beltEnd, y - 0.2, 4.8, WH);
    c.save();
    c.beginPath(); c.rect(L.beltEnd, y - 0.2, 4.8, 3); c.clip();
    S.ink(c, 1.2, T.red);
    for (var s = -4; s < 8; s += 2.4) { c.beginPath(); c.moveTo(L.beltEnd + s, y + 3); c.lineTo(L.beltEnd + s + 3, y - 0.2); c.stroke(); }
    c.restore();
    S.ink(c, 0.5, T.paper);
    c.strokeRect(L.beltEnd, y - 0.2, 4.8, 3);
    // the bagging shelf and its front
    var sx0 = L.counter;
    c.fillStyle = T.ink;
    c.fillRect(sx0, y, WW - sx0 + 2, WH);
    c.fillStyle = S.dots(c, T.ash, 1.2);
    c.fillRect(sx0, y + 6, WW - sx0 + 2, WH);
    S.ink(c, 0.8, T.paper);
    c.beginPath(); c.moveTo(sx0, y); c.lineTo(WW + 2, y); c.stroke();
    // the scale plate under the bag
    S.solid(c, S.rr(L.bagX - L.bagW / 2 - 1.6, y - 1, L.bagW + 3.2, 1.4, 0.4), T.paper, 0.5);
    // a sign by the chute, where there's room for it at a readable size (on a
    // phone the touch buttons have that corner, and the callout says it)
    if (L.roundSign) sign(c, cx + 3.4 - L.near * 1.4, y + 15.5, "Round again");
    // the floor
    c.fillStyle = T.ink;
    c.fillRect(-2, L.floor, WW + 4, WH);
    S.ink(c, 0.6, T.ash);
    c.beginPath(); c.moveTo(-2, L.floor); c.lineTo(WW + 2, L.floor); c.stroke();
    // the card machine, and where the receipt comes out
    var tx = L.kx - 12, ty = y + 9;
    S.solid(c, S.rr(tx - 4.2, ty, 8.4, 11, 1), T.paper, 0.6);
    S.solid(c, S.rr(tx - 3, ty + 1.2, 6, 3, 0.4), T.ink, 0.3);
    c.fillStyle = T.ink;
    for (var k = 0; k < 9; k++) c.fillRect(tx - 2.6 + (k % 3) * 2, ty + 5.4 + Math.floor(k / 3) * 1.6, 1.2, 0.9);
    S.solid(c, S.rr(tx - 2.6, ty + 10.2, 5.2, 0.6, 0.2), T.red, 0.2);
    S.solid(c, S.rr(L.kx - 6.4, y + 8, 8, 2.2, 0.6), T.paper, 0.5);
    c.fillStyle = T.ink;
    c.fillRect(L.kx - 5.4, y + 8.9, 6, 0.6);
    front = b.cv;
  }

  // The receipt: it grows with everything you scan
  function drawReceipt(c) {
    var x = L.kx - 2.4, y = L.belt + 9.4;
    var len = Math.min(L.floor - y - 1, 1.5 + st.done * 1.5 + (phase === "clear" ? clearT * 6 : 0));
    var p = new Path2D();
    p.moveTo(x - 2.6, y);
    p.lineTo(x + 2.6, y);
    p.lineTo(x + 2.6, y + len - 0.6);
    for (var i = 0; i < 5; i++) p.lineTo(x + 2.6 - (i + 0.5) * 1.04, y + len + (i % 2 ? -0.6 : 0.2));
    p.lineTo(x - 2.6, y + len - 0.6);
    p.closePath();
    S.solid(c, p, T.paper, 0.4);
    c.fillStyle = T.ink;
    for (var ly = y + 1.4; ly < y + len - 1.2; ly += 1.5) {
      var r = (Math.floor(ly * 7) % 5) / 5;
      c.fillRect(x - 1.8, ly, 1.8 + r * 1.4, 0.36);
      c.fillRect(x + 1, ly, 0.9, 0.36);
    }
  }

  // The basket (or trolley) on the floor: whatever's not on the belt yet
  function drawBasket(c) {
    if (!L.basketX) return;
    var s = info();
    var trolley = stage > 0;
    var w = trolley ? 26 : 20, h = trolley ? 11 : 9;
    var x = L.basketX, y = L.floor - (trolley ? 4 : 0.4);
    // what's left, poking out of the top
    c.save();
    c.beginPath(); c.rect(x - w / 2, -50, w, y - h + 2.2 + 50); c.clip();
    var n = Math.min(pending.length, trolley ? 5 : 3);
    for (var i = 0; i < n; i++) {
      var spec = pending[pending.length - 1 - i];
      var id = spec.fruit ? "fruit:" + spec.answer : spec.id;
      S.drawItem(c, id, x - w / 2 + 4.5 + i * (w - 9) / Math.max(1, n - 1 || 1), y - h + 4.6 + (i % 2) * 1.2, K * 0.75);
    }
    c.restore();
    var body = new Path2D();
    body.moveTo(x - w / 2, y - h);
    body.lineTo(x + w / 2, y - h);
    body.lineTo(x + w / 2 - 1.6, y);
    body.lineTo(x - w / 2 + 1.6, y);
    body.closePath();
    if (!trolley) {
      // a red plastic basket, holes and all
      S.solid(c, body, T.red, 0.7);
      c.save(); c.clip(body);
      c.fillStyle = T.ink;
      for (var hy = y - h + 2.4; hy < y - 1; hy += 2.4) {
        for (var hx = x - w / 2 + 1.6; hx < x + w / 2 - 1; hx += 2.6) c.fillRect(hx, hy, 1.4, 1);
      }
      c.restore();
      S.ink(c, 0.7); c.stroke(body);
      c.beginPath(); c.moveTo(x - w / 2 + 3, y - h); c.quadraticCurveTo(x, y - h - 9, x + w / 2 - 3, y - h);
      S.ink(c, 1.6); c.stroke(); S.ink(c, 0.7, T.red); c.stroke();
    } else {
      // a trolley: wire, a handle, four small wheels with opinions
      c.fillStyle = T.ink;
      c.fill(body);
      c.save(); c.clip(body);
      S.ink(c, 0.45, T.paper);
      for (var gx = x - w / 2; gx < x + w / 2; gx += 2.2) { c.beginPath(); c.moveTo(gx, y - h); c.lineTo(gx + 0.6, y); c.stroke(); }
      for (var gy = y - h + 2.6; gy < y; gy += 2.6) { c.beginPath(); c.moveTo(x - w / 2, gy); c.lineTo(x + w / 2, gy); c.stroke(); }
      c.restore();
      S.ink(c, 0.8, T.paper); c.stroke(body);
      S.line(c, [[x + w / 2, y - h], [x + w / 2 + 4, y - h - 3.6]], 0.8, T.paper);
      S.solid(c, S.rr(x + w / 2 + 2.6, y - h - 4.6, 4.6, 1.8, 0.6), stage === 3 ? T.red : T.accent, 0.4);
      S.line(c, [[x - w / 2 + 2, y], [x - w / 2 + 2, y + 2.4]], 0.6, T.paper);
      S.line(c, [[x + w / 2 - 2, y], [x + w / 2 - 2, y + 2.4]], 0.6, T.paper);
      [x - w / 2 + 2, x + w / 2 - 2].forEach(function (wx) { S.solid(c, S.ell(wx, y + 3, 1.4, 1.4), T.ink, 0.5); });
      if (s.xmas) {
        // tinsel, in the game's green
        c.beginPath();
        for (var t = 0; t <= 10; t++) c.lineTo(x - w / 2 + t * w / 10, y - h + 1.2 + (t % 2) * 1.2);
        S.ink(c, 1.4, T.accent); c.stroke();
      }
    }
  }

  function sign(c, x, y, text) {
    var w = S.measure(c, text, 2.6) + 2.4;
    S.solid(c, S.rr(x - w / 2, y - 1.9, w, 3.8, 0.5), T.paper, 0.4);
    S.text(c, text, x, y + 0.15, 2.6);
    // a little arrow going round
    c.beginPath();
    c.arc(x, y - 4.6, 1.4, Math.PI * 0.2, Math.PI * 1.6);
    S.ink(c, 0.5, T.paper);
    c.stroke();
  }

  function seeded(n) {
    return function () { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };
  }

  // ---------------------------------------------------------------------------
  // The till's face: the most suspicious face in retail
  // ---------------------------------------------------------------------------
  function mood() {
    if (frozen) return "alarm";
    if (encore) return encore === 1 ? "alarm" : "sorry";
    if (sorryT > 0 || saying(SAY.sorry)) return "sorry";
    if (look) return "puzzled";
    if (phase === "clear") return "calm";
    if (sus > 66) return "angry";
    if (sus > 33) return "watch";
    return "calm";
  }

  function drawScreen(c) {
    var x0 = L.kx - L.kW / 2 + 3, x1 = L.kx + L.kW / 2 - 3, y0 = L.scrT, y1 = L.scrB;
    var w = x1 - x0, h = y1 - y0;
    var m = mood();
    var alarm = m === "alarm";
    var flashOn = alarm && (shell.reduceMotion || Math.floor(flashT * 2.5) % 2 === 0);
    c.fillStyle = flashOn ? T.red : T.paper;
    c.fillRect(x0, y0, w, h);
    // the strip along the bottom: what it wants from you right now
    var stripH = Math.max(Math.min(5.2, h * 0.22), L.tmin + 1);
    c.fillStyle = alarm ? T.ink : T.accent;
    c.fillRect(x0, y1 - stripH, w, stripH);
    S.ink(c, 0.4);
    c.beginPath(); c.moveTo(x0, y1 - stripH); c.lineTo(x1, y1 - stripH); c.stroke();
    var said = instruction();
    var size = Math.max(L.tmin, Math.min(stripH * 0.66, 3.6));
    while (S.measure(c, said, size) > w - 2 && size > L.tmin) size = Math.max(L.tmin, size - 0.2);
    S.text(c, said, L.kx, y1 - stripH / 2 + 0.25, size, { colour: alarm ? T.paper : T.ink });

    // the face
    var fx0 = L.kx, fy = L.faceY, R = L.faceR;
    var ink = T.ink;
    // where it's looking: at the next barcode, at you, or at the fruit
    var target = lookTarget();
    var lx = clamp((target - fx0) / 30, -1, 1);
    var eyeW = R * 0.24, eyeH = R * 0.3;
    var blink = blinkT < 0 && m !== "alarm";
    [-1, 1].forEach(function (s) {
      var ex = fx0 + s * R * 0.45, ey = fy - R * 0.1;
      var open = m === "alarm" ? 1.25 : m === "angry" ? 0.55 : m === "watch" && s === 1 ? 0.6 : m === "sorry" ? 0.85 : 1;
      if (blink) open = 0.08;
      var eh = eyeH * open;
      S.solid(c, S.ell(ex, ey, eyeW * (m === "alarm" ? 1.1 : 1), Math.max(0.3, eh)), T.paper, R * 0.07);
      if (!blink) {
        c.fillStyle = ink;
        var pr = m === "alarm" ? R * 0.06 : R * 0.09;
        var py = m === "sorry" ? eh * 0.4 : m === "watch" || m === "angry" ? eh * 0.15 : 0;
        c.beginPath();
        c.arc(ex + lx * eyeW * 0.5, ey + py, Math.min(pr, eh * 0.9), 0, Math.PI * 2);
        c.fill();
      }
      // eyebrows: furious at rest, more furious when it matters, worried when sorry
      var inner, outer;
      if (m === "sorry") { inner = -R * 0.62; outer = -R * 0.46; }
      else if (m === "alarm") { inner = -R * 0.5; outer = -R * 0.74; }
      else if (m === "puzzled") { inner = s === 1 ? -R * 0.7 : -R * 0.4; outer = s === 1 ? -R * 0.66 : -R * 0.54; }
      else if (m === "angry") { inner = -R * 0.24; outer = -R * 0.56; }
      else if (m === "watch") { inner = s === 1 ? -R * 0.3 : -R * 0.48; outer = s === 1 ? -R * 0.58 : -R * 0.6; }
      else { inner = -R * 0.4; outer = -R * 0.56; }
      S.line(c, [[fx0 + s * R * 0.16, ey + inner], [fx0 + s * R * 0.78, ey + outer]], R * 0.13);
    });
    // its mouth moves with what it's saying
    var my = fy + R * 0.52, gape = mouth("dennis");
    if (m === "alarm") {
      S.solid(c, S.ell(fx0, my, R * 0.26, R * 0.2 * (0.45 + 0.55 * gape) + 0.3), T.ink, 0.01);
    } else if (gape > 0.2) {
      S.solid(c, S.ell(fx0, my, R * (m === "sorry" ? 0.13 : 0.2), R * 0.16 * gape + 0.2), T.ink, 0.01);
    } else if (m === "sorry") {
      S.solid(c, S.ell(fx0, my, R * 0.08, R * 0.07), T.ink, 0.01);
    } else if (m === "puzzled") {
      S.line(c, [[fx0 - R * 0.22, my], [fx0, my - R * 0.06], [fx0 + R * 0.22, my + 0.02]], R * 0.09);
    } else {
      var deep = m === "angry" ? 0.32 : m === "watch" ? 0.26 : 0.2;
      c.beginPath();
      c.arc(fx0, my + R * deep, R * 0.3, Math.PI * 1.22, Math.PI * 1.78);
      S.ink(c, R * 0.1);
      c.stroke();
    }
    // the screen's glass
    S.ink(c, 0.5);
    c.strokeRect(x0, y0, w, h);
    c.save();
    c.globalAlpha = 0.5;
    S.line(c, [[x0 + 1.2, y0 + 4], [x0 + 4, y0 + 1.2]], 0.5, T.paper);
    c.restore();

    // the suspicion gauge, on the till under the screen
    var g = L.gauge;
    if (!g) return;
    S.text(c, "Suspicion", g.x + 0.6, g.y + g.h / 2 + 0.15, g.size, { align: "left", colour: T.paper });
    var lit = Math.ceil(sus / 20 - 0.001);
    var lx0 = g.x + 0.6 + g.labelW + 0.7, lh = g.h - 1.4;
    for (var i = 0; i < 5; i++) {
      c.fillStyle = i < lit ? T.red : T.ash;
      c.fillRect(lx0 + i * g.step, g.y + 0.7, g.light, lh);
    }
  }

  // what the strip on the screen says
  function instruction() {
    if (phase === "over") return "Closed";
    if (encore === 1) return "Unexpected item";
    if (phase !== "play") return "Thank you";
    if (frozen) return frozen.step === "lift" ? (settling() ? "Unexpected item" : "Remove the item") : frozen.step === "back" ? (settling() ? "Please wait" : "Replace the item") : "Please wait";
    if (look) return "Look up item";
    if (hand) return settling() ? "Please wait" : "Bag your item";
    // waiting on Bev only once there's nothing left to scan: until then, carry on
    if (approvals && !belt.length && !pending.length && !falls.length) return "Approval needed";
    if (beltWait > 0) return "Please wait";
    return "Scan your item";
  }

  function lookTarget() {
    if (look) return L.sx;
    if (frozen || hand) return L.bagX;
    var best = null;
    belt.forEach(function (it) { if (it.bar && barCentre(it) < L.sx + 2 && (!best || barCentre(it) > barCentre(best))) best = it; });
    return best ? barCentre(best) : L.kx;
  }

  function drawLamp(c) {
    var x = L.kx, y = L.kTop - 1.4;
    var on = needed() || encore === 1;
    var lit = on && (shell.reduceMotion || Math.floor(flashT * 3) % 2 === 0);
    var dome = new Path2D();
    dome.arc(x, y, 2.4, Math.PI, 0);
    dome.lineTo(x + 2.4, y + 0.6);
    dome.lineTo(x - 2.4, y + 0.6);
    dome.closePath();
    S.solid(c, dome, lit ? T.red : T.paper, 0.5);
    if (lit && !shell.reduceMotion) {
      // light lines, flashing
      S.ink(c, 0.5, T.paper);
      [[-1, -0.6], [0, -1], [1, -0.6]].forEach(function (d) {
        c.beginPath(); c.moveTo(x + d[0] * 3.4, y - 0.6 + d[1] * 2.6); c.lineTo(x + d[0] * 4.8, y - 0.6 + d[1] * 3.8); c.stroke();
      });
    }
    // the other tills' lamps: busy, later in the day
    if (stage >= 2) {
      [-1, 1].forEach(function (side, i) {
        var ox = L.kx + side * 52;
        if (ox < -4 || ox > WW + 4) return;
        var blink = shell.reduceMotion ? i === 0 : Math.floor(flashT * 2 + i) % 2 === 0;
        c.fillStyle = blink ? T.red : T.ash;
        c.beginPath(); c.arc(ox, L.kTop - 1.4, 2, Math.PI, 0); c.fill();
      });
    }
  }

  // ---------------------------------------------------------------------------
  // The belt, the red line, the shopping
  // ---------------------------------------------------------------------------
  function drawBelt(c) {
    var y = L.belt;
    c.fillStyle = T.ink;
    c.fillRect(-4, y - 0.3, L.beltEnd + 4, 1.9);
    // moving ribs, so you can see it go
    c.save();
    c.beginPath(); c.rect(-4, y - 0.3, L.beltEnd + 4, 1.9); c.clip();
    S.ink(c, 0.35, T.ash);
    var off = beltPos % 3.2;
    for (var x = -4 + off; x < L.beltEnd; x += 3.2) { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 0.6, y + 1.4); c.stroke(); }
    c.restore();
    S.ink(c, 0.5, T.paper);
    c.beginPath(); c.moveTo(-4, y - 0.3); c.lineTo(L.beltEnd, y - 0.3); c.stroke();
  }

  function drawLine(c) {
    var y0 = L.lineTop, y1 = L.belt - 0.2, x = L.sx;
    c.fillStyle = T.red;
    c.fillRect(x - 0.28, y0, 0.56, y1 - y0);
    // aim marks at the top
    var tri = new Path2D();
    tri.moveTo(x - 1.6, y0 - 2.2); tri.lineTo(x + 1.6, y0 - 2.2); tri.lineTo(x, y0); tri.closePath();
    S.solid(c, tri, T.red, 0.4);
  }

  // red brackets round a barcode that can be scanned now
  function drawBrackets(c, it) {
    var cx = barCentre(it), cy = L.belt - 0.3 - it.bar.y;
    var k = shell.reduceMotion ? 0 : Math.abs(Math.sin(clock * 10)) * 0.4;
    var hw = it.bar.half + 1 + k, hh = 1.5 * K + 1 + k, a = 1.3;
    var p = new Path2D();
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) {
      var x = cx + q[0] * hw, y = cy + q[1] * hh;
      p.moveTo(x, y - q[1] * a); p.lineTo(x, y); p.lineTo(x - q[0] * a, y);
    });
    S.ink(c, 1.1);
    c.stroke(p);
    S.ink(c, 0.55, T.red);
    c.stroke(p);
  }

  function drawItems(c) {
    var ready = canScan();
    belt.forEach(function (it) {
      if (look && it === look.item) return;
      S.drawItem(c, it.id, it.x, L.belt - 0.3, K);
      if (it.fruit && !it.looked) {
        // a tag that says there's no barcode
        tag(c, it.x - 2, L.belt - it.h - 2.4, "?");
      }
    });
    if (ready) {
      var on = scannable();
      if (on) drawBrackets(c, on);
    }
    falls.forEach(function (f) {
      var k = f.t / 0.55;
      c.save();
      c.beginPath(); c.rect(L.beltEnd - 20, -10, 40, L.belt + 2.6 + 10); c.clip();
      S.drawItem(c, f.item.id, f.x + k * 3, L.belt - 0.3 + k * k * 22, K, k * 1.4);
      c.restore();
    });
  }

  function tag(c, x, y, text) {
    var s = Math.max(3, L.tmin), r = s * 0.6;
    S.solid(c, S.rr(x - r, y - r, r * 2, r * 2, 0.6), T.red, 0.4);
    S.text(c, text, x, y + 0.25, s, { colour: T.paper });
  }

  // the fruit, held up to the scanner while the till looks it up
  function drawHeldFruit(c) {
    if (!look) return;
    var it = look.item;
    var bob = shell.reduceMotion ? 0 : Math.sin(clock * 3) * 0.3;
    S.drawItem(c, it.id, L.sx, L.belt - 0.3 + bob, K * 1.3);
  }

  // ---------------------------------------------------------------------------
  // The bag, the scale, your hand
  // ---------------------------------------------------------------------------
  function bagPath(x, y, w, h) {
    var p = new Path2D();
    p.moveTo(x - w / 2, y - h);
    p.lineTo(x + w / 2, y - h);
    p.lineTo(x + w / 2 - 1, y);
    p.lineTo(x - w / 2 + 1, y);
    p.closePath();
    return p;
  }

  function drawBag(c) {
    var lift = ease(bag.up) * 8;
    var x = L.bagX, y = L.belt - 0.8 - lift, w = L.bagW, h = L.bagH;
    // back handle
    c.beginPath();
    c.moveTo(x - 4.4, y - h); c.quadraticCurveTo(x, y - h - 9, x + 4.4, y - h);
    S.ink(c, 1.5); c.stroke();
    S.ink(c, 0.6, T.paper); c.stroke();
    // what's in it, poking out of the top
    bag.items.forEach(function (id, i) {
      var spread = [-4.6, 3.8, -0.6, 5.4, -5.6, 1.6][i % 6];
      S.drawItem(c, id, x + spread, y - h + 7 + (i % 3) * 0.8, K * 0.8);
    });
    drops.forEach(function (d) {
      var k = ease(d.t);
      S.drawItem(c, d.item.id, x + 1, L.handY + k * 9 - lift, K * (1 - k * 0.2));
    });
    var body = bagPath(x, y, w, h);
    S.solid(c, body, T.paper, 0.8);
    S.shade(c, body, S.rr(x + w * 0.18, y - h, w, h, 0), 1);
    S.ink(c, 0.8);
    c.stroke(body);
    // the print: a leaf, for life. Not a tick: a green tick is only ever a
    // right answer (DESIGN.md, section 3)
    var lx = x - 1, ly = y - h * 0.48;
    var leaf = new Path2D();
    leaf.moveTo(lx - 3.4, ly + 3);
    leaf.quadraticCurveTo(lx - 4.4, ly - 3.6, lx + 3.6, ly - 3.4);
    leaf.quadraticCurveTo(lx + 3.4, ly + 3.8, lx - 3.4, ly + 3);
    leaf.closePath();
    S.solid(c, leaf, T.accent, 0.5);
    S.line(c, [[lx - 4.2, ly + 3.8], [lx - 3.4, ly + 3], [lx + 2, ly - 2]], 0.5, T.ink);
    if (L.tmin <= 2.4) S.text(c, "Bag for life", x - 1, y - 2.4, 2.4);
    // front handle
    c.beginPath();
    c.moveTo(x - 4.4, y - h + 0.2); c.quadraticCurveTo(x - 0.4, y - h - 6.4, x + 3.6, y - h + 0.2);
    S.ink(c, 1.5); c.stroke();
    S.ink(c, 0.6, T.paper); c.stroke();
    if (lift > 0.5 && !shell.reduceMotion) {
      // lifted: little lines under it
      S.ink(c, 0.5, T.paper);
      [-5, 0, 5].forEach(function (d) { c.beginPath(); c.moveTo(x + d, y + 1.6); c.lineTo(x + d, y + 3.4); c.stroke(); });
    }
  }

  // the scale's display, on the counter front: OK, Wait, and the ritual
  function drawScale(c) {
    // wide enough for "Put back" at a readable size
    var x = L.bagX, y = L.belt + 2.6, w = Math.max(22, S.measure(c, "Put back", L.tmin) + 10.8), h = 8.4;
    L.scaleX = x - w / 2;
    // its label, except on a touch screen, where the Scan button has that corner
    if (!L.compact) S.text(c, "Bagging area", x, y + h + 3.8, Math.max(2.4, L.tmin), { colour: T.paper });
    var waiting = settling();
    var word, bg, fg;
    if (frozen && !waiting) { word = frozen.step === "lift" ? "Lift it" : frozen.step === "back" ? "Put back" : "Wait"; bg = T.paper; fg = T.ink; }
    else if (waiting) { word = "Wait"; bg = T.red; fg = T.paper; }
    else { word = "OK"; bg = T.accent; fg = T.ink; }
    if (waiting && !shell.reduceMotion && Math.floor(flashT * 6) % 2 === 1) { bg = T.paper; fg = T.red; }
    S.solid(c, S.rr(x - w / 2, y, w, h, 1), T.paper, 0.6);
    S.solid(c, S.rr(x - w / 2 + 7.6, y + 1, w - 8.6, h - 2, 0.6), bg, 0.4);
    if (frozen && !waiting) { S.ink(c, 0.6, T.red); c.strokeRect(x - w / 2 + 7.6, y + 1, w - 8.6, h - 2); }
    var size = Math.max(4.6, L.tmin);
    while (S.measure(c, word, size) > w - 10.6 && size > L.tmin) size = Math.max(L.tmin, size - 0.2);
    S.text(c, word, x + 3.3, y + h / 2 + 0.35, size, { colour: fg });
    // the dial: the needle swings until it settles
    var dx = x - w / 2 + 3.9, dy = y + h - 1.6;
    var dial = new Path2D();
    dial.arc(dx, dy, 3, Math.PI, 0);
    dial.closePath();
    S.solid(c, dial, T.paper, 0.4);
    var wob = waiting && !shell.reduceMotion ? Math.sin(clock * 24) * 0.9 * (scale.t / scale.total) : 0;
    var a = -Math.PI / 2 + wob;
    S.line(c, [[dx, dy], [dx + Math.cos(a) * 2.6, dy + Math.sin(a) * 2.6]], 0.5, waiting ? T.red : T.ink);
  }

  function drawHand(c) {
    var lift = ease(bag.up) * 8;
    var from = { x: WW + 6, y: L.handY + 16 };
    if (hand) {
      var k = ease(hand.t);
      var it = hand.item;
      var hx = L.bagX + 1, hy = L.handY;
      // the item flies from the scanner to your hand
      var ix = hand.from.x + (hx - hand.from.x) * k;
      var iy = hand.from.y + (hy - hand.from.y) * k - Math.sin(k * Math.PI) * 8;
      S.hand(c, hx + 0.6, hy + 1.2, from);
      S.drawItem(c, it.id, ix, iy, K);
    } else if (frozen && frozen.up) {
      S.hand(c, L.bagX + 2, L.belt - L.bagH - 3.4 - lift, from);
    } else if (drops.length) {
      S.hand(c, L.bagX + 1.6, L.handY + 6, from);
    } else {
      S.hand(c, L.bagX + 9.6, L.belt - 3.4, from);
    }
  }

  // ---------------------------------------------------------------------------
  // People
  // ---------------------------------------------------------------------------
  function bevPose() {
    var swiping = bev.state === "swipe";
    return {
      phase: bev.phase, walking: bev.walking && !shell.reduceMotion, reach: bev.reach,
      look: swiping ? -1 : bev.state === "out" ? -1 : 1,
      shut: swiping && bev.reach > 0.5,
      shout: mouth("bev") > 0.25, talking: talk.who === "bev" && talking() > 0,
      mug: bev.state !== "swipe", steam: true, xmas: info().xmas, face: bev.state === "out" ? -1 : 1,
      badge: 2.4 * L.bevK * U >= 12        // her name badge, where it's big enough to read
    };
  }
  function bevBase() { return L.belt + 3; }

  function drawQueue(c) {
    // the one at the back first
    for (var i = queue.length - 1; i >= 0; i--) {
      var q = queue[i], at = queueSpot(i);
      if (at.x < -12) continue;
      S.shopper(c, at.x, at.y, at.k, { coat: q.coat, hat: q.hat, look: 1, shout: mouth("q" + i) > 0.25, tache: q.tache });
    }
  }

  // Bev, a little smaller on a narrow screen
  function drawBev(c) {
    c.save();
    c.translate(bev.x, bevBase());
    c.scale(L.bevK, L.bevK);
    S.bev(c, 0, 0, bevPose());
    c.restore();
  }

  // ---------------------------------------------------------------------------
  // Words over the scene: the look-up screen, speech bubbles, the arrow
  // ---------------------------------------------------------------------------
  function hudBoxes() {
    if (boxes) return boxes;
    var base = root.getBoundingClientRect();
    boxes = [];
    Array.prototype.forEach.call(root.querySelectorAll(".kit-hud-tl, .kit-hud-tr, .kit-bar"), function (el) {
      var r = el.getBoundingClientRect();
      if (r.width) boxes.push({ left: r.left - base.left, right: r.right - base.left, bottom: r.bottom - base.top });
    });
    return boxes;
  }
  function hudBottom(left, right) {
    var top = 6;
    hudBoxes().forEach(function (r) { if (left < r.right + 4 && right > r.left - 4) top = Math.max(top, r.bottom + 4); });
    return top;
  }

  // The look-up screen: what's on the scale, four pictures (one of them
  // right) and a clock. A row of four on wide screens, two by two on phones.
  // It sits under the belt, or on a tall phone under the till's chin, so you
  // can see the till looking puzzled, and clear of the touch buttons. A
  // screen too short for that has it over the top. Nothing on it is drawn
  // under 12px.
  function drawLookup(c) {
    if (!look) { tiles = []; return; }
    var narrow = L.narrow;
    var left = 8, right = W - 8, w = right - left;
    var top = (L.belt + 2.4) * U, bottom = H - (L.compact ? 88 : 8);
    look.over = narrow || (L.compact && bottom - top <= 140);
    if (!look.over) {
      bottom = Math.min(bottom, top + Math.max(150, W * 0.3));
    } else if (L.over) {
      top = (L.faceY + L.faceR * 0.85) * U;
      bottom = Math.min(bottom, top + w);
    } else {
      top = hudBottom(left, right);
      bottom = narrow ? Math.min((L.belt + 13) * U, H - 88) : (L.belt - 14) * U;
    }
    if (bottom - top < 120) bottom = Math.min(H - 8, top + 120);
    var h = bottom - top;
    // it fades in and rises a little; it never shrinks its words
    var pop = shell.reduceMotion ? 1 : ease(look.t * 7);
    c.save();
    c.translate(0, (1 - pop) * 8);
    c.globalAlpha = pop;
    // the card: paper, ink edge, the game's colour along the top
    c.fillStyle = T.paper;
    c.fillRect(left, top, w, h);
    c.fillStyle = T.accent;
    c.fillRect(left, top, w, 5);
    S.ink(c, 2);
    c.strokeRect(left, top, w, h);
    // the question and the clock: the question takes two lines rather than
    // getting any smaller than 12px
    var qs = clamp(U * 3.6, 12, 30);
    var left2 = Math.max(0, look.limit - look.t);
    c.font = qs + "px " + T.display;
    var qLines = [look.set.q.toUpperCase()];
    if (c.measureText(qLines[0]).width > w - 16 - qs * 1.6) qLines = wrap(c, qLines[0], w - 16 - qs * 1.6);
    c.fillStyle = T.ink;
    c.textAlign = "left";
    c.textBaseline = "top";
    qLines.forEach(function (ln, k) { c.fillText(ln, left + 8, top + 11 + k * qs * 1.02); });
    c.textAlign = "right";
    c.fillStyle = left2 < 1.5 ? T.red : T.ink;
    if (!look.result) c.fillText(String(Math.ceil(left2)), right - 8, top + 11);
    var barY = top + 15 + qs * (1 + (qLines.length - 1) * 1.02);
    c.fillStyle = T.ink;
    c.fillRect(left + 8, barY, w - 16, 5);
    c.fillStyle = left2 < 1.5 ? T.red : T.accent;
    c.fillRect(left + 9, barY + 1, (w - 18) * (look.result ? 0 : left2 / look.limit), 3);

    var by = barY + 11, bh = bottom - by - 8, gap = 6;
    var ls = clamp(U * 3, 12, 24);
    // what's on the scale, in a dashed frame
    var hw = Math.round(w * (narrow ? 0.27 : 0.19));
    var hx = left + 8;
    c.save();
    c.setLineDash([5, 4]);
    S.ink(c, 1.6);
    c.strokeRect(hx, by, hw, bh);
    c.restore();
    c.font = Math.max(12, ls * 0.85) + "px " + T.display;
    c.fillStyle = T.ink;
    c.textAlign = "center";
    c.textBaseline = "top";
    c.fillText("ON THE SCALE", hx + hw / 2, by + 5);
    var hs = Math.min(hw - 12, bh - ls - 18);
    S.drawFruit(c, look.item.answer, hx + hw / 2, by + ls + 10 + hs * 0.95 + (bh - ls - 18 - hs) / 2, hs, DPR, hw - 14);

    // the four options
    var ox = hx + hw + 8, ow = right - 8 - ox;
    var cols = narrow ? 2 : 4, rows = narrow ? 2 : 1;
    var tw = (ow - gap * (cols - 1)) / cols, th = (bh - gap * (rows - 1)) / rows;
    var side = tw > th * 1.45;
    tiles = [];
    for (var i = 0; i < 4; i++) {
      var tx = ox + (i % cols) * (tw + gap), ty = by + Math.floor(i / cols) * (th + gap);
      var sel = i === look.sel && look.focus;
      var res = look.result;
      var isAns = res && i === look.answer, isPick = res && i === res.i;
      // right or wrong: the right picture turns green, a wrong pick gets a red edge
      c.fillStyle = isAns ? T.right : T.paper;
      c.fillRect(tx, ty, tw, th);
      if (sel && !res) {
        // where the arrow keys are: a heavier frame, in ink, as green only ever means right
        S.ink(c, 1.6); c.strokeRect(tx, ty, tw, th);
        S.ink(c, 3.4); c.strokeRect(tx + 2.4, ty + 2.4, tw - 4.8, th - 4.8);
      } else {
        S.ink(c, isPick ? 3.4 : 1.6, isPick && !res.ok ? T.red : T.ink);
        c.strokeRect(tx, ty, tw, th);
      }
      var name = S.FRUIT[look.opts[i]].name.toUpperCase();
      c.font = ls + "px " + T.display;
      c.fillStyle = T.ink;
      var lines, ps;
      if (side) {
        // picture on the left, name on the right
        ps = Math.min(th - 10, tw * 0.46);
        S.drawFruit(c, look.opts[i], tx + 6 + ps / 2, ty + th / 2 + ps * 0.46, ps, DPR, ps);
        lines = wrap(c, name, tw - ps - 16);
        c.textAlign = "left";
        c.textBaseline = "middle";
        lines.forEach(function (ln, k) { c.fillText(ln, tx + ps + 10, ty + th / 2 + (k - (lines.length - 1) / 2) * ls * 0.98 + 1); });
      } else {
        lines = wrap(c, name, tw - 8);
        var labelH = lines.length * ls * 0.95 + 4;
        c.textAlign = "center";
        c.textBaseline = "bottom";
        lines.forEach(function (ln, k) { c.fillText(ln, tx + tw / 2, ty + th - 4 - (lines.length - 1 - k) * ls * 0.95); });
        ps = Math.min(tw - 10, th - labelH - 12);
        S.drawFruit(c, look.opts[i], tx + tw / 2, ty + 8 + ps * 0.96, ps, DPR, tw - 14);
      }
      // the number to press
      var nr = clamp(ls * 0.7, 9.5, 16);
      c.fillStyle = T.ink;
      c.beginPath(); c.arc(tx + nr + 3, ty + nr + 3, nr, 0, Math.PI * 2); c.fill();
      c.fillStyle = T.paper;
      c.font = (nr * 1.3) + "px " + T.display;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(String(i + 1), tx + nr + 3, ty + nr + 3.6);
      tiles.push({ x: tx, y: ty, w: tw, h: th });
      // and a tick or a cross in its corner, so it's never colour alone
      if (isAns || isPick) {
        var mr = nr * 1.15, mx = tx + tw - mr - 4, my = ty + mr + 4, ma = mr * 0.45;
        c.beginPath(); c.arc(mx, my, mr, 0, Math.PI * 2);
        c.fillStyle = isAns ? T.right : T.red; c.fill();
        c.lineWidth = 2; c.strokeStyle = T.ink; c.stroke();
        c.beginPath();
        if (isAns) { c.moveTo(mx - ma, my); c.lineTo(mx - ma * 0.25, my + ma * 0.7); c.lineTo(mx + ma, my - ma * 0.65); }
        else { c.moveTo(mx - ma * 0.75, my - ma * 0.75); c.lineTo(mx + ma * 0.75, my + ma * 0.75); c.moveTo(mx + ma * 0.75, my - ma * 0.75); c.lineTo(mx - ma * 0.75, my + ma * 0.75); }
        c.lineWidth = 2.6; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = T.paper; c.stroke();
      }
    }
    c.restore();
  }

  function wrap(c, text, maxW) {
    var words = text.split(" "), lines = [""];
    words.forEach(function (wd) {
      var tryLine = lines[lines.length - 1] ? lines[lines.length - 1] + " " + wd : wd;
      if (c.measureText(tryLine).width > maxW && lines[lines.length - 1]) lines.push(wd);
      else lines[lines.length - 1] = tryLine;
    });
    return lines.slice(0, 2);
  }

  // Where each speaker's bubble comes from, in CSS pixels, and which side of
  // them it's on (mid: how high up it hangs, if that isn't level with them,
  // and top: how high it may go)
  function anchor(who) {
    if (who === "dennis") return { x: L.dennis.x * U, y: L.dennis.y * U, side: L.over ? "up" : "right" };
    if (who === "bev" && L.chin) return { x: (bev.x + 6.4 * L.bevK) * U, y: (L.belt - 19) * U, side: "right", mid: L.bevSays * U, top: L.mouthB * U };
    if (who === "bev") return { x: bev.x * U, y: (bevBase() - 37 * L.bevK) * U, side: "up" };
    var at = queueSpot(parseInt(who.slice(1), 10));
    return { x: Math.max(4, at.x) * U, y: (at.y - 34 * at.k) * U, side: "up" };
  }

  // A speech bubble: paper, a thick ink outline, a tail to the speaker, two
  // short lines of capitals at most (DESIGN.md, section 7)
  // how a bubble's words fall into lines, and its sizes
  function bubbleText(c, who, text, inset) {
    var key = who + text, known = wraps[key];
    inset = inset || (known && known.inset);
    var a = anchor(who), over = L.over && who === "dennis";
    // on a very small screen a long line of Dennis's comes in over the blank
    // side of his screen, so it still fits in two lines
    if (inset) a.x = L.dennisIn * U;
    var size = over ? clamp(U * 4, 14, 22) : clamp(U * 3.3, 12, 28);
    c.font = size + "px " + T.display;
    var pad = size * (L.narrow ? 0.42 : 0.5);
    var gap = L.narrow ? 4 : size * 0.7;
    if (!known) {
      var maxW = over ? Math.min(W - 16, size * 17)
        : who === "bev" && L.chin ? (L.bagX - 10 - L.bevX - 6.4 * L.bevK) * U - gap      // (she keeps off what's in your hand)
        : a.side === "right" ? Math.min(W - a.x - gap - (L.narrow ? 4 : 14), size * 15)
        : Math.min(size * 13, L.narrow ? Math.max(W * 0.52, Math.min(W * 0.62, 160)) : W * 0.46);
      maxW = Math.max(maxW, size * 6);
      known = { inset: !!inset, lines: wrapEven(c, text.toUpperCase(), maxW - pad * 2), w: 0 };
      if (known.lines.length > 2 && who === "dennis" && L.narrow && !L.over && !inset) return bubbleText(c, who, text, true);
      known.lines.forEach(function (l) { known.w = Math.max(known.w, c.measureText(l).width); });
      wraps[key] = known;
    }
    return { a: a, size: size, pad: pad, gap: gap, lines: known.lines, w: known.w };
  }

  function drawBubble(c, b, placed) {
    if (b.who === "bev" && bev.state === "off") return;
    if (look && (look.over || b.who === "dennis")) return;      // (under the card, or on it: it's the question)
    var bt = bubbleText(c, b.who, b.text);
    var a = bt.a, size = bt.size, pad = bt.pad, gap = bt.gap, lines = bt.lines, lh = size * 1.02;
    var bw = bt.w + pad * 2, bh = lines.length * lh + pad * 1.2;
    var bx, by;
    if (a.side === "right") {
      bx = clamp(a.x + gap, 6, W - bw - 4);
      by = a.mid ? Math.max(a.top, a.mid - bh / 2) : a.y - bh / 2;
    } else {
      bx = clamp(a.x - bw / 2, 6, W - bw - 6);
      // nobody's words go over Dennis's face, if there's room to one side
      if (b.who !== "dennis" && !L.narrow) bx = Math.max(6, Math.min(bx, (L.kx - L.faceR * 0.85 - 1) * U - bw));
      by = a.y - bh - size * 0.7;
    }
    var top = hudBottom(bx, bx + bw);
    by = clamp(by, top, H - bh - 6);
    for (var tries = 0; tries < 4; tries++) {
      var hit = null;
      for (var k = 0; k < placed.length; k++) {
        var o = placed[k];
        if (bx < o.x + o.w + 4 && bx + bw + 4 > o.x && by < o.y + o.h + 4 && by + bh + 4 > o.y) { hit = o; break; }
      }
      if (!hit) break;
      by = hit.y + hit.h + 6;
      if (by + bh > H - 6) by = hit.y - bh - 6;
    }
    placed.push({ x: bx, y: by, w: bw, h: bh });
    var pop = shell.reduceMotion ? 1 : clamp(b.t * 8, 0, 1);
    c.save();
    c.globalAlpha = Math.min(pop, clamp((b.life - b.t) * 3, 0, 1));
    var r = Math.min(9, bh / 2);
    c.beginPath();
    if (a.side === "right" && !a.mid) {
      var ty = clamp(a.y, by + r + 2, by + bh - r - 2);
      c.moveTo(bx + r, by);
      c.arcTo(bx + bw, by, bx + bw, by + bh, r);
      c.arcTo(bx + bw, by + bh, bx, by + bh, r);
      c.arcTo(bx, by + bh, bx, by, r);
      c.lineTo(bx, ty + 5);
      c.lineTo(Math.min(a.x + 2, bx - 7), a.y);
      c.lineTo(bx, ty - 4);
      c.arcTo(bx, by, bx + bw, by, r);
    } else {
      var under = by > a.y;
      var tx = clamp(a.x, bx + 12, bx + bw - 12), lean = a.mid ? clamp(a.x + 2, bx - 8, bx + 10) : tx - 2;
      c.moveTo(bx + r, by);
      if (under) { c.lineTo(tx - 5, by); c.lineTo(tx - 2, by - size * 0.7); c.lineTo(tx + 6, by); }
      c.arcTo(bx + bw, by, bx + bw, by + bh, r);
      c.arcTo(bx + bw, by + bh, bx, by + bh, r);
      if (!under) { c.lineTo(tx + 6, by + bh); c.lineTo(lean, by + bh + size * 0.7); c.lineTo(tx - 5, by + bh); }
      c.arcTo(bx, by + bh, bx, by, r);
      c.arcTo(bx, by, bx + bw, by, r);
    }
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
    lines.forEach(function (l, i) { c.fillText(l, bx + bw / 2, by + pad * 0.7 + i * lh); });
    c.restore();
  }
  function wrapAll(c, text, maxW) {
    var words = text.split(" "), lines = [""];
    words.forEach(function (wd) {
      var tryLine = lines[lines.length - 1] ? lines[lines.length - 1] + " " + wd : wd;
      if (c.measureText(tryLine).width > maxW && lines[lines.length - 1]) lines.push(wd);
      else lines[lines.length - 1] = tryLine;
    });
    return lines;
  }
  // The same number of lines, evened out, so one never ends up as a word on
  // its own
  function wrapEven(c, text, maxW) {
    var best = wrapAll(c, text, maxW);
    for (var w = maxW * 0.95; best.length > 1 && w > maxW * 0.5; w -= maxW * 0.05) {
      var lines = wrapAll(c, text, w);
      if (lines.length > best.length) break;
      best = lines;
    }
    return best;
  }

  // The pointer (DESIGN.md, section 10, as in Speak to a Human): a dashed
  // paper ring round the one thing to deal with now, and a word on its edge.
  // r is in world units; at says which edge the word sits on.
  function drawRing(c, r, word, at) {
    var x = r.x * U, y = r.y * U, w = r.w * U, h = r.h * U;
    var calm = shell.reduceMotion;
    c.save();
    c.beginPath();
    c.roundRect ? c.roundRect(x, y, w, h, Math.min(8, h / 2)) : c.rect(x, y, w, h);
    var px = clamp(U * 3, 12, 24), thick = Math.max(3, U * 0.5);
    c.lineWidth = thick + 2;
    c.strokeStyle = T.ink;
    c.stroke();
    c.lineWidth = thick;
    c.strokeStyle = T.paper;
    c.setLineDash([thick * 7 / 3, thick * 5 / 3]);
    c.lineDashOffset = calm ? 0 : -clock * thick * 20 / 3;
    c.stroke();
    c.setLineDash([]);
    c.font = px + "px " + T.display;
    var tw = c.measureText(word.toUpperCase()).width + px * 1.2, th = px * 1.75;
    var bob = calm ? 0 : Math.sin(clock * 6) * 1.5;
    var tx, ty;
    if (at === "left" && x - tw - 4 >= 4) { tx = x - tw - 4 + bob; ty = y + h / 2 - th / 2; }
    else if (at === "bottom") { tx = x + w / 2 - tw / 2; ty = y + h + 3 + bob; }
    else { tx = x + w / 2 - tw / 2; ty = y - th - 3 + bob; }
    tx = clamp(tx, 4, W - tw - 4);
    ty = clamp(ty, 4, H - th - 4);
    c.beginPath();
    c.roundRect ? c.roundRect(tx, ty, tw, th, 4) : c.rect(tx, ty, tw, th);
    c.fillStyle = T.ink;
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = T.paper;
    c.stroke();
    c.fillStyle = T.paper;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    c.fillText(word.toUpperCase(), tx + tw / 2, ty + th / 2 + px * 0.36);
    c.restore();
    return { x: Math.min(x, tx), y: Math.min(y, ty), w: Math.max(x + w, tx + tw) - Math.min(x, tx), h: Math.max(y + h, ty + th) - Math.min(y, ty) };
  }

  // The words for each move, for how you're playing: touch, the mouse, keys,
  // or (not yet known) keys and the mouse both. On keys a word keeps its
  // rule and adds the key ("Scan on the line: Space").
  function moveWord(move) {
    var how = touching() ? "touch" : lastMode || "both";
    var key = { scan: { mouse: "click", keys: "Space", both: "Space" }, bag: { mouse: "click", keys: "B", both: "B" } }[move];
    var base = { scan: "Scan on the line", bag: "Bag on OK", lift: "Lift it", back: "Put back" }[move];
    if (move === "lift" || move === "back") key = { mouse: "click", keys: "B", both: "B" };
    return how === "touch" ? base : base + ": " + key[how];
  }

  // where the scale's readout is, in world units (as drawScale draws it)
  function scaleRect() {
    var w = Math.max(22, 12 / U * 2 + 10.8);
    if (ctx) w = Math.max(22, S.measure(ctx, "Put back", L.tmin) + 10.8);
    return { x: L.bagX - w / 2 - 1.2, y: L.belt + 2.6 - 1.2, w: w + 2.4, h: 8.4 + 2.4 };
  }

  // where a tick or a cross for the scale lands: just off its right end
  function scaleMark() {
    var r = scaleRect();
    var size = Math.max(2.2, 9 / U) + 0.4;
    return { x: Math.min(r.x + r.w + size, WW - size - 0.4), y: r.y + r.h / 2 };
  }

  // The one thing the pointer teaches right now, until you've shown you
  // know it, and again after a mistake.
  function hint() {
    if (phase !== "play" || look) return null;
    var sr = scaleRect();
    if (frozen && !learned.ritual) {
      if (settling()) return { r: sr, word: "Wait for OK", at: "top" };
      if (frozen.step === "lift") return { r: sr, word: moveWord("lift"), at: "top" };
      if (frozen.step === "back") return { r: sr, word: moveWord("back"), at: "top" };
      return null;
    }
    if (frozen) return null;
    if (hand && hand.t >= 1 && (!learned.bag || learned.redoBag)) {
      return { r: sr, word: settling() ? "Wait for OK" : moveWord("bag"), at: "top" };
    }
    if (!hand && (!learned.scan || learned.redoScan) && beltWait <= 0) {
      // round the next barcode, once it's close to the red line
      var next = null;
      belt.forEach(function (it) {
        if (it.bar && barCentre(it) > L.sx - 14 && barCentre(it) < L.sx + it.bar.half + 1 && (!next || barCentre(it) > barCentre(next))) next = it;
      });
      if (next) {
        var cx = barCentre(next), cy = L.belt - 0.3 - next.bar.y, hw = next.bar.half + 1.8, hh = 1.5 * K + 1.8;
        // the word above it, clear of the Early or Perfect that lands under the belt
        return { r: { x: cx - hw, y: cy - hh, w: hw * 2, h: hh * 2 }, word: moveWord("scan"), at: "top" };
      }
    }
    return null;
  }

  // A move's ring is due: you've yet to scan (or to scan again, after a
  // miss) and a barcode's on its way, or you're holding something you've yet
  // to bag. A meter's ring waits for it rather than flashing up in between.
  function moveDue() {
    if (phase !== "play" || look || frozen) return false;
    if (hand) return !learned.bag || learned.redoBag;
    if (learned.scan && !learned.redoScan) return false;
    return beltWait > 0 || belt.some(function (it) { return it.bar && barCentre(it) < L.sx + it.bar.half + 1; });
  }

  // The meters decide the shop, so each gets the pointer once a run, the
  // first time it matters: the clock ("Pay before 0:00") as the first notice
  // lifts, the items ("Bag all 6") after the first thing's bagged, and the
  // suspicion lights from the trolley on. One at a time, and a move's ring
  // always goes first: in the basket the clock waits until you've scanned
  // and bagged one thing.
  var TAG_LEN = 2;
  function tell(what, word, delay) {
    if (told[what] || N.flags.clip) return;
    told[what] = true;
    tagQ.push({ what: what, word: word, t: -(delay || 0) });   // one at a time: they queue
  }
  function tagRect() {
    if (ptag.what === "sus") {
      var g = L.gauge;
      if (!g) return null;
      return { r: { x: g.x - 0.8, y: g.y - 0.8, w: g.w + 1.6, h: g.h + 1.6 }, at: "left" };
    }
    var el = hudEls && (ptag.what === "clock" ? hudEls.time : hudEls.items);
    var p = el && el.parentNode;
    if (!p) return null;
    var box = root.getBoundingClientRect(), e = p.getBoundingClientRect(), pad = 5;
    return { r: { x: (e.left - box.left - pad) / U, y: (e.top - box.top - pad) / U, w: (e.width + pad * 2) / U, h: (e.height + pad * 2) / U }, at: "bottom" };
  }

  // a green tick or a red cross, on the thing itself
  function drawMarks(c) {
    marks.forEach(function (m) {
      var k = m.t / 0.6, r = Math.max(2.2, 9 / U);
      c.save();
      c.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4;
      var y = m.y - (shell.reduceMotion ? 0 : k * 1.5);
      S.solid(c, S.ell(m.x, y, r, r), m.ok ? T.right : T.red, Math.max(0.4, 2 / U));
      var a = r * 0.45;
      if (m.ok) S.line(c, [[m.x - a, y + a * 0.05], [m.x - a * 0.25, y + a * 0.7], [m.x + a, y - a * 0.65]], Math.max(0.5, 2.6 / U), T.paper);
      else {
        S.line(c, [[m.x - a * 0.75, y - a * 0.75], [m.x + a * 0.75, y + a * 0.75]], Math.max(0.5, 2.6 / U), T.paper);
        S.line(c, [[m.x + a * 0.75, y - a * 0.75], [m.x - a * 0.75, y + a * 0.75]], Math.max(0.5, 2.6 / U), T.paper);
      }
      c.restore();
    });
  }

  // the screen's edge flashes with the last result
  function drawVerdict(c) {
    if (!verdict) return;
    var k = shell.reduceMotion ? 1 : 1 - verdict.t / 0.5;
    c.save();
    c.globalAlpha = 0.85 * k;
    c.strokeStyle = verdict.ok ? T.right : T.red;
    c.lineWidth = 10;
    c.strokeRect(5, 5, W - 10, H - 10);
    c.restore();
  }

  function drawFloats(c) {
    floats.forEach(function (f) {
      var k = f.t / f.life;
      var size = Math.max(3.4, 13 / U), x = f.x, room = L.scaleX - 0.8;
      // under the belt, a long one keeps off the scale, which you're about to
      // read: a bit smaller, then further left
      if (f.y > L.belt) {
        while (S.measure(c, f.text, size) / 2 > room - x && size > 13 / U) size = Math.max(13 / U, size - 0.2);
        x = Math.min(x, room - S.measure(c, f.text, size) / 2);
      }
      c.save();
      c.globalAlpha = 1 - k * k;
      S.text(c, f.text, x, f.y + 0.6 - k * 2, size, { base: "bottom", stroke: size * 0.3,      // (never up into the tick)
        colour: f.kind === "miss" ? T.red : f.kind === "perfect" ? T.right : T.paper });
      c.restore();
    });
  }

  function drawFx(c) {
    fx.forEach(function (e) {
      var k = e.t / e.life;
      if (e.kind === "puff") {
        // white circles with the accent behind (DESIGN.md, section 7)
        c.save();
        c.globalAlpha = 1 - k;
        [[-1.4, 0, 1.2], [0.6, -0.8, 1.5], [1.8, 0.3, 1]].forEach(function (b) {
          c.fillStyle = T.accent;
          c.beginPath(); c.arc(e.x + b[0] * (1 + k) + 0.5, e.y + b[1] - k * 3 + 0.5, b[2] * (0.7 + k), 0, 7); c.fill();
          c.fillStyle = T.paper;
          c.beginPath(); c.arc(e.x + b[0] * (1 + k), e.y + b[1] - k * 3, b[2] * (0.7 + k), 0, 7); c.fill();
        });
        c.restore();
      } else if (e.kind === "flash") {
        c.save();
        c.globalAlpha = 1 - k;
        S.ink(c, 0.5, T.paper);
        for (var i = 0; i < 6; i++) {
          var a = i * Math.PI / 3, r0 = 2 + k * 3, r1 = r0 + 2;
          c.beginPath();
          c.moveTo(L.sx + Math.cos(a) * r0, L.lineTop + 6 + Math.sin(a) * r0);
          c.lineTo(L.sx + Math.cos(a) * r1, L.lineTop + 6 + Math.sin(a) * r1);
          c.stroke();
        }
        c.restore();
      }
    });
  }

  // The shutters come down when the shop shuts, out of an ink box along the
  // top, so the HUD stays on black and readable all the way down
  function drawShutter(c) {
    if (!shutter) return;
    var top = hudBottom(0, W) / U;
    var h = top + ease(shutter) * (WH - top);
    c.fillStyle = T.ink;
    c.fillRect(-1, -1, WW + 2, top + 1);
    S.ink(c, 0.6, T.ash);
    c.beginPath(); c.moveTo(-1, top); c.lineTo(WW + 1, top); c.stroke();
    c.fillStyle = T.paper;
    c.fillRect(0, top, WW, h - top);
    S.ink(c, 0.6);
    for (var y = h; y > top; y -= 3.2) { c.beginPath(); c.moveTo(0, y); c.lineTo(WW, y); c.stroke(); }
    c.fillStyle = S.dots(c, T.ink, 1.2);
    c.fillRect(0, top, WW, h - top);
    c.fillStyle = T.red;
    c.fillRect(0, h - 2.4, WW, 2.4);
    S.ink(c, 0.6);
    c.strokeRect(-1, h - 2.4, WW + 2, 2.4);
    // a sign, hung on the shutter
    var sy = h - WH * 0.3, sx = WW / 2;
    if (sy > top + 6) {
      S.line(c, [[sx - 7, sy - 9], [sx, sy - 14], [sx + 7, sy - 9]], 0.6);
      c.save();
      c.translate(sx, sy);
      c.rotate(-0.05);
      S.solid(c, S.rr(-14, -9, 28, 12, 1), T.red, 0.8);
      S.ink(c, 0.5, T.paper);
      c.strokeRect(-12.6, -7.6, 25.2, 9.2);
      S.text(c, "Closed", 0, -2.8, 6.4, { colour: T.paper });
      c.restore();
    }
  }

  function render() {
    if (!ctx || !run) return;
    if (!noticed && (shell.state() === "countdown" || shell.state() === "playing")) {
      noticed = true;
      var ms = stage === 0 ? 6000 : 5500;
      shell.brief({ title: "Stage " + (stage + 1) + ": " + info().name, text: info().brief, ms: ms });
      noticeEnd = now() + ms;
    }
    if (!back) buildBack();
    if (!front) buildFront();
    var c = ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    var sx = 0, sy = 0;
    if (shake > 0 && !shell.reduceMotion) { sx = (Math.random() - 0.5) * 5 * shake; sy = (Math.random() - 0.5) * 5 * shake; }
    c.drawImage(back, sx * DPR, sy * DPR);
    c.setTransform(DPR * U, 0, 0, DPR * U, sx * DPR, sy * DPR);
    drawLamp(c);
    drawScreen(c);
    drawQueue(c);
    if (bev.state !== "off") drawBev(c);
    drawBelt(c);
    drawItems(c);
    if (!look) drawLine(c);
    c.setTransform(DPR, 0, 0, DPR, sx * DPR, sy * DPR);
    c.drawImage(front, 0, 0, W, H);
    c.setTransform(DPR * U, 0, 0, DPR * U, sx * DPR, sy * DPR);
    if (look) { drawLine(c); drawHeldFruit(c); }
    drawReceipt(c);
    drawBasket(c);
    drawScale(c);
    drawBag(c);
    drawHand(c);
    drawFx(c);
    drawFloats(c);
    drawMarks(c);
    drawShutter(c);

    // words, in screen pixels, so they stay readable on a phone
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (++boxAge > 60) { boxes = null; boxAge = 0; }
    drawLookup(c);
    var placed = [];
    // the pointer: a move's ring first; a meter's ring only while no move needs one
    var h = hint(), m = null;
    if (ptag && phase !== "play") ptag = null;
    // it waits for the move (or the look-up, or an accusation, or Bev, whose
    // words go by the suspicion lights on a tall screen), then has its full
    // turn; cut off after most of its turn, it's had it
    var due = moveDue() || (ptag && ptag.what === "sus" && L.chin && bubbles.some(function (b) { return b.who === "bev"; }));
    if ((h || look || frozen || due) && ptag) {
      if (ptag.t > TAG_LEN * 0.6) ptag = null;
      else ptag.t = Math.min(ptag.t, 0);
    }
    if (!h && !look && !frozen && !due && ptag && ptag.t >= 0) m = tagRect();
    var ring = h ? h : m ? { r: m.r, word: ptag.word, at: m.at } : null;
    if (DEBUG) ringWord = ring ? ring.word : "";
    var drawn = null;
    if (ring) {
      // measured first, so speech bubbles keep clear of it
      drawn = drawRing(c, ring.r, ring.word, ring.at);
      placed.push(drawn);
    }
    bubbles.forEach(function (b) { drawBubble(c, b, placed); });
    // drawn again on top of any bubble that couldn't get out of its way
    if (ring) drawRing(c, ring.r, ring.word, ring.at);
    drawVerdict(c);
  }

  // ---------------------------------------------------------------------------
  // Start it up
  // ---------------------------------------------------------------------------
  shell = N.createGame({
    root: root,
    slug: "unexpected-item",
    title: "Unexpected Item",
    stamp: "Approval needed",
    tilt: -4,
    note: "Four shops, one machine, one assistant.",
    pitch: "Scan your own shopping. The machine thinks you're stealing it.",
    hints: {
      keys: "Space: scan on the line. B: bag on OK. 1 to 4 for loose fruit. P to pause.",
      touch: "Scan on the line with the Scan button. Bag on OK with the Bag button."
    },
    againLabel: "Shop again",
    daily: true,
    smallCallouts: true,
    fullOnTouch: true,       // in a phone's square the notice and the stamps cover what they're about
    keys: {
      up: [], down: [],
      left: ["ArrowLeft", "KeyA"], right: ["ArrowRight", "KeyD"],
      action: ["Space", "ArrowUp", "KeyW"],
      bag: ["KeyB", "ArrowDown", "KeyS"],
      one: ["Digit1", "Numpad1"], two: ["Digit2", "Numpad2"], three: ["Digit3", "Numpad3"], four: ["Digit4", "Numpad4"]
    },
    pad: { action: [0, 7], bag: [1, 6] },
    touch: [
      { key: "bag", label: "Bag", icon: "Bag", side: "left" },
      { key: "action", label: "Scan", icon: "Scan", side: "right" }
    ],
    reset: reset,
    update: function (dt, input) { update(dt, input); },
    render: function () { render(); },
    resize: resize
  });
  T = shell.tokens;
  S.init(T, U * DPR);

  // taps and clicks on the screen itself (the buttons look after themselves)
  root.addEventListener("pointerdown", function (e) {
    if (shell.state() !== "playing") return;
    lastMode = e.pointerType === "mouse" ? "mouse" : "touch";
    if (e.pointerType === "mouse" && e.button !== 0) return;
    var t = e.target;
    if (t && t.closest && t.closest(".kit-pad, .kit-bar, .kit-panel, button, a")) return;
    var box = root.getBoundingClientRect();
    taps.push({ x: e.clientX - box.left, y: e.clientY - box.top });
  });

  // and the keys, so the hints can say "Space" rather than "click"
  document.addEventListener("keydown", function (e) {
    if (shell.state() === "playing" && /^(Space|Key[BSWAD]|Arrow|Digit[1-4])/.test(e.code || "")) lastMode = "keys";
  });

  // The canvas font may arrive after the first frame: redraw the signs when it does
  if (document.fonts && document.fonts.load) {
    document.fonts.load("12px " + T.display).then(function () { back = null; front = null; S.flush(); });
  }

  if (DEBUG) {
    window.__unexpectedItem = {
      state: function () { return shell.state(); },
      run: function () { return run; },
      stage: function () { return stage; },
      sus: function () { return sus; },
      belt: function () { return belt; },
      score: function () { return { stage: stage + 1, score: Math.round(run.score), accused: run.accused, scanned: run.scanned, perfect: run.perfect, left: Math.round(timeLeft) }; },
      accuse: function () { accuse("bag"); },
      setSus: function (v) { sus = v; },
      tiles: function () { return tiles; },
      shut: function () { timeLeft = 0.01; },
      dealt: function () { return dlog.slice(); },
      idle: function (secs) { if (auto) auto.cool = secs; },
      bagAt: function () { return { x: L.bagX * U, y: (L.belt - L.bagH / 2) * U }; },
      // every line anyone says that would take more than two lines on this screen
      longLines: function () {
        var out = [], names = Object.keys(S.FRUIT).map(function (k) { return S.FRUIT[k].name; });
        function each(v, f) { if (typeof v === "string") f(v); else if (Array.isArray(v)) v.forEach(function (x) { each(x, f); }); else if (v) Object.keys(v).forEach(function (k) { each(v[k], f); }); }
        function check(who, text) {
          var variants = /\{name\}|\{wrong\}/.test(text) ? names.map(function (n) { return fill(text, { name: n, wrong: n }); }) : [text.replace("{veg}", "an apple")];
          variants.forEach(function (t) { var n = bubbleText(ctx, who, t).lines.length; if (n > 2) out.push(who + " (" + n + "): " + t); });
        }
        each(SAY, function (t) { check("dennis", t); });
        STAGES.forEach(function (s) { check("dennis", s.hello); });
        each(BEV, function (t) { check("bev", t); });
        each(QUEUE, function (t) { check("q0", t); check("q1", t); });
        return out;
      },
      // everything a test needs to play by the rules, in one snapshot
      peek: function () {
        return {
          state: shell.state(), phase: phase, stage: stage, sx: L.sx, speed: info().belt * mods.belt, beltWait: beltWait,
          bars: belt.filter(function (b) { return b.bar; }).map(function (b) { return { c: barCentre(b), half: b.bar.half }; }),
          hand: !!hand, handReady: !!hand && hand.t >= 1, settling: scale.t, frozen: frozen ? frozen.step : null,
          look: look ? { answer: look.answer, t: look.t, limit: look.limit, result: !!look.result } : null,
          score: Math.round(run.score), accused: run.accused, perfect: run.perfect, scanned: run.scanned,
          timeLeft: timeLeft, approvals: approvals, sus: sus, bev: bev.state, U: U,
          falseAlarms: run.falseAlarms, fault: st.fault, streak: streak, ring: ringWord
        };
      }
    };
  }
})();
