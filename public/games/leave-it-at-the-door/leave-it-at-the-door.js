// Leave It at the Door: a delivery rider's shift, seen from above. Deliver
// the food. The app has promised it was already here.
//
// THE JOKE. Delivery apps' pay and promise model. The app hands you orders
// whether you like it or not, pays you pennies for each, promises the
// customer a time and then shrinks it, tells them you're outside when you
// aren't, adds a rain fee for them and a 10p weather bonus for you, and
// counts a tip as part of your pay. The rider is the sympathetic one and
// never the punchline; customers can be short with you, but what they're
// short about is what the app told them. Two numbers on the phone run all
// shift: what customers paid in fees, and what you earned.
//
// THE LOOP. Orders arrive on their own (the app accepts them for you). Each
// has a pickup (a restaurant, or one of the twelve "restaurants" in the
// car park, which are one kitchen) and a door, a promised time, a tiny pay
// and a note from the customer. Ride to the pickup and wait while it's
// being prepared (or go and drop something else off and come back), then
// ride to the door. The bag holds three. The skill is in the order you do
// things: which pickup first, what to drop on the way, when to wait.
//
// THE DOORS. At every door the customer's note says what to do, and the
// doorstep offers three choices: Ring, Knock or Shout, in the note's own
// words ("Bell's broken. Knock."), three gate codes ("Gate code 1234. Don't
// tell anyone."), three doors for the photo ("Leave it at 14B. 14 will eat
// it."). Match the note: pick the one it asks for. One rule, everywhere. A
// wrong pick is answered (nobody comes, or the baby does) and says what the
// note said. Some flats are round the back through the bins, and the app's
// pin is at the front.
//
// THE STREET (PEOPLE, NOTES). The same eighteen people order all shift. Each
// has a name, a look and a pitch of their own, a line about the app for when
// you're on time and one for when you aren't, and two or three notes, each
// with its own answer at the door. Notes and lines come off shuffled piles,
// so nothing comes round again until the rest have been. There are no
// recordings: they talk in blips, one a syllable. Every line that wants a
// voice is in NOTES (say), PEOPLE, WAKE and LINES.
//
// TEACHING IT IN THE FIRST SECONDS. The first notice says the goal, the move
// and the cost. Lunch starts with one order at a time until the first is
// delivered, and its door has the plainest note ("Ring the bell. I'm
// upstairs."). The pointer teaches one thing at a time: "Pick up" on the first
// pickup, "Deliver" on its door, and at the first door a dashed ring round
// the choice the note asks for, "Match the note". A wrong pick brings the
// ring back at the next door (three times a round). The first time the
// rating moves, a ring round it says "Deactivated under 4.40". Every pick
// turns green with a tick or red with a cross, the screen's edge flashes,
// and the doorstep says what it did ("On time. Rating up to 4.72").
//
// THE CONTROLS. 1 to 4 ride to that order's next stop (Space or Enter
// away from a door rides to the highlighted one). Arrow keys or WASD steer
// along the streets like a tram with opinions: press a turn before the
// junction and it's taken there; press back the other way to turn round.
// At a door, 1 to 3 pick a choice, or the arrows and Space. A
// click or a tap on the map rides there along the streets (on a pin, to
// that stop); a tap on an order on the phone rides to its next stop; a
// swipe steers like a key. At a door, tap or click the choice. Once the
// door's open, riding off or a tap puts the card away. Nothing needs both
// hands.
//
// THE SCREEN (layout, doorBox). The town, and the phone beside it or under
// it. Words in the town are never under 12.5 pixels; the phone and the door
// card have a scale of their own, so on an iPad or a laptop gone full screen
// they grow together. No pin covers another. Stamps land on the town's top
// edge, or at a door on the card, never on the note; news that isn't about
// the door waits until the card has gone.
//
// RATING. Starts at 4.70. On time nudges it up, late takes it down by how
// late, a woken baby, soggy food or a wrong photo take a bit, an order five
// minutes late is cancelled and takes more, and what's left at the end of a
// rush is reassigned and noted. Under 4.40 the account is deactivated and
// the shift ends. Approved needs the whole shift, 4.70 or better and 22
// deliveries. Idle riders get the next order early: more orders, same rate.
//
// THE STAGES. Lunch (bell, knock and gate codes), Rain (late turns skid,
// puddles soak the food, photos at the door), Friday night (one-way
// streets, car doors, round the back), the Cup final (everyone orders at
// once and again at every goal; the high street is a precinct). Say where to
// go in the rain and the way there goes round a puddle if it's not far.
// Between stages the app offers three things, each with a cost.
//
// TODAY'S RUN. Each stage deals its orders (pickups, doors, notes, pay,
// fees, when they come) and its car doors from its own seeded stream,
// drawn from shell.random at the start, and the notes are shuffled from the
// first; promised times follow your riding.
//
// THE AUTOPILOT (?autopilot, ?clip) picks the stop with the least time to
// spare, rides there along the streets, reads the note and picks with a
// human delay, and now and then picks the wrong thing first.
//
// ?debug exposes window.__leave, and takes &stage=N to start at stage N.
(function () {
  "use strict";

  var N = window.Notaste, TW = window.LeaveTown, A = window.LeaveArt;
  var root = document.getElementById("game-root");
  if (!N || !root || !TW || !A) return;

  var params = new URLSearchParams(location.search);
  var DEBUG = params.has("debug");

  var SPEED = 27;          // units a second
  var BAG = 3;
  var START = 4.7, FLOOR = 4.4;
  var CANCEL = 5;           // minutes late before the app cancels it
  var PULL = 1.5;           // an idle rider gets the next order this soon after the last
  var LAST = 10;            // no new orders in a rush's last minutes
  var SKID = 3.0;            // in the rain, a turn pressed this close to the junction skids past it
  if (DEBUG && params.has("skid")) SKID = +params.get("skid");
  var APPROVE = { rating: 4.7, delivered: 22 };

  var STAGES = [
    { key: "lunch", name: "Lunch", start: 12 * 60, len: 40, gap: [4.9, 5.9], types: { bell: 3, knock: 3, shout: 2, code: 2 },
      k: 1.7, slack: 5, shrink: 0.3, batch: 0.15, prep: [1.6, 3.4],
      brief: "Get each order to its door before the app's time runs out. At the door, match the note: pick what it asks for. Late or wrong costs rating, and under 4.40 you're deactivated." },
    { key: "rain", name: "Rain", start: 15 * 60, len: 40, gap: [4.3, 5.3], types: { bell: 2, knock: 2, shout: 1, code: 2, photo: 3 },
      k: 1.65, slack: 5, shrink: 0.45, batch: 0.22, prep: [1.5, 3.2], rain: true,
      brief: "Puddles soak the food. You'll ride round one if it's not far. The app has added a 10p weather bonus for you, and a rain fee for them.",
      steer: "Turn early or you'll skid past the junction. Puddles soak the food: go round them. The app has added a 10p weather bonus for you, and a rain fee for them." },
    { key: "friday", name: "Friday night", short: "Friday", start: 19 * 60, len: 40, gap: [4.4, 5.3], types: { bell: 2, knock: 2, shout: 1, code: 2, photo: 2, back: 3 },
      k: 1.6, slack: 4, shrink: 0.55, batch: 0.3, prep: [1.4, 3.0], oneway: true, cars: true,
      brief: "One-way streets: go the wrong way and you push. Parked cars open their doors: when the light comes on, wait. Some flats are round the back. The app's pin isn't." },
    { key: "final", name: "Cup final", short: "Final", start: 20 * 60, len: 40, gap: [5.0, 6.0], types: { bell: 2, knock: 2, shout: 1, code: 2, photo: 2, back: 2 },
      k: 1.55, slack: 4, shrink: 0.6, batch: 0.35, prep: [1.3, 2.8], oneway: true, cars: true, precinct: true, goals: 2,
      brief: "Everyone orders at once, and again at every goal. The high street is a precinct: walk your bike through it." }
  ];

  // ---------------------------------------------------------------------------
  // Copy
  // ---------------------------------------------------------------------------
  // The street. Whoever orders is somebody: always the same name, look and
  // voice (hz: their blips), with one line about the app when you're on time
  // and one when you aren't. A fan wears the scarf on cup final night.
  var PEOPLE = {
    Dawn:  { look: "curlers", hz: 330, app: "On the app you were a little car.", late: "It said you were outside. Twice." },
    Bex:   { look: "baby", hz: 370, app: "It's asked me to rate you four times.", late: "The baby's had hers. And mine." },
    Priya: { look: "headset", hz: 350, app: "It says you're here. It's right, for once.", late: "It said twelve minutes. Twelve what." },
    Gary:  { look: "cap", hz: 165, app: "The app had you down as a bus.", late: "The app had you in the canal.", fan: true },
    Linda: { look: "perm", hz: 300, app: "It asked how you were. I said punctual.", late: "The paint dried first." },
    Marge: { look: "curlers", hz: 270, app: "It wanted a photo of your face. I said no.", late: "The map had you going round the park." },
    Kev:   { look: "beanie", hz: 180, app: "All those fees. You must be loaded.", late: "Cold. Not your fault. Still cold.", fan: true },
    Jo:    { look: "bun", hz: 340, app: "No contact, it said. So, hello.", late: "The app said sorry. It didn't sound it." },
    Mo:    { look: "specs", hz: 175, app: "The app said ten past. It's ten past.", late: "I've been to work and back." },
    Den:   { look: "tache", hz: 140, app: "I'd tip you. It takes it off you.", late: "It's been two minutes away for an hour.", fan: true },
    Sunil: { look: "tache", hz: 190, app: "You're a real person. The app never said.", late: "The app's blaming you. I'm not." },
    Shaz:  { look: "perm", hz: 320, app: "Ta. The app said you'd been.", late: "It's given me ten per cent off. Off what.", fan: true },
    Tom:   { look: "beanie", hz: 200, app: "I watched you on the map. Lovely corners.", late: "Next door's came. They ordered after me." },
    Ellie: { look: "bun", hz: 380, app: "You're top rider, it says. So's everyone.", late: "It sent you everywhere but here." },
    Aisha: { look: "specs", hz: 310, app: "Eight quid in fees. You get two.", late: "Twelve minutes, it said. I can count." },
    Pat:   { look: "perm", hz: 285, app: "Rate the handover, it says. It's a bag.", late: "I've had toast. And a nap." },
    Dev:   { look: "headset", hz: 210, app: "Nine notifications. You still beat them.", late: "It says you're still in the shop." },
    Craig: { look: "cap", hz: 155, app: "It says you're a four. Out of what.", late: "It kept updating the time. Not my tea.", fan: true }
  };
  // The notes. Every one names what it wants in the choices' own words, ring,
  // knock or shout (the choices are what you do, so the note and the pick
  // match), and has its own answer at the door (say) and, for each wrong pick,
  // what came of it. At a "knock" door, wake is who comes if you ring or shout.
  var NOTES = {
    bell: [
      { by: "Dawn", t: "Ring the bell. I'm upstairs.", say: "The app said you were outside.", Knock: "You knock. They're upstairs.", Shout: "You shout. They're upstairs." },
      { by: "Marge", t: "Ring the bell. Loudly.", say: "Pardon.", Knock: "You knock. Quietly.", Shout: "You shout. Next door shouts back." },
      { by: "Craig", t: "Bell works. Ring it.", say: "See. Works.", Knock: "You knock. The bell was fine.", Shout: "You shout. The bell was fine." },
      { by: "Gary", t: "Ring the bell. Ignore the dog.", say: "You looked at the dog.", Knock: "You knock. The dog barks.", Shout: "You shout. The dog joins in." },
      { by: "Linda", t: "Don't knock. The paint's wet. Ring.", say: "You didn't touch it, did you.", Knock: "You knock. Now your hand's blue.", Shout: "You shout. The paint's still wet." },
      { by: "Pat", t: "Don't shout. We've got neighbours. Ring.", say: "They've all had a look at you now.", Knock: "You knock. The neighbours hear it first.", Shout: "You shout. Every curtain moves." },
      { by: "Sunil", t: "Ring the bell. It plays a tune.", say: "There's another verse.", Knock: "You knock. It isn't a tune.", Shout: "You shout. It isn't a tune." },
      { by: "Dev", t: "Ring the bell. It's also a camera.", say: "You came out well.", Knock: "You knock. The camera sees everything.", Shout: "You shout at a camera." }
    ],
    knock: [
      { by: "Bex", t: "Don't ring. Baby asleep. Knock.", say: "Still asleep. Don't breathe.", wake: "baby" },
      { by: "Kev", t: "Bell's broken. Knock.", say: "It's been broken since March.", Ring: "Nothing. The bell's broken.", Shout: "You shout. Nobody comes." },
      { by: "Jo", t: "Don't ring the bell. Knock.", say: "I don't like the bell.", wake: "said" },
      { by: "Shaz", t: "Knock. The dog goes mad at the bell.", say: "Not a bark. Thank you.", wake: "dog" },
      { by: "Mo", t: "Don't ring. Night shift. Knock.", say: "Is it tomorrow.", wake: "sleep" },
      { by: "Tom", t: "Knock. That bell's next door's.", say: "They get everything, next door.", Ring: "You ring. Next door comes out.", Shout: "You shout. Next door tuts." },
      { by: "Ellie", t: "Knock. Not like the police.", say: "That was like the police.", Ring: "You ring. Nobody comes.", Shout: "You shout. Now it's like the police." },
      { by: "Priya", t: "Don't shout. I'm on a call. Knock.", say: "I'm on mute. Go on.", wake: "call" }
    ],
    shout: [
      { by: "Gary", t: "Bell's broken. Don't knock, the dog. Shout through the letterbox.", say: "Everyone knows what I'm having now.", Ring: "Nothing. The bell's broken.", Knock: "You knock. The dog goes off." },
      { by: "Craig", t: "Shout through the letterbox. I'm in the bath.", say: "I was in the bath.", Ring: "You ring. They're in the bath.", Knock: "You knock. They're in the bath." },
      { by: "Jo", t: "Don't ring, don't knock. Shout through the letterbox.", say: "Good shout.", Ring: "You ring. Nobody comes.", Knock: "You knock. Nobody comes." },
      { by: "Marge", t: "Shout through the letterbox. I'll know who it is.", say: "I didn't know who it was.", Ring: "You ring. It could be anyone.", Knock: "You knock. It could be anyone." },
      { by: "Aisha", t: "The bell makes the cat sick. Shout.", say: "She was sick anyway.", Ring: "You ring. The cat's sick.", Knock: "You knock. The cat leaves." },
      { by: "Kev", t: "Don't knock. The door's only leaning. Shout.", say: "Mind the door.", Ring: "You ring. The door moves.", Knock: "You knock. The door nearly goes." }
    ],
    code: [
      { by: "Dev", code: "1234", t: "Gate code 1234. Don't tell anyone.", say: "We keep getting burgled." },
      { by: "Tom", code: "4321", t: "Gate code 4321. We changed it.", say: "You can't be too careful." },
      { by: "Sunil", code: "5050", t: "Buzz in. 5050. It works half the time.", say: "That was the good half." },
      { by: "Ellie", code: "2580", t: "Code 2580. Straight down the middle.", say: "Everyone gets that one." },
      { by: "Den", code: "1966", t: "Gate code 1966. We don't talk about since.", say: "What a year." },
      { by: "Pat", code: "8008", t: "Code 8008. My son chose it.", say: "He's forty." },
      { by: "Aisha", code: "3142", t: "Gate code 3142. It goes on after that.", say: "I teach maths." },
      { by: "Shaz", code: "2468", t: "Code 2468. Who do we appreciate.", say: "Not the app." },
      { by: "Mo", code: "1984", t: "Buzz in. 1984. It knows you're here.", say: "It's watching you leave as well." }
    ],
    photo: [
      { by: "Priya", t: "Leave it at the door. We're {no}." },
      { by: "Dawn", t: "Leave it at the door. Photo please. {no}, not next door." },
      { by: "Tom", t: "Leave it at {no}. {other} will eat it." },
      { by: "Ellie", t: "Leave it outside {no}. I'm not dressed." },
      { by: "Linda", t: "Leave it at {no}. Get the door in. It's new." },
      { by: "Jo", t: "Leave it at {no} and go. I'll wait." }
    ],
    back: [
      { by: "Kev", bk: "Knock", t: "Round the back, through the bins. Knock.", say: "Sorry about the bins." },
      { by: "Marge", bk: "Ring", t: "Round the back, past the bins. Ring.", say: "The app thinks this is a hedge." },
      { by: "Den", bk: "Knock", t: "The front's just for show. Round the back. Knock.", say: "Nobody's used that door in years." },
      { by: "Craig", bk: "Shout", t: "Round the back. Shout up. Third floor.", say: "That's a lot of stairs." },
      { by: "Bex", bk: "Ring", t: "Round the back. Follow the smell. Ring.", say: "It's the bins. It isn't us." },
      { by: "Shaz", bk: "Knock", t: "Round the back. Mind the trampoline. Knock.", say: "You found the trampoline." }
    ]
  };
  // A stage starts this far into each shuffled pile of notes, so a note doesn't
  // come back until the rest have been
  var NOTE_STEP = { bell: 2, knock: 2, shout: 2, code: 2, photo: 2, back: 3 };
  var ANSWER = { bell: "Ring", knock: "Knock", shout: "Shout" };
  // Nobody comes, whichever you tried, where the note doesn't say why
  var NOBODY = { Ring: "You ring. Nobody comes.", Knock: "You knock. Nobody comes.", Shout: "You shout. Nobody comes." };
  var NEXT_DOOR = "That's next door. The customer has a photo of next door.";
  // Ringing or shouting where the note said knock: they come to the door,
  // they aren't pleased, and they say what the note said
  var WAKE = {
    baby: { word: "Baby: awake", lines: ["That's the baby up. It said knock.", "The note said knock. The note."] },
    dog: { word: "Dog: awake", lines: ["That's the dog off. It said knock.", "It said knock. The dog read it too."] },
    sleep: { word: "Woken", lines: ["I'm on nights. It said knock.", "That was my sleep. It said knock."] },
    call: { word: "Call: joined", lines: ["Nine people heard that. It said knock.", "You're in the meeting now. It said knock."] },
    said: { word: "Note: ignored", lines: ["Knock, it said. It's on the note.", "I said knock. I wrote it down."] }
  };
  var LINES = {
    soggy: ["Why is it wet.", "It's soup now. It wasn't soup.", "I paid a rain fee. This is the rain.", "It's had a wash."],
    gate: ["That's not the code, you lemon.", "Wrong code. Try the right one.", "Close. Close isn't open."],
    trap: ["The app always sends them to the front.", "Round the back, love. The app never knows.", "Nobody lives at the front."],
    final: ["Did you see that goal.", "Quick. It's extra time.", "What's the score. Don't tell me.", "We're all shouting. Not at you."]
  };
  // The app: on its banner, and what it says about the photo
  var APP = {
    outside: ["We've told {name} you're outside.", "{name} is watching you on the map. Wave.", "We've told {name} two minutes.", "We've shown {name} a little car."],
    good: ["Great job. Your pay is unchanged.", "New badge: Reliable. It can't be exchanged for money.", "That was quick. It's now the minimum.",
           "You're your own boss. Next order: accepted.", "Top rider on {street}. You're the only rider on {street}.", "Stay hydrated. Don't stop to do it.",
           "We value your feedback. It's switched off."],
    photo: ["Photo sent. They've seen it.", "Photo on file. You're in it.", "Photo sent. They've zoomed in.", "Photo sent. It's a nice door."],
    photoLate: ["Photo sent. They're typing.", "Photo sent. They've seen the time."],
    photoWet: ["Photo sent. You can see the puddle."]
  };
  var CHOICES = [
    { key: "ebike", label: "Rent an e-bike", detail: "A fifth faster everywhere. £5 a stage, from your pay.", cost: 500, every: true },
    { key: "mudguards", label: "Mudguards", detail: "Puddles don't soak the food. £4.", cost: 400 },
    { key: "all", label: "Accept all orders", detail: "A third more orders, 15p more each. You weren't asked before either.", cost: 0 },
    { key: "bag", label: "Bigger bag", detail: "Carry four, not three. A tenth slower: it catches the wind.", cost: 0 },
    { key: "mount", label: "Phone mount", detail: "The way to your next stop is drawn on the map. £3.", cost: 300 },
    { key: "bell", label: "Bike bell", detail: "Crowds let you through. The precinct is half as slow. £2.", cost: 200, from: 2 },
    { key: "plus", label: "Rider Plus", detail: "Pay to be offered pickups nearer to you. £6 a stage.", cost: 600, every: true },
    { key: "meal", label: "Meal deal", detail: "You stop being hungry. Nothing else changes. £3.50.", cost: 350 }
  ];
  // Between rushes, under what they paid and what you made: the fees each rush
  // adds (in assign), and what you got of them
  var SHARES = ["The app calls this a partnership.",
                "The rain fee was £1.50 an order. Your share was 10p.",
                "Friday cost them £1.99 an order. You got a thank you."];
  var RESULT_LINES = {
    approved: "The app has offered you more hours at the same rate.",
    pending: "The app is deciding whether you were efficient enough to keep.",
    notApproved: ["Deactivated on Friday night. The app thanks you for your flexibility.", "Deactivated during the cup final. Nobody noticed. They were watching the cup final."],
    rejected: ["Deactivated at lunch. An automated email will explain. It won't.", "Deactivated in the rain. The weather bonus has been kept."]
  };

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  var shell = null, T = null, ctx = null;
  var W = 1, H = 1, DPR = 1, L = null;
  var townCanvas = null, townKey = "";
  var stageIdx = 0, stage = null, clock = 0, rng = null, carRng = null;
  var rider, route, orders, deals, dealAt, nextTag, nextDealT, lastDealT, pulledTold;
  var rating, earned, spent, fees, delivered, onTime, lateCount, cancelled, babies;
  var stageStats, owned, toasts, mapBubbles, fx, doorstep, taught, hints, prev, hudEls, briefed, ended, goalsAt, toldOutside;
  var steers = false;   // whether you've steered yourself this shift, or only said where to go
  var piles = {}, noteAt = {}, heard = {};   // the notes, how far into each pile, and what's been said at a door
  var pointerDown = null, autoT = 0, autoDoorT = 0, autoWrong = false;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function money(p) { return (p < 0 ? "-£" : "£") + (Math.abs(p) / 100).toFixed(2); }
  function pick(list, r) { return list[Math.floor((r || Math.random)() * list.length)]; }
  function shuffled(list, r) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((r || Math.random)() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // Lines come off shuffled piles, so nobody says one again until the rest have been said
  var decks = {};
  function draw(key, list) {
    if (!decks[key] || !decks[key].length) decks[key] = shuffled(list);
    return decks[key].pop();
  }
  function hhmm(min) { min = Math.floor(min); var h = Math.floor(min / 60) % 24, m = min % 60; return h + ":" + (m < 10 ? "0" : "") + m; }
  function now() { return stage.start + clock; }
  function opp(d) { return { L: "R", R: "L", U: "D", D: "U" }[d]; }

  function reset(sh) {
    shell = sh;
    T = sh.tokens;
    A.init(T);
    stageIdx = DEBUG ? clamp((parseInt(params.get("stage"), 10) || 1) - 1, 0, 3) : 0;
    rating = START; earned = 0; spent = 0; fees = 0; delivered = 0; onTime = 0; lateCount = 0; cancelled = 0; babies = 0;
    owned = {};
    taught = { pick: false, door: false, match: false };
    hints = 0;
    nextTag = 1;
    // every stage's own stream, drawn now, so a choice never changes what a later stage deals
    var seeds = [0, 1, 2, 3].map(function () { return Math.floor(sh.random() * 4294967296); });
    STAGES.forEach(function (st, i) { st.seed = seeds[i]; });
    // the notes, shuffled once for the shift. The first door gets the plainest there is.
    var r = N.seeded(seeds[0] ^ 0x3c6ef372);
    Object.keys(NOTES).forEach(function (k) { piles[k] = shuffled(NOTES[k], r); });
    piles.bell.splice(piles.bell.indexOf(NOTES.bell[0]), 1);
    piles.bell.unshift(NOTES.bell[0]);
    heard = {};
    ended = false;
    steers = false;
    if (!hudEls) buildHud();
    startStage();
  }

  function startStage() {
    stage = STAGES[stageIdx];
    clock = 0;
    rng = N.seeded(stage.seed);
    carRng = N.seeded(stage.seed ^ 0x5bd1e995);
    TW.setStage({ puddles: !!stage.rain, oneway: !!stage.oneway, cars: !!stage.cars, precinct: !!stage.precinct });
    TW.edges.forEach(function (e) { e.cars.forEach(function (c, i) { c.wait = 1.5 + carRng() * 4 + i * 0.6; c.state = "parked"; c.t = 0; c.col = Math.floor(carRng() * 2); }); });
    dry = false;
    TW.plan({ precinct: owned.bell ? 1.5 : 2.2, puddle: 0 });
    var start = TW.placeAt(73, TW.YS[2] - 6, false);
    rider = { e: start.e, s: start.s, dir: 0, facing: "D", v: 0, q: null, qLate: false, busy: null, last: null, lastS: 0,
              pedal: 0, stun: 0, wobble: 0, push: false, resumeDir: 0, resumeT: 0, skidT: 0, splashT: 0, idleT: 0 };
    route = null;
    orders = [];
    toasts = [];
    banners = []; bannerNow = null; bannerGap = 0;
    mapBubbles = [];
    fx = [];
    doorstep = null;
    held = null;
    prev = {};
    briefed = false;
    toldOutside = false;
    stageStats = { delivered: 0, onTime: 0, late: 0, earned: 0, fees: 0, rating0: rating, cancelled: 0 };
    dealStage();
    banner(stageIdx === 0 ? "You're online. Orders will be accepted for you." : stageIdx === 1 ? "Weather bonus: 10p. Stay safe out there." :
          stageIdx === 2 ? "It's Friday. Demand is high. Pay is not." : "Cup final tonight. Big match fee for customers: £2.99.");
    if (stageIdx >= 1 && owned.ebike) charge(500, "E-bike rental");
    if (stageIdx >= 1 && owned.plus) charge(600, "Rider Plus");
    townKey = "";
    paintHud();
  }

  function charge(p, why) {
    earned -= p; spent += p;
    stageStats.earned -= p;
    toast(why + ": " + money(p) + ". Taken from your pay.");
  }

  // ---------------------------------------------------------------------------
  // Orders: what the stage deals, from its own stream
  // ---------------------------------------------------------------------------
  function weighted(map, r) {
    var keys = Object.keys(map), sum = 0;
    keys.forEach(function (k) { sum += map[k]; });
    var x = r() * sum;
    for (var i = 0; i < keys.length; i++) { x -= map[keys[i]]; if (x <= 0) return keys[i]; }
    return keys[0];
  }
  function dealStage() {
    // a queue of orders, each with the gap before the next; a rider with
    // nothing on gets the next one early (faster riders get more orders)
    deals = [];
    noteAt = {};
    var gapK = owned.all ? 0.75 : 1;
    // goals in the cup final: two bursts
    goalsAt = [];
    if (stage.goals) {
      [12 + rng() * 5, 25 + rng() * 5].forEach(function (g) { goalsAt.push({ t: g, ds: [makeDeal(), makeDeal()], done: false }); });
    }
    // the shift's first door has the plainest note there is ("Ring the bell.
    // I'm upstairs."), so the pointer's first lesson is the rule, not the reading
    for (var i = 0; i < 40; i++) deals.push({ gap: (stage.gap[0] + rng() * (stage.gap[1] - stage.gap[0])) * gapK, d: makeDeal(stageIdx === 0 && i === 0 ? "bell" : null) });
    dealAt = 0;
    nextDealT = 0.8;
    lastDealT = -99;
    pulledTold = false;
  }
  // The start of the shift is for finding your feet: one order at a time
  // until the first is delivered
  function intro() { return stageIdx === 0 && delivered === 0; }
  function dealOrders() {
    if (clock >= stage.len - LAST) return;
    if (intro() && dealAt > 0) return;
    var load = orders.filter(function (o) { return o.state === "assigned" || o.state === "bag"; }).length;
    var early = load <= 1 && dealAt > 0 && clock - lastDealT >= PULL && clock < nextDealT;
    if ((clock >= nextDealT || early) && dealAt < deals.length) {
      var entry = deals[dealAt++];
      lastDealT = clock;
      nextDealT = clock + entry.gap;
      deal(entry);
      if (early && !pulledTold && stageIdx === 0) { pulledTold = true; banner("Faster riders get more orders. Same rate."); }
    }
    goalsAt.forEach(function (g) {
      if (g.done || clock < g.t) return;
      g.done = true;
      g.ds.forEach(function (d, i) { deal({ d: d, goal: i === 0 }); });
    });
  }
  function makeDeal(only) {
    var r = rng;
    var rests = TW.restaurants;
    var rA = r() < 0.36 ? rests[4] : rests[Math.floor(r() * 4)];
    var rB = r() < 0.36 ? rests[4] : rests[Math.floor(r() * 4)];
    var type = only || weighted(stage.types, r);
    return {
      restA: rA, restB: rB, type: type, houseR: r(),
      brand: rA.dark || rB.dark ? pick(TW.DARK_BRANDS, r) : null,
      note: nextNote(type),
      pay: 180 + Math.floor(r() * 90), fee: 249 + Math.floor(r() * 4) * 50, service: 160 + Math.floor(r() * 120),
      small: r() < 0.3 ? 150 : 0, prep: stage.prep[0] + r() * (stage.prep[1] - stage.prep[0]),
      shrinkAt: 0.25 + r() * 0.35, shrinkBy: 1 + Math.floor(r() * 3), shrink: r() < stage.shrink,
      perm: r(), first: r(), tip: r(), opt: r(), batch: r()
    };
  }
  function nextNote(type) {
    if (noteAt[type] == null) noteAt[type] = stageIdx * NOTE_STEP[type];
    return piles[type][noteAt[type]++ % piles[type].length];
  }

  function stopOf(o) { return o.state === "assigned" ? o.rest.stop : (o.type === "back" && o.frontTried ? o.house.back : o.house.front); }
  function realStop(o) { return o.state === "assigned" ? o.rest.stop : (o.type === "back" ? o.house.back : o.house.front); }
  function bagCount() { var n = 0; orders.forEach(function (o) { if (o.state === "bag") n++; }); return n; }
  function bagSize() { return owned.bag ? 4 : BAG; }
  function riderPlace() { return { e: rider.e, s: rider.s }; }
  function travel(a, b) { return TW.route(a, b).cost / speedNow(true); }

  function assign(deal, batched, restOverride) {
    if (orders.filter(function (o) { return o.state === "assigned" || o.state === "bag"; }).length >= 7) return null;
    var rest = restOverride || deal.restA;
    if (!restOverride && owned.plus) {
      var here = riderPlace();
      rest = TW.route(here, deal.restA.stop).cost <= TW.route(here, deal.restB.stop).cost ? deal.restA : deal.restB;
    }
    // a door not already waiting for something, not on the restaurant's doorstep
    var busy = {};
    orders.forEach(function (o) { if (o.state === "assigned" || o.state === "bag") busy[o.house.front.id] = true; });
    var pool = TW.houses.filter(function (hs) {
      if (busy[hs.front.id]) return false;
      if (deal.type === "back" ? hs.kind !== "flat" : false) return false;
      var dx = hs.front.x - rest.stop.x, dy = hs.front.y - rest.stop.y;
      return Math.hypot(dx, dy) > 18;
    });
    if (!pool.length) return null;
    var house = pool[Math.floor(deal.houseR * pool.length)];
    var type = deal.type, card = deal.note;
    // nobody has two orders out at once: the next note along goes in instead
    if (orders.some(function (q) { return q.name === card.by; })) {
      card = piles[type].filter(function (n) { return !orders.some(function (q) { return q.name === n.by; }); })[0] || card;
    }
    var who = PEOPLE[card.by];
    var o = {
      id: nextTag++, rest: rest, house: house, type: type, state: "assigned", batched: !!batched,
      brand: rest.dark ? deal.brand || pick(TW.DARK_BRANDS) : rest.name,
      card: card, name: card.by, wake: card.wake, look: stageIdx === 3 && who.fan ? "scarf" : who.look,
      pay: deal.pay + (owned.all ? 15 : 0) + (stage.rain ? 10 : 0),
      fees: deal.fee + deal.service + deal.small + (stage.rain ? 150 : 0) + (stageIdx === 2 ? 199 : 0) + (stageIdx === 3 ? 299 : 0),
      assignedAt: clock, readyAt: clock + (batched ? 1.0 : deal.prep * (rest.dark ? 0.75 : 1)),
      soggy: false, frontTried: false, deal: deal
    };
    // the note, and the doorstep's three choices
    o.note = card.t;
    o.answer = ANSWER[type] || card.bk || card.code;
    if (type === "code") {
      o.options = rotate([card.code].concat(nearMisses(card.code, deal.opt)), Math.floor(deal.perm * 3));
    } else if (type === "photo") {
      // three doors in a row; a house's own is the A or the B, a flat's is on its door
      var flat = house.kind === "flat", n = flat ? house.flatNo + 1 : house.no;
      o.options = flat ? [n + "A", n + "B", n + "C"] : [String(n), n + "A", n + "B"];
      o.answer = flat ? doorNo(house) : o.options[1 + Math.floor(deal.perm * 2)];
      var other = o.options.filter(function (x) { return x !== o.answer; })[Math.floor(deal.opt * 2)];
      o.note = o.note.replace("{no}", o.answer).replace("{other}", other);
    } else {
      o.options = rotate(["Ring", "Knock", "Shout"], Math.floor(deal.opt * 3));
    }
    // the promise: how long a decent ride would take, times the app's optimism
    var est = travel(riderPlace(), rest.stop) + Math.max(0, o.readyAt - clock) * 0.6 + travel(rest.stop, realStop(Object.assign({}, o, { state: "bag" }))) + 1.5;
    var queued = orders.filter(function (q) { return q.state === "assigned" || q.state === "bag"; }).length;
    o.due = now() + Math.round(est * stage.k + stage.slack + queued * 2);
    o.promised = o.due;
    o.shrinkAt = clock + (o.due - now()) * deal.shrinkAt;
    o.willShrink = deal.shrink && !intro();   // not while the first door is being taught
    orders.push(o);
    return o;
  }
  function rotate(a, n) { return a.slice(n).concat(a.slice(0, n)); }
  // Two codes you could take for it: two of its digits the wrong way round
  function nearMisses(code, r) {
    var out = [];
    ["1023", "0132", "0213"].forEach(function (order) {
      var v = order.split("").map(function (i) { return code.charAt(+i); }).join("");
      if (v !== code && out.indexOf(v) < 0) out.push(v);
    });
    return rotate(out, Math.floor(r * out.length)).slice(0, 2);
  }
  // What's on the door: a house's number, or a flat's
  function doorNo(hs) { return hs.kind === "flat" ? (hs.flatNo + 1) + (hs.block === "court" ? "B" : "A") : String(hs.no); }
  function where(hs) { return (hs.kind === "flat" ? "Flat " + doorNo(hs) + ", " : hs.no + " ") + hs.street; }

  function deal(d) {
    var o = assign(d.d);
    if (!o) return;
    sfx("ping");
    if (d.goal) {
      stamp("Goal", { tilt: -4 });
      sfx("crowd");
      banner("Goal. Everyone has ordered chips.");
    } else {
      toast("New order: " + o.brand + ". Accepted for you.");
    }
  }

  // ---------------------------------------------------------------------------
  // Toasts (the app's notifications) and bubbles
  // ---------------------------------------------------------------------------
  function toast(text) {
    toasts.unshift({ text: text, t: 0 });
    if (toasts.length > 3) toasts.length = 3;
  }
  // The app's best lines go up on a banner over the town, rationed: one at a
  // time, a gap between them, two waiting at most (the rest stay on the phone)
  var banners = [], bannerNow = null, bannerGap = 0, BANNER_T = 3.8, BANNER_GAP = 2.5;
  function banner(text) {
    toast(text);
    if (bannerNow && bannerNow.text === text) return;
    if (banners.some(function (b) { return b === text; })) return;
    if (banners.length >= 2) return;
    banners.push(text);
  }
  function animateBanner(dt) {
    if (bannerNow) {
      bannerNow.t += dt;
      if (bannerNow.t >= BANNER_T) { bannerNow = null; bannerGap = BANNER_GAP; }
    } else if (bannerGap > 0) bannerGap -= dt;
    else if (banners.length && !bannerHeld()) bannerNow = { text: banners.shift(), t: 0 };
  }
  // where the banner would sit on the doorstep card, the card needs the room
  // until it's gone (its bottom line says what your pick did)
  function bannerHeld() {
    if (!L || L.bannerIn || !doorstep) return false;
    var b = L.banner, d = doorBox();
    return b.y < d.y + d.h && b.y + b.h > d.y;
  }
  function say(x, y, line, who, secs) {
    mapBubbles = mapBubbles.filter(function (b) { return b.who !== who; });
    mapBubbles.push({ x: x, y: y, text: line, t: 0, who: who || "x", secs: secs || 2.4 });
  }
  // How long a line takes to read, the once
  function readTime(text) { return 0.8 + text.length * 0.05; }
  // Out loud: a blip a syllable, at their own pitch, with a bit of a tune.
  // Returns how long it takes.
  var SYLLABLE = 0.085;
  function talk(hz, text, delay) {
    var n = syllables(text);
    for (var i = 0; i < n; i++) {
      var f = hz * (1 + 0.12 * Math.sin(i * 1.7 + text.length) - (i === n - 1 ? 0.14 : 0));
      shell.sound.tone(f, SYLLABLE * 0.8, { type: hz < 240 ? "sawtooth" : "square", vol: hz < 240 ? 0.034 : 0.026, delay: (delay || 0) + i * SYLLABLE });
    }
    return n * SYLLABLE;
  }
  function syllables(text) { return Math.min(14, (text.match(/[aeiouy]+/gi) || []).length); }

  // ---------------------------------------------------------------------------
  // Riding: along the streets, junction to junction
  // ---------------------------------------------------------------------------
  function edgeDir(e, dir) { return e.h ? (dir > 0 ? "R" : "L") : (dir > 0 ? "D" : "U"); }
  function speedNow(plain) {
    var v = SPEED * (owned.ebike ? 1.2 : 1) * (owned.bag ? 0.9 : 1);
    if (plain) return v;
    var e = TW.edges[rider.e];
    if (e.precinct) v *= owned.bell ? 0.7 : 0.45;
    if (e.oneway && rider.dir && (e.oneway > 0) !== (rider.dir > 0)) v *= 0.45;
    if (e.lane) v *= 0.85;
    return v;
  }
  function nextNode() {
    var e = TW.edges[rider.e];
    return rider.dir > 0 ? e.b : e.a;
  }
  function toJunction() {
    var e = TW.edges[rider.e];
    return rider.dir > 0 ? e.len - rider.s : rider.s;
  }

  // Which stops would stop you right now
  function activeStops() {
    var act = {}, room = bagCount() < bagSize();
    orders.forEach(function (o) {
      if (o.state === "assigned" && room) act[o.rest.stop.id] = true;
      if (o.state === "bag") {
        // round the back: the front only stops you if you rode to the app's pin
        if (o.type === "back") { act[o.house.back.id] = true; if (!o.frontTried && route && route.stop === o.house.front.id) act[o.house.front.id] = true; }
        else act[o.house.front.id] = true;
      }
    });
    if (route && route.stop != null) act[route.stop] = true;
    return act;
  }

  function queue(d, fromRoute) {
    if (!d) return;
    if (!fromRoute) { route = null; steers = true; }
    if (rider.busy) {
      // a press away from a pickup that's still being made: leave it
      if (rider.busy.kind === "rest") leaveStop();
      else return;
    }
    var e = TW.edges[rider.e];
    if (rider.dir && d === opp(edgeDir(e, rider.dir))) {
      rider.dir = -rider.dir;
      rider.facing = d;
      rider.q = null;
      return;
    }
    // just past a junction in the dry: a turn pressed a moment late still
    // takes it (forgiving by default). In the rain it's too late, and you know it.
    if (rider.dir && !fromRoute && !stage.rain) {
      var behind = rider.dir > 0 ? e.a : e.b;
      var since = rider.dir > 0 ? rider.s : e.len - rider.s;
      var along = e.h ? (d === "L" || d === "R") : (d === "U" || d === "D");
      if (!along && since < 3.4 && TW.nodes[behind].adj[d] != null) { take(behind, d); return; }
    }
    rider.q = d;
    rider.qLate = rider.dir !== 0 && toJunction() < SKID && !fromRoute;
    if (rider.dir === 0) startFromRest();
  }
  function startFromRest() {
    var e = TW.edges[rider.e], d = rider.q;
    if (!d) return;
    var atA = rider.s < 0.01, atB = rider.s > e.len - 0.01;
    var node = atA ? e.a : atB ? e.b : -1;
    if (node >= 0 && TW.nodes[node].adj[d] != null) { take(node, d); return; }
    var along = e.h ? (d === "R" ? 1 : d === "L" ? -1 : 0) : (d === "D" ? 1 : d === "U" ? -1 : 0);
    if (along) {
      if ((along > 0 && atB) || (along < 0 && atA)) { rider.q = null; return; }
      rider.dir = along; rider.facing = d; rider.q = null; return;
    }
    // a turn while standing mid-street: ride to the nearer junction that has it
    var ca = TW.nodes[e.a].adj[d] != null, cb = TW.nodes[e.b].adj[d] != null;
    if (atA && ca) { take(e.a, d); return; }
    if (atB && cb) { take(e.b, d); return; }
    var dir = ca && cb ? (rider.s < e.len / 2 ? -1 : 1) : ca ? -1 : cb ? 1 : (rider.s < e.len / 2 ? -1 : 1);
    if (atA && dir < 0) dir = 1;
    if (atB && dir > 0) dir = -1;
    rider.dir = dir;
    rider.facing = edgeDir(e, dir);
    rider.qLate = false;
  }
  function take(node, d) {
    var eid = TW.nodes[node].adj[d];
    var e = TW.edges[eid];
    rider.e = eid;
    rider.s = e.a === node ? 0 : e.len;
    rider.dir = e.a === node ? 1 : -1;
    rider.facing = d;
    if (rider.q === d) rider.q = null;
    rider.qLate = false;
  }

  // At a junction: the queued turn (or the route's), else straight on, else stop
  function junction(node) {
    var e = TW.edges[rider.e];
    var cur = edgeDir(e, rider.dir);
    var want = route ? routeDir(node) : rider.q;
    var adj = TW.nodes[node].adj;
    if (want && want !== cur && adj[want] != null) {
      if (stage.rain && rider.qLate && !route && adj[cur] != null) {
        // late in the wet: you slide straight over
        rider.q = null; rider.qLate = false;
        rider.v *= 0.45;
        rider.skidT = 0.6;
        rare("skid", "Skidded");
        sfx("skid");
        take(node, cur);
        return;
      }
      if (want === opp(cur) && !route) { rider.q = null; }
      take(node, want);
      if (route && want) rider.q = null;
      return;
    }
    if (adj[cur] != null) { take(node, cur); return; }
    // a dead end: stand at the junction and wait for a turn
    rider.e = e.id; rider.s = rider.dir > 0 ? e.len : 0; rider.dir = 0; rider.v = 0;
    if (rider.q && adj[rider.q] != null) take(node, rider.q);
  }

  // A route: to a place (and a stop, if it's one)
  function routeTo(place, stopId) {
    route = { to: place, stop: stopId == null ? null : stopId };
    rider.q = null;
    if (rider.busy) {
      if (rider.busy.kind === "rest" && rider.busy.stop.id !== stopId) leaveStop();
      else if (rider.busy.kind !== "rest") return;
      else return;
    }
    // which way along this street
    var e = TW.edges[rider.e];
    if (route.to.e === rider.e && Math.abs(route.to.s - rider.s) < 0.6) {
      var st0 = stopId != null ? TW.stops[stopId] : null;
      arriveFree();
      if (st0) arrive(st0);
      return;
    }
    var dir = bestDirHere();
    if (dir !== rider.dir) { rider.dir = dir; rider.facing = edgeDir(e, dir); }
    rider.qLate = false;
  }
  function bestDirHere() {
    var e = TW.edges[rider.e], t = route.to;
    var costA = TW.stretch(e, rider.s, 0) + TW.costFrom(e.a, t), costB = TW.stretch(e, rider.s, e.len) + TW.costFrom(e.b, t);
    if (t.e === rider.e) {
      var direct = TW.stretch(e, rider.s, t.s);
      if (direct <= Math.min(costA, costB)) return t.s >= rider.s ? 1 : -1;
    }
    if (rider.s < 0.01) costA = Infinity; else if (rider.s > e.len - 0.01) costB = Infinity;
    if (rider.s < 0.01 && costB === Infinity) return 1;
    return costA <= costB ? -1 : 1;
  }
  function routeDir(node) {
    var t = route.to, adj = TW.nodes[node].adj, best = null, bestC = Infinity;
    Object.keys(adj).forEach(function (d) {
      var e = TW.edges[adj[d]];
      var fwd = e.a === node, from = fwd ? 0 : e.len;
      var c = e.id === t.e ? TW.stretch(e, from, t.s) : TW.stretch(e, from, e.len - from) + TW.costFrom(fwd ? e.b : e.a, t);
      if (c < bestC - 0.001) { bestC = c; best = d; }
    });
    return best;
  }
  function arriveFree() {
    rider.dir = 0; rider.v = 0;
    route = null;
  }

  function moveRider(dt) {
    if (rider.stun > 0) { rider.stun -= dt; rider.wobble = Math.sin(rider.stun * 30) * 0.2 * (shell.reduceMotion ? 0 : 1); return; }
    rider.wobble = 0;
    if (rider.busy) return;
    // steering yourself, you ride on by yourself, once you can see where
    if (rider.resumeT > 0 && !doorstep) {
      rider.resumeT -= dt;
      if (rider.resumeT <= 0 && rider.dir === 0 && rider.resumeDir && !route) {
        var e0 = TW.edges[rider.e];
        if (!((rider.resumeDir > 0 && rider.s >= e0.len - 0.01) || (rider.resumeDir < 0 && rider.s <= 0.01))) {
          rider.dir = rider.resumeDir; rider.facing = edgeDir(e0, rider.dir);
        }
      }
    }
    if (rider.dir === 0) {
      rider.v = 0;
      // standing on a stop that has just become yours (an order for the
      // restaurant you're outside): it starts
      var act0 = activeStops(), here0 = null;
      TW.stops.forEach(function (st) { if (st.e === rider.e && Math.abs(st.s - rider.s) < 0.3 && act0[st.id] && st.kind !== "door") here0 = st; });
      if (here0 && !rider.q) { arrive(here0); if (rider.busy) return; }
      if (rider.q) startFromRest();
      if (route && rider.dir === 0 && !rider.busy) routeTo(route.to, route.stop);
      return;
    }
    var want = speedNow();
    rider.v += (want - rider.v) * Math.min(1, dt * (rider.skidT > 0 ? 1.5 : 7));
    if (rider.skidT > 0) rider.skidT -= dt;
    var e = TW.edges[rider.e];
    rider.push = !!(e.oneway && (e.oneway > 0) !== (rider.dir > 0)) || e.precinct;
    var dist = rider.v * dt;
    rider.pedal += dist * (rider.push ? 0.6 : 1.1);
    var act = activeStops();
    var guard = 0;
    while (dist > 0.0001 && guard++ < 6 && rider.dir !== 0 && !rider.busy) {
      e = TW.edges[rider.e];
      var room = toJunction();
      var step = Math.min(dist, room);
      var from = rider.s, to = rider.s + rider.dir * step;
      // stops crossed on the way
      var hit = null;
      TW.stops.forEach(function (st) {
        if (st.e !== e.id || !act[st.id]) return;
        if (rider.last === st.id && Math.abs(st.s - rider.lastS) < 0.01 && Math.abs(from - st.s) < 2.5) return;
        var lo = Math.min(from, to), hi = Math.max(from, to);
        if (st.s >= lo - 0.001 && st.s <= hi + 0.001) {
          if (!hit || Math.abs(st.s - from) < Math.abs(hit.s - from)) hit = st;
        }
      });
      // the route's end, if it isn't a stop
      var endHere = route && route.stop == null && route.to.e === e.id &&
        route.to.s >= Math.min(from, to) - 0.001 && route.to.s <= Math.max(from, to) + 0.001;
      // a car door open across the road
      var door = null;
      e.cars.forEach(function (cr) {
        if (cr.state !== "open") return;
        var lo = Math.min(from, to) - 1.2, hi = Math.max(from, to) + 1.2;
        if (cr.s >= lo && cr.s <= hi && (rider.dir > 0 ? cr.s >= from : cr.s <= from)) door = cr;
      });
      if (door) { doored(door); return; }
      // puddles
      e.puddles.forEach(function (ps) {
        if (ps >= Math.min(from, to) && ps <= Math.max(from, to)) splash();
      });
      if (hit) { rider.s = hit.s; arrive(hit); return; }
      if (endHere) { rider.s = route.to.s; arriveFree(); return; }
      rider.s = to;
      dist -= step;
      if (rider.last != null && Math.abs(rider.s - rider.lastS) > 2.5) rider.last = null;
      if (step >= room - 0.0001) {
        rider.last = null;
        junction(nextNode());
      }
    }
  }

  // With dry food in the bag, the way you're taken goes round a puddle when
  // that's not far; steering yourself, you go where you like
  var DETOUR = 23, dry = false;   // a block
  function keepDry() {
    var want = !!stage.rain && !owned.mudguards && orders.some(function (o) { return o.state === "bag" && !o.soggy; });
    if (want !== dry) { dry = want; TW.plan({ puddle: dry ? DETOUR : 0 }); }
  }

  function doored(cr) {
    rider.stun = 0.9;
    rider.v = 0;
    rider.s = clamp(rider.s - rider.dir * 0.5, 0, TW.edges[rider.e].len);
    rare("door", "Doored");
    sfx("thunk");
    if (!shell.reduceMotion) shake(0.25);
    var p = TW.point(TW.edges[rider.e], cr.s);
    say(p.x, p.y, "Sorry, didn't see you.", "car");
    talk(225, "Sorry, didn't see you.", 0.25);
  }
  function splash() {
    if (rider.splashT > 0) return;
    rider.splashT = 0.8;
    var p = TW.point(TW.edges[rider.e], rider.s);
    fx.push({ kind: "splash", x: p.x, y: p.y, t: 0 });
    sfx("splash");
    if (owned.mudguards) { rare("guard", "Mudguards: approved"); return; }
    var any = false;
    orders.forEach(function (o) { if (o.state === "bag" && !o.soggy) { o.soggy = true; any = true; } });
    if (any) rare("soggy", "Soggy");
  }

  // Stamps. In town they land on its top edge. At a door they land on the card,
  // never on the note: on the door that didn't open, or on the paper under what
  // they say. News that isn't about the door waits until you've done with it.
  var held = null, HOLD = 4;
  function stamp(text, o) {
    o = o || {};
    if (doorstep && !o.on) { held = { text: text, o: o, t: 0 }; return; }
    var b = o.on, big = L && L.big > 1.15;
    if (b) shell.placeCallouts({ top: b.y + b.h / 2 - (big ? 25 : 20), left: b.x, right: W - b.x - b.w });
    else placeStamps();
    shell.callout(text, { tilt: o.tilt != null ? o.tilt : (Math.random() - 0.5) * 8, sound: o.sound });
  }
  // the town's top edge, clear of the phone's numbers and of the banner
  function placeStamps() {
    var col = L.mode === "col";
    shell.placeCallouts({ top: L.mapY + 4, left: col ? L.mapX : 0, right: col ? W - L.panel.x : 0 });
  }
  // Stamps that aren't news every time: once in a while
  var rareAt = {};
  function rare(key, text, gap, on) {
    if (rareAt[key] != null && clock - rareAt[key] < (gap || 6) && rareAt.stage === stageIdx) return;
    rareAt[key] = clock; rareAt.stage = stageIdx;
    stamp(text, { on: on });
  }

  // ---------------------------------------------------------------------------
  // Stops: pickups and doors
  // ---------------------------------------------------------------------------
  function arrive(st) {
    rider.resumeDir = rider.dir;
    rider.dir = 0; rider.v = 0;
    rider.last = st.id; rider.lastS = st.s;
    var wasRoute = route && route.stop === st.id;
    if (wasRoute) route = null;
    rider.routed = wasRoute;
    if (st.kind === "rest") {
      var here = orders.filter(function (o) { return o.state === "assigned" && o.rest.stop.id === st.id; });
      if (!here.length) { if (wasRoute) toast("Nothing to collect here. Yet."); return; }
      if (bagCount() >= bagSize()) { rare("full", "Bag: full"); toast("Your bag is full. More orders are on the way."); return; }
      rider.busy = { kind: "rest", stop: st, t: 0 };
      rider.facing = st.side === "N" ? "U" : "D";
      return;
    }
    var mine = orders.filter(function (o) { return o.state === "bag" && (st.kind === "back" ? o.type === "back" && o.house.back.id === st.id : o.house.front.id === st.id); });
    if (!mine.length) return;
    var o = mine[0];
    rider.facing = st.side === "N" ? "U" : st.side === "S" ? "D" : st.side === "W" ? "L" : "R";
    if (st.kind === "door" && o.type === "back") {
      // the app's pin is at the front. The note isn't.
      o.frontTried = true;
      rider.busy = { kind: "trap", stop: st, t: 0 };
      var line = draw("trap", LINES.trap);
      say(st.x, st.y - 3, line, "door", readTime(line));
      sfx("nope");
      talk(PEOPLE[o.name].hz, line, 0.3);
      toast("The app's pin is at the front. The note says round the back.");
      return;
    }
    startDoor(o, st);
  }
  function leaveStop() {
    rider.busy = null;
  }
  function finishStop() {
    var routed = rider.routed;
    rider.busy = null;
    if (!routed && !route) rider.resumeT = 0.25;
    else rider.resumeDir = 0;
  }

  function collect(o) {
    o.state = "bag";
    o.pickedAt = clock;
    sfx("zip");
    if (!taught.pick) taught.pick = true;
    // the app batches more on, whether you like it or not
    var r = o.deal.batch;
    var pending = deals.length - dealAt;
    if (r < stage.batch && !o.batched && !intro() && pending > 0 && clock < stage.len - LAST - 2 && bagCount() < bagSize()) {
      var d = deals.splice(dealAt + Math.floor(o.deal.first * Math.min(3, pending)), 1)[0];
      var b = assign(d.d, true, o.rest);
      if (b) {
        rare("batch", "Batched", 4);
        toast("Batched: " + b.brand + ". You're here anyway.");
        sfx("ping");
      }
    }
  }

  function updateStop(dt) {
    var b = rider.busy;
    if (!b) return;
    b.t += dt;
    if (b.kind === "trap") { if (b.t > 0.9) finishStop(); return; }
    if (b.kind === "rest") {
      var waiting = 0;
      orders.forEach(function (o) {
        if (o.state !== "assigned" || o.rest.stop.id !== b.stop.id) return;
        if (o.readyAt <= clock && bagCount() < bagSize()) collect(o);
        else waiting++;
      });
      if (!waiting) finishStop();
      else if (bagCount() >= bagSize()) finishStop();
      return;
    }
    if (b.kind === "door") updateDoor(dt);
  }

  // ---------------------------------------------------------------------------
  // The doorstep: the note at the top, the choices under it. Match the note:
  // pick the one it asks for (tap or click it, 1 to 3, or the arrows and
  // Space). A wrong pick is crossed out and answered; a right one opens the
  // door, and once they've come to it you can ride off, or tap the card, and
  // it gets out of the way. What they were saying carries on at their door.
  // ---------------------------------------------------------------------------
  function startDoor(o, st) {
    doorstep = { o: o, st: st, opts: o.options, focus: 0, marks: {}, arrowed: false,
                 t: 0, done: false, doneT: 0, until: DONE_T, opened: false, wrongs: 0, line: null, miss: null, shout: false, awake: false, at: null };
    // the pointer rings the right one on the first door, and after a mistake (three times a round)
    doorstep.ring = !taught.match || (hintNext && !N.flags.clip);
    hintNext = false;
    rider.busy = { kind: "door", stop: st, t: 0 };
    sfx("brake");
  }
  var hintNext = false;
  var DONE_T = 2.4;    // how long the opened door stays up (the pick's tick is the first half second)
  var TICK_T = 0.45, FADE_T = 0.25;
  // Done with: once the door's been seen open, the card goes
  function dismiss() {
    var d = doorstep;
    if (d && d.done) d.until = Math.min(d.until, Math.max(d.doneT, TICK_T + 0.45) + FADE_T);
  }
  function updateDoor(dt) {
    var d = doorstep;
    if (!d) { finishStop(); return; }
    d.t += dt;
  }
  // Right or wrong, said at once: the pick turns green with a tick or red with
  // a cross, and the screen's edge flashes the same colour
  var verdict = null;
  function judge(ok) { verdict = { ok: ok, born: tNow }; }
  function choose(i) {
    var d = doorstep;
    if (!d || d.done || d.t < 0.05 || i < 0 || i >= d.opts.length || d.marks[i] === false) return;
    var o = d.o, shown = d.opts[i];
    d.focus = i;
    if (shown === o.answer) {
      d.marks[i] = true;
      judge(true);
      if (shown === "Ring") sfx("bell");
      else if (shown === "Knock") sfx("knock");
      else if (shown === "Shout") sfx("shout");
      else if (o.type === "code") sfx("buzz");
      else sfx("shutter");
      deliver(o, d.wrongs ? "fixed" : "ok");
      return;
    }
    d.marks[i] = false;
    d.wrongs++;
    judge(false);
    // shown the right one again at the next door
    if (hints < 3) { hints++; hintNext = true; }
    if (o.type === "knock" && o.wake && (shown === "Ring" || shown === "Shout")) {
      // they come to the door, and they aren't pleased
      sfx(shown === "Ring" ? "bell" : "shout");
      sfx(o.wake === "baby" ? "baby" : o.wake === "dog" ? "bark" : "low");
      d.awake = o.wake === "baby";
      if (d.awake) babies++;
      rate(-0.05);
      if (!ended) deliver(o, "woke");
      return;
    }
    if (o.type === "code") {
      sfx("buzzWrong");
      var gate = draw("gate", LINES.gate);
      d.miss = "Buzz. “" + gate + "”";
      talk(PEOPLE[o.name].hz, gate, 0.4);
      rare("gate", "Gate: shut", 2, onDoor(i));
      return;
    }
    if (o.type === "photo") {
      sfx("shutter");
      rate(-0.04);
      if (ended) return;
      d.miss = NEXT_DOOR;
      rare("photo", "Wrong door", 2, onDoor(i));
      return;
    }
    sfx(shown === "Ring" ? "bell" : shown === "Knock" ? "knock" : "shout");
    d.miss = (o.card[shown] || NOBODY[shown]) + " The note said " + o.answer.toLowerCase() + ".";
    rare("noanswer", "No answer", 2, onDoor(i));
  }
  // Where a stamp goes on the card, in the screen's own pixels: on the door
  // that didn't open (for a photo, the one you took), or, once they've come
  // to it, on the paper under what they say
  function onCard(r) {
    var at = doorstep && doorstep.at;
    return at ? { x: at.x + r.x * at.k, y: at.y + r.y * at.k, w: r.w * at.k, h: r.h * at.k } : null;
  }
  function onDoor(i) {
    var lay = doorstep.at && doorstep.at.lay;
    if (!lay) return null;
    if (lay.door) return onCard({ x: lay.door.x - 6, y: lay.door.y, w: lay.door.w + 12, h: lay.door.h * 0.85 });
    var t = lay.tiles[i];
    return onCard({ x: t.x - 10, y: t.y + t.h * 0.62, w: t.w + 20, h: t.h * 0.36 });
  }
  // On keys the choice the arrows are on only lights once you've used them,
  // so a lit one never reads as the answer; Space before then lights it
  function press() {
    var d = doorstep;
    if (!d) return;
    if (!d.arrowed || d.marks[d.focus] === false) { d.arrowed = true; moveFocus(0); return; }
    choose(d.focus);
  }
  function moveFocus(k) {
    var d = doorstep, n = d.opts.length;
    if (!d.arrowed || k === 0) {
      d.arrowed = true;
      if (d.marks[d.focus] !== false) { sfx("tick"); return; }
      k = 1;
    }
    for (var j = 1; j <= n; j++) {
      var i = (d.focus + k * j + n * 4) % n;
      if (d.marks[i] !== false) { d.focus = i; sfx("tick"); return; }
    }
  }

  // ---------------------------------------------------------------------------
  // Delivered: pay, fees, the rating, what the customer says
  // ---------------------------------------------------------------------------
  function rate(dv) {
    rating = clamp(rating + dv, 0, 5);
    if (DEBUG) (window.__rateLog = window.__rateLog || []).push(stageIdx + ":" + clock.toFixed(1) + " " + dv.toFixed(3) + " " + (new Error().stack.split("\n")[2] || "").trim().split(" ")[1]);
    if (rating < FLOOR) deactivate();
  }
  function deliver(o, how) {
    var d = doorstep;
    d.done = true;
    d.doneT = 0;
    // you're free to go; the doorstep stays on the phone a moment
    finishStop();
    o.state = "done";
    var late = Math.max(0, Math.ceil(now() - o.due));
    if (o.type === "photo") d.says = draw(o.soggy ? "photoWet" : late > 0 ? "photoLate" : "photo", o.soggy ? APP.photoWet : late > 0 ? APP.photoLate : APP.photo);
    else d.line = how === "woke" ? draw("wake-" + o.wake, WAKE[o.wake].lines) : o.soggy ? draw("soggy", LINES.soggy) : late > 0 ? PEOPLE[o.name].late :
      stageIdx === 3 && o.deal.tip < 0.4 ? draw("final", LINES.final) : onTimeLine(o);
    d.shout = late > 0 || how === "woke" || o.soggy;
    var r0 = rating;
    delivered++; stageStats.delivered++;
    earned += o.pay; fees += o.fees;
    stageStats.earned += o.pay; stageStats.fees += o.fees;
    if (late > 0) {
      lateCount++; stageStats.late++;
      rate(-(0.03 + Math.min(0.04, late * 0.01)));
    } else {
      onTime++; stageStats.onTime++;
      rate(o.due - now() >= 3 ? 0.025 : 0.015);
    }
    if (o.soggy) rate(-0.015);
    if (!taught.door) taught.door = true;
    if (how === "ok") taught.match = true;
    // what it did, said on the doorstep where you're looking (the woken
    // already cost rating before this, so count from before the pick)
    var before = how === "woke" ? r0 + 0.05 : r0, up = rating >= before;
    d.result = { ok: up, text: (how === "woke" ? WAKE[o.wake].word : late > 0 ? late + " min late" : o.soggy ? "On time, but soggy" : "On time") +
                 ". Rating " + (up ? "up" : "down") + " to " + rating.toFixed(2) };
    tell("rating", "Deactivated under 4.40");
    // the stamp, for when the door's open
    d.word = how === "woke" ? WAKE[o.wake].word : o.type === "photo" ? "Left at door" : o.soggy ? "Soggy" : late > 0 ? "Late" : o.type === "code" ? "Gate: open" : "Delivered";
    d.good = late <= 0 && how !== "woke";
    if (ended) return;
    // the app has something to say about it
    var tip = o.deal.tip;
    if (tip < 0.16) banner(o.name + " tipped 0p. Say thanks.");
    else if (tip < 0.26) banner(o.name + " tipped £1. Your pay has been adjusted by -£1. Tip included.");
    else if (late > 0) toast("You were " + late + " minute" + (late > 1 ? "s" : "") + " late. The customer has been told it was you.");
    else if (d.good && tip < 0.52) banner(draw("good", APP.good).split("{street}").join(o.house.street));
    else toast("Delivered. The customer paid " + money(o.fees) + " in fees. You earned " + money(o.pay) + ".");
    paintHud();
  }
  // On time: their note's own answer, or their line about the app, whichever
  // you haven't heard this shift. The first door says what the game's about.
  function onTimeLine(o) {
    var a = o.card.say, b = PEOPLE[o.name].app, ha = heard[a] || 0, hb = heard[b] || 0;
    var line = !taught.door || ha < hb || (ha === hb && o.deal.tip < 0.6) ? a : b;
    heard[line] = (heard[line] || 0) + 1;
    return line;
  }
  // The door opens: they come to it and say their line, and the stamp lands
  function openDoor(d) {
    d.opened = true;
    sfx(d.good ? "coin" : "low");
    if (d.line) d.talk = talk(PEOPLE[d.o.name].hz, d.line, 0.15);
    var lay = d.at && d.at.lay;
    if (d.word && !ended) stamp(d.word, { tilt: (Math.random() - 0.5) * 9, sound: false, on: lay ? onCard(lay.paper) : null });
  }
  // The card goes, and whatever they've still got to say they say from the door
  function shutDoor(d) {
    doorstep = null;
    shell.placeCallouts({ top: -200 });   // its stamp goes with it
    var left = d.line ? readTime(d.line) - (d.doneT - TICK_T) : 0;
    if (left > 0.5 && !ended) say(d.st.x, d.st.y - (d.st.side === "N" ? 3 : 0), d.line, "door", Math.max(1, left));
  }

  function deactivate() {
    if (ended) return;
    ended = true;
    paintHud();
    // the app says so now, over whatever it was going to say, with the town in view
    var said = "Your account is under review. This decision was made automatically.";
    toast(said);
    banners = []; bannerNow = { text: said, t: 0 };
    doorstep = null;
    held = null;
    stamp("Account: under review", { tilt: -5, on: { x: L.mapX, y: L.mapY + 20 * L.S, w: 100 * L.S, h: 40 * L.S } });
    sfx("low");
    endRound(false);
  }

  // ---------------------------------------------------------------------------
  // Each frame
  // ---------------------------------------------------------------------------
  function update(dt, input) {
    if (shell.state() !== "playing" || ended) { animate(dt); return; }
    clock += dt;
    // orders arriving
    dealOrders();
    // input
    var auto = N.flags.autopilot ? autopilot(dt) : null;
    if (DEBUG && window.__leaveBot) { window.__leaveBot(dt); auto = {}; }
    if (!auto) readInput(input);
    // the app shrinks promises, cancels the very late, and tells customers you're outside
    orders.forEach(function (o) {
      if (o.state !== "assigned" && o.state !== "bag") return;
      if (o.willShrink && clock >= o.shrinkAt) {
        o.willShrink = false;
        o.due -= o.deal.shrinkBy;
        o.shrunk = 1.2;
        toast("Promise updated: " + o.deal.shrinkBy + " minute" + (o.deal.shrinkBy > 1 ? "s" : "") + " sooner. The customer has been told.");
        rare("shrink", "Promise: shrunk", 9);
        sfx("ping2");
      }
      if (o.shrunk > 0) o.shrunk -= dt;
      if (!o.wentLate && now() > o.due) { o.wentLate = true; sfx("late"); }
      if (now() - o.due > CANCEL && !(doorstep && doorstep.o === o)) {
        var wasBag = o.state === "bag";
        o.state = "cancelled";
        cancelled++; stageStats.cancelled++;
        banner(wasBag ? "Cancelled. The food is yours now. It's cold." : "Order cancelled. The customer has had cereal.");
        rare("cancel", "Cancelled", 3);
        rate(-0.08);
        if (route && route.stop === stopOf(o).id) route = null;
      }
      if (o.state === "bag" && !toldOutside && clock - o.pickedAt > 1.2 && clock - o.pickedAt < 2) {
        toldOutside = true;
        banner(APP.outside[stageIdx].replace("{name}", o.name));
      }
    });
    if (ended) return;
    keepDry();
    updateStop(dt);
    moveRider(dt);
    if (rider.splashT > 0) rider.splashT -= dt;
    // car doors
    TW.edges.forEach(function (e) {
      e.cars.forEach(function (cr) {
        cr.t += dt;
        if (cr.state === "parked" && cr.t > cr.wait) { cr.state = "warn"; cr.t = 0; sfx("click"); }
        else if (cr.state === "warn" && cr.t > 1.0) { cr.state = "open"; cr.t = 0; }
        else if (cr.state === "open" && cr.t > 1.7) { cr.state = "parked"; cr.t = 0; cr.wait = 3 + carRng() * 5; }
      });
    });
    animate(dt);
    orders = orders.filter(function (o) { return o.state === "assigned" || o.state === "bag" || (doorstep && doorstep.o === o); });
    if (clock >= stage.len) endStage();
    paintHud();
  }
  function animate(dt) {
    toasts.forEach(function (t) { t.t += dt; });
    animateBanner(dt);
    mapBubbles.forEach(function (b) { b.t += dt; });
    mapBubbles = mapBubbles.filter(function (b) { return b.t < b.secs; });
    fx.forEach(function (f) { f.t += dt; });
    fx = fx.filter(function (f) { return f.t < 0.9; });
    if (shakeT > 0) shakeT -= dt;
    var d = doorstep;
    if (d && d.done) {
      d.doneT += dt;
      if (!d.opened && d.doneT > TICK_T) openDoor(d);
      // you've set off: the town's what you need to see
      if ((rider.dir || route) && !N.flags.autopilot) dismiss();
      if (d.doneT > d.until) shutDoor(d);
    }
    if (held) {
      held.t += dt;
      if (held.t > HOLD) held = null;
      else if (!doorstep) { var h = held; held = null; stamp(h.text, h.o); }
    }
  }

  var shakeT = 0;
  function shake(t) { shakeT = t; }

  function readInput(input) {
    var atDoor = doorstep && !doorstep.done;
    ["up", "down", "left", "right"].forEach(function (k) {
      var d = { up: "U", down: "D", left: "L", right: "R" }[k];
      if (input[k] && !prev[k]) {
        // at a door the arrows move between the choices
        if (atDoor) moveFocus(k === "left" || k === "up" ? -1 : 1);
        else queue(d);
      }
      prev[k] = input[k];
    });
    // Space or Enter: at a door, pick the one the arrows are on; anywhere
    // else, ride to the highlighted order. 1 to 4: at a door, pick that
    // choice; anywhere else, ride to that order on the phone.
    if (input.action && !prev.action) {
      var f = focusOrder();
      if (atDoor) press();
      else if (f && !(doorstep && doorstep.o === f)) routeToOrder(f);
      else dismiss();
    }
    prev.action = input.action;
    ["o1", "o2", "o3", "o4"].forEach(function (k, i) {
      if (input[k] && !prev[k]) {
        if (atDoor) choose(i);
        else { var o = listed()[i]; if (o) routeToOrder(o); }
      }
      prev[k] = input[k];
    });
  }
  // The orders as the phone lists them: soonest due first
  function listed() {
    return orders.filter(function (o) { return o.state === "assigned" || o.state === "bag"; }).sort(function (a, b) { return a.due - b.due; });
  }

  // ---------------------------------------------------------------------------
  // The end of a stage, and of the shift
  // ---------------------------------------------------------------------------
  function endStage() {
    if (ended) return;
    // what's left is reassigned: never collected costs more than in the bag
    var unpicked = orders.filter(function (o) { return o.state === "assigned"; }).length;
    var left = unpicked + bagCount();
    if (left) { rate(-Math.min(0.08, 0.03 * unpicked + 0.015 * (left - unpicked))); toast(left + " order" + (left > 1 ? "s" : "") + " reassigned. The app noted it."); }
    if (ended) return;
    if (stageIdx >= STAGES.length - 1) { endRound(true); return; }
    var share = stageStats.delivered ? stageStats.onTime / stageStats.delivered : 0;
    var stamp = !stageStats.delivered ? "Rejected" : share >= 0.85 && rating >= stageStats.rating0 ? "Approved" : share >= 0.6 ? "Pending review" : "Not approved";
    var offer = offers();
    var nextName = STAGES[stageIdx + 1].name.toLowerCase();
    shell.interlude({
      stamp: stamp,
      heading: stage.name + ": they paid " + money(stageStats.fees) + ". You made " + money(stageStats.earned) + ".",
      line: SHARES[stageIdx],
      stats: [{ label: "On time", value: stageStats.onTime + " of " + stageStats.delivered }]
        .concat(stageIdx ? [{ label: "Earned so far", value: money(earned) }] : [])
        .concat([{ label: "Rating", value: rating.toFixed(2) }]),
      ask: "Before " + (stageIdx === 2 ? "the " : "") + nextName + ", the app suggests:",
      choices: offer.map(function (c) { return { label: c.label, detail: c.detail }; })
    }).then(function (i) {
      var c = offer[i];
      owned[c.key] = true;
      if (c.cost && !c.every) { earned -= c.cost; spent += c.cost; }
      stageIdx++;
      startStage();
      shell.next();
    });
  }
  function offers() {
    var r = N.seeded(stage.seed ^ 0x2545f491);
    var pool = CHOICES.filter(function (c) {
      if (owned[c.key]) return false;
      if (c.from != null && stageIdx < c.from) return false;
      if (c.key === "bell" && stageIdx !== 2) return false;
      if (c.key === "mudguards" && stageIdx !== 0) return false;   // the rain's been
      return true;
    });
    var out = [];
    // mudguards before the rain, the bell before the final
    var must = stageIdx === 0 ? "mudguards" : stageIdx === 2 ? "bell" : null;
    pool.forEach(function (c) { if (c.key === must) out.push(c); });
    pool = pool.filter(function (c) { return c.key !== must; });
    while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    return out;
  }

  function endRound(complete) {
    ended = true;
    var rung, line;
    var r2 = rating.toFixed(2);
    if (complete) {
      if (+r2 >= APPROVE.rating && delivered >= APPROVE.delivered) { rung = 1; line = RESULT_LINES.approved; }
      else {
        rung = 2;
        line = RESULT_LINES.pending;
        if (+r2 >= APPROVE.rating) line += " Approved needed " + (APPROVE.delivered - delivered) + " more.";
        else line += " Approved needed a " + APPROVE.rating.toFixed(2) + " rating.";
      }
    } else if (stageIdx >= 2) { rung = 3; line = RESULT_LINES.notApproved[stageIdx - 2]; }
    else { rung = 4; line = RESULT_LINES.rejected[stageIdx]; }
    var stamp = ["Approved", "Pending review", "Not approved", "Rejected"][rung - 1];
    // the best is what you took home: the app's upgrades came out of it
    if (spent > 0) line += " You also paid the app " + money(spent) + " to work here. It's already been taken.";
    var rec = shell.record(earned);
    var stats = [
      { label: "Delivered", value: String(delivered) + (lateCount ? " (" + lateCount + " late)" : "") },
      { label: "You earned", value: money(earned) },
      { label: "Customers paid in fees", value: money(fees) },
      { label: "Rating", value: r2 },
      { label: rec.isNew ? (shell.daily ? "New best today" : "New best") : (shell.daily ? "Best today" : "Best"), value: money(rec.best || 0), highlight: rec.isNew }
    ];
    if (shell.daily) stats.unshift({ label: "Run", value: shell.today });
    shell.finish({
      place: rung, total: 4, stamp: stamp,
      heading: complete ? "Shift over. " + delivered + " delivered." : "Account deactivated.",
      line: line,
      stats: stats,
      share: delivered + " delivered, " + money(earned) + " earned while customers paid " + money(fees) + " in fees, rated " + r2,
      delay: complete ? 1200 : 1900
    });
  }

  // ---------------------------------------------------------------------------
  // The autopilot: the stop with the least time to spare, a human delay at
  // the door, and the odd wrong press
  // ---------------------------------------------------------------------------
  function autopilot(dt) {
    autoT -= dt;
    if (doorstep && !doorstep.done) {
      // reads the note, then picks: now and then the wrong one first
      var d = doorstep;
      if (d.t < 0.35) { autoDoorT = 0.5 + Math.random() * 0.5; autoWrong = !d.wrongs && Math.random() < 0.1; return {}; }
      autoDoorT -= dt;
      if (autoDoorT > 0) return {};
      var target = autoWrong ? d.opts.filter(function (x, i) { return x !== d.o.answer && d.marks[i] !== false; })[0] : d.o.answer;
      autoWrong = false;
      autoDoorT = 0.6;
      choose(d.opts.indexOf(target));
      return {};
    }
    if (rider.busy) return {};
    if (autoT > 0) return {};
    autoT = 0.3;
    var here = riderPlace(), best = null;
    var room = bagCount() < bagSize();
    orders.forEach(function (o) {
      var st;
      if (o.state === "bag") st = realStop(o);
      else if (o.state === "assigned" && room) st = o.rest.stop;
      else return;
      var tt = travel(here, st);
      var rest = o.state === "assigned" ? Math.max(0, o.readyAt - clock - tt) + travel(o.rest.stop, realStop(Object.assign({}, o, { state: "bag" }))) : 0;
      var spare = o.due - now() - tt - rest;
      var score = tt + Math.max(-4, Math.min(spare, 12)) * 0.6 + (o.state === "bag" ? -1.5 : 0);
      if (!best || score < best.score) best = { score: score, st: st };
    });
    if (best) {
      if (!route || route.stop !== best.st.id) routeTo({ e: best.st.e, s: best.st.s }, best.st.id);
    } else if (!route && rider.dir === 0) {
      // nothing to do: drift back towards the middle of town
      var mid = TW.nearest(50, 40);
      if (Math.abs(mid.s - rider.s) > 1 || mid.e !== rider.e) routeTo({ e: mid.e, s: mid.s }, null);
    }
    return {};
  }

  // ---------------------------------------------------------------------------
  // Pointer: a tap or a click rides there; a swipe steers; at a door a tap
  // on a choice picks it; a tap on an order rides to its next stop
  // ---------------------------------------------------------------------------
  var hits = [];   // tappable things drawn this frame: { x, y, w, h, fn }
  function onDown(e) {
    if (!(shell.state() === "playing" || shell.state() === "countdown")) return;
    var t = e.target;
    if (t && t.closest && t.closest(".kit-panel, .kit-bar, button, a")) return;
    var b = root.getBoundingClientRect();
    pointerDown = { x: e.clientX - b.left, y: e.clientY - b.top, id: e.pointerId, t: performance.now(), moved: false, type: e.pointerType };
  }
  function onMove(e) {
    if (!pointerDown || e.pointerId !== pointerDown.id) return;
    var b = root.getBoundingClientRect();
    var x = e.clientX - b.left, y = e.clientY - b.top;
    var dx = x - pointerDown.x, dy = y - pointerDown.y;
    if (!pointerDown.moved && Math.hypot(dx, dy) > 26 && inMap(pointerDown.x, pointerDown.y)) {
      pointerDown.moved = true;
      if (shell.state() === "playing" && !N.flags.autopilot) queue(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "R" : "L") : (dy > 0 ? "D" : "U"));
    }
  }
  function onUp(e) {
    if (!pointerDown || e.pointerId !== pointerDown.id) return;
    var p = pointerDown;
    pointerDown = null;
    if (p.moved || shell.state() !== "playing" || N.flags.autopilot) return;
    tap(p.x, p.y);
  }
  function inMap(x, y) { return L && x >= L.mapX && x <= L.mapX + 100 * L.S && y >= L.mapY && y <= L.mapY + 80 * L.S; }
  function tap(x, y) {
    for (var i = hits.length - 1; i >= 0; i--) {
      var h = hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { h.fn(); return; }
    }
    if (!inMap(x, y) || (doorstep && !doorstep.done)) return;
    var wx = (x - L.mapX) / L.S, wy = (y - L.mapY) / L.S;
    var nr = TW.nearest(wx, wy);
    if (nr.d > 9) return;
    // a stop near the tap: ride to it
    var stopHit = null;
    var act = activeStops();
    // the app's pin for a round-the-back order is at the front: tapping it rides there
    orders.forEach(function (o) { if (o.state === "bag" && o.type === "back" && !o.frontTried) act[o.house.front.id] = true; });
    TW.stops.forEach(function (st) {
      if (!act[st.id] && !(route && route.stop === st.id)) return;
      if (st.kind === "door" && !orders.some(function (o) { return o.state === "bag" && (o.house.front.id === st.id); })) return;
      var d = Math.hypot(st.x - wx, st.y - wy);
      if (d < 5 && (!stopHit || d < stopHit.d)) stopHit = { st: st, d: d };
    });
    if (stopHit) routeTo({ e: stopHit.st.e, s: stopHit.st.s }, stopHit.st.id);
    else routeTo({ e: nr.e, s: nr.s }, null);
    fx.push({ kind: "tap", x: wx, y: wy, t: 0 });
  }
  function routeToOrder(o) {
    var st = realStop(o);
    routeTo({ e: st.e, s: st.s }, st.id);
  }

  // ---------------------------------------------------------------------------
  // HUD: the stage and what you've delivered top left, the rating top right.
  // No clock: each order's minutes are on its pin and its row.
  // ---------------------------------------------------------------------------
  function buildHud() {
    shell.hud.innerHTML =
      '<div class="kit-hud-tl"><p class="kit-stat leave-done"><small data-stage>Lunch</small><span data-done>0</span><small>delivered</small></p></div>' +
      '<div class="kit-hud-tr"><p class="kit-stat" data-rate-box><small>Rating</small><span data-rating>4.70</span></p></div>';
    hudEls = {
      stage: shell.hud.querySelector("[data-stage]"),
      done: shell.hud.querySelector("[data-done]"),
      rating: shell.hud.querySelector("[data-rating]"),
      rateBox: shell.hud.querySelector("[data-rate-box]")
    };
  }
  function paintHud() {
    if (!hudEls || !stage) return;
    hudEls.stage.textContent = W < 440 && stage.short || stage.name;
    hudEls.done.textContent = String(delivered);
    hudEls.rating.textContent = rating.toFixed(2);
    hudEls.rating.style.color = rating < 4.65 ? T.red : "";
  }

  // ---------------------------------------------------------------------------
  // Layout: the town and the phone, for each shape of screen
  // ---------------------------------------------------------------------------
  function layout() {
    var top = W < 440 ? 46 : 52, pad = 8;
    // words grow with the screen: 1 on a phone and in the page, up to a third
    // bigger on one read at arm's length (an iPad filling its window, a laptop
    // gone full screen)
    var big = clamp(Math.min(W / 620, H / 560), 1, 1.35);
    var o = { top: top, big: big, bannerH: Math.round(46 * big) };
    // a column beside the town on a wide screen, the phone under it on a tall one
    var colW = clamp(W * 0.3, 200, 224);
    var sCol = Math.min((W - colW - pad * 3) / 100, (H - top - pad) / 80);
    var sBot = Math.min((W - pad * 2) / 100, (H - top - 96 - pad * 2) / 80);
    if (W > 520 && sCol >= sBot * 0.9) {
      o.mode = "col";
      // the banner goes in the black above the town when there's room for it;
      // a town a tenth smaller at most makes the room (an iPad on its side)
      var need = o.bannerH + 6, sRoom = (H - top - pad - need) / 80;
      if (H - top - pad - 80 * sCol < need && sRoom >= sCol * 0.88) sCol = sRoom;
      o.S = sCol;
      // the phone takes what width the town leaves, as far as its words need
      colW = clamp(W - 100 * sCol - pad * 3, colW, 240 * big);
      var used = 100 * sCol + colW + pad;
      var x0 = Math.max(pad, (W - used) / 2);
      var free = H - top - pad - 80 * sCol;
      o.bannerIn = free >= need - 0.01;
      o.mapX = x0;
      o.mapY = top + (o.bannerIn ? Math.max(need, free / 2 + o.bannerH / 2) : free / 2);
      if (o.mapY + 80 * sCol > H - pad) o.mapY = H - pad - 80 * sCol;
      o.panel = { x: x0 + 100 * sCol + pad, y: top, w: colW, h: H - top - pad, k: big };
      // with no room, it goes over the town's bottom edge, clear of the pins
      // (they stand up from their street) and the top street's pointer
      o.banner = o.bannerIn ? { x: o.mapX + 6, y: o.mapY - o.bannerH - 4, w: 100 * sCol - 12, h: o.bannerH } :
        { x: o.mapX + 10, y: o.mapY + 80 * sCol - o.bannerH - 6, w: 100 * sCol - 20, h: o.bannerH };
    } else {
      // the top street's pins stand clear of the pause button's reach (43 down)
      top = Math.max(top, 43 + 12.5 * 2.2 - (TW.YS[0] + TW.RW * 0.2) * sBot);
      sBot = Math.min(sBot, (H - top - 96 - pad * 2) / 80);
      o.mode = "bot"; o.S = sBot;
      o.mapX = (W - 100 * sBot) / 2; o.mapY = top;
      var under = H - top - 80 * sBot - pad * 2;
      // a tall phone has room for the banner between the town and the phone
      o.bannerIn = under >= 96 + o.bannerH + 6;
      var py = top + 80 * sBot + pad + (o.bannerIn ? o.bannerH + 6 : 0);
      o.panel = { x: pad, y: py, w: W - pad * 2, h: H - py - pad, k: 1 };
      // an upright iPad: the note beside the orders, and all of it bigger, with
      // three orders still in view
      if (W >= 640) o.panel.k = clamp(o.panel.h / 278, 1, big);
      o.banner = o.bannerIn ? { x: pad, y: top + 80 * sBot + pad, w: W - pad * 2, h: o.bannerH } :
        { x: o.mapX + 8, y: o.mapY + 80 * sBot - o.bannerH - 4, w: 100 * sBot - 16, h: o.bannerH };
    }
    o.W = W; o.H = H;
    return o;
  }

  function resize(w, h, dpr) {
    W = w; H = h; DPR = dpr;
    ctx = (shell ? shell.canvas : root.querySelector("canvas")).getContext("2d");
    L = layout();
    townKey = "";
    if (shell) {
      placeStamps();
      // the stage's notice goes over the phone, not the town; on an upright
      // iPad over its orders, so the customer's note can be read beside it
      var P = L.panel, wide = panelWide(P);
      if (L.mode === "col" || wide) {
        var bw = wide ? P.w / 2 - 6 * P.k : P.w - 8;
        root.style.setProperty("--leave-brief-x", Math.round(P.x + P.w - 4 - bw / 2) + "px");
        root.style.setProperty("--leave-brief-w", Math.round(bw) + "px");
        root.style.setProperty("--leave-brief-top", "auto");
        root.style.setProperty("--leave-brief-bottom", Math.round(H - P.y - P.h + 4) + "px");
      } else {
        ["x", "w", "top", "bottom"].forEach(function (k) { root.style.removeProperty("--leave-brief-" + k); });
      }
    }
  }

  function bake() {
    var key = [W, H, DPR, stageIdx, L.S].join("|");
    if (key === townKey && townCanvas) return;
    townKey = key;
    townCanvas = townCanvas || document.createElement("canvas");
    townCanvas.width = Math.ceil(100 * L.S * DPR);
    townCanvas.height = Math.ceil(80 * L.S * DPR);
    var c = townCanvas.getContext("2d");
    c.setTransform(DPR * L.S, 0, 0, DPR * L.S, 0, 0);
    A.bakeTown(c, { bunting: !!stage.precinct, labelMin: 12.5 / L.S });
  }

  // ---------------------------------------------------------------------------
  // Drawing
  // ---------------------------------------------------------------------------
  var tNow = 0;
  function render(dt) {
    if (!ctx || !stage || !L) return;
    tNow += dt || 0;
    if (!briefed && shell.state() === "countdown") {
      briefed = true;
      // a clip has no room for it: the countdown and the banner say it
      if (!N.flags.clip) shell.brief({ title: stage.name + ", " + hhmm(stage.start), text: (steers || keyed()) && stage.steer || stage.brief, ms: 7000 });
    }
    hits = [];
    bake();
    var c = ctx;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.fillStyle = T.ink;
    c.fillRect(0, 0, W, H);
    var sx = 0, sy = 0;
    if (shakeT > 0 && !shell.reduceMotion) { sx = (Math.random() - 0.5) * 6 * shakeT; sy = (Math.random() - 0.5) * 6 * shakeT; }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(townCanvas, Math.round((L.mapX + sx) * DPR), Math.round((L.mapY + sy) * DPR));
    c.setTransform(DPR * L.S, 0, 0, DPR * L.S, DPR * (L.mapX + sx), DPR * (L.mapY + sy));
    drawWorld(c);
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    // under the stage screen and the results, the phone keeps quiet
    var quiet = /^(interlude|results|title)$/.test(root.dataset.kit || "");
    drawPanel(c, quiet);
    if (!quiet) {
      if (doorstep) drawDoorstep(c);
      drawBanner(c);
      drawTag(c);
    }
    drawVerdict(c);
  }

  function minSize() { return 12.5 / L.S; }

  function drawWorld(c) {
    var t = tNow;
    // the phone mount's line to the next stop
    if (owned.mount) drawRouteLine(c);
    // parked cars
    TW.edges.forEach(function (e) {
      e.cars.forEach(function (cr) {
        var p = TW.point(e, cr.s);
        A.car(c, p.x, p.y, e.h, cr.side, cr.state, t, cr.col);
      });
    });
    // fans in the precinct
    if (stage.precinct) drawCrowd(c, t);
    // the car park's sign, one restaurant at a time
    drawBrandSign(c, t);
    // effects under the rider
    fx.forEach(function (f) {
      if (f.kind === "splash") {
        var k = f.t / 0.9;
        for (var i = 0; i < 7; i++) {
          var a = i / 7 * Math.PI * 2;
          A.solid(c, A.ell(f.x + Math.cos(a) * (1 + k * 3), f.y + Math.sin(a) * (1 + k * 2) - k * 1.5, 0.45 * (1 - k) + 0.05, 0.45 * (1 - k) + 0.05), T.paper, 0);
        }
      } else if (f.kind === "tap") {
        A.ink(c, 0.3, T.accent);
        c.beginPath(); c.arc(f.x, f.y, 1 + f.t * 4, 0, Math.PI * 2); c.globalAlpha = 1 - f.t / 0.9; c.stroke(); c.globalAlpha = 1;
      }
    });
    drawPins(c);
    // the rider
    var p = TW.point(TW.edges[rider.e], rider.s);
    var lateNow = orders.some(function (o) { return o.state === "bag" && now() > o.due; });
    A.rider(c, p.x, p.y, rider.facing, { k: 1.7, pedal: rider.pedal, still: rider.dir === 0, push: rider.push, late: lateNow, wobble: rider.wobble, t: t });
    if (rider.busy && rider.busy.kind === "rest") {
      var o = orders.filter(function (q) { return q.state === "assigned" && q.rest.stop.id === rider.busy.stop.id; })[0];
      if (o) {
        // being prepared: a tag under you, with how far along it is
        var share = clamp((clock - o.assignedAt) / Math.max(0.1, o.readyAt - o.assignedAt), 0, 1);
        var ts = Math.max(2.2, minSize()), bw = A.measure(c, "Being prepared", ts) + ts * 1.1, bh = ts * 2.05;
        var bx = clamp(p.x - bw / 2, 0.3, 99.7 - bw), by = p.y + 1.6;
        A.solid(c, A.rr(bx, by, bw, bh, ts * 0.3), T.ink, 0.3, T.paper);
        A.text(c, "Being prepared", bx + bw / 2, by + ts * 0.78, ts, { colour: T.paper });
        c.fillStyle = T.paper;
        c.fillRect(bx + ts * 0.5, by + ts * 1.45, bw - ts, ts * 0.22);
        c.fillStyle = T.accent;
        c.fillRect(bx + ts * 0.5, by + ts * 1.45, (bw - ts) * share, ts * 0.22);
      }
    }
    // bubbles on the map
    mapBubbles.forEach(function (b) {
      var size = Math.max(2.2, minSize());
      var lines = A.balance(c, b.text, size, Math.max(30, size * 11));
      var hw = A.widest(c, lines, size) / 2 + size;
      A.bubble(c, clamp(b.x, hw, 100 - hw), clamp(b.y - 9, 6, 70), lines, size, b.x, b.y - 2);
    });
    if (stage.rain) drawRain(c, t);
    // the pointer, for the one thing to do first
    drawPointer(c, t);
  }

  function drawRouteLine(c) {
    var target = null;
    if (route) target = route.to;
    else {
      var o = focusOrder();
      if (o) { var st = stopOf(o); target = { e: st.e, s: st.s }; }
    }
    if (!target) return;
    var pts = [], e = TW.edges[rider.e];
    var p0 = TW.point(e, rider.s);
    pts.push([p0.x, p0.y]);
    var r = TW.route({ e: rider.e, s: rider.s }, target);
    r.path.forEach(function (n) { pts.push([TW.nodes[n].x, TW.nodes[n].y]); });
    var pe = TW.point(TW.edges[target.e], target.s);
    pts.push([pe.x, pe.y]);
    c.save();
    c.setLineDash([1.0, 0.9]);
    A.line(c, pts, 0.55, T.accent);
    c.restore();
  }

  function drawCrowd(c, t) {
    // fans in scarves, arms up when they're singing
    var y = TW.YS[2];
    for (var i = 0; i < 12; i++) {
      var x = 30 + ((i * 8.1 + t * (i % 2 ? 1.1 : -0.9)) % 40 + 40) % 40;
      if (x > 46 && x < 54) continue;
      var yy = y + (i % 2 ? 1.6 : -1.2);
      var still = shell.reduceMotion;
      var bob = still ? 0 : Math.abs(Math.sin(t * 6 + i)) * 0.35;
      var up = still ? i % 3 === 0 : Math.sin(t * 2.2 + i * 1.7) > 0.1;
      var shirt = i % 3 ? T.accent : T.red;
      var hy = yy - 2.2 - bob;
      // arms, then the body, the scarf, the head
      [-1, 1].forEach(function (sd) {
        var hand = up ? [x + sd * 1.25, hy - 0.9] : [x + sd * 1.15, yy - 0.2 - bob];
        A.line(c, [[x + sd * 0.55, hy + 1.2], hand], 0.55, T.ink);
        A.line(c, [[x + sd * 0.55, hy + 1.2], hand], 0.3, shirt);
        A.solid(c, A.ell(hand[0], hand[1], 0.32, 0.32), T.paper, 0.14);
      });
      A.solid(c, A.rr(x - 0.8, hy + 0.7, 1.6, 2.0 + bob * 0.5, 0.45), shirt, 0.18);
      A.solid(c, A.rr(x - 0.75, hy + 0.65, 1.5, 0.42, 0.15), T.paper, 0.12);
      A.solid(c, A.ell(x, hy, 0.78, 0.78), T.paper, 0.18);
      c.fillStyle = T.ink;
      c.beginPath(); c.arc(x - 0.25, hy - 0.05, 0.11, 0, 7); c.arc(x + 0.25, hy - 0.05, 0.11, 0, 7); c.fill();
      if (up) A.solid(c, A.ell(x, hy + 0.36, 0.2, 0.17), T.ink, 0);
    }
  }

  // Twelve restaurants, one container: the sign rolls through them
  function drawBrandSign(c, t) {
    var B = null;
    TW.blocks.forEach(function (b) { if (b.kind === "carpark") B = b.box; });
    if (!B) return;
    var names = TW.DARK_BRANDS;
    var i = Math.floor(t / 1.4) % names.length;
    var size = Math.max(2.2, minSize());
    var w = A.measure(c, names[i], size) + size * 1.1;
    var h = size * 1.5;
    var cx = clamp((B.x0 + B.x1) / 2 - 1.5, w / 2 + 0.5, 99.5 - w / 2), y = B.y0 + 0.4;
    A.line(c, [[cx, y + h], [cx, y + h + 1.6]], 0.35, T.paper);
    A.solid(c, A.rr(cx - w / 2, y, w, h, size * 0.25), T.ink, 0.3, T.paper);
    A.text(c, names[i], cx, y + h / 2 + size * 0.06, size, { colour: i % 3 === 0 ? T.accent : i % 3 === 1 ? T.paper : T.red });
  }

  function drawRain(c, t) {
    if (shell.reduceMotion) {
      c.fillStyle = A.dots(c, T.paper, 2.2, 0.08);
      c.fillRect(0, 0, 100, 80);
      return;
    }
    A.ink(c, 0.16, T.paper);
    c.beginPath();
    for (var i = 0; i < 70; i++) {
      var x = (i * 37.7 + t * 9) % 104 - 2, y = (i * 23.3 + t * 55) % 84 - 2;
      c.moveTo(x, y); c.lineTo(x - 0.5, y + 1.8);
    }
    c.stroke();
  }

  function minutesLeft(o) { return Math.ceil(o.due - now()); }
  // The order the phone's on: the one at this door until it opens, then where
  // you're going, then what's due first
  function focusOrder() {
    if (doorstep && !doorstep.opened) return doorstep.o;
    if (route && route.stop != null) {
      var f = orders.filter(function (o) { return (o.state === "assigned" || o.state === "bag") && stopOf(o).id === route.stop; })[0];
      if (f) return f;
    }
    var best = null;
    orders.forEach(function (o) {
      if (o.state !== "bag") return;
      if (!best || o.due < best.due) best = o;
    });
    if (best) return best;
    orders.forEach(function (o) { if (o.state === "assigned" && (!best || o.due < best.due)) best = o; });
    return best;
  }

  // A pin on every stop, and none of them over another: the ones that were
  // there first keep their place, and a new one stands aside or a little higher
  function drawPins(c) {
    var size = Math.max(2.3, minSize());
    var byStop = {}, taken = [];
    orders.forEach(function (o) {
      if (o.state !== "assigned" && o.state !== "bag") return;
      var st = o.state === "assigned" ? o.rest.stop : o.house.front;
      if (o.state === "bag" && o.type === "back" && o.frontTried) st = o.house.back;
      (byStop[st.id] = byStop[st.id] || { st: st, list: [] }).list.push(o);
    });
    var pins = Object.keys(byStop).map(function (k) { return byStop[k]; });
    pins.sort(function (a, b) { return a.list[0].id - b.list[0].id; }).forEach(function (g) {
      var st = g.st, o = g.list.reduce(function (a, b) { return a.due <= b.due ? a : b; });
      var mins = minutesLeft(o), pick = o.state === "assigned";
      g.o = o;
      g.label = (mins <= 0 ? "Late" : mins + " min") + (g.list.length > 1 ? " x" + g.list.length : "");
      g.kind = mins <= 0 ? "late" : pick ? "pick" : "door";
      g.x = st.x; g.y = st.y + (st.side === "S" ? -TW.RW : st.side === "N" ? TW.RW * 0.2 : 0);
      var z = A.pinSize(c, g.label, size, pick), at = null;
      [[0, 0], [0.55, 0], [-0.55, 0], [0, 1.1], [0.55, 1.1], [-0.55, 1.1], [0, 2.2]].some(function (m) {
        var b = { x: g.x - z.w / 2 + m[0] * z.w, y: g.y - z.h - z.up - m[1] * z.h, w: z.w, h: z.h, dx: m[0] * z.w, dy: m[1] * z.h };
        var free = !taken.some(function (t) { return b.x < t.x + t.w + 0.3 && b.x + b.w + 0.3 > t.x && b.y < t.y + t.h + 0.3 && b.y + b.h + 0.3 > t.y; });
        if (free && (!m[0] && !m[1] || b.x > 0 && b.x + b.w < 100)) at = b;
        return at;
      });
      g.at = at || { x: g.x - z.w / 2, y: g.y - z.h - z.up, w: z.w, h: z.h, dx: 0, dy: 0 };
      taken.push(g.at);
    });
    pins.sort(function (a, b) { return a.y - b.y; }).forEach(function (g) {
      var o = g.o, st = g.st, prog = null;
      if (g.kind === "pick" || o.state === "assigned") prog = clamp((clock - o.assignedAt) / Math.max(0.1, o.readyAt - o.assignedAt), 0, 1);
      var bx = A.pin(c, g.x, g.y, g.label, g.kind, size, { icon: o.state === "assigned" ? "bag" : null, ring: route && route.stop === st.id, progress: prog, dx: g.at.dx, dy: g.at.dy });
      if (o.shrunk > 0 && Math.floor(o.shrunk * 6) % 2 === 0) {
        A.ink(c, 0.4, T.red);
        c.strokeRect(bx.x - 0.5, bx.y - 0.5, bx.w + 1, bx.h - size * 0.75 + 1);
      }
      g.box = bx;
      hits.push({ x: L.mapX + bx.x * L.S, y: L.mapY + bx.y * L.S, w: bx.w * L.S, h: bx.h * L.S,
                  fn: function () { routeTo({ e: st.e, s: st.s }, st.id); } });
    });
    pinBoxes = byStop;
  }
  var pinBoxes = {};

  function drawPointer(c, t) {
    if (N.flags.clip || doorstep) return;
    var size = Math.max(2.8, 15.6 / L.S);   // its word is four fifths of that
    var target = null, word = "";
    // on keys the word keeps its rule and adds the key: "Pick up: 1"
    function say(o, w) { return keyed() ? w + ": " + (listed().indexOf(o) + 1) : w; }
    if (!taught.pick) {
      var o = orders.filter(function (q) { return q.state === "assigned"; })[0];
      if (o) { target = pinBoxes[o.rest.stop.id]; word = say(o, "Pick up"); }
    } else if (!taught.door) {
      var b = orders.filter(function (q) { return q.state === "bag"; })[0];
      if (b) { target = pinBoxes[stopOf(b).id]; word = say(b, "Deliver"); }
    }
    if (!target || !target.box) return;
    var bx = target.box, st = target.st;
    // over the pin, unless that's off the top of the town (Station Road):
    // then under it, pointing up, so it's never under the numbers at the top
    var up = bx.y - size * 3.5 < 0;
    var ab = A.arrow(c, bx.x + bx.w / 2, up ? bx.y + bx.h + size * 0.1 : bx.y - size * 0.1, word, t, size, shell.reduceMotion, up);
    // the arrow is part of the pin: tapping it rides there too
    hits.push({ x: L.mapX + ab.x * L.S, y: L.mapY + ab.y * L.S, w: ab.w * L.S, h: ab.h * L.S,
                fn: function () { routeTo({ e: st.e, s: st.s }, st.id); } });
  }
  function coarse() { return shell.input.mode === "touch"; }
  function keyed() { return shell.input.mode === "keys" || shell.input.mode === "pad"; }

  // Something to tap, drawn at whatever scale: its box in the screen's own pixels
  function tappable(c, x, y, w, h, fn) {
    var m = c.getTransform(), k = m.a / DPR;
    hits.push({ x: m.e / DPR + x * k, y: m.f / DPR + y * k, w: w * k, h: h * k, fn: fn });
  }

  // ---------------------------------------------------------------------------
  // The phone: the app, the two numbers, the orders, the note. On a short
  // phone: the app, the two numbers and the note in one line. Drawn at its own
  // scale (panel.k), so all of it grows together on a big screen.
  // ---------------------------------------------------------------------------
  var NOTE_MIN = 84;   // a note with room to breathe; less, and it's the note alone
  function panelWide(P) { return P.w / P.k >= 560; }
  function drawPanel(c, quiet) {
    var P = L.panel, k = P.k;
    A.solid(c, A.rr(P.x, P.y, P.w, P.h, 14), T.ink, 2, T.paper);
    if (quiet) return;
    c.save();
    c.translate(P.x, P.y);
    c.scale(k, k);
    var x = 8, y = 8, w = P.w / k - 16, bottom = P.h / k - 8;
    // header: the app
    A.solid(c, A.rr(x, y, w, 24, 6), T.accent, 0);
    A.logo(c, x + 13, y + 12, 7.5);
    A.text(c, "A Delivery App", x + 25, y + 13, 13, { align: "left", colour: T.ink, max: w - 80 });
    A.text(c, "Online", x + w - 8, y + 13, 12, { align: "right", colour: T.ink });
    y += 30;
    // the two numbers, always
    var half = (w - 8) / 2;
    [["Fees they paid", fees, T.paper], ["You earned", earned, T.accent]].forEach(function (m, i) {
      var mx = x + i * (half + 8);
      A.text(c, m[0], mx, y + 7, 12, { align: "left", colour: T.accent, upper: false, font: T.body });
      A.text(c, money(m[1]), mx, y + 26, 21, { align: "left", colour: m[2] });
    });
    y += 44;
    drawOrders(c, x, y, w, bottom);
    c.restore();
  }
  function drawOrders(c, x, y, w, bottom) {
    var left = bottom - y, focus = focusOrder();
    if (left < 8) return;
    if (left < 110) {
      // short: the note, in one line
      var one = focus ? (focus.state === "assigned" ? "Pick up: " + focus.brand : "“" + focus.note + "”") : "Looking for orders near you.";
      var ls = A.wrap(c, one, 13, w - 12);
      var shown = ls[0] + (ls.length > 1 ? "..." : "");
      A.solid(c, A.rr(x, y, w, Math.min(left, 26), 5), T.paper, 0);
      A.text(c, shown, x + 6, y + Math.min(left, 26) / 2 + 1, 13, { align: "left", colour: T.ink });
      if (left >= 46) {
        var fo = focus ? (focus.state === "bag" ? where(focus.house) + ": " : "") + (now() > focus.due ? "late" : minutesLeft(focus) + " min") + ". " : "";
        A.text(c, fo + bagCount() + "/" + bagSize() + " in the bag", x, y + 38, 12, { align: "left", colour: T.paper, font: T.body, upper: false, max: w });
      }
      return;
    }
    if (panelWide(L.panel)) {
      // room across: the note on the left, the orders on the right
      var nw = w / 2 - 6;
      drawNote(c, { x: x, y: y, w: nw, h: left }, focus);
      x += nw + 12; w -= nw + 12;
    }
    // the latest notification, where there's plenty of room
    if (left >= 360 && toasts[0]) {
      var tt = toasts[0];
      var tl = A.balance(c, tt.text, 12.5, w - 26, T.body, false).slice(0, 3);
      var nh = tl.length * 15 + 10;
      A.solid(c, A.rr(x, y, w, nh, 6), T.ink, 1.2, T.paper);
      A.solid(c, A.ell(x + 10, y + 11, 3.5, 3.5), tt.t < 3 ? T.accent : T.ink, 1, T.paper);
      tl.forEach(function (l, i) { A.text(c, l, x + 19, y + 11 + i * 15, 12.5, { align: "left", colour: T.paper, font: T.body, upper: false }); });
      y += nh + 8;
      left = bottom - y;
    }
    // the orders, soonest first, with the key that rides to each; the note
    // takes what they leave, up to a point
    var wide = panelWide(L.panel);
    var list = listed(), rowH = coarse() ? Math.max(48, 58 / L.panel.k) : 42;
    var room = Math.min(4, wide ? Math.floor((left - 16) / rowH) : Math.max(1, Math.floor((left - 26 - NOTE_MIN) / rowH)));
    var rows = Math.min(room, list.length), more = list.length - rows;
    A.text(c, "Your orders, " + bagCount() + "/" + bagSize() + " in the bag", x, y + 6, 12, { align: "left", colour: T.paper, upper: false, font: T.body, max: w - (more ? 52 : 0) });
    if (more) A.text(c, "+" + more + " more", x + w, y + 6, 12, { align: "right", colour: T.accent, upper: false, font: T.body });
    y += 16;
    list.slice(0, rows).forEach(function (o, i) { drawRow(c, o, i, x, y + i * rowH, w, rowH - 4, o === focus); });
    if (!list.length) A.text(c, "Looking for orders near you.", x, y + 14, 12.5, { align: "left", colour: T.paper, font: T.body, upper: false });
    if (wide) return;
    var noteH = Math.min(250, bottom - y - Math.max(1, rows) * rowH - 4);
    if (noteH >= 38) drawNote(c, { x: x, y: bottom - noteH, w: w, h: noteH }, focus);
  }
  function drawRow(c, o, i, x, y, w, h, focused) {
    var sel = route && (route.stop === realStop(o).id || route.stop === stopOf(o).id);
    var lateBy = now() - o.due;
    var row = A.rr(x, y, w, h, 6);
    A.solid(c, row, T.ink, sel ? 2.4 : 1.2, sel ? T.accent : T.paper);
    if (focused && !sel) { A.ink(c, 1.2, T.accent); c.setLineDash([4, 3]); c.stroke(row); c.setLineDash([]); }
    // its number: in the bag, a cyan key; to collect, a paper one
    var kx = x + 6, ky = y + h / 2 - 10, midY = y + h / 2;
    A.solid(c, A.rr(kx, ky, 20, 20, 4), o.state === "bag" ? T.accent : T.paper, 1.2);
    A.text(c, String(i + 1), kx + 10, ky + 11, 14, { colour: T.ink });
    A.text(c, o.state === "assigned" ? o.brand : where(o.house), x + 33, midY - 7, 13, { align: "left", colour: T.paper, max: w - 33 - 58 });
    var sub = o.state === "bag" ? (o.soggy ? "Soggy" : "In the bag") : o.readyAt <= clock ? "Ready" : o.batched ? "Batched" : "Being prepared";
    A.text(c, sub, x + 33, midY + 8, 12, { align: "left", colour: T.accent, font: T.body, upper: false, max: w - 33 - 50 });
    A.text(c, lateBy > 0 ? "Late " + Math.ceil(lateBy) : minutesLeft(o) + " min", x + w - 8, midY - 7, 15, { align: "right", colour: lateBy > 0 || o.shrunk > 0 ? T.red : T.paper });
    A.text(c, money(o.pay), x + w - 8, midY + 8, 12, { align: "right", colour: T.paper, font: T.body });
    tappable(c, x, y, w, h, function () { routeToOrder(o); });
  }

  // The note for the next stop, as big as its card allows, and never cut
  // short: who it's from, where to and when give way to it
  function drawNote(c, b, o) {
    A.solid(c, A.rr(b.x, b.y, b.w, b.h, 8), T.paper, 2);
    c.fillStyle = T.accent;
    c.fillRect(b.x + 1, b.y + 1, b.w - 2, b.h < NOTE_MIN ? 4 : 6);
    b = aboveNotice(c, b);
    if (b.h < 30) return;
    if (!o) {
      A.text(c, delivered ? "No notes." : "No notes yet.", b.x + 10, b.y + Math.min(22, b.h / 2 + 2), 13, { align: "left", colour: T.ink });
      return;
    }
    var said = "“" + o.note + "”", fit = null;
    [[1, 1, 1], [1, 1, 0], [1, 0, 0], [0, 0, 0]].some(function (p, n) {
      var top = (b.h < 50 ? 7 : 9) + p[0] * 17 + p[1] * 16, room = b.h - top - (p[2] ? 24 : b.h < 50 ? 3 : 5);
      for (var sz = 26; sz >= (n === 3 ? 12.5 : 16); sz -= 0.5) {
        var ls = A.noteLines(c, said, sz, b.w - 20, 4);
        if (ls.length * sz * 1.1 <= room && A.widest(c, ls, sz) <= b.w - 20) { fit = { p: p, top: top, size: sz, lines: ls }; return true; }
      }
      return false;
    });
    fit = fit || { p: [0, 0, 0], top: 7, size: 12.5, lines: A.balance(c, said, 12.5, b.w - 20) };
    if (fit.p[0]) A.text(c, o.state === "assigned" ? "Pick up: " + o.brand : "Note from " + o.name, b.x + 10, b.y + 20, 13, { align: "left", colour: T.ink, max: b.w - 20 });
    if (fit.p[1]) A.text(c, "To " + where(o.house), b.x + 10, b.y + 36, 12, { align: "left", colour: T.ink, font: T.body, upper: false, max: b.w - 20 });
    fit.lines.forEach(function (l, i) { A.text(c, l, b.x + 10, b.y + fit.top + fit.size * (0.62 + i * 1.1), fit.size, { align: "left", colour: T.ink }); });
    if (!fit.p[2]) return;
    var mins = minutesLeft(o), cut = o.promised - o.due;
    var foot = o.state === "assigned" ? (o.readyAt <= clock ? "Ready to collect." : "Being prepared.") :
      (mins > 0 ? "Due in " + mins + " min." : "Late.") + (cut > 0 ? " The app took " + cut + " off." : "");
    A.text(c, foot, b.x + 10, b.y + b.h - 11, 12, { align: "left", colour: T.ink, font: T.body, upper: false, max: b.w - 20 });
  }

  // What a rush's notice leaves of the note's card, while it's up
  var noticeEl = null;
  function aboveNotice(c, b) {
    noticeEl = noticeEl || root.querySelector(".kit-brief");
    if (!noticeEl || !noticeEl.classList.contains("is-on")) return b;
    var r = noticeEl.getBoundingClientRect(), box = root.getBoundingClientRect(), m = c.getTransform(), k = m.a / DPR;
    var left = (r.left - box.left - m.e / DPR) / k, top = (r.top - box.top - m.f / DPR) / k;
    if (left > b.x + b.w * 0.5 || top >= b.y + b.h) return b;
    return { x: b.x, y: b.y, w: b.w, h: Math.max(0, top - b.y - 4) };
  }

  // ---------------------------------------------------------------------------
  // The banner: the app's best lines, one at a time, big enough to read
  // ---------------------------------------------------------------------------
  function drawBanner(c) {
    if (!bannerNow || bannerHeld()) return;
    var b = L.banner, t = bannerNow.t;
    var a = shell.reduceMotion ? 1 : Math.min(1, t / 0.2, (BANNER_T - t) / 0.3);
    if (a <= 0) return;
    c.globalAlpha = Math.max(0, a);
    var dy = shell.reduceMotion ? 0 : (1 - Math.min(1, t / 0.2)) * -8;
    var p = A.rr(b.x, b.y + dy, b.w, b.h, 8);
    A.solid(c, p, T.ink, 2, T.paper);
    c.fillStyle = T.accent;
    c.fillRect(b.x + 2, b.y + dy + 2, 8, b.h - 4);
    A.logo(c, b.x + 28, b.y + dy + b.h / 2, 10);
    var size = 14.5 * L.big;
    var lines = A.balance(c, bannerNow.text, size, b.w - 60, T.body, false, 600).slice(0, 2);
    var lh = 17 * L.big;
    lines.forEach(function (l, i) {
      A.text(c, l, b.x + 46, b.y + dy + b.h / 2 + (i - (lines.length - 1) / 2) * lh + 1, size, { align: "left", colour: T.paper, font: T.body, weight: 600, upper: false });
    });
    c.globalAlpha = 1;
  }

  // ---------------------------------------------------------------------------
  // The doorstep: a card over the town (you've stopped, so the town can
  // wait). The note at the top, as big as it goes; the door and the choices
  // under it; then the door opens and they come to it. The card has its own
  // scale (doorBox().k), so all of it grows together on a big screen.
  // ---------------------------------------------------------------------------
  function doorBox() {
    var mw = 100 * L.S, mh = 80 * L.S, k = clamp(Math.min(mw / 480, mh / 352), 1, 1.5);
    var w = Math.min(mw - 12, 470 * k), h = Math.min(mh - 12, 340 * k);
    return { x: L.mapX + (mw - w) / 2, y: L.mapY + (mh - h) / 2, w: w, h: h, k: k };
  }
  // Where everything on the card goes, in the card's own units: the note, the
  // door, the choices (one box each, for drawing, tapping and the pointer's
  // ring) and, at the bottom, a strip that says what to do or what your pick did
  var STRIP = 32;
  function doorLayout(c, d, w, h) {
    var o = d.o, said = "“" + o.note + "”", size, lines;
    // the note's the thing to read: as big as leaves the door its room
    var most = Math.max(42, Math.min(h * 0.29, h - STRIP - 154));
    for (size = 25; size > 15; size -= 0.5) {
      lines = A.noteLines(c, said, size, w - 24, 3);
      if (lines.length <= 3 && lines.length * size * 1.12 <= most && A.widest(c, lines, size) <= w - 24) break;
    }
    var top = 33 + lines.length * size * 1.12 + 5;
    var area = { x: 10, y: top, w: w - 20, h: Math.max(60, h - STRIP - top - 8) };
    var lay = { w: w, h: h, size: size, lines: lines, area: area, tiles: [] };
    // under what they say, when the door's open: where the stamp goes
    lay.paper = { x: area.x + area.w * 0.42, y: area.y + area.h * 0.64, w: area.w * 0.58, h: area.h * 0.36 };
    var n = d.opts.length, i;
    if (o.type === "photo") {
      // three doors along the street, each one a choice
      var gap = 14, dh = area.h - 14;
      var dw = Math.min(dh * 0.55, (area.w - gap * (n - 1)) / n * 0.8);
      var step = Math.min((area.w - dw) / (n - 1), dw + 40);
      var x0 = area.x + (area.w - (step * (n - 1) + dw)) / 2;
      for (i = 0; i < n; i++) lay.tiles.push({ x: x0 + i * step, y: area.y + 2, w: dw, h: dh });
      return lay;
    }
    // the door (or the gate) on the left, the choices on the right
    var sideW = Math.min(area.h * 0.5, area.w * 0.3);
    lay.door = { x: area.x + 4, y: area.y, w: sideW, h: area.h };
    var ch = { x: area.x + sideW + 16, y: area.y, w: area.w - sideW - 16, h: area.h };
    var g = 8;
    var tw = Math.min(118, (ch.w - g * (n - 1)) / n);
    var th = o.type === "code" ? Math.min(ch.h - 8, tw * 0.9, 84) : Math.min(ch.h - 8, tw * 1.5);
    var total = tw * n + g * (n - 1);
    var tx0 = ch.x + (ch.w - total) / 2, ty0 = ch.y + (ch.h - th) / 2;
    for (i = 0; i < n; i++) lay.tiles.push({ x: tx0 + i * (tw + g), y: ty0, w: tw, h: th });
    return lay;
  }

  function drawDoorstep(c) {
    var d = doorstep, o = d.o, b = doorBox();
    var fade = d.done ? clamp((d.until - d.doneT) / FADE_T, 0, 1) : 1;
    if (fade <= 0) return;
    c.save();
    c.translate(b.x, b.y);
    c.scale(b.k, b.k);
    c.globalAlpha = fade;
    var w = b.w / b.k, h = b.h / b.k, lay = doorLayout(c, d, w, h);
    d.at = { x: b.x, y: b.y, k: b.k, lay: lay };
    A.solid(c, A.rr(0, 0, w, h, 10), T.paper, 3);
    c.fillStyle = T.accent;
    c.fillRect(2, 2, w - 4, 7);
    // the card swallows taps, so nothing rides off underneath it; each choice
    // is its own button. Once the door's open, a tap puts the card away.
    tappable(c, 0, 0, w, h, d.done ? dismiss : function () {});
    if (!d.done) lay.tiles.forEach(function (r, i) { tappable(c, r.x - 4, r.y - 4, r.w + 8, r.h + 8, function () { choose(i); }); });
    // the note
    A.text(c, (o.type === "back" ? "Round the back: " : "Note from ") + o.name + ", " + where(o.house), 12, 21, 12.5, { align: "left", colour: T.ink, font: T.body, upper: false, max: w - 24 });
    lay.lines.forEach(function (l, i) { A.text(c, l, 12, 33 + lay.size * (0.6 + i * 1.12), lay.size, { align: "left", colour: T.ink }); });
    if (d.opened) drawDoorDone(c, lay, d);
    else {
      if (lay.door) {
        var dr = lay.door;
        if (o.type === "code") drawGate(c, dr.x, dr.y + 2, dr.w, dr.h - 4, false);
        else A.frontDoor(c, dr.x + dr.w * 0.1, dr.y + dr.h * 0.04, dr.w * 0.8, dr.h * 0.86, o.type === "back" ? null : doorNo(o.house), false, o.type === "back");
      }
      lay.tiles.forEach(function (r, i) { drawChoice(c, r, d, i); });
    }
    drawStrip(c, lay, d);
    c.globalAlpha = 1;
    if (d.ring && !d.done && !N.flags.clip) drawMatchRing(c, lay, d);
    c.restore();
  }

  // One choice: paper; green with a tick when it was right, red with a cross
  // when it wasn't; on keys, the one the arrows are on is lit and each has its number
  function drawChoice(c, r, d, i) {
    var o = d.o, opt = d.opts[i], mark = d.marks[i];
    var lit = keyed() && d.arrowed && !d.done && d.focus === i && mark == null;
    var fill = mark === true ? T.right : mark === false ? T.red : lit ? T.accent : T.paper;
    var inkOn = mark === false ? T.paper : T.ink;
    var cx = r.x + r.w / 2;
    if (o.type === "photo") {
      A.frontDoor(c, r.x, r.y + r.h * 0.05, r.w, r.h * 0.89, opt, false, i % 2 === 1);
      if (lit) A.brackets(c, r.x - 8, r.y - 4, r.w + 16, r.h + 8, 12, 3.5, T.ink);
      if (mark != null) {
        A.solid(c, A.ell(cx, r.y + r.h * 0.42, Math.min(r.w * 0.36, 26), Math.min(r.w * 0.36, 26)), fill, 2.5);
        tickCross(c, mark, cx, r.y + r.h * 0.42, Math.min(r.w * 0.18, 13), inkOn);
      }
    } else if (o.type === "code") {
      A.solid(c, A.rr(r.x, r.y, r.w, r.h, 7), T.ink, 2.5);
      var screen = A.rr(r.x + 6, r.y + 6, r.w - 12, r.h - 12, 4);
      A.solid(c, screen, mark == null ? (lit ? T.paper : T.accent) : fill, 1.5);
      var fs = Math.max(14, Math.min(38, (r.w - 18) / 2.25, r.h * 0.46));
      A.text(c, opt, cx, r.y + r.h / 2 + 1, fs, { colour: inkOn });
      if (mark != null) tickCross(c, mark, r.x + r.w - 15, r.y + 15, 6, inkOn);
      if (lit) A.brackets(c, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10, 3.5, T.red);
    } else {
      A.solid(c, A.rr(r.x, r.y, r.w, r.h, 7), fill, 2.5);
      var cy = r.y + (r.h - 18) / 2 + 2;
      var sz = Math.min(r.h - 30, r.w * 0.62);
      if (opt === "Ring") A.doorbell(c, cx, cy, sz * 0.85, false);
      else if (opt === "Knock") {
        A.mitten(c, cx + sz * 0.12, cy, sz * 0.3, T.paper, false, 2);
        [-1, 0, 1].forEach(function (k) { A.line(c, [[cx - sz * 0.36, cy + k * sz * 0.24], [cx - sz * 0.56, cy + k * sz * 0.3]], 2.2); });
      } else A.letterbox(c, cx, cy, sz, false);
      // what you do, in the note's own word
      A.text(c, opt, cx, r.y + r.h - 13, r.w < 80 ? 15 : 18.5, { colour: inkOn, max: r.w - 6 });
      if (mark != null) {
        A.solid(c, A.ell(r.x + r.w - 14, r.y + 14, 10, 10), mark ? T.right : T.red, 2);
        tickCross(c, mark, r.x + r.w - 14, r.y + 14, 5, mark ? T.ink : T.paper);
      }
      if (lit) A.brackets(c, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10, 3.5, T.red);
    }
    if (keyed() && !d.done && o.type !== "photo") A.text(c, String(i + 1), r.x + 11, r.y + 13, 13, { colour: inkOn });
    if (keyed() && !d.done && o.type === "photo") {
      // on a tab on the door, clear of its number and of the strip under it
      A.solid(c, A.rr(r.x + 4, r.y + r.h * 0.05 + 4, 18, 18, 4), T.paper, 1.5);
      A.text(c, String(i + 1), r.x + 13, r.y + r.h * 0.05 + 14, 13, { colour: T.ink });
    }
  }
  // a tick or a cross, so the colour is never the only signal
  function tickCross(c, ok, x, y, s, colour) {
    c.save();
    c.strokeStyle = colour;
    c.lineWidth = Math.max(2.5, s * 0.45);
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    if (ok) { c.moveTo(x - s, y); c.lineTo(x - s * 0.3, y + s * 0.75); c.lineTo(x + s, y - s * 0.75); }
    else { c.moveTo(x - s * 0.8, y - s * 0.8); c.lineTo(x + s * 0.8, y + s * 0.8); c.moveTo(x + s * 0.8, y - s * 0.8); c.lineTo(x - s * 0.8, y + s * 0.8); }
    c.stroke();
    c.restore();
  }

  // The bottom of the card: what your pick did, or how to pick
  function drawStrip(c, lay, d) {
    var y = lay.h - STRIP / 2 - 4, w = lay.w;
    var res = d.opened ? d.result : null;
    var text = null, ok = null;
    if (res) { text = res.text; ok = res.ok; }
    else if (d.done) return;
    else if (d.miss) { text = d.miss; ok = false; }
    else if (d.ring && !N.flags.clip) return;   // the pointer's word sits here
    if (text == null) {
      var hint = coarse() ? "Tap what the note asks for" :
        "Match the note: click it, or press 1 to " + d.opts.length;
      A.text(c, hint, w / 2, y, 13, { colour: T.ink, font: T.body, upper: false, max: w - 20 });
      return;
    }
    // a pill: green with a tick, or red with a cross, and the words beside it
    var size = 14, lines = A.balance(c, text, size, w - 52, T.body, false, 600);
    if (lines.length > 1) { size = 13; lines = A.balance(c, text, size, w - 52, T.body, false, 600).slice(0, 2); }
    A.solid(c, A.ell(22, y, 10, 10), ok ? T.right : T.red, 2);
    tickCross(c, ok, 22, y, 5, ok ? T.ink : T.paper);
    lines.forEach(function (l, i) {
      A.text(c, l, 40, y + (i - (lines.length - 1) / 2) * size * 1.15, size, { align: "left", colour: T.ink, font: T.body, weight: 600, upper: false });
    });
  }

  // The pointer at the door: a dashed ring round the choice the note asks
  // for, and "Match the note" under it (on keys, with its number)
  function drawMatchRing(c, lay, d) {
    var i = d.opts.indexOf(d.o.answer), r = lay.tiles[i];
    if (!r || d.marks[i] != null) return;
    var p = 6, calm = shell.reduceMotion;
    c.save();
    A.ink(c, 3, T.ink);
    c.setLineDash([7, 5]);
    c.lineDashOffset = calm ? 0 : -tNow * 20;
    c.stroke(A.rr(r.x - p, r.y - p, r.w + p * 2, r.h + p * 2, 10));
    c.restore();
    if (d.miss) return;
    var word = "Match the note" + (keyed() ? ": " + (i + 1) : ""), px = 14;
    var tw = A.measure(c, word, px) + 16, th = px + 9;
    var tx = clamp(r.x + r.w / 2 - tw / 2, 6, lay.w - tw - 6);
    var ty = Math.max(r.y + r.h + p + 3, lay.h - STRIP - 2) + (calm ? 0 : Math.sin(tNow * 6) * 1.5);
    ty = Math.min(ty, lay.h - th - 6);
    A.solid(c, A.rr(tx, ty, tw, th, 4), T.ink, 0);
    A.text(c, word, tx + tw / 2, ty + th / 2 + 1, px, { colour: T.paper });
  }

  // the edge of the screen flashes with the last pick's result
  function drawVerdict(c) {
    if (!verdict) return;
    var a = tNow - verdict.born, len = 0.5;
    if (a > len) { verdict = null; return; }
    var k = shell.reduceMotion ? 1 : 1 - a / len;
    c.save();
    c.globalAlpha = 0.85 * k;
    c.strokeStyle = verdict.ok ? T.right : T.red;
    c.lineWidth = 10;
    c.strokeRect(5, 5, W - 10, H - 10);
    c.restore();
  }

  // The rating decides the shift, so the first time it moves it gets the
  // pointer: a dashed ring round it and a word under it, once a visit
  var told = {}, tag = null, TAG_LEN = 2.6;
  function tell(what, word) {
    if (told[what] || N.flags.clip) return;
    told[what] = true;
    tag = { what: what, word: word, born: tNow + 0.7 };
  }
  function drawTag(c) {
    if (!tag || !hudEls) return;
    var age = tNow - tag.born, st = shell.state();
    if (age < 0) return;
    if (age > TAG_LEN || (st !== "playing" && st !== "paused")) { tag = null; return; }
    var box = root.getBoundingClientRect(), e = hudEls.rateBox.getBoundingClientRect();
    var r = { x: e.left - box.left, y: e.top - box.top, w: e.width, h: e.height }, p = 6;
    var calm = shell.reduceMotion;
    c.save();
    A.ink(c, 3, T.paper);
    c.setLineDash([7, 5]);
    c.lineDashOffset = calm ? 0 : -tNow * 20;
    c.stroke(A.rr(r.x - p, r.y - p, r.w + p * 2, r.h + p * 2, 8));
    c.restore();
    var px = 12;
    var tw = A.measure(c, tag.word, px) + 14, th = px + 9;
    var tx = clamp(r.x + r.w + p - tw, 4, W - tw - 4);
    var ty = r.y + r.h + p + 3 + (calm ? 0 : Math.sin(tNow * 6) * 1.5);
    A.solid(c, A.rr(tx, ty, tw, th, 4), T.ink, 2, T.paper);
    A.text(c, tag.word, tx + tw / 2, ty + th / 2 + 1, px, { colour: T.paper });
  }

  function drawGate(c, x, y, w, h, open) {
    // railings and a keypad on a post
    for (var i = 0; i < 5; i++) {
      var gx = x + i * w / 4.4;
      A.line(c, [[gx, y + h * 0.12], [open ? gx - w * 0.25 : gx, y + h]], 3);
      A.solid(c, A.poly([[gx - 3, y + h * 0.12], [gx, y + h * 0.04], [gx + 3, y + h * 0.12]]), T.ink, 0);
    }
    A.line(c, [[x - 2, y + h * 0.3], [x + w * 0.95, y + h * 0.3]], 3);
    A.line(c, [[x - 2, y + h * 0.75], [x + w * 0.95, y + h * 0.75]], 3);
  }
  // The door opens and they come to it, all of them, with a line in a bubble
  function drawDoorDone(c, lay, d) {
    var o = d.o, area = lay.area;
    if (o.type === "photo") { drawPhoto(c, area, d); return; }
    var gate = o.type === "code";
    var dh = area.h - 2, dw = Math.min(dh * 0.6, area.w * 0.36);
    var dx = area.x + 4, dy = area.y;
    var pose = d.shout ? "shout" : gate ? "wave" : d.awake ? "baby" : "hips";
    var them = { x: dx + dw * (gate ? 0.9 : 0.6), y: dy + dh * (gate ? 1 : 0.96), h: dh * (gate ? 0.92 : 0.94) };
    var how = { pose: pose, shout: mouth(d), awake: d.awake };
    if (gate) {
      drawGate(c, dx, dy, dw, dh, true);
      A.resident(c, them.x, them.y, them.h, o.look, how);
    } else {
      A.frontDoor(c, dx, dy + dh * 0.02, dw, dh * 0.94, null, true, o.type === "back");
      c.save();
      c.beginPath(); c.rect(dx - 6, dy - 30, dw * 2, dh + 30); c.clip();
      A.resident(c, them.x, them.y, them.h, o.look, how);
      c.restore();
    }
    if (!d.line) return;
    // beside their head, as big as two lines go, with the tail just short of
    // them (and of whichever arm is up)
    var R = them.h * 0.125;
    var tx = them.x + R * (pose === "wave" ? 2.8 : pose === "shout" ? 1.75 : 1.35), ty = them.y - them.h + R * 1.6;
    var x = Math.max(dx + dw + 22, tx + 14), w = area.x + area.w - 2 - x, size, lines;
    for (size = 24; size > 13; size -= 0.5) {
      lines = A.balance(c, d.line, size, w - size * 1.1);
      if (lines.length <= (size > 16 ? 2 : 3) && A.widest(c, lines, size) <= w - size * 1.1) break;
    }
    var bw = A.widest(c, lines, size) + size * 1.1, bh = lines.length * size * 1.08 + size * 0.72;
    A.bubble(c, x + bw / 2, Math.max(area.y + bh / 2, ty), lines, size, tx, ty, { lw: 2.5 });
  }
  // Their mouth, a syllable at a time while they're talking
  function mouth(d) {
    var rest = d.shout ? 1 : 0, k = (d.doneT - TICK_T - 0.15) / SYLLABLE;
    if (!d.line || shell.reduceMotion || k < 0 || k > syllables(d.line)) return rest;
    return k % 1 < 0.55 ? (d.shout ? 1 : 0.7) : (d.shout ? 0.35 : 0);
  }
  // Left at the door: the photo, on file, and what the app says about it
  function drawPhoto(c, area, d) {
    var ph = area.h - 8, pw = Math.min(ph * 0.8, area.w * 0.42);
    c.save();
    c.translate(area.x + 10 + pw / 2, area.y + 4 + ph / 2);
    c.rotate(-0.05);
    A.solid(c, A.rr(-pw / 2, -ph / 2, pw, ph, 2), T.paper, 2.5);
    A.solid(c, A.box(-pw / 2 + 6, -ph / 2 + 6, pw - 12, ph * 0.76), T.ink, 1.5);
    A.frontDoor(c, -pw * 0.19, -ph / 2 + 6 + ph * 0.09, pw * 0.38, ph * 0.57, d.o.answer, false, false);
    A.icon(c, "bag", pw * 0.3, ph * 0.12, 9);
    A.text(c, "On file", 0, ph / 2 - ph * 0.085, 14, { colour: T.ink });
    c.restore();
    var x = area.x + pw + 32, w = area.x + area.w - 2 - x, y = area.y + 6, size;
    var lines;
    for (size = 18; size > 13; size -= 0.5) {
      lines = A.balance(c, d.says, size, w - 24, T.body, false, 600);
      // the stamp lands under it
      if (lines.length <= 3 && 40 + lines.length * size * 1.2 <= area.h * 0.64 && A.widest(c, lines, size, T.body, false, 600) <= w - 24) break;
    }
    var h = 34 + lines.length * size * 1.2 + 6;
    A.solid(c, A.rr(x, y, w, h, 8), T.ink, 0);
    A.logo(c, x + 18, y + 18, 9);
    A.text(c, "A Delivery App", x + 33, y + 19, 13, { align: "left", colour: T.accent, max: w - 40 });
    lines.forEach(function (l, i) { A.text(c, l, x + 12, y + 34 + size * (0.6 + i * 1.2), size, { align: "left", colour: T.paper, font: T.body, weight: 600, upper: false }); });
  }

  // ---------------------------------------------------------------------------
  // Sound: lo-fi, through the kit
  // ---------------------------------------------------------------------------
  var rainSrc = null, rainGain = null;
  function sfx(kind) {
    var s = shell.sound;
    switch (kind) {
      case "ping": s.tone(1320, 0.08, { type: "sine", vol: 0.09 }); s.tone(1760, 0.12, { type: "sine", vol: 0.09, delay: 0.09 }); break;
      case "ping2": s.tone(1760, 0.08, { type: "sine", vol: 0.08 }); s.tone(1320, 0.14, { type: "sine", vol: 0.08, delay: 0.09 }); break;
      case "tick": s.tone(900, 0.03, { vol: 0.03 }); break;
      case "bell": s.tone(880, 0.35, { type: "sine", vol: 0.14 }); s.tone(698, 0.5, { type: "sine", vol: 0.14, delay: 0.32 }); break;
      case "knock": [0, 0.16, 0.32].forEach(function (d) { s.noise(0.07, { freq: 260, vol: 0.4, delay: d }); s.tone(110, 0.06, { type: "sine", vol: 0.2, delay: d }); }); break;
      case "baby": s.tone(620, 0.5, { type: "square", slide: 880, vol: 0.05, delay: 0.7 }); s.tone(880, 0.6, { type: "square", slide: 560, vol: 0.05, delay: 1.2 }); break;
      case "buzz": s.tone(120, 0.35, { type: "sawtooth", vol: 0.09 }); break;
      case "buzzWrong": s.tone(180, 0.12, { type: "square", vol: 0.07 }); s.tone(140, 0.2, { type: "square", vol: 0.07, delay: 0.13 }); break;
      case "shutter": s.noise(0.05, { type: "highpass", freq: 3000, vol: 0.3 }); s.noise(0.05, { type: "highpass", freq: 2200, vol: 0.25, delay: 0.07 }); break;
      case "zip": s.noise(0.18, { type: "bandpass", freq: 2400, q: 2, vol: 0.18 }); s.tone(500, 0.1, { vol: 0.04, slide: 900 }); break;
      case "coin": s.tone(988, 0.06, { vol: 0.06 }); s.tone(1319, 0.14, { vol: 0.06, delay: 0.06 }); break;
      case "low": s.tone(220, 0.18, { vol: 0.07 }); s.tone(165, 0.3, { vol: 0.07, delay: 0.16 }); break;
      case "late": s.tone(300, 0.1, { type: "triangle", vol: 0.07 }); break;
      case "skid": s.noise(0.35, { type: "bandpass", freq: 1800, q: 3, vol: 0.18 }); break;
      case "splash": s.noise(0.3, { type: "bandpass", freq: 900, q: 0.7, vol: 0.2 }); break;
      case "thunk": s.tone(120, 0.15, { type: "sine", slide: 60, vol: 0.3 }); s.noise(0.1, { freq: 600, vol: 0.25 }); break;
      case "click": s.tone(1500, 0.02, { vol: 0.03 }); break;
      case "nope": s.tone(330, 0.1, { vol: 0.06 }); s.tone(262, 0.18, { vol: 0.06, delay: 0.1 }); break;
      case "bark": [0.5, 0.75].forEach(function (d) { s.tone(420, 0.09, { type: "square", slide: 240, vol: 0.06, delay: d }); s.noise(0.06, { freq: 700, vol: 0.15, delay: d }); }); break;
      case "shout": s.tone(260, 0.25, { type: "sawtooth", slide: 340, vol: 0.06 }); s.tone(300, 0.3, { type: "sawtooth", slide: 220, vol: 0.06, delay: 0.26 }); break;
      case "brake": s.noise(0.12, { type: "bandpass", freq: 3200, q: 4, vol: 0.06 }); break;
      case "crowd":
        s.noise(1.4, { type: "bandpass", freq: 600, q: 0.5, vol: 0.3 });
        [523, 659, 784].forEach(function (f, i) { s.tone(f, 0.3, { type: "square", vol: 0.04, delay: 0.2 + i * 0.25 }); });
        break;
    }
  }
  function rainSound(on) {
    var ac = shell.sound.ctx();
    if (!ac || !shell.sound.out()) return;
    if (on && !rainSrc) {
      var buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      rainSrc = ac.createBufferSource(); rainSrc.buffer = buf; rainSrc.loop = true;
      var f = ac.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 1800;
      rainGain = ac.createGain(); rainGain.gain.value = 0.0001;
      rainSrc.connect(f); f.connect(rainGain); rainGain.connect(shell.sound.out());
      rainSrc.start();
      rainGain.gain.setTargetAtTime(0.05, ac.currentTime, 0.4);
    } else if (!on && rainSrc) {
      var src = rainSrc;
      rainGain.gain.setTargetAtTime(0.0001, ac.currentTime, 0.2);
      setTimeout(function () { try { src.stop(); } catch (e) {} }, 800);
      rainSrc = null;
    }
  }

  // ---------------------------------------------------------------------------
  // Start it up
  // ---------------------------------------------------------------------------
  shell = N.createGame({
    root: root,
    slug: "leave-it-at-the-door",
    title: "Leave It at the Door",
    stamp: "Left at door",
    tilt: -5,
    note: "One shift. Four rushes. The pay is the joke.",
    pitch: "Deliver the food. The app has promised it was already here.",
    hints: {
      keys: "Click where to go, or press the order's number. At the door, match the note. P to pause.",
      touch: "Tap where to go. At the door, match the note: tap what it asks for."
    },
    againLabel: "Log on again",
    daily: true,
    smallCallouts: true,
    fullOnTouch: true,
    keys: { up: ["ArrowUp", "KeyW"], down: ["ArrowDown", "KeyS"], left: ["ArrowLeft", "KeyA"], right: ["ArrowRight", "KeyD"], action: ["Space", "Enter"],
            o1: ["Digit1", "Numpad1"], o2: ["Digit2", "Numpad2"], o3: ["Digit3", "Numpad3"], o4: ["Digit4", "Numpad4"] },
    pad: { action: [0, 2] },
    reset: reset,
    update: function (dt, input) {
      update(dt, input);
      var want = shell.state() === "playing" && stage && stage.rain && !ended;
      if (want !== !!rainSrc) rainSound(want);
    },
    render: render,
    resize: resize
  });
  T = shell.tokens;
  A.init(T);
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", function () { pointerDown = null; });

  if (DEBUG) {
    window.__leave = {
      get state() { return { stage: stageIdx, clock: clock, rating: rating, delivered: delivered, earned: earned, fees: fees, orders: orders, rider: rider, route: route, doorstep: doorstep, owned: owned, L: L }; },
      routeTo: routeTo, tap: tap, press: press, choose: choose, queue: queue, TW: TW,
      stopOf: stopOf, realStop: realStop, travel: travel, now: now, bagCount: bagCount, bagSize: bagSize, riderPlace: riderPlace
    };
  }
})();
