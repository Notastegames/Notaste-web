// Slop Cannon: you run a content farm's cannon. A giant phone stands on the
// right, its feed scrolling up: real people's posts (their dinner, a blurry
// cat, Nan's jumper) and posts that are slop already. Point at one, hold, let
// go, and a ball of AI slop (green goo carrying a hand with too many fingers,
// a melting dog, a soldier carved from bread) lands on its picture.
//
// THE JOKE. The platform pays you in engagement for slopping a real post,
// and docks you for slop on slop (it downranks duplicate content), so the
// slop needs real people to feed on. The splash slides off to show what the
// slop's made of their picture: every kind of post has its own daft AI
// version (art.js, slopPicture) and a new caption about it (REAL, below), so
// each shot is a joke with its own punchline. The feed turns green as you go,
// the people who posted shout at you, and bots pile into the comments. It's
// aimed at the platforms that reward this, never at the people scrolling
// past or posting their tea: they're the ones getting slopped, and they're
// not happy.
//
// THE LOOP. Point at a post with the mouse or a finger, or step from one real
// post to the next with the arrow keys or a stick. Hold to charge: red
// brackets come up the feed from just under that post, rest on it, go a bit
// past and come back, always at the same beat, with a dotted arc to where the
// shot will land by the time it gets there (the feed keeps moving), a ghost of
// the blob, and a tag saying what it's worth. Let go to fire; let go a moment
// after the brackets leave a real post and it still goes to that post (GRACE),
// so the brackets you saw are the shot you get. Real posts slopped in a row
// build a chain, which multiplies what real posts pay (x1.25 a post, up to
// x3) and speeds the brackets up. Every fourth in a row goes viral: the slop
// spreads to the posts either side. A shot that only gets slop costs 25 and
// breaks the chain; a miss, a bounce or a catch breaks it too.
//
// When there's nothing real left on the screen, somebody's thumb comes in and
// flicks the feed on to the next real post, once the last one's been up long
// enough to be seen, or at once if you're holding the button down for it.
//
// THE ROUND. Three stages and a final push, each with an engagement target,
// about two and a half minutes in all. Miss a stage's target and the board
// pulls the funding: the round ends there. How hard it is goes by posts, not
// by how big they are, so it's the same on a phone, an iPad and a laptop. The
// targets are set against people playing at human speed: somebody on their
// first go usually gets past stage 1 and goes out at 2 or 3, somebody who's
// got the hang of it beats the final push about half the time.
//   1. The feed (35s, target 1,200). Real posts and slop. Learn to aim.
//   2. Context added (38s, target 3,000). Fact checks turn up in the feed:
//      hit one and the slop bounces straight back, and if it lands on the
//      cannon it jams it for a second and a half. Trending posts (a red tag)
//      are worth triple. The feed is faster.
//   3. Moderation (40s, target 4,000). The Moderator: one man in a window
//      cleaner's cradle on the side of the phone, with a very small net on a
//      very long pole. He follows where you're aiming, slowly, and catches
//      what comes down on it. After three catches he goes on lunch.
//   4. The final push (35s, target 8,000). Everything, faster, and fewer
//      real people. Beat the target for approval.
//
// TEACHING IT IN THE FIRST SECONDS. The move has one name everywhere: slop a
// real post. The first notice says the goal, the move and the cost. Then the
// pointer teaches in play, one thing at a time: "Slop this" on a real post
// (its arrow in the post's picture, its word on an ink tag across the post's
// top, on the lowest real post there's room for), "Let go now" while the
// brackets are on one, a ring round the target ("Fill it to pass") the first
// time it moves and a ring round the clock ("Short at 0:00: out"). Every shot
// says right or wrong where it lands: a green tick and the points, or a red
// cross and what went wrong, over anything else there, and the screen's edge
// flashes the same colour. A wrong shot brings "Slop this" back, three times
// a round at most. Stamps land over the room, never over the feed. Stage 1's
// feed scrolls slowly until the first real post is slopped.
//
// Between stages you pick one upgrade of three, each with a catch (UPGRADES):
// More fingers (every splash gets the post next door too; slower to load),
// Bot farm (B: ten seconds of double engagement once a stage; targets up a
// tenth), Engagement bait (slopped posts keep paying for five seconds; fewer
// real posts), Content calendar (everything's faster, the feed as well), Rage
// bait (real posts pay a third more; more fact checks), Pay for reach (more
// trending posts; targets up a fifth), and before the final push, Lay off the
// moderator (no Moderator; twice the fact checks, out of spite).
//
// SCORING. Engagement: a real post 100 and a trending one 300, times the
// chain; slop, or a post that's slop already, costs 25 (never taking a
// stage below nothing). Bots double what real posts pay.
//
// THE LADDER. Approved: beat the final push's target. Pending review: got
// to the end. Not approved: funding pulled at stage 2 or 3. Rejected:
// funding pulled at stage 1. The results say how far over or short of the
// target you were, and how much of the feed ended up slop.
//
// WHO TALKS. One at a time, and people finish: whoever's just been slopped
// first, the Gaffer when it's quiet (see "Who talks when"). Every line in
// SAYS, REAL, GAFFER and MOD_SAYS is recorded, in voice/.
//
// Built on the shared kit (/games/kit/kit.js) for the intro, screens,
// controls, sound and saving. art.js draws everything; this file is the
// feed, the shots, the stages, the score and the people shouting.
(function () {
  "use strict";

  var N = window.Notaste;
  var VOICE_DIR = ((document.currentScript && document.currentScript.src) || "/games/slop-cannon/slop-cannon.js").replace(/slop-cannon\.js(\?.*)?$/, "voice/");
  var A = window.SlopArt;
  var root = document.getElementById("game-root");
  if (!N || !A || !root) return;

  var params = new URLSearchParams(window.location.search);
  var AUTO = N.flags.autopilot;      // ?autopilot or ?clip: the computer runs the cannon
  var DEBUG = params.has("debug");
  var FIRST = DEBUG ? Math.max(0, Math.min(3, (parseInt(params.get("stage"), 10) || 1) - 1)) : 0;
  var SLOPPY = DEBUG ? parseFloat(params.get("sloppy")) || 0 : 0;   // a clumsier autopilot, for tuning
  var PACE = DEBUG ? parseFloat(params.get("pace")) || 0 : 0;       // ...and a slower one: seconds between shots
  var RECKLESS = DEBUG && params.has("reckless");                    // ...and one that ignores the net and goes for fact checks
  var FREE = DEBUG && params.has("free");                            // no targets, so every run reaches the end (for tuning)

  // ---------------------------------------------------------------------------
  // Tuning. World units: 100 across the screen's shorter side. What decides how
  // hard it is goes by posts, not units (how many scroll past a second, how
  // long the brackets rest on one), so a tall phone and a wide laptop play the
  // same however big their posts are.
  // ---------------------------------------------------------------------------
  var GRAV = 230;              // units per second per second (times K on a tall screen)
  var AIR = 0.42;              // seconds every shot takes to get there, near or far: the lead never changes (air())
  var LEAD = 0.45;             // how much of a post's worth of climb comes before the brackets reach the one you're pointing at
  var OVER = 0.5;              // ...and how far past it they go before they come back
  var RUSH = 0.05;             // each real post in a chain speeds the brackets up by this much (eight at most)
  var TAP = 0.1;               // let go sooner than this and it dribbles out of the barrel
  var GRACE = 0.14;            // let go this soon after the brackets leave a real post and it still lands on it
  var RELOAD = 0.5;
  var BALL_R = 2.8;
  var SPLASH = 2.2;            // how far past the point it lands a splash still gets a post
  var JAM = 1.5;
  var VIRAL = 4;               // real posts in a row that make it go viral
  var BOTS_TIME = 10;
  var MOD_CATCHES = 3, MOD_LUNCH = 9;
  var MOD_SPEED = 0.26;        // posts a second he can move his net
  var NET_REACH = 5;           // units either side of his net that he'll catch a shot in: it's a very small net
  var POINTS = { real: 100 };
  var COST = 25;               // a shot that only gets slop: the platform downranks duplicate content
  var SLOW = 0.55;             // stage 1's feed speed until the first real post is slopped
  var HINTS = 3;               // times a round a wrong shot brings "Slop this" back
  var FLICK_WAIT = 0.4;        // nothing real left on the screen for this long, and somebody flicks it on
  var SEEN = 1.2;              // ...but not until what the last one's turned into has been up this long
  var BAIT = 12, BAIT_TIME = 5;  // engagement bait: what a slopped post keeps paying a second, and for how long

  // speed: posts scrolling past a second. on: seconds the brackets rest on a
  // post, before a chain speeds them up. real, trend, fact: how likely each is.
  var STAGES = [
    { name: "The feed", time: 35, speed: 0.5, on: 0.52, real: 0.7, trend: 0, fact: 0, mod: false, target: 1200,
      clear: "Engagement is up. Nobody is sure what was engaged with." },
    { name: "Context added", time: 38, speed: 0.56, on: 0.47, real: 0.64, trend: 0.2, fact: 0.16, mod: false, target: 3000,
      clear: "The fact checks added context. It was read by nobody." },
    { name: "Moderation", time: 40, speed: 0.62, on: 0.43, real: 0.58, trend: 0.2, fact: 0.14, mod: true, target: 4000,
      clear: "The Moderator is on another lunch. He's earned it. He hasn't been paid for it." },
    { name: "Final push", time: 35, speed: 0.72, on: 0.39, real: 0.5, trend: 0.28, fact: 0.16, mod: true, target: 8000, final: true }
  ];
  var LAST = STAGES.length - 1;

  // Between stages: something good and something bad, in that order
  var UPGRADES = [
    { id: "fingers", label: "More fingers", detail: "Every splash gets the post next door too. Each blob takes half as long again to load.",
      apply: function (m) { m.reach = 0.5; m.reload *= 1.5; } },
    { id: "bots", label: "Bot farm", detail: function () { return (touching() ? "Tap Bots" : "Press B") + " for ten seconds of double engagement, once a stage. Targets go up a tenth."; },
      apply: function (m) { m.bots = true; m.target *= 1.1; } },
    { id: "bait", label: "Engagement bait", detail: "Slopped posts keep paying for five seconds more. Fewer real people post.",
      apply: function (m) { m.bait = true; m.real *= 0.85; } },
    { id: "calendar", label: "Content calendar", detail: "Blobs load and fly twice as fast. The feed speeds up by half.",
      apply: function (m) { m.reload *= 0.5; m.air *= 0.5; m.feed *= 1.5; } },
    { id: "rage", label: "Rage bait", detail: "Real posts pay a third more. Fact checks turn up twice as often.",
      apply: function (m) { m.realPay *= 4 / 3; m.fact *= 2; } },
    { id: "reach", label: "Pay for reach", detail: "Trending posts turn up twice as often. Targets go up a fifth.",
      apply: function (m) { m.trend *= 2; m.target *= 1.2; } },
    { id: "layoff", label: "Lay off the moderator", detail: "No more Moderator. Fact checks turn up twice as often, out of spite.", late: true,
      apply: function (m) { m.noMod = true; m.fact *= 2; } }
  ];

  // ---------------------------------------------------------------------------
  // The feed's contents, and what everyone says. Crude is fine, cruel isn't:
  // the people posting are never the joke, the slop is (DESIGN.md, section 2).
  // ---------------------------------------------------------------------------
  // Who posts, how they look and which voice shouts for them, all together,
  // so Big Dave never turns up in a perm or Maureen in a tache
  var POSTERS = [
    { name: "Sandra", look: "perm", voice: "woman" }, { name: "Big Dave", look: "bald", voice: "man" },
    { name: "Kev", look: "cap", voice: "man" }, { name: "Maureen", look: "perm", voice: "woman" },
    { name: "Trev", look: "tache", voice: "man" }, { name: "Jodie", look: "bun", voice: "woman" },
    { name: "Pat", look: "specs", voice: "woman" }, { name: "Gary", look: "beanie", voice: "man" },
    { name: "Linda", look: "fringe", voice: "woman" }, { name: "Raj", look: "specs", voice: "man" },
    { name: "Bev", look: "bun", voice: "woman" }, { name: "Craig", look: "cap", voice: "man" },
    { name: "Shaz", look: "fringe", voice: "woman" }, { name: "Dot", look: "perm", voice: "woman" },
    { name: "Wayne", look: "beanie", voice: "man" }, { name: "Gail", look: "specs", voice: "woman" },
    { name: "Mo", look: "bald", voice: "man" }, { name: "Tina", look: "fringe", voice: "woman" },
    { name: "Barry", look: "tache", voice: "man" }, { name: "Priya", look: "bun", voice: "woman" }
  ];
  // What they post. captions: what they wrote. slopped: what it says once it's
  // slop, about the picture art.js has for it (slopPicture). says: what they
  // shout about it. Every line in says is recorded (voice/), in both voices, so
  // a new one needs its recording in the same change; the kinds without lines
  // of their own borrow the ones that suit them.
  var REAL = {
    dinner: { captions: ["Tea tonight.", "Cooked for once.", "Sausage and mash. Get in."],
              slopped: ["Type yes if you'd eat this.", "Hand made. Mostly hand.", "Nobody liked his cooking."],
              says: ["That was my tea.", "Why's my dinner got fingers."] },
    cat: { captions: ["Our Tigger.", "He moved.", "Tigger, being Tigger."],
           slopped: ["Rate this cat 1 to 10.", "Every leg is real.", "He walks 900 miles a day."],
           says: ["Tigger has four legs.", "That's not my cat."] },
    shed: { captions: ["Finished the shed.", "Shed's up.", "New shed. Same rubbish in it."],
            slopped: ["He built it. Nobody clapped.", "Built from one loaf.", "My son, 4, baked this shed."],
            says: ["Took me three weekends, that.", "That's my shed, you plonker."] },
    cake: { captions: ["Mum's 90th.", "90 today, our mum."],
            slopped: ["She is 900 today.", "She's 90. Nobody liked it.", "Happy brithday. Share."],
            says: ["She's 90. She iced that herself.", "My mum's seen that now."] },
    carrot: { captions: ["First carrot of the year.", "Grew this. Me."],
              slopped: ["He never skips root day.", "Grandad grew this. Share.", "This carrot served 40 years."],
              says: ["That's an organic carrot, you numpty.", "I've waited all year for that carrot."] },
    sunset: { captions: ["Car park sunset.", "Nice sky over the car park."],
              slopped: ["Count the suns. Only 1% can.", "Nature is so real.", "Three suns. No filter."],
              says: ["It was a nice sunset. Was.", "Oi. That was a sunset."] },
    dog: { captions: ["Biscuit at the beach.", "Biscuit. Good boy."],
           slopped: ["This dog saved a town.", "He is 4 and a doctor.", "Type yes for his medal."],
           says: ["Biscuit does not melt.", "He's a good boy. Was."] },
    glove: { captions: ["Found a glove. Yours?", "Someone's missing this."],
             slopped: ["Rate this hand 1 to 10.", "All eight are real.", "Made by hand. For hand."],
             says: ["I was trying to return a glove.", "That's not even the right hand."] },
    beach: { captions: ["Two weeks off. Finally.", "Day one. Already burnt."],
             slopped: ["He worked 40 years for this.", "Why don't beaches trend.", "Nobody wished him a nice trip."],
             says: ["I saved up for that.", "That was my holiday, you pillock."] },
    moon: { captions: ["The moon tonight.", "It looked bigger in real life."],
            slopped: ["She's 4 billion. Say hello.", "Nobody likes my moon.", "Photo taken from the moon."],
            says: ["Who is this.", "I posted that for my mum."] },
    sofa: { captions: ["Free sofa. Must collect.", "Sofa. Free. Some crumbs."],
            slopped: ["It hugs you back. Type yes.", "An arm chair. For hugs.", "He raised this sofa alone."],
            says: ["Why's it got eight fingers.", "Absolute weapon."] },
    bins: { captions: ["Who's moved our bins.", "Bin day. Nobody told me."],
            slopped: ["Bins reunited after 30 years.", "They said it wouldn't last.", "Married 60 years. No likes."],
            says: ["Who is this.", "Reported. Not that anyone reads them."] },
    pothole: { captions: ["Still here, this pothole.", "Day 400 of the pothole."],
               slopped: ["The dolphins came back.", "Nature is healing.", "He swam here to say hello."],
               says: ["Reported. Not that anyone reads them.", "Pillock."] },
    jumper: { captions: ["Nan knitted this.", "New jumper. From Nan."],
              slopped: ["She's 104. She can't stop.", "One for every arm.", "Knitted from one sheep."],
              says: ["I'm telling my nan.", "I posted that for my mum."] }
  };
  var SAYS = ["Oi.", "Pillock.", "I posted that for my mum.", "Reported. Not that anyone reads them.",
              "Why's it got eight fingers.", "Who is this.", "Absolute weapon.", "I'm telling my nan."];
  var TREND_SAYS = ["I was trending for a minute.", "My one good post.", "That was going viral. Properly."];
  // The pages that were slop already, by what's in the picture
  var SLOP = {
    hand: { names: ["Amazing Hands", "Real Pics 4821"], captions: ["Rate this hand 1 to 10.", "Nobody clapped for this.", "Every finger is a blessing."] },
    dog: { names: ["Nature Is Wow", "Uplifting Page"], captions: ["Type yes for this dog.", "He waited 40 years.", "Say hello. He's melting."] },
    bread: { names: ["Bread Facts", "Grandad Builds"], captions: ["He carved this from bread.", "Share if you remember bread.", "He served. Then he was sliced."] },
    smiley: { names: ["Daily Wow", "So Real Daily"], captions: ["So real. So beautiful.", "Why doesn't this trend.", "Made by a child. Allegedly."] }
  };
  // the comments that pour in are all bots: the people scrolling past aren't the joke
  var REACT_WORDS = ["Bot", "Yes", "DM me", "Link in bio", "Follow back", "Bot", "Amazing. DM me", "Wow. Link in bio", "So real. Follow back", "Nice post. Visit my page", "Great work. Check my page"];

  var GAFFER = {
    start: ["More. Faster. Worse.", "The board wants numbers.", "Quality is not measured.", "Fire, you absolute weapon."],
    idle: ["Fire, you absolute weapon.", "The feed's not going to slop itself.", "I'm not paying you to aim."],
    floor: ["That's the floor, you plonker.", "The floor's not on the internet.", "Missed, you melon."],
    top: ["Lower, you lemon.", "Nobody's scrolled up there since Tuesday."],
    chin: ["That's the bezel, you melon.", "Hit the posts, not the phone."],
    already: ["That's already slop, you lemon.", "Slop on slop. Nobody can tell.", "That's duplicate content, you melon. It costs us."],
    real: ["That's someone's whole evening. Lovely.", "That's content.", "Beautiful. Horrible. Beautiful."],
    trend: ["Trending. Put it on my bonus.", "That's a trend now. Our trend."],
    viral: ["Viral. The board will be thrilled.", "That's the quarter sorted."],
    bounce: ["Nobody reads those.", "Context. Disgusting."],
    jam: ["Clean that up, you pillock.", "That's coming out of your wages."],
    hit: ["Nobody saw that.", "Not a word."],
    caught: ["There's one of him. Go round him.", "He's got a net. We've got a cannon."],
    lunch: ["He's on lunch. Go.", "Moderator's out. Fire."],
    bots: ["The bots love it. The bots love everything."],
    met: ["Target met. Do it again, but worse."],
    missed: ["The board's pulled the funding.", "Pack it up. The board's seen enough dinners."]
  };
  var MOD_SAYS = {
    arrive: ["There's just me.", "I've got a net."],
    caught: ["Got one.", "That's one.", "Against the guidelines. Probably."],
    passed: ["Not paid enough for that one.", "There were forty of us in March."],
    lunch: ["Lunch.", "Back in forty minutes."]
  };

  // What each stage brings, said before it starts (shell.brief). Short, so
  // it's read during the countdown: it's gone soon after Go.
  function briefText(i) {
    var target = " Target: " + fmt(targetFor(i)) + ".";
    // the first: the goal, the move and the cost, in three short sentences
    if (i === 0) return "Make " + fmt(targetFor(0)) + " engagement before the clock runs out. Slop a real post: hold, and let go on the red brackets. Slop on slop costs you.";
    if (i === 1) return "Fact checks bounce it back at the cannon. Trending posts pay triple." + target;
    if (i === 2) {
      return run.mods.noMod ? "No Moderator. Twice the fact checks, out of spite." + target
        : "A Moderator with a tiny net. He follows your aim, slowly. Slop a post he isn't in front of." + target;
    }
    return "Everything at once, faster, and fewer real people. Beat it for approval." + target;
  }

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  var shell = null, ctx = null, T = null;
  var W = 1, H = 1, DPR = 1, U = 1, WW = 100, WH = 100, K = 1;
  var L = {};                          // where everything sits (layout)
  var run = null;                      // the whole round's tallies
  var rng = Math.random;
  var feed = [], balls = [], fx = [], puddles = [], bubbles = [], baited = [];
  var phase = "play", clock = 0, timeLeft = 0, wrapT = 0, flood = 0, now = 0;
  // the aim: the post you're pointing at (sel), and how far down the phone the
  // pointer was when it picked it
  var sel = null, point = 0, stepDir = 0, stepT = 0;
  // the charge: where on the feed the shot will land (aimA, down the screen as
  // the feed stands now: it rides along with the posts), climbing then coming
  // back down, and what the brackets have been on lately (for a late let-go)
  var charging = false, aimA = 0, hDir = -1, chargeT = 0, trail = [];
  var aim = 0.75, reload = 0, jam = 0, recoil = 0, swell = 0, chargeTick = 0;
  var flick = null, bare = 0, swipe = null;   // somebody's thumb, moving the feed on
  var timers = [], said = {}, captions = [];
  var held = false, heldId = null, lastMode = "mouse";
  var mod = null, gaffer = { shout: 0, slopped: 0, idle: 0, last: -99 };
  var botsLeft = 0, botsUsed = false, prevBots = false;
  var noticed = false, hintNow = null, modSeen = 0;
  var shake = 0, signDays = 1214, signT = 0;
  var bg = null, bgBar = false, hudEls = null, poses = {}, hudBox = null, hudAge = 0, stampEl = null, stampBox = null;
  var shown = 0, offers = [], auto = { q: null, think: 0, slop: 0, careless: false, rest: 0 };
  var stage = 0;
  var verdict = null;                  // the last shot's result, for the screen's edge: { ok, t }
  var told = {}, tag = null;           // the rings round the target and the clock, once a visit
  var slow = 1;                        // stage 1's slow start, easing to full speed

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function shuffled(list, random) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(random() * (i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; }
    return out;
  }
  function fmt(n) { return Math.round(n).toLocaleString("en-GB"); }
  function touching() { return root.classList.contains("kit-touching"); }
  function onKeys() { return (lastMode === "keys" || lastMode === "pad") && !touching(); }
  function stageInfo() { return STAGES[stage]; }
  function targetFor(i) { return FREE ? 10 : Math.round(STAGES[i].target * (run ? run.mods.target : 1) / 10) * 10; }
  function short(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "m";
    if (n >= 1000) return (n / 1000).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, "") + "k";
    return String(Math.round(n));
  }

  // ---------------------------------------------------------------------------
  // Layout. The phone takes the right of the screen, standing on the floor
  // with its top somewhere above the screen. The cannon and the Gaffer are
  // bottom left, the vat behind them. Shots land in the middle of the posts.
  // ---------------------------------------------------------------------------
  function layout() {
    var old = L.sy1, oldStep = L.cardH + L.gap, oldFloor = L.floor;
    L.upright = WW < 118;               // a phone or an iPad held up, a square, the clip frame
    L.floor = WH - 7;
    L.bezel = 2.6;
    if (L.upright) {
      // The giant phone is too big for the room: its right side is off the
      // screen, so the posts are half as big again as they'd be with all of it
      // in, and their print is never under 12px on a real phone.
      L.phoneX = 41;
      L.phoneR = WW + 6;
      L.sx1 = WW + 0.2;
      L.cardH = clamp(28 + (WH - 100) * 0.085, 28, 37);
    } else {
      L.phoneR = WW - 2.4;
      L.phoneX = L.phoneR - clamp(WW * 0.43, 50, 62);
      L.sx1 = L.phoneR - L.bezel;
      L.cardH = 29;
    }
    L.sx0 = L.phoneX + L.bezel;
    L.sy1 = L.floor - 6.2;              // the bottom of the phone's screen
    L.head = L.head || 19;              // the app's header across the top, under the score
    L.cardX = L.sx0 + 1.3;
    L.cardW = L.sx1 - L.sx0 - 2.6;
    L.gap = 2;
    L.hitX = L.cardX + L.cardW * 0.5;   // where a shot comes down: the middle of a post
    L.pivot = { x: L.upright ? 20.5 : clamp(WW * 0.2, 21.5, 30), y: L.floor - 7 };
    L.gaffer = { x: Math.max(10.2, L.pivot.x - 11.5), y: L.floor };   // all of him on screen, even on a square one
    L.vat = { x: -1, y: L.floor - 50, w: 15, h: 50 };
    // on the wall above the vat, under the HUD. Up a tall screen it leaves
    // room under it for what the Gaffer's saying
    L.sign = { x: 14.5, y: Math.max(33, L.vat.y - (L.upright ? 18 : 9)) };
    // the Moderator's cradle hangs on the phone's left edge, and his net
    // reaches out over the pictures. It never gets down to the bottom of the
    // lowest post (or, held up, to where the cannon is): there's always one
    // he isn't in front of.
    L.modX = L.phoneX - 3.4;
    L.netTop = L.head + 5;
    L.netBottom = Math.min(L.sy1 - L.cardH * 0.6, L.upright ? L.pivot.y - 25.5 : Infinity);
    K = Math.max(1, WH / 100);
    if (old != null && (old !== L.sy1 || oldStep !== L.cardH + L.gap)) refit(old, oldFloor);
  }

  // The screen changed shape (fullscreen, or an iPad turned round), so the
  // feed has to fill it again with its posts the new distance apart. (It used
  // to keep the old gaps, and a taller screen started with the phone empty
  // down to the middle.) Before the round's first Go it's dealt again from
  // the seed, so today's run starts the same for everyone. In play the posts
  // close up from the lowest one on screen, and any room left at the top
  // fills with throwaway posts, so the seeded ones still come next.
  function refit(oldSy1, oldFloor) {
    puddles.forEach(function (p) { p.y += L.floor - oldFloor; });
    fx = [];
    charging = false;
    flick = swipe = null;
    if (!run || !feed.length) return;
    if (stage === FIRST && clock === 0 && !run.shots) { firstFeed(); return; }
    var a = 0;
    feed.forEach(function (p, i) { if (p.y < oldSy1) a = i; });
    var ay = feed[a].y + L.sy1 - oldSy1;
    feed.forEach(function (p, i) { p.y = ay + (i - a) * step(); });
    while (feed[0].y > 0) {
      var p = throwaway();
      p.y = feed[0].y - step();
      p.likesShown = p.likes;
      p.id = Math.random();
      feed.unshift(p);
    }
    fillFeed(false);
  }

  function muzzleAt(ang) {
    return { x: L.pivot.x + Math.cos(ang) * (A.BARREL + 0.6), y: L.pivot.y - Math.sin(ang) * (A.BARREL + 0.6) };
  }

  // ---------------------------------------------------------------------------
  // The round
  // ---------------------------------------------------------------------------
  function newMods() {
    return { reach: 0, reload: 1, air: 1, feed: 1, real: 1, trend: 1, fact: 1, target: 1, realPay: 1, bots: false, noMod: false, bait: false };
  }

  function reset(sh) {
    shell = sh;
    T = sh.tokens;
    // ?debug&seed=7: the same feed every time, for tuning (not in today's run)
    if (DEBUG && params.get("seed") && !sh.daily) sh.seed = parseInt(params.get("seed"), 10) || 1;
    run = {
      score: 0, stageScore: 0, chain: 0, bestChain: 0, shots: 0, hits: 0, realSlopped: 0, trends: 0,
      caught: 0, bounced: 0, virals: 0, flicks: 0, seen: 0, slopSeen: 0, costs: 0, mods: newMods(), taken: [],
      learned: {}, daily: sh.daily, reached: 0, breaks: {}, hints: 0, lines: {}
    };
    slow = FIRST === 0 && !FREE ? SLOW : 1;
    verdict = null;
    tag = null;
    stage = FIRST;
    // nobody's left talking from the last round
    N.sound.hush();
    talk.until = now;
    talk.next = null;
    bubbles = [];
    // ?debug&take=bait,bots: start with these upgrades already picked
    if (DEBUG && params.get("take")) {
      params.get("take").split(",").forEach(function (id) {
        UPGRADES.forEach(function (u) { if (u.id === id) { run.taken.push(id); u.apply(run.mods); } });
      });
    }
    shown = 0;
    firstFeed();
    startStage();
    if (!hudEls) buildHud();
    paintHud(0);
  }

  // Each stage's feed (and each choice of upgrades) has its own random from
  // the round's seed, so today's run scrolls the same posts past everyone,
  // however fast they get through them.
  function stageRandom(i) { return N.seeded((shell.seed + (i + 1) * 104729) | 0); }

  function startStage() {
    var st = stageInfo();
    rng = stageRandom(stage);
    sinceFact = 9;
    if (stage > FIRST) realN = stage * DEAL;
    phase = "play";
    clock = 0;
    timeLeft = st.time;
    wrapT = 0;
    flood = 0;
    balls = [];
    baited = [];
    bubbles = [];
    feed.forEach(function (q) { q.incoming = 0; });
    puddles = puddles.filter(function (p) { return p.t < 4; });
    timers = [];
    said = {};          // routine callouts land once a stage
    captions = [];
    charging = false;
    held = false;
    trail = [];
    sel = null;
    point = L.head + (L.sy1 - L.head) * 0.7;
    flick = swipe = null;
    bare = 0;
    reload = 0.2;
    jam = 0;
    run.stageScore = 0;
    run.chain = 0;
    run.reached = stage;
    botsLeft = 0;
    botsUsed = false;
    noticed = false;
    modSeen = 0;
    gaffer.slopped = 0;
    gaffer.idle = 0;
    signDays = stage ? signDays : 1214;
    mod = st.mod && !run.mods.noMod ? { state: "in", y: -20, seek: (L.netTop + L.netBottom) / 2, catches: 0, lunch: 0, swing: 0, full: 0, said: false } : null;
    var botPad = root.querySelector('.kit-pad[data-key="bots"]');
    if (botPad) botPad.style.display = run.mods.bots ? "" : "none";
    if (hudEls) hudEls.bots.style.display = run.mods.bots ? "" : "none";
    auto.q = null;
    auto.think = 0.4;
    tag = null;
    verdict = null;
    // the HUD says this stage, not the last one, while the countdown runs
    paintHud(0);
  }

  // Something to happen a little later, in game time, so pausing holds it
  function after(sec, fn) { timers.push({ t: sec, fn: fn }); }
  function tickTimers(dt) {
    for (var i = timers.length - 1; i >= 0; i--) {
      timers[i].t -= dt;
      if (timers[i].t <= 0) { var fn = timers[i].fn; timers.splice(i, 1); fn(); }
    }
  }
  // the first time this stage
  function once(what) { if (said[what]) return false; said[what] = true; return true; }

  // ---------------------------------------------------------------------------
  // The feed. Everything in it comes from the round's seed, so today's run
  // scrolls the same posts past everyone.
  // ---------------------------------------------------------------------------
  // What the real posts are is dealt from shuffled piles (every kind before any
  // comes round again, and the same for who posts), so a round doesn't show the
  // same carrot three times, and one that does come back has different words.
  // Each stage starts at its own place in the deal, two shuffles on from the
  // last, whatever the last one got to.
  var DEAL = A.KINDS.length * 2;
  var deal = [], dealRng = null, dealt = {}, faces = [], realN = 0, sinceFact = 9;
  function dealReal(i) {
    while (deal.length <= i) {
      var kinds = shuffled(A.KINDS, dealRng);
      if (deal.length && kinds[0] === deal[deal.length - 1].kind) kinds.push(kinds.shift());
      for (var j = 0; j < kinds.length; j++) {
        if (!faces.length) faces = shuffled(POSTERS, dealRng);
        var k = kinds[j], n = dealt[k] == null ? Math.floor(dealRng() * 3) : dealt[k] + 1;
        dealt[k] = n;
        deal.push({ kind: k, n: n, who: faces.pop() });
      }
    }
    return deal[i];
  }
  function realPost(d, trending, random) {
    var r = REAL[d.kind];
    return { type: "real", kind: d.kind, name: d.who.name, look: d.who.look, voice: d.who.voice,
             caption: r.captions[d.n % r.captions.length], slopCaption: r.slopped[d.n % r.slopped.length],
             trending: trending, likes: trending ? 1200 + Math.floor(random() * 8000) : 2 + Math.floor(random() * 40) };
  }
  function slopPage(random) {
    var item = A.ITEMS[Math.floor(random() * A.ITEMS.length)], page = SLOP[item];
    return { type: "slop", item: item, name: page.names[Math.floor(random() * page.names.length)],
             caption: page.captions[Math.floor(random() * page.captions.length)], likes: 12000 + Math.floor(random() * 80000) };
  }
  function makePost() {
    var st = stageInfo(), m = run.mods;
    var factP = Math.min(0.4, st.fact * m.fact);
    sinceFact++;
    if (factP > 0 && sinceFact > 2 && rng() < factP) { sinceFact = 0; return { type: "fact" }; }
    if (rng() < Math.min(0.9, st.real * m.real)) {
      var trending = rng() < Math.min(0.6, st.trend * m.trend);
      return realPost(dealReal(realN++), trending, rng);
    }
    return slopPage(rng);
  }
  // one that isn't part of the round's feed, to fill a gap
  function throwaway() {
    if (Math.random() < 0.4) return slopPage(Math.random);
    return realPost({ kind: pick(A.KINDS), n: Math.floor(Math.random() * 6), who: pick(POSTERS) }, false, Math.random);
  }
  // the posts already on the screen when it starts
  function firstFeed() {
    var keep = rng;
    rng = N.seeded((shell.seed + 1) | 0);
    dealRng = N.seeded((shell.seed + 2) | 0);
    deal = []; dealt = {}; faces = [];
    realN = FIRST * DEAL;
    sinceFact = 9;
    feed = [];
    fillFeed(true);
    rng = keep;
  }

  function addPost(y) {
    var p = makePost();
    p.y = y;
    p.likesShown = p.likes;
    p.id = Math.random();
    feed.push(p);
    return p;
  }
  function fillFeed(fresh) {
    var last = feed[feed.length - 1];
    var y = last ? last.y + step() : (fresh ? 4 : L.sy1 + 2);
    while (y < L.sy1 + L.cardH + 6) { addPost(y); y += step(); }
  }

  // The feed's movement. It scrolls, and once there's nothing real left on it
  // to slop, somebody's thumb flicks it on to the next real post. (It used to
  // sit there for up to half a stage, all slop, with nothing to do but wait.)
  // Both are known in advance, so where a shot will land is too: no flick ever
  // starts with a shot in the air.
  function step() { return L.cardH + L.gap; }
  function air() { return AIR * run.mods.air; }
  function feedSpeed() { return stageInfo().speed * step() * run.mods.feed * slow; }
  function flickedBy(t) {
    var k = clamp(t / flick.dur, 0, 1);
    return flick.dist * (shell.reduceMotion ? k * k * (3 - 2 * k) : 1 - Math.pow(1 - k, 3));
  }
  // how far the feed will have moved this many seconds from now
  function feedMove(t) { return feedSpeed() * t + (flick ? flickedBy(flick.t + t) - flickedBy(flick.t) : 0); }

  function scrollFeed(dt, share) {
    var v = feedSpeed() * dt * (share || 1);
    if (flick) {
      var was = flickedBy(flick.t);
      flick.t += dt;
      v += flickedBy(flick.t) - was;
      // held through it: the brackets go for the post it's brought
      if (flick.t >= flick.dur) { flick = null; if (charging) { sel = nearestGood(point) || sel; beginCharge(); } }
    }
    feed.forEach(function (p) { p.y -= v; });
    if (charging) aimA -= v;
    while (feed.length && feed[0].y + L.cardH < -L.cardH) countSeen(feed.shift());
    fillFeed(false);
  }

  // Real, not slopped, and on the screen long enough yet to be hit
  function inPlay(q) {
    return isGood(q) && q.y + L.cardH * 0.35 < L.sy1 && q.y + L.cardH * 0.8 - feedMove(air() + 0.3) > L.head;
  }
  // want: they're holding the button down, so they're ready for the next one
  function watchFeed(dt, want) {
    if (swipe && (swipe.t += dt) > swipe.dur) swipe = null;
    if (flick) return;
    if (balls.length || timeLeft < 1 || feed.some(inPlay)) { bare = 0; return; }
    bare += dt;
    if (bare < (want ? FLICK_WAIT * 0.4 : FLICK_WAIT)) return;
    // on to the next real one, however far down it is, so it's all on the screen
    var i = 0, q = null, tries = 0;
    for (; !q && tries < 30; tries++) {
      while (i < feed.length) { if (isGood(feed[i]) && feed[i].y + L.cardH * 0.35 >= L.sy1) { q = feed[i]; break; } i++; }
      if (!q) addPost(feed[feed.length - 1].y + step());
    }
    var dist = q ? q.y + L.cardH + 1.5 - L.sy1 : 0;
    if (dist < step() * 0.2) return;      // it's nearly here
    // the last one's only just turned into something daft: leave it up long
    // enough to be seen, unless they're after the next one already
    var last = captions[0];
    if (last && !want && last.t < SEEN && last.q.y - dist + L.cardH * 0.7 < L.head) return;
    var calm = shell.reduceMotion;
    flick = { t: 0, dist: dist, dur: (calm ? 0.7 : 0.36) + (dist / step()) * 0.06 };
    if (!calm) swipe = { t: 0, dur: flick.dur + 0.22, up: Math.min(dist, (L.sy1 - L.head) * 0.5) };
    bare = 0;
    run.flicks++;
    sfx.swish();
  }

  function countSeen(p) {
    if (p.type === "fact" || p.counted) return;
    p.counted = true;
    run.seen++;
    if (p.type === "slop" || p.slopped) run.slopSeen++;
  }

  // How much of what's been on screen is slop now, as a percentage
  function slopShare() {
    var seen = run.seen, slop = run.slopSeen;
    feed.forEach(function (p) {
      if (p.type === "fact" || p.counted || p.y > L.sy1 - L.cardH * 0.5) return;
      seen++;
      if (p.type === "slop" || p.slopped) slop++;
    });
    return seen ? Math.round(slop / seen * 100) : 0;
  }

  // ---------------------------------------------------------------------------
  // Aiming. How far down the phone you point picks the post: a mouse or a
  // finger anywhere at that height (so a thumb needn't cover what it's aiming
  // at), or the arrows and a stick, which step from one real post to the next.
  // ---------------------------------------------------------------------------
  // on the screen enough to aim at
  function gone(q) { return feed.indexOf(q) < 0 || q.y + L.cardH * 0.6 < L.head || q.y + L.cardH * 0.15 > L.sy1; }
  // the post at this height, leaning towards a real one if it's between two
  function nearest(y) {
    var best = null, bestD = Infinity;
    feed.forEach(function (q) {
      if (gone(q)) return;
      var d = Math.abs(q.y + L.cardH / 2 - y) * (isGood(q) ? 0.8 : 1);
      if (d < bestD) { bestD = d; best = q; }
    });
    return best;
  }
  function take(q) {
    if (q === sel) return;
    sel = q;
    if (charging) beginCharge();
  }
  function pointing(y) {
    y = clamp(y, L.head + 1, L.sy1 - 1);
    // While it's held it stays with the post it was put on, though the feed
    // carries that on up, until the pointer itself moves on
    if (charging && sel && !gone(sel) && Math.abs(y - point) < step() * 0.3) return;
    point = y;
    take(nearest(y));
  }
  function stepping(input, dt) {
    var d = (input.down || input.right ? 1 : 0) - (input.up || input.left ? 1 : 0);
    if (!d && Math.abs(input.stick.y || 0) > 0.45) d = input.stick.y > 0 ? 1 : -1;
    // on keys, the aim moves on by itself once its post has been slopped
    if (!d && onKeys() && !charging && !isGood(sel)) {
      var next = nearestGood(sel ? sel.y + L.cardH / 2 : point);
      if (next) take(next);
    }
    if (!d) { stepDir = 0; return; }
    lastMode = input.mode === "pad" ? "pad" : "keys";
    if (d !== stepDir) { stepDir = d; stepT = 0.32; }
    else { stepT -= dt; if (stepT > 0) return; stepT = 0.14; }
    var i = feed.indexOf(sel), want = null;
    for (var j = i + d; feed[j] && !gone(feed[j]); j += d) if (isGood(feed[j])) { want = feed[j]; break; }
    if (!want && feed[i + d] && !gone(feed[i + d])) want = feed[i + d];
    if (want) { take(want); point = want.y + L.cardH / 2; }
  }
  function nearestGood(y) {
    var best = null, bestD = Infinity;
    feed.forEach(function (q) {
      if (!inPlay(q)) return;
      var d = Math.abs(q.y + L.cardH / 2 - y);
      if (d < bestD) { bestD = d; best = q; }
    });
    return best;
  }

  // ---------------------------------------------------------------------------
  // The charge. The brackets come up the feed from just under the post you're
  // pointing at, rest on it, go half a post past it and come back down, over
  // and over. It's measured on the feed, so scrolling (or somebody's thumb)
  // never drags them off, and it's always the same beat: hold, there, let go.
  // A chain speeds them up.
  // ---------------------------------------------------------------------------
  function restTime() { return stageInfo().on * (1 - RUSH * Math.min(run.chain, 8)) * (run.learned.slop ? 1 : 1.2); }
  function climb() { return step() / restTime(); }
  function sweep() {
    // no further than just under the screen, or just over the app's header
    var ahead = feedMove(air());
    return { lo: Math.min(sel.y + L.cardH + L.gap / 2 + LEAD * step(), L.sy1 + 2.5 + ahead),
             hi: Math.max(sel.y - L.gap / 2 - OVER * step(), L.head - 3 + ahead) };
  }
  function beginCharge() {
    if (!sel || gone(sel)) sel = nearest(point);
    if (!sel) return;
    if (!charging) { chargeT = 0; chargeTick = 0; }
    charging = true;
    aimA = sweep().lo;
    hDir = -1;
    trail = [];
  }
  function moveCharge(dt) {
    var r = sweep();
    if (aimA <= r.hi) hDir = 1;
    else if (aimA >= r.lo) hDir = -1;
    aimA += hDir * climb() * dt;
  }

  // ---------------------------------------------------------------------------
  // Shots. A ball's position is worked out from when and where it left, so
  // the dotted arc and the real thing always agree. Every shot takes the same
  // time to get there, whichever post it's for: the barrel's angle and the
  // speed are whatever does that.
  // ---------------------------------------------------------------------------
  function shotTo(h) {
    var g = GRAV * K, a = aim, mz = null, t = air();
    for (var i = 0; i < 6; i++) {
      mz = muzzleAt(a);
      a = clamp(Math.atan2((mz.y - h) / t + 0.5 * g * t, (L.hitX - mz.x) / t), 0.12, 1.45);
    }
    mz = muzzleAt(a);
    return { ang: a, x0: mz.x, y0: mz.y, vx: (L.hitX - mz.x) / t, vy: (mz.y - h) / t + 0.5 * g * t, end: t, what: "phone", hitY: h };
  }
  // one that only gets as far as the floor, or wherever it's told to land
  function drop(x0, y0, vx, vy, land) {
    var g = GRAV * K, yf = land != null ? land : L.floor - BALL_R * 0.6;
    var tf = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * (yf - y0)))) / g;
    var tl = vx < 0 ? (-14 - x0) / vx : Infinity;
    return { x0: x0, y0: y0, vx: vx, vy: vy, end: Math.min(tf, tl), what: tf <= tl ? "floor" : "gone" };
  }
  function at(b, t) {
    return { x: b.x0 + b.vx * t, y: b.y0 - b.vy * t + 0.5 * GRAV * K * t * t };
  }

  // A post worth aiming for: real, not slopped yet, nothing on its way to it
  function isGood(q) { return !!(q && q.type === "real" && !q.slopped && !q.incoming); }

  // how far a splash reaches past where it lands: with more fingers, half a
  // post further, which is always as far as the nearer one next door
  function splashR() { return SPLASH + run.mods.reach * step(); }

  // What a splash at this point on the feed gets: a fact check (which is all
  // it gets), or every post it reaches, any real ones first
  function under(y) {
    var rs = splashR(), fact = null, hits = [];
    feed.forEach(function (q) {
      if (q.type === "fact") { if (y >= q.y - 0.6 && y <= q.y + L.cardH + 0.6) fact = q; return; }
      if (y >= q.y - rs && y <= q.y + L.cardH + rs) hits.push(q);
    });
    if (fact) return [fact];
    function order(q) { return Math.abs(q.y + L.cardH / 2 - y) + (isGood(q) ? 0 : 1000); }
    return hits.sort(function (a, b) { return order(a) - order(b); });
  }

  // The shot as it stands, and what it'll get by the time it's there (the
  // feed keeps moving while it flies)
  function preview() {
    var b = shotTo(clamp(aimA - feedMove(air()), L.head - 3, L.sy1 + 2.5));
    b.hits = b.hitY >= L.head && b.hitY <= L.sy1 ? under(aimA) : [];
    b.target = b.hits[0] || null;
    b.netted = !!b.target && netted(b.hitY, air());
    return b;
  }

  // Let go a moment late and it still goes where the brackets were. If the
  // shot as it stands won't land on a real post, but the brackets were on
  // one in the last GRACE seconds, it goes to that one instead.
  function forgive() {
    if (isGood(preview().target)) return;
    for (var i = trail.length - 1; i >= 0; i--) {
      var q = trail[i].q;
      if (chargeT - trail[i].t > GRACE || !isGood(q)) continue;
      aimA = clamp(aimA, Math.max(q.y + 2, L.head + 1 + feedMove(air())), q.y + L.cardH - 2);
      return;
    }
  }

  function fire() {
    // the same arc the dots showed, and the post it's heading for
    var b = preview();
    if (chargeT < TAP) {
      // a tap: no charge in it, so it dribbles out onto the floor
      var mz = muzzleAt(aim);
      b = drop(mz.x, mz.y, Math.cos(aim) * 16 + 5, Math.sin(aim) * 20 * K);
      b.dud = true;
      b.target = null;
    }
    b.t = 0;
    b.kind = pick(A.ITEMS);
    b.wob = Math.random();
    b.spin = rand(-0.4, 0.4);
    if (b.target) b.target.incoming = (b.target.incoming || 0) + 1;
    // aimed at a real post nobody else was already slopping: if it gets slopped
    // by something else first, landing on it doesn't count against you
    b.fresh = !!(b.target && b.target.type === "real" && !b.target.slopped && b.target.incoming === 1);
    balls.push(b);
    run.shots++;
    run.learned.fire = true;
    reload = RELOAD * run.mods.reload;
    recoil = 2.2;
    gaffer.idle = 0;
    if (!shell.reduceMotion) shake = Math.max(shake, 0.25);
    if (b.dud) sfx.dud(); else sfx.fire();
    puff(b.x0 + Math.cos(aim) * 2, b.y0 - Math.sin(aim) * 2, b.dud ? 2 : 5);
  }

  function updateBalls(dt) {
    for (var i = balls.length - 1; i >= 0; i--) {
      var b = balls[i];
      b.t += dt;
      b.wob += dt * 3;
      // drips off the back
      if (Math.random() < dt * 14) {
        var q = at(b, b.t);
        fx.push({ kind: "drop", x: q.x + rand(-1, 1), y: q.y + rand(-1, 1), vx: b.vx * 0.1, vy: rand(-4, 4), t: 0, life: 0.5, r: rand(0.5, 1.1) });
      }
      if (b.t >= b.end) {
        balls.splice(i, 1);
        land(b);
      }
    }
  }

  // A ball's done: whatever it was heading for isn't expecting it any more
  function arrived(b) {
    if (b.target) { b.target.incoming = Math.max(0, (b.target.incoming || 0) - 1); b.target = null; }
  }

  function land(b) {
    arrived(b);
    var p = at(b, b.end);
    if (b.what === "phone") {
      if (netted(p.y, 0) && p.y > L.head && p.y < L.sy1) {
        caught(b, p);
      } else if (p.y < L.head) {
        splash(p.x, p.y, 6);
        miss(b, "top", p);
      } else if (p.y > L.sy1) {
        puddles.push({ x: p.x + rand(-2, 2), y: clamp(p.y, L.sy1 + 1.5, L.floor - 1), r: 2.4, t: 0, wall: true });
        splash(p.x, p.y, 6);
        miss(b, "chin", p);
      } else {
        impact(b, p);
      }
    } else if (b.what === "floor") {
      puddles.push({ x: p.x, y: L.floor + 0.6, r: rand(2.6, 3.6), t: 0 });
      splash(p.x, p.y, 5);
      sfx.floor();
      if (b.bounced) {
        if (Math.abs(p.x - L.pivot.x) < 9 && phase === "play") {
          jam = JAM;
          charging = false;
          shell.callout("Cannon: slopped", { sound: false, ms: 1200 });
          sfx.jam();
          gafferSay(GAFFER.jam, 1.6);
          if (!shell.reduceMotion) shake = Math.max(shake, 0.6);
        } else if (Math.abs(p.x - L.gaffer.x) < 7) {
          gaffer.slopped = 8;
          gafferSay(GAFFER.hit, 1.6);
        }
      } else miss(b, "floor", p);
    }
  }

  function miss(b, where, p) {
    if (b.bounced) return;
    breakChain("miss " + where);
    // the first of each kind a stage, the Gaffer always has something to say
    var must = once("miss " + where) ? 1.6 : 0;
    if (where === "top") {
      if (must) shell.callout("Nobody saw it", { sound: false, ms: 1100 });
      wrong(L.phoneX - 1, L.head + 4, "Too high");
      gafferSay(GAFFER.top, must);
    } else if (where === "chin") {
      wrong(L.phoneX - 1, L.sy1 - 3, "Too low");
      gafferSay(GAFFER.chin, must);
      sfx.floor();
    } else {
      wrong(p.x + 12, Math.min(p.y - 6, L.floor - 10), b.dud ? "Hold it longer" : "Missed");
      gafferSay(GAFFER.floor, must);
    }
  }

  // Right or wrong, said at once where the shot lands (DESIGN.md, section 3,
  // "Right and wrong"): a green pill with a tick and the points, or a red one
  // with a cross and what went wrong, and the screen's edge flashes the same
  // colour. x is the pill's right-hand end.
  function judge(ok, x, y, words) {
    verdict = { ok: ok, t: 0 };
    fx.push({ kind: "res", ok: ok, x: x, y: y, text: words, t: 0, life: 1.4 });
  }
  // ...and a wrong one shows "Slop this" again, three times a round at most
  function wrong(x, y, words) {
    judge(false, x, y, words);
    if (run.learned.slop && run.hints < HINTS) { run.hints++; run.learned.slop = false; }
  }

  function breakChain(why) {
    if (run.chain && DEBUG) run.breaks[why] = (run.breaks[why] || 0) + 1;
    run.chain = 0;
  }

  // A ball reaches the feed: slop whatever's there, or bounce off a fact check
  function impact(b, p) {
    var hits = under(p.y);
    splash(p.x, p.y, 10);
    if (!hits.length) { miss(b, "floor", p); return; }
    if (hits[0].type === "fact") { bounce(b, p, hits[0]); return; }
    sfx.splat();
    run.hits++;
    var mult = chainMult(), total = 0, first = null, wasTrend = false;
    hits.forEach(function (q) {
      var r = slopPost(q, b.kind, mult);
      total += r.points;
      if (r.real) first = first || q;
      if (r.trend) wasTrend = true;
    });
    // only real posts keep the chain going: slop on slop breaks it, and costs
    if (first) {
      judge(true, L.phoneX - 1, p.y, "+" + fmt(total));
      run.learned.slop = true;
      tell("target", "Fill it to pass", ["time", "Short at 0:00: out"]);
      run.chain++;
      run.bestChain = Math.max(run.bestChain, run.chain);
      sfx.chain(run.chain);
      // the new caption, big, once the splash is off it: it's the punchline
      captions = [{ q: first, text: first.slopCaption, t: -0.45, life: 2.6 }];
      // whoever posted it gets the first word, and the Gaffer the last
      utter(posterSpeaker(first), posterLine(first), 0);
      if (run.chain % VIRAL === 0) viral(first, chainMult());
      else if (wasTrend) {
        shell.callout("Trend: hijacked", { sound: false, ms: 1200 });
        gafferSay(GAFFER.trend, once("trend") ? 2.4 : 0);
      } else gafferSay(GAFFER.real, 0);
    } else if (b.fresh) {
      // it was real when you fired; your own splash got there first. No harm done.
      gafferSay(GAFFER.already, 0);
    } else {
      var cost = Math.min(COST, Math.max(0, run.stageScore));
      breakChain("slop");
      run.score -= cost;
      run.stageScore -= cost;
      run.costs += cost;
      wrong(L.phoneX - 1, p.y, cost ? "Slop on slop -" + cost : "Slop on slop");
      var must = once("already") ? 1.6 : 0;
      if (must) shell.callout("Slop on slop", { sound: false, ms: 1100 });
      gafferSay(GAFFER.already, must);
    }
  }

  function chainMult() { return 1 + 0.25 * Math.min(run.chain, 8); }

  // What a shot at this post is worth right now (the arc's tag says the
  // same). The chain multiplies real posts only. Slop, or a post that's
  // slop already, costs.
  function worth(q, mult) {
    if (q.type === "fact") return 0;
    if (!isGood(q)) return -COST;
    return pays(q, mult);
  }
  function pays(q, mult) { return Math.round(POINTS.real * run.mods.realPay * (q.trending ? 3 : 1) * mult * (botsLeft > 0 ? 2 : 1)); }

  function slopPost(q, kind, mult) {
    var real = q.type === "real" && !q.slopped;
    var pts = real ? pays(q, mult) : 0;
    run.score += pts;
    run.stageScore += pts;
    if (real) {
      q.slopped = kind;
      q.goo = 0;                        // the splash, sliding off it (drawFeed)
      q.img = null;
      q.likes += q.trending ? 40000 + Math.floor(Math.random() * 60000) : 6000 + Math.floor(Math.random() * 30000);
      run.realSlopped++;
      if (q.trending) { run.trends++; run.learned.trend = true; }
      if (run.mods.bait) baited.push({ q: q, t: 0, left: BAIT_TIME });
      react(q, q.trending ? 12 : 7);
    } else {
      q.likes += 900 + Math.floor(Math.random() * 4000);
      react(q, 2);
    }
    q.flash = 0.35;
    return { points: pts, real: real, trend: real && !!q.trending };
  }

  // Every fourth real post in a row: the slop spreads to the posts either
  // side, and the real ones among them pay too
  function viral(q, mult) {
    run.virals++;
    var i = feed.indexOf(q), total = 0;
    [i - 1, i + 1, i - 2, i + 2].forEach(function (j, n) {
      var o = feed[j];
      if (!o || o.type === "fact" || (n > 1 && !run.mods.reach)) return;
      if (o.y < L.head - 4 || o.y + L.cardH > L.sy1 + 4) return;
      fx.push({ kind: "zap", x: L.hitX, y0: q.y + L.cardH / 2, y1: o.y + L.cardH / 2, t: 0, life: 0.6 });
      total += slopPost(o, pick(A.ITEMS), mult).points;
    });
    if (total) pop(L.hitX, q.y - 2, "+" + fmt(total), true);
    shell.callout("Gone viral", { sound: false, ms: 1300 });
    sfx.viral();
    gafferSay(GAFFER.viral, once("viral") ? 2.4 : 0);
  }

  // A fact check sends it straight back: at the cannon, mostly, and now and
  // then at the Gaffer
  function bounce(b, p, fact) {
    var g = GRAV * K;
    var atCannon = Math.random() < 0.75;
    var x0 = p.x - BALL_R, tx = atCannon ? L.pivot.x + rand(-1, 4) : L.gaffer.x + rand(-1, 1);
    var yf = atCannon ? L.pivot.y - 3 : L.gaffer.y - 34;     // on the barrel, or on his head
    var T = clamp((x0 - tx) / (60 * K), 0.7, 1.1);
    var nb = drop(x0, p.y, (tx - x0) / T, (p.y - yf + 0.5 * g * T * T) / T, yf);
    nb.t = 0;
    nb.kind = b.kind;
    nb.wob = b.wob;
    nb.spin = -b.spin;
    nb.bounced = true;
    balls.push(nb);
    run.bounced++;
    breakChain("bounce");
    signDays = 0;
    signT = 0;
    fact.flash = 0.5;
    fact.bounces = (fact.bounces || 0) + 1;
    wrong(L.phoneX - 1, p.y, "Fact checked");
    shell.callout("Context added", { sound: false, ms: 1200 });
    sfx.bounce();
    gafferSay(GAFFER.bounce, once("bounce") ? 1.6 : 0);
  }

  // ---------------------------------------------------------------------------
  // The Moderator: hangs in front of one post at a time with his net over it,
  // follows where you're aiming, slowly, and goes on lunch after three catches
  // ---------------------------------------------------------------------------
  function hoopY() { return mod.y + A.NET.y; }
  function modPace() { return MOD_SPEED * step() * (stage === LAST ? 1.2 : 1); }
  // Would he have a shot that comes down here, this many seconds from now? He
  // lunges for one in the air at half his speed, so one that's clear of the
  // net by more than that gets past.
  function netted(y, t) {
    if (!mod || mod.state !== "work") return false;
    var hoop = hoopY(), lunge = modPace() * 0.5 * t;
    hoop += clamp(clamp(y, L.netTop, L.netBottom) - hoop, -lunge, lunge);
    return Math.abs(hoop - y) < NET_REACH;
  }
  function caught(b, p) {
    splash(p.x, p.y, 4);
    run.caught++;
    breakChain("caught");
    wrong(L.phoneX - 1, p.y, "Caught");
    mod.y = clamp(p.y, L.netTop, L.netBottom) - A.NET.y;
    mod.catches++;
    mod.swing = 1;
    mod.full = 1.2;
    sfx.catchIt();
    if (mod.catches >= MOD_CATCHES) {
      mod.state = "lunch";
      mod.lunch = MOD_LUNCH;
      shell.callout("Moderator: on lunch", { sound: false, ms: 1400 });
      utter(modSpeaker, draw(MOD_SAYS.lunch), 1.6);
      after(1.4, function () { gafferSay(GAFFER.lunch, 2); });
    } else {
      shell.callout(mod.catches === 1 ? "Moderated" : "Moderated. Again", { sound: false, ms: 1000 });
      utter(modSpeaker, draw(MOD_SAYS.caught), 1.2);
      if (once("caught")) after(1.2, function () { gafferSay(GAFFER.caught, 1.6); });
    }
    run.learned.mod = true;
  }

  function updateMod(dt, pv) {
    if (!mod) return;
    mod.swing = Math.max(0, mod.swing - dt * 2.5);
    mod.full = Math.max(0, mod.full - dt);
    var home = (L.netTop + L.netBottom) / 2, speed = modPace();
    if (mod.state === "in") {
      mod.y += 45 * K * dt;
      if (hoopY() >= home) {
        mod.y = home - A.NET.y;
        mod.state = "work";
        mod.catches = 0;
        mod.seek = home;
        if (!mod.said) { mod.said = true; utter(modSpeaker, draw(MOD_SAYS.arrive), 2.5); }
      }
      return;
    }
    if (mod.state === "lunch") {
      if (mod.y > -30) mod.y -= 45 * K * dt;
      mod.lunch -= dt;
      if (mod.lunch <= 0) { mod.state = "in"; mod.y = -30; }
      return;
    }
    // work: head for where the next shot will come down, or where the arc says
    var want = null, soonest = Infinity;
    balls.forEach(function (b) {
      if (b.what !== "phone" || b.end - b.t >= soonest) return;
      soonest = b.end - b.t;
      want = b.hitY;
    });
    if (want != null) speed *= 0.5;
    else if (pv) want = pv.hitY;
    if (want == null) want = mod.seek;
    mod.seek += (want - mod.seek) * Math.min(1, dt * 1.6);
    var goal = clamp(mod.seek, L.netTop, L.netBottom) - A.NET.y;
    mod.y += clamp(goal - mod.y, -speed * dt, speed * dt);
  }

  // ---------------------------------------------------------------------------
  // Effects: splashes, reactions, smoke, puddles, the score popping up
  // ---------------------------------------------------------------------------
  function splash(x, y, n) {
    for (var i = 0; i < n; i++) {
      var a = rand(Math.PI * 1.05, Math.PI * 1.95), s = rand(10, 34);
      fx.push({ kind: "drop", x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 8, t: 0, life: rand(0.4, 0.75), r: rand(0.6, 1.5), grav: true });
    }
  }
  // Hearts and comments pour in up the right-hand side of the post, once the
  // splash has run off it, so they don't cover what's underneath. They belong
  // to their post: when the feed's flicked on they go with it.
  function react(q, n) {
    var words = (n > 4 ? 1 : 0) + (n > 8 && !L.upright ? 1 : 0), x1 = L.cardX + L.cardW;
    for (var i = 0; i < n; i++) {
      fx.push({ kind: "react", q: q, x: x1 - rand(1.6, L.cardW * 0.2), y: L.cardH - rand(2, 5), vx: rand(-2.4, 2.4), vy: rand(-23, -12), t: -0.15 - i * 0.07, life: rand(0.9, 1.4), r: rand(1.3, 2) });
    }
    // only as long a comment as leaves the picture room to be seen
    var fit = shuffled(REACT_WORDS.filter(function (w) { return chip(w).w < L.cardW * 0.42; }), Math.random);
    for (i = 0; i < words; i++) fx.push({ kind: "react", q: q, word: fit[i], right: x1 - 1, y: L.cardH - 4, vx: 0, vy: -10, t: -0.75 - i * 0.65, life: 1.7, r: 1 });
  }
  function chip(words) {
    var size = Math.max(2.6, 12.2 / U);
    return { size: size, w: A.measure(ctx, words, size) + size * 0.8, h: size * 1.45 };
  }
  function puff(x, y, n) {
    var blobs = [];
    for (var i = 0; i < n; i++) blobs.push({ x: rand(-3, 3), y: rand(-2.5, 2.5), r: rand(1.4, 2.6) });
    fx.push({ kind: "puff", x: x, y: y, blobs: blobs, t: 0, life: 0.7 });
  }
  function pop(x, y, words, big, bad) {
    fx.push({ kind: "pop", x: x, y: y, text: words, big: big, bad: bad, t: 0, life: 1.1 });
  }
  function tickFx(dt) {
    for (var i = fx.length - 1; i >= 0; i--) {
      var e = fx[i];
      e.t += dt;
      if (e.t >= e.life) { fx.splice(i, 1); continue; }
      if (e.t < 0) continue;
      if (e.kind === "drop") {
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (e.grav) e.vy += 90 * dt;
      } else if (e.kind === "react") {
        if (e.x != null) e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.vy *= 1 - dt * 0.6;
      }
    }
    if (fx.length > 140) fx.splice(0, fx.length - 140);
    puddles.forEach(function (p) { p.t += dt; });
    puddles = puddles.filter(function (p) { return p.t < 10; });
  }

  // ---------------------------------------------------------------------------
  // Who talks when. One at a time, and people finish: the lines are the jokes,
  // and half of them used to be cut off, or come up as a bubble nobody said.
  // Whoever's just been slopped gets the first word. The Gaffer only pipes up
  // when it's quiet, unless it's something you need telling (the first miss of
  // a kind, a fact check, the net), which waits its turn a second or two.
  // Nobody says a line twice until the rest have been heard. With the sound
  // off everyone still takes turns, for as long as each line takes to read.
  // ---------------------------------------------------------------------------
  var gafferSpeaker = { at: function () { return { x: L.gaffer.x + 1, y: L.gaffer.y - 36 }; }, side: "up", name: "gaffer", voice: "gaffer" };
  var modSpeaker = { at: function () { return { x: L.modX - 1, y: mod ? mod.y - 23 : -50 }; }, side: "up", name: "mod", voice: "mod" };
  function posterSpeaker(q) {
    return { at: function () { return { x: L.cardX + 1.2, y: q.y + 3.9 }; }, side: "left", name: q.id, card: q, voice: q.voice };
  }
  var talk = { until: 0, next: null };   // until: when whoever's talking is done (now's clock)
  var HUSH = 0.3;                        // a breath between one remark and the next

  // wait: seconds it can wait for its turn if somebody's talking (0: it isn't
  // said). Returns how long until it's been said, or 0.
  function utter(who, words, wait) {
    if (!words) return 0;
    if (now >= talk.until + (wait ? 0 : HUSH) && !talk.next) return speak(who, words);
    if (!wait) return 0;
    // one waiting at a time: what's just happened beats what already was
    talk.next = { who: who, words: words, by: now + wait };
    return Math.max(0, talk.until - now) + lineTime(who, words);
  }
  function reading(words) { return 0.8 + words.length * 0.045; }
  function lineTime(who, words) {
    var buf = N.sound.line(who.voice + "-" + N.sound.slug(words));
    return buf && !N.sound.isMuted() ? buf.duration : reading(words);
  }
  function speak(who, words) {
    var d = N.sound.speak(who.voice, words) || 0, len = d || reading(words);
    talk.until = now + len + 0.1;
    saidAt[words] = ++saidN;
    run.lines[words] = true;
    if (who === gafferSpeaker) { gaffer.shout = len; gaffer.last = now + len; }
    bubbles = bubbles.filter(function (b) { return b.who.name !== who.name; });
    if (bubbles.length > 1) bubbles.shift();
    bubbles.push({ who: who, text: words, t: 0, life: Math.max(len + 0.4, reading(words)) });
    return len + 0.1;
  }
  function tickTalk() {
    var n = talk.next;
    if (!n || now < talk.until) return;
    talk.next = null;
    if (now <= n.by && !(n.who.card && feed.indexOf(n.who.card) < 0)) speak(n.who, n.words);
  }

  // The next line from a list: one nobody's said yet if there is one, or else
  // one of those said longest ago
  var saidAt = {}, saidN = 0;
  function draw(list) {
    var age = shuffled(list, Math.random).sort(function (x, y) { return (saidAt[x] || 0) - (saidAt[y] || 0); });
    return saidAt[age[0]] ? age[Math.floor(Math.random() * Math.ceil(age.length / 3))] : age[0];
  }
  // What someone shouts about their post: a line about that post while there's
  // one you haven't heard, then something any of them might say
  function posterLine(q) {
    if (q.trending && Math.random() < 0.6) return draw(TREND_SAYS);
    var own = REAL[q.kind].says, fresh = own.filter(function (l) { return !run.lines[l]; });
    return draw(fresh.length ? fresh : Math.random() < 0.4 ? own : SAYS);
  }
  // The Gaffer. must: seconds it may wait for its turn. Without, it's a
  // passing remark: only when it's quiet, and not two in a row.
  function gafferSay(list, must) {
    if (!must && (now < gaffer.last + 5 || now < talk.until + HUSH || talk.next || Math.random() < 0.6)) return 0;
    return utter(gafferSpeaker, draw(list), must || 0);
  }
  (function () {
    var people = [].concat(SAYS, TREND_SAYS);
    Object.keys(REAL).forEach(function (k) { REAL[k].says.forEach(function (l) { if (people.indexOf(l) < 0) people.push(l); }); });
    var boss = [], mods = [];
    Object.keys(GAFFER).forEach(function (k) { boss = boss.concat(GAFFER[k]); });
    Object.keys(MOD_SAYS).forEach(function (k) { mods = mods.concat(MOD_SAYS[k]); });
    N.sound.cast(VOICE_DIR, { gaffer: boss, mod: mods, man: people, woman: people });
  })();
  function tickBubbles(dt) {
    captions.forEach(function (k) { k.t += dt; });
    captions = captions.filter(function (k) { return k.t < k.life && feed.indexOf(k.q) >= 0 && k.q.y + L.cardH > L.head; });
    bubbles.forEach(function (b) { b.t += dt; });
    bubbles = bubbles.filter(function (b) {
      if (b.t >= b.life) return false;
      if (b.who.card && (b.who.card.y + L.cardH < 2 || feed.indexOf(b.who.card) < 0)) return false;
      if (b.who === modSpeaker && (!mod || mod.y < 0)) return false;
      return true;
    });
  }

  // ---------------------------------------------------------------------------
  // Sound, made in code (DESIGN.md, section 9)
  // ---------------------------------------------------------------------------
  var S = N.sound;
  var CHAIN = [392, 440, 523, 587, 659, 784, 880, 1047];   // a note up for every post in a row
  var sfx = {
    charge: function (p) { S.tone(170 + p * 560, 0.05, { type: "square", vol: 0.022 }); },
    fire: function () {
      S.tone(120, 0.24, { type: "sawtooth", slide: 42, vol: 0.11 });
      S.noise(0.28, { freq: 520, vol: 0.24 });
    },
    dud: function () { S.tone(190, 0.22, { type: "sawtooth", slide: 60, vol: 0.06 }); S.noise(0.12, { freq: 300, vol: 0.1 }); },
    splat: function () {
      S.noise(0.16, { type: "bandpass", freq: 900, q: 1.3, vol: 0.24 });
      S.tone(440, 0.14, { type: "square", slide: 110, vol: 0.05 });
      for (var i = 0; i < 3; i++) S.tone(1400 + i * 260, 0.04, { vol: 0.025, delay: 0.1 + i * 0.05 });
    },
    chain: function (n) { S.tone(CHAIN[Math.min(n, CHAIN.length) - 1], 0.16, { type: "triangle", vol: 0.075, delay: 0.05 }); },
    // the feed flicked on: a swish up, and the posts ticking past
    swish: function () {
      S.noise(0.2, { type: "bandpass", freq: 1500, q: 0.7, vol: 0.13 });
      S.noise(0.16, { type: "bandpass", freq: 3000, q: 0.8, vol: 0.07, delay: 0.07 });
      S.tone(300, 0.16, { type: "triangle", slide: 720, vol: 0.035 });
    },
    floor: function () {
      S.noise(0.2, { freq: 380, vol: 0.18 });
      S.tone(170, 0.12, { type: "square", slide: 70, vol: 0.05 });
    },
    bounce: function () { S.tone(230, 0.24, { type: "triangle", slide: 760, vol: 0.1 }); S.tone(760, 0.16, { type: "triangle", slide: 300, vol: 0.05, delay: 0.2 }); },
    catchIt: function () { S.noise(0.12, { type: "highpass", freq: 3000, vol: 0.12 }); S.tone(880, 0.08, { vol: 0.05, delay: 0.07 }); },
    viral: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { S.tone(f, 0.12, { vol: 0.05, delay: i * 0.065 }); }); },
    jam: function () { S.tone(92, 0.45, { type: "sawtooth", vol: 0.08 }); S.noise(0.3, { freq: 300, vol: 0.14 }); },
    lunch: function () { S.tone(1568, 0.25, { type: "triangle", vol: 0.05 }); S.tone(1318, 0.4, { type: "triangle", vol: 0.05, delay: 0.2 }); },
    bots: function () { for (var i = 0; i < 8; i++) S.tone(1800 + (i % 3) * 300, 0.03, { vol: 0.03, delay: i * 0.045 }); },
    ready: function () { S.tone(660, 0.04, { vol: 0.025 }); }
  };

  // ---------------------------------------------------------------------------
  // Each frame
  // ---------------------------------------------------------------------------
  function update(dt, input) {
    if (!run) return;
    now += dt;
    tickTimers(dt);
    tickTalk();
    gaffer.shout = Math.max(0, gaffer.shout - dt);
    gaffer.slopped = Math.max(0, gaffer.slopped - dt);
    recoil = Math.max(0, recoil - dt * 12);
    shake = Math.max(0, shake - dt * 3);
    feed.forEach(function (p) {
      if (p.flash) p.flash = Math.max(0, p.flash - dt);
      if (p.goo != null && (p.goo += dt) > GOO) p.goo = null;
      if (p.likesShown < p.likes) p.likesShown = Math.min(p.likes, p.likesShown + Math.max(1, (p.likes - p.likesShown) * dt * 3));
    });
    tickFx(dt);
    tickBubbles(dt);
    paintHud(dt);
    if (verdict && (verdict.t += dt) > 0.5) verdict = null;
    if (tag && (tag.t += dt) > TAG_LEN) { var then = tag.then; tag = null; if (then && phase === "play") tell(then[0], then[1]); }

    if (phase === "finale") {
      flood = Math.min(1, flood + dt / 1.6);
      wrapT += dt;
      if (wrapT >= 1.3) { phase = "over"; end(run.finalMet ? "approved" : "done"); }
      return;
    }
    if (phase === "over") return;
    if (phase === "between") {
      scrollFeed(dt, 0.5);
      updateBalls(dt);
      return;
    }

    clock += dt;
    signT += dt;
    // stage 1 starts slow, and speeds up once you've slopped a real post
    if (slow < 1 && (stage > 0 || run.learned.slop)) slow = Math.min(1, slow + dt / 1.5);
    if (signT > 1) { signT = 0; signDays++; }
    scrollFeed(dt);
    updateBalls(dt);
    // engagement bait: a slopped post keeps paying for a bit, wherever it's got to
    if (phase === "play") baited = baited.filter(function (k) {
      k.t += dt;
      if (k.t < 1) return true;
      k.t -= 1;
      var pts = BAIT * (botsLeft > 0 ? 2 : 1);
      run.score += pts;
      run.stageScore += pts;
      k.q.likes += 400;
      fx.push({ kind: "react", q: k.q, x: L.cardX + L.cardW - rand(2, 8), y: L.cardH * 0.7, vx: rand(-2, 2), vy: rand(-20, -12), t: 0, life: 1, r: 1.3 });
      return --k.left > 0;
    });
    if (botsLeft > 0) {
      botsLeft = Math.max(0, botsLeft - dt);
      if (Math.random() < dt * 2.5) fx.push({ kind: "react", word: "Bot", right: L.sx1 - rand(1, 14), y: L.sy1 - rand(0, 6), vx: 0, vy: rand(-34, -22), t: 0, life: 1.6, r: 1.6 });
    }

    if (phase === "wrap") {
      wrapT += dt;
      updateMod(dt, null);
      if ((!balls.length && wrapT > 0.6) || wrapT > 3) stageEnd();
      return;
    }

    timeLeft = Math.max(0, timeLeft - dt);
    var a = AUTO ? autopilot(dt) : null;
    watchFeed(dt, a ? a.charge : held || input.action);

    // aim: point at a post, or step from one to the next
    if (a) {
      if (a.q) take(a.q);
    } else if (input.aim.on) {
      lastMode = input.mode === "touch" ? "touch" : "mouse";
      pointing(input.aim.y / U);
    } else {
      // Space or a gamepad's A held, not the mouse button: the pointer's words say so
      if (input.action && !held && (input.mode === "keys" || input.mode === "pad")) lastMode = input.mode;
      stepping(input, dt);
    }
    if (!sel || gone(sel)) { sel = nearest(point); if (charging) beginCharge(); }

    // load, charge, fire
    var wasLoaded = reload <= 0 && jam <= 0;
    reload = Math.max(0, reload - dt);
    jam = Math.max(0, jam - dt);
    var loaded = reload <= 0 && jam <= 0;
    if (loaded && !wasLoaded) sfx.ready();
    var want = loaded && (a ? a.charge : (held || input.action));
    var pv = null;
    if (want) {
      if (!charging) beginCharge();
      if (charging) {
        chargeT += dt;
        moveCharge(dt);
        pv = preview();
        trail.push({ t: chargeT, q: pv.target });
        while (trail.length && chargeT - trail[0].t > GRACE + 0.05) trail.shift();
        chargeTick -= dt;
        var r = sweep();
        if (chargeTick <= 0) { chargeTick = 0.07; sfx.charge(clamp((r.lo - aimA) / Math.max(1, r.lo - r.hi), 0, 1)); }
      }
    } else if (charging) {
      if (loaded) { forgive(); fire(); }
      charging = false;
      trail = [];
    }
    swell += ((charging ? 0.3 + 0.7 * Math.min(1, chargeT * 1.6) : 0) - swell) * Math.min(1, dt * 14);
    // the barrel follows the brackets, and points at the post you're on the rest of the time
    var to = charging && pv ? pv.ang : sel ? shotTo(clamp(sel.y + L.cardH / 2, L.head, L.sy1)).ang : 0.75;
    aim += (to - aim) * Math.min(1, dt * (charging ? 30 : 14));

    // bots, once a stage
    var botsNow = a ? a.bots : input.bots;
    if (botsNow && !prevBots && run.mods.bots && !botsUsed) {
      botsUsed = true;
      botsLeft = BOTS_TIME;
      run.learned.bots = true;
      shell.callout("Bots: deployed", { sound: false, ms: 1200 });
      sfx.bots();
      gafferSay(GAFFER.bots, 2);
    }
    prevBots = botsNow;

    updateMod(dt, pv);
    pickHint(dt, pv);

    // the Gaffer gets impatient, but only when there's something there to shoot
    gaffer.idle = charging || balls.length || !feed.some(inPlay) ? 0 : gaffer.idle + dt;
    if (gaffer.idle > 4 && now > gaffer.last + 8) { gaffer.idle = 0; gafferSay(GAFFER.idle, 0.5); }
    if (clock > 0.6 && clock - dt <= 0.6) gafferSay(GAFFER.start, 1);

    if (timeLeft <= 0) { phase = "wrap"; wrapT = 0; charging = false; }
  }

  function stageEnd() {
    if (phase !== "wrap") return;
    var st = stageInfo();
    var target = targetFor(stage);
    var met = run.stageScore >= target;
    if (st.final) {
      // the slop floods the phone, and then the results (timed in update, so pausing holds it)
      phase = "finale";
      run.finalMet = met;
      wrapT = 0;
      shell.callout(met ? "Nobody can tell" : "Close enough", { ms: 1600 });
      return;
    }
    if (!met) {
      phase = "between";
      shell.callout("Target: missed", { ms: 1500 });
      // the results wait for him to finish: the Clerk reading the stamp cuts him off
      end("pulled", gafferSay(GAFFER.missed, 4));
      return;
    }
    phase = "between";
    shell.callout("Target: met", { ms: 1100 });
    var words = gafferSay(GAFFER.met, 4) || 0;
    rng = N.seeded((shell.seed + 7 + stage * 7919) | 0);
    offers = offer();
    var next = stage + 1;
    var stats = [
      { label: "Engagement", value: fmt(run.stageScore) },
      { label: "Target", value: fmt(target) },
      { label: "Feed", value: slopShare() + "% slop" },
      { label: "Best chain", value: String(run.bestChain) },
      { label: "Total", value: fmt(run.score) }
    ];
    var easy = run.stageScore >= target * 1.4;
    shell.interlude({
      stamp: easy ? "Approved" : "Pending review",
      tilt: easy ? -5 : 4,
      heading: "Stage " + (stage + 1) + " complete.",
      line: st.clear,
      stats: stats,
      ask: (STAGES[next].final ? "Final push next." : "Stage " + (next + 1) + ": " + STAGES[next].name + ".") + " Pick an upgrade.",
      choices: offers.map(function (u) { return { label: u.label, detail: typeof u.detail === "function" ? u.detail() : u.detail }; }),
      delay: Math.max(1500, Math.round(words * 1000) + 150)
    }).then(function (i) {
      var u = offers[i] || offers[0];
      if (u) { run.taken.push(u.id); u.apply(run.mods); }
      stage = next;
      startStage();
      shell.next();
    });
  }

  // Three upgrades you haven't taken, from the run's seed. Before the final
  // push, laying off the Moderator is always one of them.
  function offer() {
    var late = stage + 1 === LAST && !run.mods.noMod;
    var pool = UPGRADES.filter(function (u) { return run.taken.indexOf(u.id) < 0 && !u.late; });
    var out = [];
    if (late) out.push(UPGRADES.filter(function (u) { return u.late; })[0]);
    while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    if (late) out.push(out.shift());   // put it last
    return out;
  }

  // ---------------------------------------------------------------------------
  // The end of the round
  // ---------------------------------------------------------------------------
  function end(why, words) {
    feed.forEach(function (p) { if (p.y < L.sy1 - L.cardH * 0.5) countSeen(p); });
    var pct = run.seen ? Math.round(run.slopSeen / run.seen * 100) : 0;
    var score = Math.round(run.score);
    var rec = shell.record(score);
    var rank, heading, line, what;
    // The heading says how it went against the target, in few enough words to
    // sit on one line on a phone. How much of the feed is slop goes in the
    // numbers.
    var target = targetFor(stage), diff = Math.round(run.stageScore) - target, by = fmt(Math.abs(diff));
    var reachedAt = "stage " + (run.reached + 1);
    if (why === "approved") {
      rank = 1;
      heading = diff ? "Over target by " + by + "." : "Bang on target.";
      what = diff ? "final target beaten by " + by : "final target met exactly";
      line = "Nobody can tell what's real any more. The board has approved a bigger cannon.";
    } else if (why === "done") {
      rank = 2;
      heading = "Short of target by " + by + ".";
      what = "final push short by " + by;
      line = "The board will review it, which means nobody will.";
    } else if (run.reached >= 1) {
      rank = 3;
      heading = "Short of target by " + by + ".";
      what = "short by " + by + " at " + reachedAt;
      line = "Real people are still in the feed, posting their tea. The board has replaced you with a script.";
    } else {
      rank = 4;
      heading = "Short of target by " + by + ".";
      what = "short by " + by + " at stage 1";
      line = "The feed is still mostly people's dinners. The board has seen enough dinners.";
    }
    // lean, to fit a phone: out early, the line already says the feed's
    // still mostly people, so it's how far you got instead
    var stats = [{ label: "Engagement", value: fmt(score) }];
    if (rank === 3) stats.push({ label: "Reached", value: "Stage " + (run.reached + 1) });
    if (rank <= 2) stats.push({ label: "Feed", value: pct + "% slop" }, { label: "Best chain", value: String(run.bestChain) });
    stats.push({ label: rec.isNew ? (run.daily ? "New best today" : "New best") : (run.daily ? "Best today" : "Best"),
                 value: fmt(rec.isNew ? score : rec.best || 0), highlight: rec.isNew });
    if (run.daily) stats.unshift({ label: "Run", value: shell.today });
    shell.finish({
      place: rank, total: 4, heading: heading, line: line, stats: stats, delay: why === "pulled" ? Math.max(1600, Math.round((words || 0) * 1000) + 150) : 900,
      share: fmt(score) + " engagement, " + what
    });
  }

  // ---------------------------------------------------------------------------
  // The autopilot (?autopilot and ?clip): picks the best post it can get,
  // allowing for the scroll and the Moderator, holds, and lets go with the
  // brackets on the middle of it.
  // ---------------------------------------------------------------------------
  function choose() {
    var best = null;
    feed.forEach(function (q) {
      if (q.type === "fact" ? !RECKLESS || !inFrame(q) : !inPlay(q)) return;
      // a trending one first, then whatever's highest up, before it goes
      var score = (q.type === "fact" ? 500 : q.trending ? 200 : 100) - q.y * 0.4 - (sel ? Math.abs(q.y - sel.y) * 0.3 : 0);
      if (!auto.careless && !RECKLESS && mod && mod.state === "work" && Math.abs(q.y + L.cardH / 2 - step() * 0.5 - hoopY()) < L.cardH * 0.45) score -= 150;
      if (!best || score > best.score) best = { q: q, score: score };
    });
    return best && best.q;
  }
  function inFrame(q) { return q.y > L.head && q.y + L.cardH * 0.5 < L.sy1; }

  function autopilot(dt) {
    var out = { q: auto.q, charge: false, bots: run.mods.bots && !botsUsed && clock > 4 };
    if (reload > 0 || jam > 0) return out;
    if (auto.rest > 0 && !charging) { auto.rest -= dt; return out; }
    // pick a post: every so often, and at once if the one it had has gone
    auto.think -= dt;
    var stale = !auto.q || gone(auto.q) || (auto.q.type === "real" && !isGood(auto.q));
    if (stale || (!charging && auto.think <= 0)) {
      auto.think = 0.25;
      var q = choose();
      if (q !== auto.q) auto.slop = SLOPPY ? (Math.random() - 0.5) * 2 * SLOPPY : 0;
      auto.q = out.q = q;
    }
    // nothing worth it: keep hold of the charge until there is
    if (!auto.q) { out.charge = charging; return out; }
    if (!charging || sel !== auto.q) { out.charge = true; return out; }
    // The brackets start on a post that's only just come up from the bottom, so
    // give it long enough not to be a tap, and don't hold out for the middle
    var b = preview(), off = Math.abs(aimA - (auto.q.y + L.cardH * (0.5 + auto.slop)));
    var there = b.target === auto.q && chargeT > TAP * 1.5 && off < L.cardH * (chargeT < 0.3 ? 0.3 : 0.12);
    // his net's over the middle: go for whichever bit of it isn't covered
    if (b.netted && !auto.careless && !RECKLESS) there = false;
    else if (b.target === auto.q && chargeT > restTime() * 2) there = true;
    out.charge = !there;
    if (there) { auto.q = null; auto.careless = Math.random() < 0.08; auto.rest = PACE * (0.5 + Math.random()); }
    return out;
  }

  // ---------------------------------------------------------------------------
  // The arrow: the one thing worth pointing at right now (DESIGN.md, 10)
  // ---------------------------------------------------------------------------
  function pickHint(dt, pv) {
    hintNow = null;
    var lr = run.learned;
    // the move, until you've done it (and again after a wrong shot): "Slop
    // this" on a real post, and "Let go now" while the brackets are on one.
    // A ring round the target or the clock has the floor while it's up.
    if (!lr.slop) {
      // (and nothing while a shot's in the air: wait and see where it lands)
      if (tag || balls.length) return;
      var keys = onKeys(), key = lastMode === "pad" ? "A" : "Space";
      if (charging && pv && isGood(pv.target) && !pv.netted && fits(pv.target)) {
        hintNow = onPost(pv.target, keys ? "Let go of " + key : "Let go now");
        return;
      }
      // on keys, the one the aim's on; with a pointer, the lowest there's room for
      var r = keys && isGood(sel) && fits(sel) ? sel : pointAt("slop", isGood);
      if (r) hintNow = onPost(r, charging ? "Slop this" : keys ? "Slop this: hold " + key : "Slop this: hold on it");
      else if (!lr.fire) hintNow = { x: L.pivot.x + 2, y: L.pivot.y - 17, word: keys ? "Hold " + key : "Hold, then let go" };
      return;
    }
    if (stage >= 1 && !lr.trend) {
      var t = pointAt("trend", isTrend);
      if (t) { hintNow = onPost(t, "Worth triple"); return; }
    }
    if (mod && mod.state === "work" && !lr.mod) {
      modSeen += dt;
      if (modSeen > 3.5) lr.mod = true;
      hintNow = { x: L.hitX, y: hoopY() - 4, word: "Tiny net" };
      return;
    }
    if (run.mods.bots && !botsUsed && !lr.bots && clock > 2) {
      hintNow = { x: L.pivot.x + 2, y: L.pivot.y - 17, word: touching() ? "Tap Bots" : "Bots: press B" };
    }
  }

  // The target and the clock decide the round, so each gets a ring once a
  // visit, a moment after the first real post pays: a dashed paper ring round
  // it and a word under it. One at a time, and the clock's follows the
  // target's. (The pointer's arrow waits while a ring is up.)
  var TAG_LEN = 2.4;
  function tell(what, word, then) {
    if (told[what] || N.flags.clip) return;
    told[what] = true;
    tag = { what: what, word: word, then: then, t: -0.6 };
  }
  function drawTag(c) {
    if (!tag || tag.t < 0 || !hudEls) return;
    var el = tag.what === "target" ? hudEls.target : hudEls.time;
    var box = root.getBoundingClientRect(), e = el.getBoundingClientRect();
    if (!e.width) return;
    // close above and below: the clock and the target sit only 5px apart,
    // and a ring round one mustn't cut through the other's words
    var calm = shell.reduceMotion, p = 6, py = 2;
    var r = { x: e.left - box.left - p, y: e.top - box.top - py, w: e.width + p * 2, h: e.height + py * 2 };
    c.save();
    c.beginPath();
    if (c.roundRect) c.roundRect(r.x, r.y, r.w, r.h, 8); else c.rect(r.x, r.y, r.w, r.h);
    c.strokeStyle = T.paper;
    c.lineWidth = 3;
    c.setLineDash([7, 5]);
    c.lineDashOffset = calm ? 0 : -tag.t * 20;
    c.stroke();
    c.setLineDash([]);
    var px = clamp(U * 1.9, 12, 17);
    c.font = px + "px " + T.display;
    var word = tag.word.toUpperCase();
    var tw = c.measureText(word).width + 14, th = px + 9;
    // under what it's round, or for the clock, under the target just below
    // it (beside it, a phone's pause button is in the way)
    var under = r.y + r.h;
    if (tag.what === "time") { var m = hudEls.target.getBoundingClientRect(); if (m.width) under = Math.max(under, m.bottom - box.top + py); }
    var tx = clamp(r.x + 6, 4, W - tw - 4);
    var ty = under + 3 + (calm ? 0 : Math.sin(tag.t * 6) * 1.5);
    c.beginPath();
    if (c.roundRect) c.roundRect(tx, ty, tw, th, 4); else c.rect(tx, ty, tw, th);
    c.fillStyle = T.ink;
    c.fill();
    c.strokeStyle = T.paper;
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = T.paper;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(word, tx + tw / 2, ty + th / 2 + 1);
    c.restore();
  }

  // The edge of the screen flashes green for a right shot, red for a wrong one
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

  // a tick or a cross, so the colour is never the only signal
  function mark(c, ok, x, y, s, color) {
    c.save();
    c.strokeStyle = color;
    c.lineWidth = s * 0.45;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    if (ok) { c.moveTo(x - s, y); c.lineTo(x - s * 0.3, y + s * 0.75); c.lineTo(x + s, y - s * 0.75); }
    else { c.moveTo(x - s * 0.8, y - s * 0.8); c.lineTo(x + s * 0.8, y + s * 0.8); c.moveTo(x + s * 0.8, y - s * 0.8); c.lineTo(x - s * 0.8, y + s * 0.8); }
    c.stroke();
    c.restore();
  }

  // The pointer on a post: the arrow points into its picture and the word
  // sits across its top, so it can't be taken for the post above (it used to
  // sit over the post above, which was often slop). It only goes on a post
  // with room for all of it on the screen.
  var POINT = 13.6;                    // from a post's top to the arrow's tip
  function onPost(q, word) { return { x: L.hitX, y: q.y + POINT, word: word }; }
  function fits(q) {
    var a = q.y + POINT - 12.6, b = q.y + POINT + 1.5;
    return a >= L.head && b <= L.sy1 && !(cover && b > cover.top && a < cover.bottom);
  }
  // ...and while the stage's notice is up (Go, and a moment after), on one
  // it isn't covering if there is one, so it's there to see from the start
  var cover = null, briefEl = null, briefBox = null;
  function inView(find) {
    cover = noticeBox();
    var q = find();
    if (!q && cover) { cover = null; q = find(); }
    cover = null;
    return q;
  }
  function noticeBox() {
    briefEl = briefEl || root.querySelector(".kit-brief");
    if (!briefEl || !briefEl.classList.contains("is-on")) { briefBox = null; return null; }
    if (!briefBox) {
      var box = root.getBoundingClientRect(), r = briefEl.getBoundingClientRect();
      var over = r.right > box.left + L.cardX * U && r.left < box.left + (L.cardX + L.cardW) * U;
      briefBox = over ? { top: (r.top - box.top) / U - 1, bottom: (r.bottom - box.top) / U + 1 } : { top: Infinity, bottom: -Infinity };
    }
    return briefBox;
  }
  function lowestThat(test) {
    for (var i = feed.length - 1; i >= 0; i--) if (fits(feed[i]) && test(feed[i])) return feed[i];
    return null;
  }
  // The post a pointer goes on ("Slop this" a real one, "Worth triple" a
  // trending one): the lowest, since it has longest left. It keeps that post
  // until it's near the top, so the pointer doesn't hop about.
  var pointed = {};
  function pointAt(which, test) {
    var near = L.head + (L.sy1 - L.head) * 0.25, q = pointed[which];
    if (!(q && test(q) && fits(q) && q.y > near && feed.indexOf(q) >= 0)) {
      q = pointed[which] = inView(function () { return lowestThat(function (p) { return test(p) && p.y > near; }); });
    }
    return q || inView(function () { return lowestThat(test); });
  }
  function isTrend(q) { return q.trending && !q.slopped; }

  // The stage's notice goes up with the countdown, so it's read before Go,
  // and comes down just after it, so it doesn't sit over the feed. Filming
  // a clip, it's only the stage's name, and it's gone by Go.
  function notice() {
    var title = stageInfo().final ? "Final push" : "Stage " + (stage + 1) + ": " + stageInfo().name;
    var go = 250 + 3 * (shell.reduceMotion ? 650 : 700);     // when the kit's countdown says Go
    if (N.flags.clip) shell.brief({ title: title, ms: go });
    else shell.brief({ title: title, text: briefText(stage), ms: go + 900 });
  }
  // On a tall screen it goes up by the countdown: at the bottom it was over the
  // cannon, and the post you're about to be told to slop
  function placeNotice() {
    briefEl = briefEl || root.querySelector(".kit-brief");
    if (!briefEl) return;
    var high = L.upright && WH > 120;
    briefEl.style.top = high ? "20%" : "";
    briefEl.style.bottom = high ? "auto" : "";
    briefBox = null;
  }

  // ---------------------------------------------------------------------------
  // HUD: stage, time and target top left; engagement and chain top right
  // ---------------------------------------------------------------------------
  function buildHud() {
    shell.hud.innerHTML =
      '<div class="kit-hud-tl">' +
        '<p class="kit-stat"><small data-stage-label>Stage</small><span data-stage>1/3</span></p>' +
        '<p class="kit-mono" data-time>0:35</p>' +
        '<p class="kit-meter" data-target><span class="kit-meter-label" data-target-label>Target</span><span class="kit-sr" data-target-n></span><span class="kit-meter-bar"><span data-target-bar></span></span></p>' +
        '<p class="kit-meter" data-bots data-pad style="display: none"><span class="kit-meter-label">Bots</span><span class="kit-meter-bar"><span data-bots-bar></span></span></p>' +
      '</div>' +
      '<div class="kit-hud-tr" data-corner>' +
        '<p class="kit-stat kit-stat-big kit-stat-stack"><span data-score>0</span><small>engagement</small></p>' +
        '<p class="kit-stat"><small>Chain</small><span data-chain>0</span></p>' +
      '</div>';
    hudEls = {};
    ["stage", "stage-label", "time", "target", "target-label", "target-n", "target-bar", "bots", "bots-bar", "corner", "score", "chain"].forEach(function (k) {
      hudEls[k] = shell.hud.querySelector("[data-" + k + "]");
    });
    hudEls.bots.style.display = run && run.mods.bots ? "" : "none";
    placeHud();
  }
  // The score belongs on the phone, in the app's header, so on a wide screen
  // it's moved in off the phone's edge
  function placeHud() {
    if (hudEls) hudEls.corner.style.right = L.upright ? "" : Math.round(W - L.sx1 * U + 8) + "px";
  }
  function setText(node, value) { if (node.textContent !== value) node.textContent = value; }
  function setWidth(node, share) {
    var w = Math.round(clamp(share, 0, 1) * 100) + "%";
    if (node.style.width !== w) node.style.width = w;
  }
  function paintHud(dt) {
    if (!hudEls || !run) return;
    shown += (run.score - shown) * Math.min(1, (dt || 1) * 7);
    if (Math.abs(run.score - shown) < 1) shown = run.score;
    var s = Math.ceil(timeLeft);
    setText(hudEls["stage-label"], stageInfo().final ? "Final" : "Stage");
    setText(hudEls.stage, stageInfo().final ? "push" : (stage + 1) + "/3");
    setText(hudEls.time, Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60));
    var target = targetFor(stage);
    setWidth(hudEls["target-bar"], run.stageScore / target);
    var met = run.stageScore >= target;
    // the number to make, said on the bar, so the bar means something
    setText(hudEls["target-label"], met ? "Target: met" : "Target " + fmt(target));
    setText(hudEls["target-n"], fmt(run.stageScore) + " of " + fmt(target));
    hudEls.target.classList.toggle("is-full", met);
    setText(hudEls.score, fmt(shown));
    setText(hudEls.chain, run.chain ? run.chain + " x" + chainMult().toFixed(2).replace(/0$/, "") : "0");
    if (run.mods.bots) {
      var share = botsLeft > 0 ? botsLeft / BOTS_TIME : botsUsed ? 0 : 1;
      setWidth(hudEls["bots-bar"], share);
      hudEls.bots.classList.toggle("is-full", !botsUsed);
      shell.padFill("bots", share);
    }
  }

  // ---------------------------------------------------------------------------
  // Drawing
  // ---------------------------------------------------------------------------
  function resize(w, h, dpr) {
    W = w; H = h; DPR = dpr;
    U = Math.min(W, H) / 100;
    WW = W / U; WH = H / U;
    ctx = (shell ? shell.canvas : root.querySelector("canvas")).getContext("2d");
    layout();
    placeHud();
    placeNotice();
    // in-game stamps land over the room, never over the feed, where the
    // pointer, the brackets and the posts you're aiming at are
    if (shell) shell.placeCallouts({ right: W - L.phoneX * U });
    // nothing's ever printed under 12px, whatever size the screen is
    A.init(T || N.tokens(root), U * DPR, 12.2 / U);
    bg = null;
    poses = {};
    hudBox = null;
    stampEl = null;
    feed.forEach(function (p) { p.img = null; });
  }

  // The room and the phone: drawn once, kept as a picture
  function buildBackground() {
    var cv = document.createElement("canvas");
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    var c = cv.getContext("2d");
    c.scale(DPR * U, DPR * U);
    c.fillStyle = T.ink;
    c.fillRect(0, 0, WW, WH);
    // worn halftone on the back wall
    var r = seeded(5);
    c.fillStyle = T.ash;
    for (var i = 0; i < 18; i++) {
      var px = r() * WW, py = r() * L.floor, pr = 8 + r() * 16;
      for (var dy = -pr; dy < pr; dy += 2.2) {
        for (var dx = -pr; dx < pr; dx += 2.2) {
          var d = Math.hypot(dx, dy) / pr;
          if (d < 1) { c.beginPath(); c.arc(px + dx + (Math.round(dy / 2.2) % 2 ? 1.1 : 0), py + dy, 0.5 * (1 - d), 0, 7); c.fill(); }
        }
      }
    }
    // server racks, humming at the back: a row along the floor, or held up,
    // where there's far more wall than floor, a stack of them up it
    function rack(x, top, bottom) {
      c.strokeStyle = T.ash;
      c.lineWidth = 0.7;
      c.strokeRect(x, top, 9, bottom - top);
      for (var y = top + 3; y < bottom - 2; y += 3.2) {
        c.fillStyle = T.ash;
        c.fillRect(x + 1.4, y, 6.2, 0.5);
        c.fillStyle = r() < 0.3 ? T.accent : r() < 0.15 ? T.red : T.ash;
        c.beginPath(); c.arc(x + 7.2, y - 0.9, 0.42, 0, 7); c.fill();
      }
    }
    if (L.upright) {
      for (var row = L.sign.y - 13; row > L.head + 34; row -= 33) {
        rack(4, row - 30, row); rack(16, row - 30, row); rack(28, row - 30, row);
        c.lineWidth = 0.9;
        c.beginPath(); c.moveTo(0, row + 1.4); c.lineTo(L.phoneX, row + 1.4); c.stroke();
      }
    } else {
      for (var x = L.pivot.x + 9; x + 9 < L.phoneX - 8; x += 12) rack(x, L.floor - 30 - (Math.round(x) % 3) * 3, L.floor);
    }
    // the floor
    c.fillStyle = A.dots(c, T.ash, 1.3);
    c.fillRect(0, L.floor, WW, WH - L.floor);
    c.strokeStyle = T.paper;
    c.lineWidth = 0.6;
    c.beginPath(); c.moveTo(0, L.floor); c.lineTo(WW, L.floor); c.stroke();
    // the vat
    A.vat(c, L.vat.x, L.vat.y, L.vat.w, L.vat.h);
    // the phone: a giant one, standing on the floor, its top somewhere up there
    var x0 = L.phoneX, x1 = L.phoneR, b = L.floor;
    c.fillStyle = T.ink;
    c.beginPath();
    c.moveTo(x0, -10); c.lineTo(x0, b - 5); c.quadraticCurveTo(x0, b, x0 + 5, b); c.lineTo(x1 - 5, b); c.quadraticCurveTo(x1, b, x1, b - 5); c.lineTo(x1, -10);
    c.closePath();
    c.fill();
    c.strokeStyle = T.paper;
    c.lineWidth = 1;
    c.stroke();
    // side buttons, on whichever side can be seen
    c.fillStyle = T.ink;
    (L.upright ? [[x0 - 1.4, L.head + 14, 9], [x0 - 1.4, L.head + 26, 9]] : [[x1, 22, 7], [x1, 32, 5]]).forEach(function (s) { c.fillRect(s[0], s[1], 1.4, s[2]); c.strokeRect(s[0], s[1], 1.4, s[2]); });
    // on a phone the edge runs right behind the pause button, and its two bars
    // read as three: the edge stops short of the buttons (and the target) there
    var clear = 0;
    (hudBox || []).forEach(function (r) { if (r.left < (x0 + 1) * U && r.right > (x0 - 1) * U) clear = Math.max(clear, r.bottom / U + 0.8); });
    c.fillStyle = T.ink;
    c.fillRect(x0 - 1.2, 0, 2.4, clear);
    // halftone sheen down the bezel
    c.fillStyle = A.dots(c, T.paper, 1.1);
    c.fillRect(x1 - 1.9, 0, 1, b - 6);
    // the screen
    c.fillStyle = T.ink;
    c.fillRect(L.sx0, -10, L.sx1 - L.sx0, L.sy1 + 10);
    c.strokeStyle = T.ash;
    c.lineWidth = 0.4;
    c.strokeRect(L.sx0, -10, L.sx1 - L.sx0 + (L.upright ? 2 : 0), L.sy1 + 10);
    // the home bar
    c.strokeStyle = T.paper;
    c.lineWidth = 0.9;
    c.lineCap = "round";
    c.beginPath(); c.moveTo(L.hitX - 7, b - 3.4); c.lineTo(L.hitX + 7, b - 3.4); c.stroke();
    return cv;
  }

  function seeded(n) {
    return function () { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };
  }

  function pose(name, draw, box) {
    var key = name;
    if (poses[key]) return poses[key];
    var cv = document.createElement("canvas");
    var sc = U * DPR;
    cv.width = Math.ceil(box.w * sc);
    cv.height = Math.ceil(box.h * sc);
    var c = cv.getContext("2d");
    c.scale(sc, sc);
    c.translate(box.ox, box.oy);
    draw(c);
    poses[key] = { img: cv, box: box };
    return poses[key];
  }
  function drawPose(c, p, x, y) {
    c.drawImage(p.img, x - p.box.ox, y - p.box.oy, p.box.w, p.box.h);
  }

  function drawGaffer(c) {
    var shout = gaffer.shout > 0;
    var key = "gaffer" + (shout ? "s" : "") + (gaffer.slopped > 0 ? "x" : "");
    var p = pose(key, function (x) { A.gaffer(x, { shout: shout, slopped: gaffer.slopped > 0, gaze: shout ? 0 : 0.75 }); }, { w: 30, h: 42, ox: 14, oy: 39 });
    c.fillStyle = T.ash;
    c.beginPath(); c.ellipse(L.gaffer.x, L.gaffer.y, 9, 1.6, 0, 0, Math.PI * 2); c.fill();
    var bob = shout && !shell.reduceMotion ? Math.abs(Math.sin(clock * 18)) * 0.6 : 0;
    drawPose(c, p, L.gaffer.x, L.gaffer.y - bob);
  }

  function drawHose(c) {
    var x0 = L.vat.x + L.vat.w - 1, y0 = L.floor - 8, x1 = L.pivot.x - 4, y1 = L.pivot.y + 1;
    var path = new Path2D();
    path.moveTo(x0, y0);
    path.bezierCurveTo(x0 + 6, L.floor + 2, x1 - 6, L.floor + 1, x1, y1);
    c.lineCap = "round";
    c.lineWidth = 3;
    c.strokeStyle = T.paper;
    c.stroke(path);
    c.lineWidth = 1.6;
    c.strokeStyle = T.ink;
    c.stroke(path);
    // a lump of slop on its way to the cannon while it reloads
    if (reload > 0 && phase === "play") {
      var k = 1 - reload / Math.max(0.2, RELOAD * run.mods.reload);
      k = clamp(k, 0, 1);
      var bx = bez(x0, x0 + 6, x1 - 6, x1, k), by = bez(y0, L.floor + 2, L.floor + 1, y1, k);
      A.oval(c, bx, by, 1.6, 1.6, T.accent, 0.4);
    }
  }
  function bez(a, b, c2, d, t) {
    var u = 1 - t;
    return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c2 + t * t * t * d;
  }

  function drawSign(c) {
    // two lines of it where the print can't be small enough for one
    var s = L.sign, small = Math.max(2.5, 12.2 / U), two = small > 2.9, w = 25, h = two ? 15.4 : 12.4;
    c.save();
    c.translate(s.x, s.y);
    c.rotate(-0.03);
    // two strings to a nail
    c.strokeStyle = T.ash;
    c.lineWidth = 0.4;
    c.beginPath(); c.moveTo(-w * 0.35, -h / 2); c.lineTo(0, -h / 2 - 4); c.lineTo(w * 0.35, -h / 2); c.stroke();
    A.rrect(c, -w / 2, -h / 2, w, h, 0.6);
    c.fillStyle = T.paper; c.fill();
    A.ink(c, 0.5); c.stroke();
    if (two) {
      A.text(c, "Days since", 0, -h / 2 + small * 0.85, small, w - 2.5, { align: "center", fill: T.ink });
      A.text(c, "a fact check", 0, -h / 2 + small * 1.95, small, w - 2.5, { align: "center", fill: T.ink });
    } else A.text(c, "Days since a fact check", 0, -h / 2 + 2.5, small, w - 2.5, { align: "center", fill: T.ink });
    A.text(c, fmt(signDays), 0, h / 2 - 4, 6.4, w - 4, { align: "center", fill: signDays < 10 ? T.red : T.ink });
    c.restore();
  }

  function drawPuddles(c) {
    puddles.forEach(function (p) {
      var k = Math.min(1, p.t * 6), fade = clamp((10 - p.t) / 2, 0, 1);
      c.globalAlpha = fade;
      if (p.wall) A.oval(c, p.x, p.y, p.r * 0.7, p.r * k, T.accent, 0.4);
      else A.oval(c, p.x, p.y, p.r * k, p.r * 0.32 * k, T.accent, 0.4);
      c.globalAlpha = 1;
    });
  }

  // Where the shot's going. Each dot is where the ball will be against the
  // feed as it stands, so they lead to the very spot on the post it'll hit
  // (the post will have moved on by then, and so will the ball).
  function drawPreview(c) {
    var loaded = reload <= 0 && jam <= 0 && phase === "play";
    if (!loaded || shell.state() !== "playing") return null;
    if (!charging) {
      // a short sight along the barrel, so it's clear where it's pointing
      var mz = muzzleAt(aim);
      c.fillStyle = T.paper;
      for (var i = 1; i <= 4; i++) {
        c.globalAlpha = 0.65 - i * 0.12;
        c.beginPath(); c.arc(mz.x + Math.cos(aim) * i * 3.4, mz.y - Math.sin(aim) * i * 3.4, 0.55, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
      return null;
    }
    return preview();
  }
  function drawArc(c, b) {
    if (!b) return;
    var n = 22;
    for (var j = 1; j <= n; j++) {
      var t = b.end * j / n, p = at(b, t), y = p.y + feedMove(t);
      if (y < L.head - 4) continue;
      c.beginPath();
      c.arc(p.x, y, j === n ? 1 : 0.66, 0, 7);
      c.fillStyle = T.paper;
      c.fill();
      c.lineWidth = 0.4;
      c.strokeStyle = T.ink;
      c.stroke();
    }
  }

  function brackets(c, q, colour, thin) {
    var x0 = L.cardX - 0.6, x1 = L.cardX + L.cardW + 0.6, y0 = q.y - 0.7, y1 = q.y + L.cardH + 0.7, a = thin ? 2.6 : 4;
    var k = shell.reduceMotion || thin ? 0 : (Math.sin(clock * 10) + 1) * 0.3;
    x0 -= k; x1 += k; y0 -= k; y1 += k;
    if (L.upright) x1 = Math.min(x1, WW - 0.8);
    var pth = new Path2D();
    [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(function (s) {
      pth.moveTo(s[0], s[1] + s[3] * a); pth.lineTo(s[0], s[1]); pth.lineTo(s[0] + s[2] * a, s[1]);
    });
    c.lineCap = "round"; c.lineJoin = "round";
    c.lineWidth = thin ? 1.7 : 2.6; c.strokeStyle = T.ink; c.stroke(pth);
    c.lineWidth = thin ? 0.8 : 1.4; c.strokeStyle = colour; c.stroke(pth);
  }

  // Red brackets on the post the shot will land on (and on any other real one
  // the splash will reach), a ghost of the blob where it'll hit, and what it's
  // worth. Drawn on the phone's screen, under the app's header.
  function drawTarget(c, b) {
    if (!b || !b.target) return;
    var q = b.target;
    var top = Math.max(L.head, q.y), bottom = Math.min(L.sy1, q.y + L.cardH);
    if (bottom - top < 2) return;
    var total = 0, mult = chainMult();
    b.hits.forEach(function (h, i) { if (i && isGood(h) && isGood(q)) { brackets(c, h, T.red, true); total += pays(h, mult); } });
    brackets(c, q, T.red);
    // the ghost: where on this post it'll land
    var gy = clamp(aimA, q.y + BALL_R, q.y + L.cardH - BALL_R);
    if (gy > L.head + 1 && gy < L.sy1 - 1) {
      c.beginPath(); c.arc(L.hitX, gy, BALL_R * 1.15, 0, 7);
      c.fillStyle = A.dots(c, T.accent, 0.8); c.fill();
      c.setLineDash([0.9, 0.7]);
      A.ink(c, 0.55); c.stroke();
      c.setLineDash([]);
    }
    // the tag: what it's worth, or what it'll cost, or that he'll have it
    var fresh = isGood(q), warn = !fresh || b.netted;
    var words = q.type === "fact" ? "Bounces" : b.netted ? "Caught" : fresh ? "+" + fmt(worth(q, mult) + total) : run.chain >= 2 ? "Breaks chain" : "-" + COST;
    var size = Math.max(3.3, 12.2 / U);
    var tw = A.measure(c, words, size) + size * 0.8, th = size * 1.5;
    var tx = L.cardX + L.cardW - tw - 1.6;
    var ty = clamp(q.y + L.cardH * 0.62, top + th / 2 + 0.5, bottom - th / 2 - 0.5);
    A.rrect(c, tx, ty - th / 2, tw, th, 0.6);
    c.fillStyle = warn ? T.red : T.paper;
    c.fill();
    A.ink(c, 0.45); c.stroke();
    A.text(c, words, tx + tw / 2, ty + size * 0.06, size, null, { align: "center", fill: warn ? T.paper : T.ink });
  }

  // The splash on a post that's just been hit: it lands over the picture, sits
  // there for a moment, then slides off to show what the slop's made of it
  var GOO = 0.95;
  function drawGoo(c, q) {
    var g = A.parts(L.cardW, L.cardH), t = q.goo, calm = shell.reduceMotion;
    var p = pose("goo-" + q.slopped, function (x) { A.splat(x, g.w, g.h, q.slopped); }, { w: g.w, h: g.h * 1.3, ox: 0, oy: 0 });
    var off = clamp((t - 0.26) / (GOO - 0.26), 0, 1);
    c.save();
    c.beginPath(); c.rect(L.cardX + g.x, q.y + g.y, g.w, g.h); c.clip();
    if (calm) c.globalAlpha = 1 - off;
    var grow = calm ? 1 : 0.5 + 0.5 * clamp(t / 0.07, 0, 1), dy = calm ? 0 : off * off * g.h * 1.25;
    c.translate(L.cardX + g.x + g.w / 2, q.y + g.y + g.h * 0.42 + dy);
    c.scale(grow, grow * (1 + off * 0.25));
    c.drawImage(p.img, -g.w / 2, -g.h * 0.42, g.w, g.h * 1.3);
    c.restore();
    c.globalAlpha = 1;
  }

  function drawFeed(c, pv) {
    c.save();
    c.beginPath();
    c.rect(L.sx0, -10, L.sx1 - L.sx0, L.sy1 + 10);
    c.clip();
    var sc = U * DPR, likes = Math.max(2.9, 12.2 / U);
    feed.forEach(function (q) {
      if (q.y > L.sy1 || q.y + L.cardH < -2) return;
      if (!q.img) {
        var cv = document.createElement("canvas");
        cv.width = Math.ceil(L.cardW * sc);
        cv.height = Math.ceil(L.cardH * sc);
        var x = cv.getContext("2d");
        x.scale(sc, sc);
        A.card(x, q, L.cardW, L.cardH);
        q.img = cv;
      }
      var jolt = q.flash && !shell.reduceMotion ? Math.sin(q.flash * 40) * q.flash * 1.6 : 0;
      c.drawImage(q.img, L.cardX + jolt, q.y, L.cardW, L.cardH);
      if (q.goo != null && q.slopped) drawGoo(c, q);
      if (q.type !== "fact") {
        // likes, counting up
        var lx = L.cardX + L.cardW - 1.6, ly = q.y + 3.9;
        var words = short(q.likesShown);
        var tw = A.measure(c, words, likes);
        A.heart(c, lx - tw - likes * 0.76 + jolt, ly - 0.2, likes * 0.45, q.slopped || q.type === "slop" ? T.red : T.paper);
        A.text(c, words, lx + jolt, ly + 0.2, likes, null, { align: "right", fill: T.ink });
      }
    });
    // on keys there's no finger or pointer to show which post you're on
    if (!pv && onKeys() && phase === "play" && sel && !gone(sel)) brackets(c, sel, T.paper, true);
    if (pv) drawTarget(c, pv);
    drawReacts(c);
    // the app's header: the posts slide under it, and the score sits on it
    c.fillStyle = T.ink;
    c.fillRect(L.sx0, -10, L.sx1 - L.sx0, L.head + 10);
    c.fillStyle = A.dots(c, T.ash, 1.1);
    c.fillRect(L.sx0, L.head - 3, L.sx1 - L.sx0, 3);
    c.strokeStyle = T.paper;
    c.lineWidth = 0.5;
    c.beginPath(); c.moveTo(L.sx0, L.head); c.lineTo(L.sx1, L.head); c.stroke();
    // the finale: slop rising up the screen
    if (flood > 0) {
      var top = L.sy1 - (L.sy1 + 10) * flood;
      c.fillStyle = T.accent;
      c.beginPath();
      c.moveTo(L.sx0, L.sy1 + 2);
      var wave = shell.reduceMotion ? 0 : clock * 6;
      for (var x = L.sx0; x <= L.sx1 + 2; x += 3) c.lineTo(x, top + Math.sin(x * 0.7 + wave) * 1.2);
      c.lineTo(L.sx1, L.sy1 + 2);
      c.closePath();
      c.fill();
      c.fillStyle = A.shade(c);
      c.fill();
    }
    c.restore();
  }

  // Somebody's thumb, flicking the feed on: in from the right, up with the
  // posts, and off again
  function drawSwipe(c) {
    if (!swipe || !flick && swipe.t < swipe.dur - 0.3) return;
    var on = clamp(swipe.t / 0.09, 0, 1), k = clamp(swipe.t / (swipe.dur - 0.22), 0, 1), off = clamp((swipe.t - (swipe.dur - 0.2)) / 0.2, 0, 1);
    var up = swipe.up * (1 - Math.pow(1 - k, 3));
    A.thumb(c, L.cardX + L.cardW * 0.8 + (1 - on) * 16 + off * off * 34, L.sy1 - 9 - up - off * 4, L.upright ? 1.05 : 1.2);
  }

  function drawModerator(c) {
    if (!mod) return;
    if (mod.state === "lunch") {
      // a sign on the bezel where he was
      c.save();
      c.translate(L.phoneX + 0.5, (L.netTop + L.netBottom) / 2 - 5);
      c.rotate(0.05);
      A.rrect(c, -9, -3.6, 18, 7.2, 0.6);
      c.fillStyle = T.paper; c.fill(); A.ink(c, 0.5); c.stroke();
      A.text(c, "On lunch", 0, 0.3, 3.6, 16, { align: "center", fill: T.ink });
      c.restore();
    }
    if (mod.y < -28) return;
    var x = L.modX, y = mod.y, reach = L.hitX - L.modX;
    // the ropes
    c.strokeStyle = T.paper;
    c.lineWidth = 0.45;
    c.beginPath(); c.moveTo(x - 5.6, y - 5); c.lineTo(x - 5.6, -12); c.moveTo(x + 5.6, y - 5); c.lineTo(x + 5.6, -12); c.stroke();
    var p = pose("mod" + (mod.full > 0 ? "f" : ""), function (k) { A.moderator(k, { full: mod.full > 0, reach: reach }); }, { w: reach + 16, h: 28, ox: 9, oy: 24 });
    if (mod.swing > 0 && !shell.reduceMotion) {
      c.save();
      c.translate(x, y);
      c.rotate(mod.swing * 0.05);
      drawPose(c, p, 0, 0);
      c.restore();
    } else drawPose(c, p, x, y);
  }

  function drawBalls(c) {
    balls.forEach(function (b) {
      var p = at(b, b.t);
      A.blob(c, p.x, p.y, BALL_R, b.kind, shell.reduceMotion ? 0 : b.wob, b.spin + b.t * (b.bounced ? -4 : 2));
    });
  }

  function drawCannon(c) {
    var loaded = reload <= 0 && jam <= 0;
    var shakeIt = charging && !shell.reduceMotion ? Math.sin(clock * 60) * Math.min(1, chargeT) * 0.25 : 0;
    A.cannon(c, L.pivot.x + shakeIt, L.pivot.y, aim, { recoil: recoil, swell: swell, load: loaded, jam: jam > 0 });
  }

  // The hearts and the comments, on the phone's screen and under its header
  function drawReacts(c) {
    fx.forEach(function (e) {
      if (e.kind !== "react" || e.t < 0) return;
      var k = e.t / e.life, y = (e.q ? e.q.y : 0) + e.y;
      c.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3;
      if (e.word) {
        var b = chip(e.word);
        A.rrect(c, e.right - b.w, y - b.h / 2, b.w, b.h, 0.6);
        // every comment chip is a bot's, so they're all slime
        c.fillStyle = T.accent; c.fill();
        A.ink(c, 0.3); c.stroke();
        A.text(c, e.word, e.right - b.w / 2, y + 0.15, b.size, null, { align: "center", fill: T.ink });
      } else {
        A.heart(c, e.x + (shell.reduceMotion ? 0 : Math.sin(e.t * 7 + e.r * 9) * 1.1), y, e.r, T.red);
      }
      c.globalAlpha = 1;
    });
  }

  function drawFx(c) {
    fx.forEach(function (e) {
      if (e.t < 0) return;
      var k = e.t / e.life;
      if (e.kind === "drop") {
        A.oval(c, e.x, e.y, e.r, e.r, T.accent, 0.3);
      } else if (e.kind === "puff") {
        var rise = k * 6, grow = 0.7 + k * 0.9;
        c.globalAlpha = 1 - k * k;
        e.blobs.forEach(function (b) { A.oval(c, e.x + b.x * grow + 0.6, e.y + b.y * grow - rise + 0.6, b.r * grow, b.r * grow, T.accent); });
        e.blobs.forEach(function (b) { A.oval(c, e.x + b.x * grow, e.y + b.y * grow - rise, b.r * grow, b.r * grow, T.paper); });
        c.globalAlpha = 1;
      } else if (e.kind === "zap") {
        // the slop leaping from one post to the next
        c.globalAlpha = 1 - k;
        var ya = e.y0, yb = e.y1, steps = 6;
        c.beginPath();
        for (var i = 0; i <= steps; i++) {
          var yy = ya + (yb - ya) * i / steps, xx = e.x + (i % 2 ? 3 : -3) * (i === 0 || i === steps ? 0 : 1);
          if (i) c.lineTo(xx, yy); else c.moveTo(xx, yy);
        }
        c.lineWidth = 2.4; c.strokeStyle = T.ink; c.stroke();
        c.lineWidth = 1.2; c.strokeStyle = T.accent; c.stroke();
        c.globalAlpha = 1;
      } else if (e.kind === "pop") {
        c.globalAlpha = k < 0.75 ? 1 : (1 - k) / 0.25;
        var ps = e.big ? 5 : 3.8;
        A.text(c, e.text, e.x - 1, e.y - k * 7, ps, null, { align: "center", fill: e.bad ? T.red : e.big ? T.accent : T.paper, edge: T.ink, edgeW: ps * 0.3 });
        c.globalAlpha = 1;
      }
    });
  }

  // What a shot did: a green pill with a tick and the points, or a red one
  // with a cross and what went wrong, its right-hand end by the phone where
  // the shot landed, rising as it fades (still, with reduced motion). Drawn
  // over the speech bubbles, which keep clear of it where they can: a post's
  // owner shouts as it's slopped and the Gaffer has his say, right where the
  // pill is, and on a phone the pill used to be lost under them.
  function pillBox(c, e) {
    var k = e.t / e.life, up = shell.reduceMotion ? 0 : 4;
    var s = Math.max(3.4, 12.2 / U), w = A.measure(c, e.text, s) + s * 2.4, h = s * 1.6;
    return { s: s, w: w, h: h, x: clamp(e.x - w, 1, WW - w - 1), y: clamp(e.y - h / 2 - k * up, 1, WH - h - 1), rise: (1 - k) * up };
  }
  function drawPills(c) {
    fx.forEach(function (e) {
      if (e.kind !== "res" || e.t < 0) return;
      var k = e.t / e.life, b = pillBox(c, e), s = b.s;
      c.globalAlpha = k < 0.8 ? 1 : (1 - k) / 0.2;
      A.rrect(c, b.x, b.y, b.w, b.h, b.h / 2);
      c.fillStyle = e.ok ? T.right : T.red; c.fill();
      A.ink(c, 0.45); c.stroke();
      var ink = e.ok ? T.ink : T.paper;
      mark(c, e.ok, b.x + s * 0.85, b.y + b.h / 2, s * 0.28, ink);
      A.text(c, e.text, b.x + s * 1.55, b.y + b.h / 2 + s * 0.06, s, null, { align: "left", fill: ink });
      c.globalAlpha = 1;
    });
  }

  // Words in the display face, broken into lines no wider than this
  function wrap(c, words, maxW) {
    var lines = [""];
    words.toUpperCase().split(" ").forEach(function (w) {
      var last = lines.length - 1, line = lines[last] ? lines[last] + " " + w : w;
      if (lines[last] && c.measureText(line).width > maxW) lines.push(w); else lines[last] = line;
    });
    return lines;
  }
  function widest(c, lines) {
    return lines.reduce(function (most, l) { return Math.max(most, c.measureText(l).width); }, 0);
  }

  // A slopped post's new caption, popped up big over the card's own caption
  // line as the splash runs off: the picture's the joke and this is its
  // punchline, so it never covers the picture. In screen pixels, so it reads
  // on a phone.
  function drawCaption(c, k) {
    if (k.t < 0) return;
    var q = k.q, g = A.parts(L.cardW, L.cardH), room = (L.cardW - 1) * U;
    var size = clamp(U * 3.7, 13, 26), lines, pad;
    for (;; size *= 0.94) {
      c.font = size + "px " + T.display;
      pad = size * 0.45;
      lines = wrap(c, k.text, room - pad * 2);
      if (lines.length === 1 || size * 0.94 < 12.6) break;
    }
    var lh = size * 1.04, bw = Math.max(widest(c, lines) + pad * 2, L.cardW * U * 0.5), bh = lines.length * lh + pad * 0.9;
    var clipTop = (L.head + 0.3) * U, clipBot = L.sy1 * U;
    // its first line on the caption's own, any more running down over the gap
    var x0 = (L.cardX + g.x) * U - pad, top = (q.y + g.capY) * U - (lh + pad * 0.9) / 2;
    c.save();
    c.beginPath(); c.rect(L.sx0 * U, clipTop, W, clipBot - clipTop); c.clip();
    var in1 = clamp(k.t * 8, 0, 1), grow = shell.reduceMotion ? 1 : 0.8 + 0.2 * in1 + 0.06 * Math.sin(in1 * Math.PI);
    c.globalAlpha = Math.min(clamp(k.t * 10, 0, 1), clamp((k.life - k.t) * 3, 0, 1));
    c.translate(x0 + bw / 2, top + bh / 2);
    c.rotate(-0.012);
    c.scale(grow, grow);
    A.rrect(c, -bw / 2, -bh / 2, bw, bh, 3);
    c.fillStyle = T.paper; c.fill();
    c.lineWidth = 2; c.strokeStyle = T.ink; c.lineJoin = "round"; c.stroke();
    // the slime along the top, like the slop's border
    c.fillStyle = T.accent;
    c.fillRect(-bw / 2 + 1, -bh / 2 + 1, bw - 2, Math.max(2.5, size * 0.17));
    c.fillStyle = T.ink;
    c.textAlign = "left";
    c.textBaseline = "middle";
    lines.forEach(function (l, i) { c.fillText(l, -bw / 2 + pad, -bh / 2 + pad * 0.62 + lh * (i + 0.5)); });
    c.restore();
    c.globalAlpha = 1;
  }

  // A speech bubble, drawn in screen pixels so it stays readable on a phone
  function drawBubble(c, b, placed) {
    var spot = b.who.at(), left = b.who.side === "left";
    var ax = spot.x * U, ay = spot.y * U;
    var size = clamp(U * 3.4, 12.6, 24), pad = size * 0.5, lh = size * 1.02;
    c.font = size + "px " + T.display;
    // all of it over the room, never over the feed
    var edge = L.phoneX * U + 4;
    var lines = wrap(c, b.text, left ? Math.min(size * 10, ax - size * 1.1 - pad * 2 - 6) : Math.min(size * 12, edge - pad * 2 - 8));
    var bw = widest(c, lines) + pad * 2, bh = lines.length * lh + pad * 1.3, most = left ? W - bw - 4 : edge - bw;
    var boxes = hudBoxes();
    var bx, by, tail;
    if (left) {
      // beside their face and a little above it: they shout as their post is
      // slopped, and what the shot did shows lower down, beside the post
      bx = clamp(ax - bw - size * 1.1, 4, most);
      by = ay - bh + size * 0.5;
      tail = "right";
    } else {
      bx = clamp(ax - bw / 2, 4, most);
      by = ay - bh - size * 0.7;
      tail = "down";
    }
    // somewhere clear of the HUD and the bubbles already placed: where it
    // wants to be if that's free, or the nearest free spot above, below or
    // to one side of whatever's in the way, or failing that the least covered
    function topAt(x) {
      var t = 6;
      boxes.forEach(function (r) { if (x < r.right + 4 && x + bw > r.left - 4) t = Math.max(t, r.bottom + 4); });
      return t;
    }
    function overlap(x, y) {
      var sum = 0;
      placed.forEach(function (o) {
        var w = Math.min(x + bw + 4, o.x + o.w + 4) - Math.max(x, o.x), h = Math.min(y + bh + 4, o.y + o.h + 4) - Math.max(y, o.y);
        if (w > 0 && h > 0) sum += w * h;
      });
      return sum;
    }
    // Once moved, it stays moved (by its speaker), rather than jump back the
    // moment whatever was in the way has gone
    var want = { x: bx, y: by }, spots = [{ x: bx, y: by }], was = b.off && b.off.w === W ? { x: ax + b.off.x, y: ay + b.off.y } : null;
    if (was) spots.push(was);
    placed.forEach(function (o) {
      spots.push({ x: bx, y: o.y - bh - 6 }, { x: bx, y: o.y + o.h + 6 }, { x: o.x - bw - 6, y: by }, { x: o.x + o.w + 6, y: by });
    });
    // Never so far off it reads as someone else's: one over a speaker's head
    // stays over it, no further up than it takes to clear a pill, and never
    // lower (it would cover their face), and one beside a post stays close
    // enough for its tail to lean in. Better partly under a pill, a stamp or
    // the pointer (they're drawn over it) than over the wrong person.
    function near(x, y) {
      if (tail === "down") return y <= want.y && y > want.y - size * 5.5 && ax >= x + 12 && ax <= x + bw - 12;
      return x + bw <= ax && ax - x - bw <= size * 4 && ay >= y - size && ay <= y + bh + size * 2;
    }
    var best = null;
    spots.forEach(function (p, i) {
      var x = clamp(p.x, 4, most);
      var y = clamp(p.y, topAt(x), H - bh - 4);
      if (i && !near(x, y)) return;
      var cost = overlap(x, y) * 50 + Math.abs(x - want.x) + Math.abs(y - want.y);
      if (was) cost += 1.5 * (Math.abs(x - was.x) + Math.abs(y - was.y));
      if (!best || cost < best.cost) best = { x: x, y: y, cost: cost };
    });
    bx = best.x; by = best.y;
    b.off = { x: bx - ax, y: by - ay, w: W };
    placed.push({ x: bx, y: by, w: bw, h: bh });
    var pop = shell.reduceMotion ? 1 : clamp(b.t * 8, 0, 1);
    c.globalAlpha = Math.min(pop, clamp((b.life - b.t) * 3, 0, 1));
    var r = Math.min(8, bh / 2);
    c.beginPath();
    c.moveTo(bx + r, by);
    c.arcTo(bx + bw, by, bx + bw, by + bh, r);
    if (tail === "right") {
      // leaning towards who's talking, if the bubble's had to move off them
      var ty = clamp(ay, by + r + 2, by + bh - r - 2), tip = ty + clamp(ay - ty, -size, size);
      c.lineTo(bx + bw, ty - 4); c.lineTo(Math.min(ax - 2, bx + bw + size * 0.9), tip); c.lineTo(bx + bw, ty + 3);
    }
    c.arcTo(bx + bw, by + bh, bx, by + bh, r);
    if (tail === "down" && by + bh < ay) {
      var tx = clamp(ax, bx + 12, bx + bw - 12);
      c.lineTo(tx + 6, by + bh); c.lineTo(tx - 2, by + bh + size * 0.7); c.lineTo(tx - 5, by + bh);
    }
    c.arcTo(bx, by + bh, bx, by, r);
    c.arcTo(bx, by, bx + bw, by, r);
    c.closePath();
    c.fillStyle = T.paper;
    c.fill();
    c.lineWidth = 2.2;
    c.lineJoin = "round";
    c.strokeStyle = T.ink;
    c.stroke();
    c.fillStyle = T.ink;
    c.textAlign = "center";
    c.textBaseline = "top";
    lines.forEach(function (l, i) { c.fillText(l, bx + bw / 2, by + pad * 0.75 + i * lh); });
    c.globalAlpha = 1;
  }

  // Where the HUD and the buttons sit over the canvas, in CSS pixels
  function hudBoxes() {
    if (hudBox) return hudBox;
    var base = root.getBoundingClientRect();
    hudBox = [];
    Array.prototype.forEach.call(root.querySelectorAll(".kit-hud-tl, .kit-hud-tr, .kit-bar"), function (el) {
      var r = el.getBoundingClientRect(), box = { left: r.left - base.left, right: r.right - base.left, top: r.top - base.top, bottom: r.bottom - base.top };
      if (r.width) hudBox.push(box);
      if (el.classList.contains("kit-bar")) hudBox.bar = r.width ? box : null;
      // the phone's header is as deep as the score in the corner above it
      if (r.width && el.classList.contains("kit-hud-tr")) {
        L.head = clamp((r.bottom - base.top) / U + 1.5, 12, 26);
        L.netTop = L.head + 5;
      }
    });
    return hudBox;
  }

  function render() {
    if (!ctx || !run) return;
    if (!noticed && (shell.state() === "countdown" || shell.state() === "playing")) { noticed = true; notice(); }
    // pausing mid-charge drops the charge, so it doesn't go off on resume
    if (shell.state() === "paused" && (charging || held)) { charging = false; held = false; heldId = null; trail = []; }
    if (!hudEls) { buildHud(); paintHud(0); }
    if (++hudAge > 60) { hudBox = null; hudAge = 0; }
    var bar = !!hudBoxes().bar;
    if (!bg || bar !== bgBar) { bg = buildBackground(); bgBar = bar; }
    var c = ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(bg, 0, 0);
    var sx = 0, sy = 0;
    if (shake > 0 && !shell.reduceMotion) { sx = (Math.random() - 0.5) * 5 * shake; sy = (Math.random() - 0.5) * 5 * shake; }
    c.setTransform(DPR * U, 0, 0, DPR * U, sx * DPR, sy * DPR);

    drawSign(c);
    drawPuddles(c);
    drawHose(c);
    drawGaffer(c);
    var pv = drawPreview(c);
    drawCannon(c);
    drawFeed(c, pv);
    drawArc(c, pv);
    drawSwipe(c);
    drawModerator(c);
    drawBalls(c);
    drawFx(c);

    var placed = [];
    // keep the Moderator in view: bubbles go round him
    if (mod && mod.y > 0) placed.push({ x: (L.modX - 7) * U, y: (mod.y - 22) * U, w: 14 * U, h: 24 * U });
    var arrow = phase === "play" && shell.state() === "playing" ? hintNow : null;
    if (arrow) {
      var aw = Math.max(24, A.measure(c, arrow.word, 3.6) + 4);
      arrow = { x: clamp(arrow.x, aw / 2, WW - aw / 2), y: Math.max(20, arrow.y), word: arrow.word };
      placed.push({ x: (arrow.x - aw / 2) * U, y: (arrow.y - 13) * U, w: aw * U, h: 14.5 * U });
    }
    // and the right and wrong pills, all the way up they'll rise
    fx.forEach(function (e) {
      if (e.kind !== "res" || e.t < 0) return;
      var b = pillBox(c, e);
      placed.push({ x: b.x * U, y: (b.y - b.rise) * U, w: b.w * U, h: (b.h + b.rise) * U });
    });
    // and the stamp, while there is one (the kit's, over the canvas: a
    // bubble under it can't be read)
    var st = root.querySelector(".kit-callouts .stamp-label");
    if (st !== stampEl) {
      stampEl = st;
      stampBox = st ? { x: st.parentNode.offsetLeft + st.offsetLeft - 6, y: st.parentNode.offsetTop + st.offsetTop - 6, w: st.offsetWidth + 12, h: st.offsetHeight + 12 } : null;
    }
    if (stampBox) placed.push(stampBox);
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    captions.forEach(function (k) { drawCaption(c, k); });
    bubbles.forEach(function (b) { drawBubble(c, b, placed); });
    if (phase === "play" && shell.state() === "playing") drawTag(c);
    drawVerdict(c);
    c.setTransform(DPR * U, 0, 0, DPR * U, 0, 0);
    drawPills(c);
    if (arrow) {
      var bob = shell.reduceMotion ? 0 : -Math.abs(Math.sin(clock * 4)) * 1.4;
      A.arrow(c, arrow.x, arrow.y + bob, arrow.word, 1);
    }
  }

  // ---------------------------------------------------------------------------
  // Mouse and finger: held down anywhere on the open screen charges the shot.
  // (The kit tells us where the pointer is; this is only whether it's down.)
  // ---------------------------------------------------------------------------
  root.addEventListener("pointerdown", function (e) {
    var st = shell && shell.state();
    if (st !== "playing" && st !== "countdown") return;
    if (e.target && e.target.closest && e.target.closest(".kit-panel, .kit-bar, .kit-pad, button, a")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    held = true;
    heldId = e.pointerId;
    lastMode = e.pointerType === "mouse" ? "mouse" : "touch";
  });
  // Started from the keyboard (no click has a count of 0): the first thing the
  // pointer says is which key
  root.addEventListener("click", function (e) { lastMode = e.detail ? (touching() ? "touch" : "mouse") : "keys"; });
  function letGo(e) { if (e.pointerId === heldId) { held = false; heldId = null; } }
  window.addEventListener("pointerup", letGo);
  window.addEventListener("pointercancel", letGo);
  window.addEventListener("blur", function () { held = false; heldId = null; });

  // ---------------------------------------------------------------------------
  // Start it up
  // ---------------------------------------------------------------------------
  shell = N.createGame({
    root: root,
    slug: "slop-cannon",
    title: "Slop Cannon",
    stamp: "Pending review",
    tilt: -5,
    note: "A content farm, a cannon and a feed. Three stages and a final push.",
    hints: {
      keys: "Slop a real post: point at it with the mouse or the arrows, hold the button or Space, let go on the red brackets. P to pause.",
      touch: "Slop a real post: hold a finger on it, let go when the red brackets are on it."
    },
    againLabel: "Fire again",
    aim: true,
    keys: {
      up: ["ArrowUp", "KeyW"], down: ["ArrowDown", "KeyS"], left: ["ArrowLeft", "KeyA"], right: ["ArrowRight", "KeyD"],
      action: ["Space"], bots: ["KeyB"]
    },
    pad: { action: [0, 2, 7], bots: [1, 3, 6] },
    daily: true,
    // a phone or an iPad plays it with the whole screen: the feed's people and
    // their jokes are what it's about, and they need the room
    fullOnTouch: true,
    pitch: "Fire AI slop into a feed of real people's dinners. Nobody is checking.",
    smallCallouts: true,
    // bottom left, over the vat's feet: bottom right is the feed
    touch: [{ key: "bots", label: "Bots", icon: "Bots", side: "left" }],
    reset: reset,
    update: function (dt, input) { update(dt, input); },
    render: function () { render(); },
    resize: resize
  });
  T = shell.tokens;
  A.init(T, U * DPR, 12.2 / U);

  // The canvas font may arrive after the first frame: redraw what has words on it
  if (document.fonts && document.fonts.load) {
    document.fonts.load("12px " + T.display).then(function () {
      bg = null;
      poses = {};
      feed.forEach(function (p) { p.img = null; });
    });
  }

  if (DEBUG) {
    window.__slop = {
      run: function () { return run; },
      feed: function () { return feed; },
      stage: function () { return stage; },
      state: function () { return { phase: phase, timeLeft: timeLeft, stageScore: run && run.stageScore, score: run && run.score, target: run && targetFor(stage), aim: aim, aimA: aimA, mod: mod }; }
    };
  }
})();
