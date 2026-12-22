// Slop Cannon: the drawings. The Gaffer, the Moderator, the people who post,
// the cannon, the vat, the posts in the feed and the slop itself, all drawn in
// code: outline first, flat fill, four inks, halftone for shade (DESIGN.md,
// section 7). Everything is in world units (100 across the screen's short
// side), with characters standing on 0,0 and up being negative.
(function () {
  "use strict";

  var T = null;          // colour tokens, set by init()
  var SCALE = 1;         // device pixels per world unit
  var SMALL = 0;         // the smallest print allowed (12px), in world units
  var tiles = {};        // halftone tiles, one per colour

  function init(tokens, scale, small) {
    T = tokens;
    if (scale !== SCALE) tiles = {};
    SCALE = scale;
    SMALL = small || 0;
  }

  // Halftone dots in one ink, about one world unit apart, for shading.
  // The pattern is made in device pixels, so undo the drawing scale.
  function dots(c, colour, size) {
    var key = colour + (size || 1);
    var tile = tiles[key];
    if (!tile) {
      tile = document.createElement("canvas");
      var n = Math.max(3, Math.round((size || 1) * SCALE));
      tile.width = tile.height = n * 2;
      var x = tile.getContext("2d");
      x.fillStyle = colour;
      [[n / 2, n / 2], [n * 1.5, n * 1.5]].forEach(function (p) {
        x.beginPath();
        x.arc(p[0], p[1], Math.max(0.6, n * 0.2), 0, Math.PI * 2);
        x.fill();
      });
      tiles[key] = tile;
    }
    var pat = c.createPattern(tile, "repeat");
    if (pat.setTransform && window.DOMMatrix) {
      var m = c.getTransform ? c.getTransform() : null;
      var s = m ? Math.hypot(m.a, m.b) : SCALE;
      pat.setTransform(new DOMMatrix().scale(1 / (s || 1)));
    }
    return pat;
  }
  function shade(c) { return dots(c, T.ink); }

  function ink(c, w, colour) {
    c.lineWidth = w;
    c.strokeStyle = colour || T.ink;
    c.lineJoin = "round";
    c.lineCap = "round";
  }
  function oval(c, x, y, rx, ry, fill, w, edge, rot) {
    c.beginPath();
    c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (w) { ink(c, w, edge); c.stroke(); }
  }
  function rrect(c, x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r);
    else c.rect(x, y, w, h);
  }
  // shade the part of a shape away from the light (top left)
  function crescent(c, path, cx, cy, rx, ry) {
    c.save();
    c.clip(path);
    c.fillStyle = shade(c);
    c.beginPath();
    c.ellipse(cx, cy, rx * 1.1, ry * 1.1, 0, 0, Math.PI * 2);
    c.ellipse(cx - rx * 0.24, cy - ry * 0.26, rx, ry, 0, 0, Math.PI * 2);
    c.fill("evenodd");
    c.restore();
  }

  // Text in the display face, always capitals, shrunk to fit if it must be,
  // but never under 12px on the screen (DESIGN.md, section 4).
  // A world unit is only a few pixels, and canvas text set that small comes
  // out badly spaced, so it's set ten times bigger and scaled down.
  var F = 10;
  function text(c, words, x, y, size, maxW, opts) {
    opts = opts || {};
    var s = size = Math.max(size, SMALL), least = Math.max(size * 0.68, SMALL);
    var str = String(words).toUpperCase();
    c.font = (s * F) + "px " + T.display;
    if (maxW) {
      while (c.measureText(str).width / F > maxW && s > least) { s = Math.max(least, s * 0.94); c.font = (s * F) + "px " + T.display; }
      while (c.measureText(str).width / F > maxW && str.length > 4) str = str.slice(0, -2).replace(/\s+$/, "") + "…";
    }
    c.save();
    c.translate(x, y);
    c.scale(1 / F, 1 / F);
    c.textAlign = opts.align || "left";
    c.textBaseline = opts.base || "middle";
    if (opts.edge) {
      c.lineWidth = (opts.edgeW || s * 0.24) * F;
      c.strokeStyle = opts.edge;
      c.lineJoin = "round";
      c.strokeText(str, 0, 0);
    }
    c.fillStyle = opts.fill || T.ink;
    c.fillText(str, 0, 0);
    c.restore();
    return s;
  }
  function measure(c, words, size) {
    c.font = (Math.max(size, SMALL) * F) + "px " + T.display;
    return c.measureText(String(words).toUpperCase()).width / F;
  }

  // ---------------------------------------------------------------------------
  // Heads. The house cut-out (DESIGN.md, section 7): white, round, as wide as
  // the shoulders with no neck, oval eyes with small pupils, furious eyebrows,
  // a frown and a second chin. Each wears one thing that tells them apart.
  // o: { mood: cross | shout | calm | tired, gaze: -1 to 1, look, lw }
  // ---------------------------------------------------------------------------
  function head(c, x, y, r, o) {
    o = o || {};
    var lw = o.lw || Math.max(0.3, r * 0.13);
    var g = (o.gaze || 0) * r * 0.2;
    var mood = o.mood || "cross";
    var look = o.look;

    if (look === "perm") {
      [[-0.8, -0.55], [-0.45, -0.88], [0, -1.02], [0.45, -0.88], [0.8, -0.55], [-0.98, -0.12], [0.98, -0.12]].forEach(function (p) {
        oval(c, x + p[0] * r, y + p[1] * r, r * 0.34, r * 0.34, T.red, lw * 0.8);
      });
    }
    if (look === "bun") oval(c, x, y - r * 1.05, r * 0.36, r * 0.32, T.ink, lw * 0.8, T.paper);

    var face = new Path2D();
    face.ellipse(x, y, r, r, 0, 0, Math.PI * 2);
    c.fillStyle = T.paper;
    c.fill(face);
    crescent(c, face, x, y, r, r);
    ink(c, lw);
    c.stroke(face);

    if (look === "fringe" || look === "bun") {
      c.save();
      c.clip(face);
      c.beginPath();
      c.moveTo(x - r * 1.1, y - r * 0.38);
      c.quadraticCurveTo(x - r * 0.4, y - r * 0.62, x + g * 0.5, y - r * 0.5);
      c.quadraticCurveTo(x + r * 0.5, y - r * 0.62, x + r * 1.1, y - r * 0.32);
      c.lineTo(x + r * 1.1, y - r * 1.2);
      c.lineTo(x - r * 1.1, y - r * 1.2);
      c.closePath();
      c.fillStyle = T.ink;
      c.fill();
      c.restore();
      ink(c, lw * 0.7, T.paper);
      c.beginPath();
      c.moveTo(x - r * 0.95, y - r * 0.4);
      c.quadraticCurveTo(x - r * 0.4, y - r * 0.62, x + g * 0.5, y - r * 0.5);
      c.quadraticCurveTo(x + r * 0.5, y - r * 0.62, x + r * 0.95, y - r * 0.36);
      c.stroke();
    }

    // eyes, looking where they're told
    var ex = r * 0.34, ey = y - r * 0.08;
    [-1, 1].forEach(function (s) {
      oval(c, x + s * ex + g, ey, r * 0.2, r * 0.25, T.paper, lw * 0.75);
      var px = x + s * ex + g + (o.gaze || 0) * r * 0.08 - s * r * 0.03;
      oval(c, px, ey + (mood === "tired" ? r * 0.06 : r * 0.03), r * 0.085, r * 0.085, T.ink);
    });
    if (mood === "tired") {
      // bags under the eyes
      ink(c, lw * 0.6);
      [-1, 1].forEach(function (s) {
        c.beginPath();
        c.arc(x + s * ex + g, ey + r * 0.2, r * 0.16, 0.3, Math.PI - 0.3);
        c.stroke();
      });
    }
    if (look === "specs") {
      ink(c, lw * 0.8);
      [-1, 1].forEach(function (s) { c.beginPath(); c.ellipse(x + s * ex + g, ey, r * 0.29, r * 0.31, 0, 0, Math.PI * 2); c.stroke(); });
      c.beginPath(); c.moveTo(x - ex + g + r * 0.29, ey); c.lineTo(x + ex + g - r * 0.29, ey); c.stroke();
    }

    // eyebrows
    ink(c, lw * 1.35);
    c.beginPath();
    [-1, 1].forEach(function (s) {
      var ox = x + g + s * r * 0.6, ix = x + g + s * r * 0.1;
      if (mood === "calm") { c.moveTo(ox, y - r * 0.43); c.lineTo(ix, y - r * 0.47); }
      else if (mood === "tired") { c.moveTo(ox, y - r * 0.32); c.lineTo(ix, y - r * 0.47); }
      else { c.moveTo(ox, y - r * 0.56); c.lineTo(ix, y - r * 0.3); }
    });
    c.stroke();

    // mouth
    var mx = x + g * 1.1, my = y + r * 0.44;
    if (mood === "shout") {
      oval(c, mx, my, r * 0.25, r * 0.21, T.ink);
      oval(c, mx, my + r * 0.1, r * 0.13, r * 0.07, T.red);
    } else if (mood === "calm") {
      ink(c, lw * 0.9);
      c.beginPath(); c.moveTo(mx - r * 0.17, my); c.quadraticCurveTo(mx, my + r * 0.06, mx + r * 0.17, my); c.stroke();
    } else {
      ink(c, lw * 0.95);
      c.beginPath(); c.moveTo(mx - r * 0.24, my + r * 0.07); c.quadraticCurveTo(mx, my - r * 0.11, mx + r * 0.24, my + r * 0.07); c.stroke();
    }
    if (look === "tache") {
      c.beginPath();
      c.moveTo(mx - r * 0.34, my - r * 0.02);
      c.quadraticCurveTo(mx, my - r * 0.3, mx + r * 0.34, my - r * 0.02);
      c.quadraticCurveTo(mx, my - r * 0.12, mx - r * 0.34, my - r * 0.02);
      c.fillStyle = T.ink;
      c.fill();
    }
    // the second chin
    ink(c, lw * 0.7);
    c.beginPath();
    c.moveTo(mx - r * 0.3, y + r * 0.74);
    c.quadraticCurveTo(mx, y + r * 0.86, mx + r * 0.3, y + r * 0.74);
    c.stroke();

    // hats, on top
    if (look === "bald") {
      ink(c, lw * 0.6);
      [-0.22, 0, 0.22].forEach(function (k) {
        c.beginPath();
        c.moveTo(x + k * r, y - r * 0.98);
        c.quadraticCurveTo(x + k * r + r * 0.12, y - r * 1.3, x + k * r + r * 0.3, y - r * 1.22);
        c.stroke();
      });
    } else if (look === "cap") {
      c.beginPath();
      c.moveTo(x - r * 0.98, y - r * 0.32);
      c.quadraticCurveTo(x - r, y - r * 1.12, x, y - r * 1.12);
      c.quadraticCurveTo(x + r, y - r * 1.12, x + r * 0.98, y - r * 0.32);
      c.closePath();
      c.fillStyle = T.accent; c.fill(); ink(c, lw); c.stroke();
      var dir = (o.gaze || 0) >= 0 ? 1 : -1;
      oval(c, x + dir * r * 0.75, y - r * 0.36, r * 0.62, r * 0.17, T.accent, lw);
    } else if (look === "beanie") {
      c.beginPath();
      c.moveTo(x - r * 0.98, y - r * 0.34);
      c.quadraticCurveTo(x - r * 0.95, y - r * 1.2, x, y - r * 1.2);
      c.quadraticCurveTo(x + r * 0.95, y - r * 1.2, x + r * 0.98, y - r * 0.34);
      c.closePath();
      c.fillStyle = T.red; c.fill(); ink(c, lw); c.stroke();
      rrect(c, x - r * 1.02, y - r * 0.5, r * 2.04, r * 0.26, r * 0.1);
      c.fillStyle = T.red; c.fill(); ink(c, lw * 0.8); c.stroke();
      oval(c, x, y - r * 1.26, r * 0.22, r * 0.22, T.paper, lw * 0.8);
    } else if (look === "visor") {
      // the Gaffer's eyeshade: a band round the head and a brim out front
      ink(c, r * 0.24, T.ink);
      c.beginPath(); c.moveTo(x - r * 0.98, y - r * 0.6); c.quadraticCurveTo(x, y - r * 0.82, x + r * 0.98, y - r * 0.6); c.stroke();
      ink(c, r * 0.14, T.accent);
      c.stroke();
      var bx = x + g * 1.6;
      c.beginPath();
      c.moveTo(bx - r * 0.75, y - r * 0.66);
      c.quadraticCurveTo(bx, y - r * 0.92, bx + r * 0.75, y - r * 0.66);
      c.quadraticCurveTo(bx + r * 0.2 + g, y - r * 0.28, bx - r * 0.1 + g * 0.5, y - r * 0.36);
      c.quadraticCurveTo(bx - r * 0.55, y - r * 0.4, bx - r * 0.75, y - r * 0.66);
      c.closePath();
      c.fillStyle = T.accent; c.fill(); ink(c, lw); c.stroke();
    }
  }

  // ---------------------------------------------------------------------------
  // The Gaffer: runs the content farm, stands behind the cannon, shouts.
  // Slime-green eyeshade, a shirt, a red tie, a clipboard. About 30 units tall.
  // o: { shout, slopped, gaze }
  // ---------------------------------------------------------------------------
  function gaffer(c, o) {
    o = o || {};
    var lw = 0.75;
    // shoes and legs
    rrect(c, -4.2, -7.5, 3.4, 7, 1);
    c.fillStyle = T.ink; c.fill(); ink(c, lw * 0.8, T.paper); c.stroke();
    rrect(c, 0.8, -7.5, 3.4, 7, 1);
    c.fill(); c.stroke();
    oval(c, -3.2, -0.9, 3, 1.3, T.ink, lw * 0.8, T.paper);
    oval(c, 3.6, -0.9, 3, 1.3, T.ink, lw * 0.8, T.paper);

    // the back arm
    oval(c, -7.2, -13, 2.4, 4.2, T.paper, lw, null, 0.25);

    // body: shirt, trousers pulled up high, a red tie
    var body = new Path2D();
    body.ellipse(0, -13.5, 8, 8.4, 0, 0, Math.PI * 2);
    c.fillStyle = T.paper;
    c.fill(body);
    c.save();
    c.clip(body);
    c.fillStyle = T.ink;
    c.fillRect(-9, -9.6, 18, 6);
    // paper halftone on the trousers, so they don't vanish on a black floor
    c.fillStyle = dots(c, T.paper, 0.9);
    c.fillRect(-9, -9.6, 18, 6);
    ink(c, 0.7, T.paper);
    c.beginPath(); c.moveTo(-9, -9.6); c.lineTo(9, -9.6); c.stroke();
    c.restore();
    crescent(c, body, 0, -13.5, 8, 8.4);
    // tie
    c.beginPath();
    c.moveTo(-1.1, -21); c.lineTo(1.1, -21); c.lineTo(0.7, -19.6);
    c.lineTo(1.7, -11.2); c.lineTo(0, -9.8); c.lineTo(-1.7, -11.2); c.lineTo(-0.7, -19.6);
    c.closePath();
    c.fillStyle = T.red; c.fill(); ink(c, lw * 0.7); c.stroke();
    ink(c, lw);
    c.stroke(body);
    // and a paper edge round the bottom of them
    c.save();
    c.beginPath(); c.rect(-10, -9.8, 20, 8); c.clip();
    ink(c, lw * 0.75, T.paper);
    c.beginPath(); c.ellipse(0, -13.5, 8.25, 8.65, 0, 0, Math.PI * 2); c.stroke();
    c.restore();

    // the clipboard, held in front
    c.save();
    c.translate(-4.4, -12.4);
    c.rotate(-0.18);
    rrect(c, -2.8, -3.6, 5.6, 7.2, 0.5);
    c.fillStyle = T.paper; c.fill(); ink(c, lw * 0.8); c.stroke();
    c.fillStyle = T.ink;
    c.fillRect(-1.2, -4.2, 2.4, 1.2);
    ink(c, 0.35);
    c.beginPath();
    for (var i = 0; i < 3; i++) { c.moveTo(-1.8, -1.6 + i * 1.6); c.lineTo(1.8 - (i % 2), -1.6 + i * 1.6); }
    c.stroke();
    c.restore();
    oval(c, -2.4, -11.6, 1.9, 1.7, T.paper, lw * 0.8);

    // the front arm: down by his side, or a fist in the air
    if (o.shout) {
      c.beginPath();
      c.moveTo(6, -17.5);
      c.quadraticCurveTo(9.6, -21, 9.4, -28);
      ink(c, 4.6); c.stroke();
      ink(c, 3, T.paper); c.stroke();
      oval(c, 9.4, -29.2, 2.3, 2.2, T.paper, lw);
    } else {
      oval(c, 7.4, -13, 2.4, 4.4, T.paper, lw, null, -0.25);
      oval(c, 8.4, -8.8, 1.9, 1.8, T.paper, lw * 0.9);
    }

    // the head: big, round, straight on the shoulders
    head(c, 0, -27, 7.2, { mood: o.shout ? "shout" : "cross", gaze: o.gaze != null ? o.gaze : 0.7, look: "visor", lw: lw });

    if (o.slopped) {
      // got some back off a fact check
      c.beginPath();
      c.moveTo(-6.6, -31);
      c.quadraticCurveTo(-5, -36.4, 0, -35.6);
      c.quadraticCurveTo(5.6, -36.6, 6.8, -31.2);
      c.quadraticCurveTo(6.2, -27, 5.2, -29.4);
      c.quadraticCurveTo(4.2, -26, 3.2, -30.2);
      c.quadraticCurveTo(0, -29, -2.4, -30.4);
      c.quadraticCurveTo(-3.6, -25.6, -4.6, -30.2);
      c.quadraticCurveTo(-6, -28.4, -6.6, -31);
      c.closePath();
      c.fillStyle = T.accent; c.fill(); ink(c, lw); c.stroke();
      oval(c, -2, -33.4, 0.9, 0.5, T.paper);
    }
  }

  // ---------------------------------------------------------------------------
  // The Moderator: one of him, in a window cleaner's cradle on the side of
  // the phone, with a lanyard and a very small net on a very long pole, held
  // out over the posts. The origin is the floor of the cradle, and the net's
  // hoop is NET.y above it, o.reach to the right.
  // o: { reach, swing (0-1), full (slop in the net) }
  // ---------------------------------------------------------------------------
  var NET = { y: -12.5, r: 3 };
  function moderator(c, o) {
    o = o || {};
    var lw = 0.6;
    // body, mostly behind the cradle board
    var body = new Path2D();
    body.ellipse(0, -8.6, 4.9, 5.2, 0, 0, Math.PI * 2);
    c.fillStyle = T.paper; c.fill(body);
    crescent(c, body, 0, -8.6, 4.9, 5.2);
    ink(c, lw); c.stroke(body);
    // lanyard and pass
    ink(c, 0.55, T.red);
    c.beginPath(); c.moveTo(-1.8, -13.2); c.lineTo(0, -9.2); c.lineTo(1.8, -13.2); c.stroke();
    rrect(c, -1.4, -9.6, 2.8, 3.2, 0.3);
    c.fillStyle = T.paper; c.fill(); ink(c, 0.35); c.stroke();
    c.fillStyle = T.red; c.fillRect(-0.9, -8.9, 1.8, 0.7);
    // the pole and the very small net
    c.save();
    c.translate(4, -9.5);
    c.rotate((o.swing || 0) * 0.05);
    var nx = o.reach - 4, ny = NET.y + 9.5;
    ink(c, 1.7, T.ink);
    c.beginPath(); c.moveTo(-5, 0.6); c.lineTo(nx - NET.r, ny); c.stroke();
    ink(c, 0.8, T.paper);
    c.stroke();
    // the bag
    var bag = new Path2D();
    bag.moveTo(nx - NET.r, ny);
    bag.quadraticCurveTo(nx - NET.r, ny + NET.r * 1.3, nx - NET.r * 0.2, ny + NET.r * 2);
    bag.quadraticCurveTo(nx + NET.r * 0.8, ny + NET.r * 2.1, nx + NET.r, ny);
    bag.closePath();
    c.fillStyle = o.full ? T.accent : T.paper;
    c.fill(bag);
    if (!o.full) {
      c.save();
      c.clip(bag);
      ink(c, 0.3);
      c.beginPath();
      for (var k = -5; k <= 5; k++) { c.moveTo(nx + k * 1.3 - 3, ny); c.lineTo(nx + k * 1.3 + 3, ny + 7); c.moveTo(nx + k * 1.3 + 3, ny); c.lineTo(nx + k * 1.3 - 3, ny + 7); }
      c.stroke();
      c.restore();
    }
    ink(c, 1.5, T.paper); c.stroke(bag);
    ink(c, 0.6); c.stroke(bag);
    // the hoop
    oval(c, nx, ny, NET.r, NET.r * 0.42, null, 1.1, T.ink);
    oval(c, nx, ny, NET.r, NET.r * 0.42, null, 0.55, T.paper);
    c.restore();
    // the arms holding it
    oval(c, 4.4, -9, 1.9, 1.6, T.paper, lw * 0.8);
    oval(c, 0.6, -8.2, 1.8, 1.5, T.paper, lw * 0.8);
    // head: tired and furious, watching what's coming
    head(c, 0, -17.2, 4.7, { mood: "tired", gaze: -0.75, lw: lw });
    // the cradle: a board across the front and a rail
    rrect(c, -6.4, -5.4, 12.8, 6.6, 0.6);
    c.fillStyle = T.paper; c.fill(); ink(c, lw); c.stroke();
    c.save();
    c.clip();
    c.fillStyle = shade(c);
    c.fillRect(1.6, -6, 6, 8);
    c.restore();
    ink(c, 0.5);
    c.beginPath(); c.moveTo(-6.4, -2.2); c.lineTo(6.4, -2.2); c.stroke();
    text(c, "Mod", 0, -3.7, 2.1, 11, { align: "center", fill: T.ink });
  }

  // ---------------------------------------------------------------------------
  // The slop: four things it carries, each drawn round 0,0 with radius s
  // ---------------------------------------------------------------------------
  var ITEMS = ["hand", "dog", "bread", "smiley"];
  function item(c, kind, x, y, s, rot) {
    var lw = Math.max(0.3, s * 0.11);
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    if (kind === "hand") {
      // a hand with too many fingers: a palm, a thumb out to the side and
      // seven fingers up, fanned out (eight in all, counting the thumb)
      // outline first, then the fill, so a finger is as wide on black as on paper
      var fw = s * 0.19, base = s * 0.12, fan = 0.95;
      for (var i = 0; i < 7; i++) {
        var k = i / 6 - 0.5, len = s * (0.66 - k * k * 0.5 + (i % 2) * 0.05);
        c.save();
        c.translate(k * s * 0.86, base);
        c.rotate(k * fan);
        rrect(c, -fw / 2, -len, fw, len + s * 0.3, fw / 2);
        ink(c, lw * 1.3); c.stroke(); c.fillStyle = T.paper; c.fill();
        c.restore();
      }
      // the palm, over the bottoms of the fingers
      var palm = new Path2D();
      palm.moveTo(-s * 0.5, base);
      palm.quadraticCurveTo(0, base - s * 0.1, s * 0.5, base);
      palm.quadraticCurveTo(s * 0.58, s * 0.6, s * 0.28, s * 0.82);
      palm.lineTo(-s * 0.28, s * 0.82);
      palm.quadraticCurveTo(-s * 0.58, s * 0.6, -s * 0.5, base);
      palm.closePath();
      ink(c, lw * 1.5); c.stroke(palm);
      c.fillStyle = T.paper; c.fill(palm);
      c.save(); c.clip(palm); c.fillStyle = shade(c); c.fillRect(s * 0.12, s * 0.3, s * 0.6, s * 0.7); c.restore();
      // the thumb, out to the left like a mitten's
      c.save();
      c.translate(-s * 0.44, s * 0.5);
      c.rotate(-1.05);
      rrect(c, -s * 0.14, -s * 0.46, s * 0.28, s * 0.56, s * 0.14);
      ink(c, lw * 1.3); c.stroke(); c.fillStyle = T.paper; c.fill();
      c.restore();
      // a crease
      ink(c, lw * 0.55);
      c.beginPath(); c.moveTo(-s * 0.16, s * 0.46); c.quadraticCurveTo(s * 0.04, s * 0.56, s * 0.24, s * 0.4); c.stroke();
    } else if (kind === "dog") {
      // a dog, melting
      c.beginPath();
      c.moveTo(-s * 0.62, 0);
      c.quadraticCurveTo(-s * 0.62, -s * 0.7, 0, -s * 0.7);
      c.quadraticCurveTo(s * 0.62, -s * 0.7, s * 0.62, 0);
      c.lineTo(s * 0.62, s * 0.4);
      c.quadraticCurveTo(s * 0.5, s * 1.05, s * 0.36, s * 0.42);
      c.quadraticCurveTo(s * 0.2, s * 0.62, s * 0.06, s * 0.45);
      c.quadraticCurveTo(-s * 0.06, s * 1.2, -s * 0.2, s * 0.44);
      c.quadraticCurveTo(-s * 0.4, s * 0.62, -s * 0.5, s * 0.4);
      c.closePath();
      c.fillStyle = T.paper; c.fill(); ink(c, lw); c.stroke();
      oval(c, -s * 0.62, -s * 0.1, s * 0.22, s * 0.48, T.ink, lw * 0.7, T.paper, 0.3);
      oval(c, s * 0.62, -s * 0.1, s * 0.22, s * 0.48, T.ink, lw * 0.7, T.paper, -0.3);
      oval(c, -s * 0.22, -s * 0.24, s * 0.12, s * 0.16, T.ink);
      oval(c, s * 0.24, -s * 0.18, s * 0.1, s * 0.13, T.ink);
      oval(c, 0, s * 0.06, s * 0.16, s * 0.11, T.ink);
    } else if (kind === "bread") {
      // a soldier carved from bread
      rrect(c, -s * 0.48, -s * 0.38, s * 0.96, s * 1.2, s * 0.32);
      c.fillStyle = T.paper; c.fill();
      c.save(); c.clip(); c.fillStyle = shade(c); c.fillRect(s * 0.14, -s * 0.5, s * 0.5, s * 1.4); c.restore();
      ink(c, lw); c.stroke();
      // helmet
      c.beginPath();
      c.moveTo(-s * 0.6, -s * 0.36);
      c.quadraticCurveTo(-s * 0.56, -s * 0.98, 0, -s * 0.98);
      c.quadraticCurveTo(s * 0.56, -s * 0.98, s * 0.6, -s * 0.36);
      c.closePath();
      c.fillStyle = T.ink; c.fill(); ink(c, lw * 0.8, T.paper); c.stroke();
      oval(c, -s * 0.17, -s * 0.12, s * 0.07, s * 0.09, T.ink);
      oval(c, s * 0.17, -s * 0.12, s * 0.07, s * 0.09, T.ink);
      ink(c, lw * 0.7);
      c.beginPath(); c.moveTo(-s * 0.14, s * 0.12); c.lineTo(s * 0.14, s * 0.12); c.stroke();
      // a crumb salute
      oval(c, s * 0.62, -s * 0.48, s * 0.15, s * 0.15, T.paper, lw * 0.7);
      c.beginPath(); c.moveTo(s * 0.46, s * 0.04); c.lineTo(s * 0.6, -s * 0.36); ink(c, lw * 2.2); c.stroke(); ink(c, lw, T.paper); c.stroke();
    } else {
      // a smiley, melting
      c.beginPath();
      c.moveTo(-s * 0.7, 0);
      c.arc(0, 0, s * 0.7, Math.PI, 0);
      c.lineTo(s * 0.7, s * 0.1);
      c.quadraticCurveTo(s * 0.62, s * 0.9, s * 0.46, s * 0.48);
      c.quadraticCurveTo(s * 0.2, s * 0.7, 0, s * 0.62);
      c.quadraticCurveTo(-s * 0.2, s * 1.25, -s * 0.36, s * 0.55);
      c.quadraticCurveTo(-s * 0.6, s * 0.5, -s * 0.7, s * 0.1);
      c.closePath();
      c.fillStyle = T.paper; c.fill(); ink(c, lw); c.stroke();
      oval(c, -s * 0.24, -s * 0.2, s * 0.09, s * 0.15, T.ink);
      oval(c, s * 0.24, -s * 0.2, s * 0.09, s * 0.15, T.ink);
      ink(c, lw * 0.9);
      c.beginPath(); c.arc(0, -s * 0.02, s * 0.34, 0.35, Math.PI - 0.35); c.stroke();
    }
    c.restore();
  }

  // A blob of slop: wobbling green goo, an ink edge, a shine, and the thing
  // it's carrying poking out of the top. wob: 0 to 1 round the wobble.
  function blob(c, x, y, r, kind, wob, spin) {
    var lw = Math.max(0.35, r * 0.18);
    c.save();
    c.translate(x, y);
    var goo = new Path2D();
    var n = 7;
    for (var i = 0; i <= n; i++) {
      var a = (i / n) * Math.PI * 2;
      var rr = r * (1 + 0.12 * Math.sin(a * 3 + wob * Math.PI * 2));
      var px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (!i) goo.moveTo(px, py); else goo.lineTo(px, py);
    }
    goo.closePath();
    c.fillStyle = T.accent;
    c.fill(goo);
    c.save(); c.clip(goo); c.fillStyle = shade(c);
    c.beginPath(); c.arc(r * 0.35, r * 0.4, r * 0.9, 0, Math.PI * 2); c.fill(); c.restore();
    ink(c, lw);
    c.stroke(goo);
    oval(c, -r * 0.35, -r * 0.4, r * 0.22, r * 0.14, T.paper, 0, null, -0.5);
    c.restore();
    if (kind) item(c, kind, x + r * 0.15, y - r * 0.55, r * 0.95, spin || 0);
  }

  // ---------------------------------------------------------------------------
  // What people post: an ordinary picture each, drawn in a box
  // ---------------------------------------------------------------------------
  var KINDS = ["dinner", "cat", "shed", "cake", "carrot", "sunset", "dog", "glove", "beach", "moon", "sofa", "bins", "pothole", "jumper"];
  function picture(c, kind, x, y, w, h) {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    c.fillStyle = T.paper;
    c.fillRect(x, y, w, h);
    var cx = x + w / 2, cy = y + h / 2, s = h * 0.46, lw = Math.max(0.3, h * 0.045);
    if (kind === "dinner") {
      c.fillStyle = shade(c);
      c.fillRect(x, y, w, h);
      oval(c, cx, cy + s * 0.1, s * 1.5, s * 0.82, T.paper, lw);
      oval(c, cx, cy + s * 0.1, s * 1.08, s * 0.56, null, lw * 0.6);
      oval(c, cx - s * 0.42, cy + s * 0.05, s * 0.45, s * 0.28, T.paper, lw * 0.8);
      c.save(); c.translate(cx + s * 0.3, cy - s * 0.05); c.rotate(-0.3);
      rrect(c, -s * 0.6, -s * 0.13, s * 1.2, s * 0.26, s * 0.13); c.fillStyle = T.red; c.fill(); ink(c, lw * 0.8); c.stroke();
      rrect(c, -s * 0.55, s * 0.18, s * 1.1, s * 0.26, s * 0.13); c.fill(); c.stroke();
      c.restore();
      [[-0.1, 0.35], [0.1, 0.42], [0.3, 0.38], [0.5, 0.3], [0.2, 0.25]].forEach(function (p) {
        oval(c, cx + p[0] * s, cy + p[1] * s, s * 0.09, s * 0.09, T.accent, lw * 0.5);
      });
    } else if (kind === "cat") {
      // a blurry cat: it moved
      c.save();
      c.globalAlpha = 0.55;
      c.translate(s * 0.25, 0);
      catShape(c, cx, cy, s, lw, shade(c));
      c.restore();
      catShape(c, cx, cy, s, lw, T.ink);
      oval(c, cx - s * 0.18, cy - s * 0.42, s * 0.09, s * 0.12, T.paper);
      oval(c, cx + s * 0.12, cy - s * 0.42, s * 0.09, s * 0.12, T.paper);
      ink(c, lw * 0.6);
      c.beginPath();
      for (var m = 0; m < 3; m++) { c.moveTo(cx + s * 0.9, cy - s * 0.3 + m * s * 0.3); c.lineTo(cx + s * 1.4, cy - s * 0.3 + m * s * 0.3); }
      c.stroke();
    } else if (kind === "shed") {
      ground(c, x, y, w, h, lw);
      c.fillStyle = T.paper; c.fillRect(cx - s * 0.9, cy - s * 0.2, s * 1.8, s * 0.95);
      ink(c, lw * 0.4);
      for (var p = -0.6; p < 0.7; p += 0.3) { c.beginPath(); c.moveTo(cx + p * s, cy - s * 0.2); c.lineTo(cx + p * s, cy + s * 0.75); c.stroke(); }
      ink(c, lw); c.strokeRect(cx - s * 0.9, cy - s * 0.2, s * 1.8, s * 0.95);
      c.beginPath(); c.moveTo(cx - s * 1.1, cy - s * 0.1); c.lineTo(cx, cy - s * 0.85); c.lineTo(cx + s * 1.1, cy - s * 0.1); c.closePath();
      c.fillStyle = T.ink; c.fill(); ink(c, lw * 0.7, T.paper); c.stroke();
      rrect(c, cx - s * 0.25, cy + s * 0.05, s * 0.5, s * 0.7, s * 0.04); c.fillStyle = T.red; c.fill(); ink(c, lw * 0.8); c.stroke();
    } else if (kind === "cake") {
      rrect(c, cx - s * 0.95, cy - s * 0.05, s * 1.9, s * 0.8, s * 0.1); c.fillStyle = T.paper; c.fill(); ink(c, lw); c.stroke();
      rrect(c, cx - s * 0.65, cy - s * 0.55, s * 1.3, s * 0.52, s * 0.1); c.fill(); c.stroke();
      ink(c, lw * 0.9, T.red);
      c.beginPath();
      c.moveTo(cx - s * 0.95, cy + s * 0.12);
      for (var d = 0; d < 6; d++) c.quadraticCurveTo(cx - s * 0.95 + (d + 0.5) * s * 0.317, cy + s * (d % 2 ? 0.08 : 0.3), cx - s * 0.95 + (d + 1) * s * 0.317, cy + s * 0.12);
      c.stroke();
      [-0.35, 0, 0.35].forEach(function (k) {
        rrect(c, cx + k * s - s * 0.06, cy - s * 0.9, s * 0.12, s * 0.36, s * 0.04); c.fillStyle = T.red; c.fill(); ink(c, lw * 0.6); c.stroke();
        oval(c, cx + k * s, cy - s * 0.98, s * 0.07, s * 0.11, T.accent, lw * 0.5);
      });
      text(c, "90", cx, cy + s * 0.42, s * 0.42, null, { align: "center", fill: T.ink });
    } else if (kind === "carrot") {
      ground(c, x, y, w, h, lw);
      c.save(); c.translate(cx, cy); c.rotate(-0.5);
      c.beginPath(); c.moveTo(-s * 1.1, 0); c.quadraticCurveTo(-s * 0.2, -s * 0.36, s * 0.7, -s * 0.28); c.quadraticCurveTo(s * 0.86, 0, s * 0.7, s * 0.28); c.quadraticCurveTo(-s * 0.2, s * 0.36, -s * 1.1, 0); c.closePath();
      c.fillStyle = T.red; c.fill(); ink(c, lw); c.stroke();
      ink(c, lw * 0.5);
      c.beginPath(); c.moveTo(-s * 0.3, -s * 0.1); c.lineTo(-s * 0.1, -s * 0.06); c.moveTo(s * 0.2, s * 0.12); c.lineTo(s * 0.4, s * 0.1); c.stroke();
      [-0.35, 0, 0.35].forEach(function (k) { oval(c, s * 1.05, k * s * 0.6, s * 0.38, s * 0.12, T.accent, lw * 0.6, null, k); });
      c.restore();
    } else if (kind === "sunset") {
      c.fillStyle = shade(c);
      c.fillRect(x, y, w, h * 0.68);
      c.beginPath(); c.arc(cx + s * 0.4, y + h * 0.68, s * 0.7, Math.PI, 0); c.closePath(); c.fillStyle = T.paper; c.fill(); ink(c, lw); c.stroke();
      ink(c, lw * 0.6);
      c.beginPath(); c.moveTo(x, y + h * 0.68); c.lineTo(x + w, y + h * 0.68); c.stroke();
      // the car park: a lamp post and the back of a car
      ink(c, lw * 1.1);
      c.beginPath(); c.moveTo(cx - s * 1.2, y + h * 0.95); c.lineTo(cx - s * 1.2, cy - s * 0.7); c.quadraticCurveTo(cx - s * 1.2, cy - s * 0.85, cx - s * 0.9, cy - s * 0.8); c.stroke();
      rrect(c, cx - s * 0.5, y + h * 0.72, s * 1.1, s * 0.4, s * 0.12); c.fillStyle = T.red; c.fill(); ink(c, lw * 0.8); c.stroke();
    } else if (kind === "dog") {
      ground(c, x, y, w, h, lw);
      oval(c, cx + s * 0.2, cy + s * 0.25, s * 0.75, s * 0.5, T.paper, lw);
      oval(c, cx + s * 0.45, cy + s * 0.2, s * 0.25, s * 0.2, T.ink);
      oval(c, cx - s * 0.5, cy - s * 0.3, s * 0.5, s * 0.46, T.paper, lw);
      oval(c, cx - s * 0.82, cy - s * 0.25, s * 0.16, s * 0.34, T.ink, lw * 0.6, T.paper, 0.4);
      oval(c, cx - s * 0.62, cy - s * 0.38, s * 0.07, s * 0.09, T.ink);
      oval(c, cx - s * 0.32, cy - s * 0.38, s * 0.07, s * 0.09, T.ink);
      oval(c, cx - s * 0.46, cy - s * 0.18, s * 0.1, s * 0.07, T.ink);
      oval(c, cx - s * 0.42, cy - s * 0.02, s * 0.08, s * 0.12, T.red, lw * 0.4);
      ink(c, lw); c.beginPath(); c.moveTo(cx + s * 0.92, cy + s * 0.2); c.quadraticCurveTo(cx + s * 1.3, cy - s * 0.1, cx + s * 1.2, cy - s * 0.4); c.stroke();
    } else if (kind === "glove") {
      // found a glove, put it on the railings
      ink(c, lw);
      c.beginPath(); c.moveTo(x, cy + s * 0.2); c.lineTo(x + w, cy + s * 0.2); c.stroke();
      for (var r = x + s * 0.4; r < x + w; r += s * 0.7) { c.beginPath(); c.moveTo(r, cy - s * 0.6); c.lineTo(r, y + h); c.stroke(); }
      c.save(); c.translate(cx, cy - s * 0.1); c.rotate(0.2);
      c.beginPath();
      c.moveTo(-s * 0.35, s * 0.55); c.lineTo(-s * 0.4, -s * 0.2); c.quadraticCurveTo(-s * 0.4, -s * 0.7, 0, -s * 0.72); c.quadraticCurveTo(s * 0.4, -s * 0.7, s * 0.4, -s * 0.2); c.lineTo(s * 0.35, s * 0.55); c.closePath();
      c.fillStyle = T.red; c.fill(); ink(c, lw); c.stroke();
      oval(c, -s * 0.52, -s * 0.12, s * 0.16, s * 0.28, T.red, lw * 0.8, null, -0.4);
      rrect(c, -s * 0.4, s * 0.42, s * 0.8, s * 0.24, s * 0.06); c.fillStyle = T.paper; c.fill(); ink(c, lw * 0.8); c.stroke();
      c.restore();
    } else if (kind === "moon") {
      // the moon, as every phone has ever taken it: a dot
      c.fillStyle = T.ink; c.fillRect(x, y, w, h);
      oval(c, cx + s * 0.75, cy - s * 0.35, s * 0.2, s * 0.2, dots(c, T.paper, 0.5));
      oval(c, cx + s * 0.75, cy - s * 0.35, s * 0.1, s * 0.1, T.paper);
      // next door's roof and aerial, along the bottom
      c.beginPath();
      c.moveTo(x - 1, y + h + 1); c.lineTo(x - 1, cy + s * 0.75); c.lineTo(cx - s * 1.5, cy + s * 0.2); c.lineTo(cx - s * 0.2, cy + s * 0.75); c.lineTo(x + w + 1, cy + s * 0.75); c.lineTo(x + w + 1, y + h + 1);
      c.closePath();
      c.fillStyle = T.ink; c.fill(); ink(c, lw * 0.6, T.paper); c.stroke();
      c.beginPath(); c.moveTo(cx - s * 0.75, cy + s * 0.45); c.lineTo(cx - s * 0.75, cy - s * 0.35);
      [-0.3, -0.12, 0.06].forEach(function (k) { c.moveTo(cx - s * 1, cy + k * s); c.lineTo(cx - s * 0.5, cy + k * s); });
      c.stroke();
    } else if (kind === "sofa") {
      ground(c, x, y, w, h, lw);
      sofa(c, cx, cy, s, lw);
      // the sign leaning on it
      c.save(); c.translate(cx + s * 1.62, cy + s * 0.42); c.rotate(0.08);
      rrect(c, -s * 0.42, -s * 0.32, s * 0.84, s * 0.62, s * 0.04); c.fillStyle = T.paper; c.fill(); ink(c, lw * 0.8); c.stroke();
      text(c, "Free", 0, s * 0.01, s * 0.4, s * 0.76, { align: "center", fill: T.red });
      c.restore();
    } else if (kind === "bins") {
      ground(c, x, y, w, h, lw);
      // the wall they've been moved along
      ink(c, lw * 0.4);
      c.beginPath();
      for (var br = 0; br < 3; br++) {
        var by = y + h * (0.16 + br * 0.2);
        c.moveTo(x, by); c.lineTo(x + w, by);
        for (var bx = x + (br % 2 ? s * 0.4 : 0); bx < x + w; bx += s * 0.8) { c.moveTo(bx, by); c.lineTo(bx, by + h * 0.2); }
      }
      c.stroke();
      bin(c, cx - s * 0.62, cy + s * 0.72, s, lw, T.ink, "24");
      bin(c, cx + s * 0.62, cy + s * 0.72, s, lw, T.red, "24");
    } else if (kind === "pothole") {
      road(c, x, y, w, h, s, lw);
      hole(c, cx - s * 0.2, cy + s * 0.3, s, lw, T.ink);
      // a cone someone put next to it, months ago
      c.beginPath(); c.moveTo(cx + s * 1.05, cy + s * 0.62); c.lineTo(cx + s * 1.3, cy - s * 0.42); c.lineTo(cx + s * 1.42, cy - s * 0.42); c.lineTo(cx + s * 1.67, cy + s * 0.62); c.closePath();
      c.fillStyle = T.red; c.fill();
      c.save(); c.clip(); c.fillStyle = T.paper; c.fillRect(cx + s, cy - s * 0.02, s, s * 0.24); c.restore();
      ink(c, lw * 0.9); c.stroke();
      rrect(c, cx + s * 0.92, cy + s * 0.56, s * 0.88, s * 0.18, s * 0.05); c.fillStyle = T.red; c.fill(); c.stroke();
    } else if (kind === "jumper") {
      // on its hanger, on the back of a door
      ink(c, lw * 0.9);
      c.beginPath(); c.moveTo(cx, cy - s * 0.72); c.quadraticCurveTo(cx - s * 0.02, cy - s * 0.86, cx + s * 0.08, cy - s * 0.88); c.quadraticCurveTo(cx + s * 0.18, cy - s * 0.98, cx + s * 0.06, cy - s * 1.02); c.stroke();
      sleeve(c, cx - s * 0.52, cy - s * 0.45, cx - s * 1.0, cy + s * 0.5, s, lw);
      sleeve(c, cx + s * 0.52, cy - s * 0.45, cx + s * 1.0, cy + s * 0.5, s, lw);
      knit(c, cx, cy, s, lw);
    } else {
      // a beach: a deckchair, the sea, the sun
      c.fillStyle = shade(c);
      c.fillRect(x, y + h * 0.42, w, h * 0.2);
      ink(c, lw * 0.7);
      c.beginPath();
      for (var wv = x; wv < x + w; wv += s * 0.5) { c.moveTo(wv, y + h * 0.42); c.quadraticCurveTo(wv + s * 0.12, y + h * 0.36, wv + s * 0.25, y + h * 0.42); }
      c.stroke();
      oval(c, x + w - s * 0.6, y + s * 0.45, s * 0.3, s * 0.3, T.paper, lw * 0.8);
      c.save(); c.translate(cx, cy + s * 0.2); c.rotate(-0.35);
      rrect(c, -s * 0.35, -s * 0.8, s * 0.7, s * 1.2, s * 0.08);
      c.fillStyle = T.paper; c.fill();
      c.save(); c.clip(); c.fillStyle = T.red;
      for (var st = -0.35; st < 0.35; st += 0.28) c.fillRect(st * s, -s * 0.8, s * 0.14, s * 1.2);
      c.restore();
      ink(c, lw); c.stroke();
      c.restore();
      ink(c, lw);
      c.beginPath(); c.moveTo(cx - s * 0.6, cy + s * 0.95); c.lineTo(cx + s * 0.2, cy + s * 0.25); c.moveTo(cx + s * 0.4, cy + s * 0.95); c.lineTo(cx - s * 0.1, cy + s * 0.4); c.stroke();
    }
    c.restore();
  }
  // the bits both versions of a picture share: the ordinary one, and what the
  // slop makes of it
  function sofa(c, cx, cy, s, lw) {
    ink(c, lw * 1.6);
    c.beginPath(); c.moveTo(cx - s * 0.95, cy + s * 0.7); c.lineTo(cx - s * 0.95, cy + s * 0.84); c.moveTo(cx + s * 0.95, cy + s * 0.7); c.lineTo(cx + s * 0.95, cy + s * 0.84); c.stroke();
    ink(c, lw);
    c.fillStyle = T.red;
    rrect(c, cx - s * 1.05, cy - s * 0.62, s * 2.1, s * 1.1, s * 0.2); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(cx, cy - s * 0.62); c.lineTo(cx, cy + s * 0.12); c.stroke();
    [-1, 1].forEach(function (k) { rrect(c, cx + (k < 0 ? -s * 0.98 : s * 0.02), cy + s * 0.1, s * 0.96, s * 0.34, s * 0.12); c.fill(); c.stroke(); });
    rrect(c, cx - s * 1.12, cy + s * 0.38, s * 2.24, s * 0.34, s * 0.08); c.fill(); c.stroke();
    [-1, 1].forEach(function (k) { rrect(c, cx + k * s * 1.12 - s * 0.19, cy - s * 0.12, s * 0.38, s * 0.84, s * 0.18); c.fill(); c.stroke(); });
  }
  // a wheelie bin, its feet at x, y
  function bin(c, x, y, s, lw, fill, number) {
    var edge = fill === T.ink ? T.paper : T.ink;
    oval(c, x + s * 0.34, y - s * 0.02, s * 0.14, s * 0.14, T.ink, lw * 0.6, T.paper);
    c.beginPath(); c.moveTo(x - s * 0.44, y - s * 1.12); c.lineTo(x + s * 0.44, y - s * 1.12); c.lineTo(x + s * 0.34, y); c.lineTo(x - s * 0.34, y); c.closePath();
    ink(c, lw * 2); c.stroke();
    c.fillStyle = fill; c.fill(); ink(c, lw * 0.8, edge); c.stroke();
    rrect(c, x - s * 0.54, y - s * 1.36, s * 1.08, s * 0.26, s * 0.1);
    ink(c, lw * 2); c.stroke();
    c.fillStyle = fill; c.fill(); ink(c, lw * 0.8, edge); c.stroke();
    if (number) text(c, number, x, y - s * 0.5, s * 0.44, null, { align: "center", fill: T.paper });
  }
  function road(c, x, y, w, h, s, lw) {
    c.fillStyle = shade(c); c.fillRect(x, y + h * 0.3, w, h * 0.7);
    ink(c, lw * 0.7);
    c.beginPath(); c.moveTo(x, y + h * 0.3); c.lineTo(x + w, y + h * 0.3); c.stroke();
    c.fillStyle = T.paper;
    for (var d = x - s * 0.2; d < x + w; d += s * 1.1) { rrect(c, d, y + h * 0.4, s * 0.62, s * 0.13, 0.1); c.fill(); ink(c, lw * 0.5); c.stroke(); }
  }
  function hole(c, x, y, s, lw, fill) {
    ink(c, lw * 0.7);
    c.beginPath();
    [[-1.05, -0.12, -1.35, -0.2], [1.0, 0.1, 1.3, 0.22], [-0.5, 0.36, -0.68, 0.56], [0.55, -0.34, 0.75, -0.46]].forEach(function (k) { c.moveTo(x + k[0] * s, y + k[1] * s); c.lineTo(x + k[2] * s, y + k[3] * s); });
    c.stroke();
    c.beginPath();
    for (var i = 0; i < 22; i++) {
      var a = i / 22 * Math.PI * 2, r = 1 + 0.07 * Math.sin(i * 2.7) + 0.04 * Math.cos(i * 5.1);
      c.lineTo(x + Math.cos(a) * s * r, y + Math.sin(a) * s * 0.4 * r);
    }
    c.closePath();
    c.fillStyle = fill; c.fill(); ink(c, lw * 1.1); c.stroke();
  }
  // a jumper's body, with a zigzag across it, and its sleeves
  function knit(c, cx, cy, s, lw) {
    c.beginPath();
    c.moveTo(cx - s * 0.28, cy - s * 0.72); c.quadraticCurveTo(cx, cy - s * 0.56, cx + s * 0.28, cy - s * 0.72);
    c.lineTo(cx + s * 0.62, cy - s * 0.56); c.lineTo(cx + s * 0.56, cy + s * 0.8); c.lineTo(cx - s * 0.56, cy + s * 0.8); c.lineTo(cx - s * 0.62, cy - s * 0.56);
    c.closePath();
    c.fillStyle = T.red; c.fill();
    c.save(); c.clip();
    ink(c, lw * 1.2, T.paper);
    [-0.12, 0.26].forEach(function (k) {
      c.beginPath();
      for (var z = 0; z <= 8; z++) c.lineTo(cx - s * 0.7 + z * s * 0.175, cy + s * (k + (z % 2 ? 0.13 : 0)));
      c.stroke();
    });
    ink(c, lw * 0.7, T.ink);
    c.beginPath(); c.moveTo(cx - s, cy + s * 0.64); c.lineTo(cx + s, cy + s * 0.64); c.stroke();
    c.restore();
    c.beginPath();
    c.moveTo(cx - s * 0.28, cy - s * 0.72); c.quadraticCurveTo(cx, cy - s * 0.56, cx + s * 0.28, cy - s * 0.72);
    c.lineTo(cx + s * 0.62, cy - s * 0.56); c.lineTo(cx + s * 0.56, cy + s * 0.8); c.lineTo(cx - s * 0.56, cy + s * 0.8); c.lineTo(cx - s * 0.62, cy - s * 0.56);
    c.closePath();
    ink(c, lw); c.stroke();
  }
  function sleeve(c, x0, y0, x1, y1, s, lw) {
    limb(c, [x0, y0, x1, y1], s * 0.3, T.red, lw, "butt");
    // the cuff
    var a = Math.atan2(y1 - y0, x1 - x0);
    c.save(); c.translate(x1, y1); c.rotate(a);
    rrect(c, -s * 0.08, -s * 0.18, s * 0.16, s * 0.36, s * 0.05); c.fillStyle = T.paper; c.fill(); ink(c, lw * 0.8); c.stroke();
    c.restore();
  }
  // An arm or a leg: a thick line with an ink edge. pts: two points, or three
  // for one with a bend in it.
  function limb(c, pts, w, fill, lw, cap) {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    if (pts.length > 4) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else c.lineTo(pts[2], pts[3]);
    ink(c, w + lw * 2); if (cap) c.lineCap = cap; c.stroke();
    ink(c, w, fill); if (cap) c.lineCap = cap; c.stroke();
  }
  // two furious eyebrows over two eyes, for things that shouldn't have them
  function glare(c, x, y, r, lw, calm) {
    [-1, 1].forEach(function (k) {
      oval(c, x + k * r * 0.42, y, r * 0.26, r * 0.32, T.paper, lw * 0.7);
      oval(c, x + k * r * 0.38, y + r * 0.05, r * 0.11, r * 0.13, T.ink);
    });
    if (calm) return;
    ink(c, lw * 1.3);
    c.beginPath();
    [-1, 1].forEach(function (k) { c.moveTo(x + k * r * 0.76, y - r * 0.56); c.lineTo(x + k * r * 0.14, y - r * 0.3); });
    c.stroke();
  }

  // ---------------------------------------------------------------------------
  // What the slop makes of it: the same post, as an AI would have it. The joke
  // is always the machine's (too many legs, too many suns), never the person's.
  // ---------------------------------------------------------------------------
  function sickly(c, x, y, w, h) {
    c.fillStyle = T.paper; c.fillRect(x, y, w, h);
    c.fillStyle = dots(c, T.accent, 0.9); c.fillRect(x, y, w, h);
  }
  function slopPicture(c, kind, x, y, w, h) {
    c.save();
    c.beginPath(); c.rect(x, y, w, h); c.clip();
    sickly(c, x, y, w, h);
    var cx = x + w / 2, cy = y + h / 2, s = h * 0.46, lw = Math.max(0.3, h * 0.045), i, k;
    if (kind === "dinner") {
      // the sausages have fingernails now, and there are more of them
      oval(c, cx, cy + s * 0.5, s * 1.75, s * 0.52, T.paper, lw);
      oval(c, cx, cy + s * 0.48, s * 1.35, s * 0.35, null, lw * 0.6);
      for (i = 0; i < 6; i++) {
        k = i - 2.5;
        c.save(); c.translate(cx + k * s * 0.3, cy + s * 0.5); c.rotate(k * 0.13);
        var len = s * (1.32 - Math.abs(k + 0.4) * 0.12);
        rrect(c, -s * 0.15, -len, s * 0.3, len, s * 0.15); c.fillStyle = T.red; c.fill(); ink(c, lw * 0.9); c.stroke();
        rrect(c, -s * 0.085, -len + s * 0.06, s * 0.17, s * 0.22, s * 0.08); c.fillStyle = T.paper; c.fill(); ink(c, lw * 0.5); c.stroke();
        c.beginPath(); c.moveTo(-s * 0.07, -len * 0.55); c.lineTo(s * 0.07, -len * 0.55); c.moveTo(-s * 0.06, -len * 0.48); c.lineTo(s * 0.06, -len * 0.48); c.stroke();
        c.restore();
      }
      // mash, and the peas
      c.beginPath(); c.moveTo(cx - s * 1.15, cy + s * 0.6); c.quadraticCurveTo(cx - s * 1.1, cy + s * 0.2, cx - s * 0.6, cy + s * 0.3); c.quadraticCurveTo(cx, cy + s * 0.12, cx + s * 0.6, cy + s * 0.3); c.quadraticCurveTo(cx + s * 1.1, cy + s * 0.22, cx + s * 1.15, cy + s * 0.6); c.quadraticCurveTo(cx, cy + s * 0.86, cx - s * 1.15, cy + s * 0.6); c.closePath();
      c.fillStyle = T.paper; c.fill(); ink(c, lw * 0.8); c.stroke();
      [[-0.8, 0.5], [-0.45, 0.6], [0.1, 0.56], [0.5, 0.62], [0.85, 0.48]].forEach(function (p) { oval(c, cx + p[0] * s, cy + p[1] * s, s * 0.1, s * 0.1, T.accent, lw * 0.5); });
    } else if (kind === "cat") {
      // eight legs and two tails, in a hurry
      var bx0 = cx - s * 1.1, bx1 = cx + s * 1.35, by = cy + s * 0.05;
      limb(c, [bx1 - s * 0.1, by, bx1 + s * 0.55, by - s * 0.2, bx1 + s * 0.35, by - s * 0.85], s * 0.13, T.ink, lw * 0.6);
      limb(c, [bx1 - s * 0.2, by, bx1 + s * 0.15, by - s * 0.4, bx1 - s * 0.2, by - s * 0.8], s * 0.13, T.ink, lw * 0.6);
      for (i = 0; i < 8; i++) {
        k = bx0 + s * 0.14 + i * s * 0.31;
        limb(c, [k, by + s * 0.1, k - s * 0.05, by + s * (i % 2 ? 0.7 : 0.82)], s * 0.1, T.ink, 0);
        oval(c, k - s * 0.1, by + s * (i % 2 ? 0.72 : 0.84), s * 0.12, s * 0.07, T.ink);
      }
      rrect(c, bx0, by - s * 0.3, bx1 - bx0, s * 0.62, s * 0.3); ink(c, lw); c.fillStyle = T.ink; c.fill(); c.stroke();
      var hx = bx0 - s * 0.12, hy = by - s * 0.34;
      c.beginPath();
      c.moveTo(hx - s * 0.42, hy - s * 0.12); c.lineTo(hx - s * 0.42, hy - s * 0.66); c.lineTo(hx - s * 0.12, hy - s * 0.4); c.lineTo(hx + s * 0.12, hy - s * 0.4); c.lineTo(hx + s * 0.42, hy - s * 0.66); c.lineTo(hx + s * 0.42, hy - s * 0.12); c.closePath();
      c.fill(); c.stroke();
      oval(c, hx, hy, s * 0.45, s * 0.42, T.ink);
      [-0.24, 0, 0.24].forEach(function (p) { oval(c, hx + p * s, hy - s * (p ? 0.02 : 0.14), s * 0.1, s * 0.13, T.paper); oval(c, hx + p * s, hy - s * (p ? 0 : 0.12), s * 0.035, s * 0.08, T.ink); });
      ink(c, lw * 0.6, T.paper);
      c.beginPath(); c.moveTo(hx - s * 0.08, hy + s * 0.2); c.lineTo(hx, hy + s * 0.15); c.lineTo(hx + s * 0.08, hy + s * 0.2); c.stroke();
    } else if (kind === "shed") {
      // built from a loaf
      c.fillStyle = shade(c); c.fillRect(x, y + h * 0.84, w, h * 0.16);
      ink(c, lw * 0.6); c.beginPath(); c.moveTo(x, y + h * 0.84); c.lineTo(x + w, y + h * 0.84); c.stroke();
      [[0.34, 0], [0, 1]].forEach(function (o) {
        // the slice behind (the loaf goes back a way), then the front one
        var ox = cx + o[0] * s, oy = cy - o[0] * s * 0.22;
        c.beginPath();
        c.moveTo(ox - s * 0.86, oy + s * 0.78); c.lineTo(ox - s * 0.82, oy - s * 0.12);
        c.quadraticCurveTo(ox - s * 1.3, oy - s * 0.3, ox - s * 1.02, oy - s * 0.68);
        c.quadraticCurveTo(ox, oy - s * 1.12, ox + s * 1.02, oy - s * 0.68);
        c.quadraticCurveTo(ox + s * 1.3, oy - s * 0.3, ox + s * 0.82, oy - s * 0.12);
        c.lineTo(ox + s * 0.86, oy + s * 0.78); c.closePath();
        c.fillStyle = T.paper; c.fill();
        if (!o[1]) { c.fillStyle = shade(c); c.fill(); }
        ink(c, lw * (o[1] ? 2 : 1.2)); c.stroke();
      });
      // crumb
      c.fillStyle = T.ink;
      [[-0.6, -0.45], [-0.25, -0.62], [0.35, -0.55], [0.7, -0.4], [-0.58, 0.15], [0.6, 0.05], [0.66, 0.5], [-0.62, 0.55], [0.05, -0.36]].forEach(function (p) { c.beginPath(); c.arc(cx + p[0] * s, cy + p[1] * s, s * 0.035, 0, 7); c.fill(); });
      rrect(c, cx - s * 0.28, cy + s * 0.02, s * 0.56, s * 0.75, s * 0.05); c.fillStyle = T.red; c.fill(); ink(c, lw); c.stroke();
      oval(c, cx + s * 0.15, cy + s * 0.42, s * 0.05, s * 0.05, T.paper, lw * 0.4);
      // a pat of butter for a mat
      rrect(c, cx - s * 0.36, cy + s * 0.74, s * 0.72, s * 0.13, s * 0.03); c.fillStyle = T.accent; c.fill(); ink(c, lw * 0.6); c.stroke();
    } else if (kind === "cake") {
      // she's 900, and it won't stand up
      c.save(); c.translate(cx, cy + s * 0.9); c.rotate(0.05);
      ink(c, lw);
      for (i = 0; i < 11; i++) {
        k = (i - 5) * s * 0.17;
        c.save(); c.translate(k, -s * 1.34); c.rotate((i - 5) * 0.07);
        rrect(c, -s * 0.05, -s * 0.34, s * 0.1, s * 0.4, s * 0.03); c.fillStyle = T.red; c.fill(); ink(c, lw * 0.5); c.stroke();
        oval(c, 0, -s * 0.42, s * 0.07, s * 0.11, T.accent, lw * 0.5);
        c.restore();
      }
      rrect(c, -s * 0.98, -s * 1.36, s * 1.96, s * 0.6, s * 0.1); c.fillStyle = T.paper; c.fill(); ink(c, lw); c.stroke();
      rrect(c, -s * 1.5, -s * 0.8, s * 3, s * 0.82, s * 0.12); c.fill(); c.stroke();
      // icing with a mind of its own
      [[-1.5, -0.8, 1.5], [-0.98, -1.36, 0.98]].forEach(function (t, j) {
        c.beginPath(); c.moveTo(t[0] * s, t[1] * s); c.lineTo(t[2] * s, t[1] * s); c.lineTo(t[2] * s, (t[1] + 0.12) * s);
        var n = j ? 7 : 10, wd = (t[2] - t[0]) / n;
        for (var q = 0; q < n; q++) { var qx = t[2] - (q + 1) * wd, deep = [0.34, 0.2, 0.42, 0.16, 0.3][q % 5] * (j ? 0.7 : 1); c.quadraticCurveTo((qx + wd / 2) * s, (t[1] + deep + 0.12) * s, qx * s, (t[1] + 0.12) * s); }
        c.closePath(); c.fillStyle = T.accent; c.fill(); ink(c, lw * 0.8); c.stroke();
      });
      text(c, "900", 0, -s * 0.22, s * 0.46, null, { align: "center", fill: T.red });
      c.restore();
    } else if (kind === "carrot") {
      // it's been to the gym
      ink(c, lw * 1.6); c.beginPath(); c.moveTo(cx - s * 1.5, cy - s * 0.62); c.lineTo(cx + s * 1.5, cy - s * 0.62); c.stroke();
      [-1, 1].forEach(function (d) {
        rrect(c, cx + d * s * 1.42 - s * 0.11, cy - s * 1.02, s * 0.22, s * 0.8, s * 0.06); c.fillStyle = T.ink; c.fill(); ink(c, lw * 0.6, T.paper); c.stroke();
        rrect(c, cx + d * s * 1.68 - s * 0.09, cy - s * 0.9, s * 0.18, s * 0.56, s * 0.06); c.fill(); c.stroke();
      });
      [-0.5, 0, 0.5].forEach(function (d) { oval(c, cx + d * s * 0.34, cy - s * 0.66, s * 0.13, s * 0.36, T.accent, lw * 0.7, null, d); });
      [-1, 1].forEach(function (d) {
        limb(c, [cx + d * s * 0.35, cy + s * 0.05, cx + d * s * 0.95, cy + s * 0.2, cx + d * s * 0.86, cy - s * 0.52], s * 0.2, T.red, lw);
        oval(c, cx + d * s * 0.72, cy - s * 0.02, s * 0.24, s * 0.19, T.red, lw, null, d * -0.6);
        oval(c, cx + d * s * 0.86, cy - s * 0.6, s * 0.14, s * 0.14, T.red, lw * 0.9);
      });
      c.beginPath(); c.moveTo(cx - s * 0.44, cy - s * 0.3); c.quadraticCurveTo(cx, cy - s * 0.56, cx + s * 0.44, cy - s * 0.3); c.quadraticCurveTo(cx + s * 0.42, cy + s * 0.45, cx + s * 0.02, cy + s * 1.04); c.quadraticCurveTo(cx - s * 0.42, cy + s * 0.45, cx - s * 0.44, cy - s * 0.3); c.closePath();
      c.fillStyle = T.red; c.fill(); ink(c, lw); c.stroke();
      glare(c, cx, cy - s * 0.1, s * 0.4, lw);
      ink(c, lw * 0.8);
      c.beginPath(); c.moveTo(cx - s * 0.12, cy + s * 0.18); c.quadraticCurveTo(cx, cy + s * 0.1, cx + s * 0.12, cy + s * 0.18); c.moveTo(cx - s * 0.18, cy + s * 0.42); c.lineTo(cx - s * 0.02, cy + s * 0.4); c.moveTo(cx + s * 0.02, cy + s * 0.6); c.lineTo(cx + s * 0.12, cy + s * 0.58); c.stroke();
    } else if (kind === "sunset") {
      // how many suns
      var hz = y + h * 0.68;
      [[0.62, 0, 0.62], [-0.55, 0.3, 0.38], [1.5, 0.52, 0.26]].forEach(function (p, j) {
        var sx = cx + p[0] * s, sy = hz - p[1] * s - (j ? s * 0.34 : 0), sr = p[2] * s;
        ink(c, lw * 0.9);
        c.beginPath();
        for (var a = 0; a < 16; a++) { var an = a / 16 * Math.PI * 2; if (!j && Math.sin(an) > 0.1) continue; c.moveTo(sx + Math.cos(an) * sr * 1.18, sy + Math.sin(an) * sr * 1.18); c.lineTo(sx + Math.cos(an) * sr * 1.5, sy + Math.sin(an) * sr * 1.5); }
        c.stroke();
        c.beginPath(); c.arc(sx, sy, sr, j ? 0 : Math.PI, j ? Math.PI * 2 : 0); c.closePath(); c.fillStyle = T.paper; c.fill(); ink(c, lw); c.stroke();
      });
      c.fillStyle = T.paper; c.fillRect(x, hz, w, h); c.fillStyle = shade(c); c.fillRect(x, hz, w, h);
      ink(c, lw * 0.8); c.beginPath(); c.moveTo(x, hz); c.lineTo(x + w, hz); c.stroke();
      // a lamp post in love with itself, and a car with a wheel for everyone
      ink(c, lw * 1.2);
      c.beginPath(); c.moveTo(cx - s * 1.5, y + h * 0.96); c.lineTo(cx - s * 1.5, cy - s * 0.5); c.quadraticCurveTo(cx - s * 1.5, cy - s * 0.86, cx - s * 1.12, cy - s * 0.78); c.moveTo(cx - s * 1.5, cy - s * 0.5); c.quadraticCurveTo(cx - s * 1.5, cy - s * 0.86, cx - s * 1.88, cy - s * 0.78); c.stroke();
      c.beginPath(); c.moveTo(cx - s * 0.9, y + h * 0.88); c.lineTo(cx - s * 0.86, y + h * 0.72); c.lineTo(cx - s * 0.4, y + h * 0.7); c.lineTo(cx - s * 0.16, y + h * 0.54); c.lineTo(cx + s * 0.5, y + h * 0.54); c.lineTo(cx + s * 0.74, y + h * 0.7); c.lineTo(cx + s * 1.16, y + h * 0.72); c.lineTo(cx + s * 1.2, y + h * 0.88); c.closePath();
      c.fillStyle = T.red; c.fill(); ink(c, lw * 0.9); c.stroke();
      for (i = 0; i < 6; i++) oval(c, cx - s * 0.68 + i * s * 0.33, y + h * 0.89, s * 0.13, s * 0.13, T.ink, lw * 0.6, T.paper);
    } else if (kind === "dog") {
      // a hero, and running off the picture
      c.beginPath();
      c.moveTo(cx - s * 0.5, cy - s * 0.1);
      c.quadraticCurveTo(cx + s * 0.3, cy - s * 0.3, cx + s * 0.95, cy + s * 0.05);
      c.quadraticCurveTo(cx + s * 1.1, cy + s * 0.5, cx + s * 1.7, cy + s * 0.7);
      c.quadraticCurveTo(cx + s * 1.9, cy + s * 0.96, cx + s * 1.2, cy + s * 0.92);
      c.lineTo(cx - s * 1.3, cy + s * 0.94);
      c.quadraticCurveTo(cx - s * 1.8, cy + s * 0.9, cx - s * 1.3, cy + s * 0.72);
      c.quadraticCurveTo(cx - s * 0.8, cy + s * 0.6, cx - s * 0.5, cy - s * 0.1);
      c.closePath();
      c.fillStyle = T.paper; c.fill();
      c.save(); c.clip(); c.fillStyle = shade(c); c.fillRect(cx + s * 0.55, cy - s, s * 2, s * 2); c.restore();
      ink(c, lw); c.stroke();
      oval(c, cx + s * 0.42, cy + s * 0.22, s * 0.3, s * 0.2, T.ink);
      limb(c, [cx + s * 0.9, cy + s * 0.1, cx + s * 1.4, cy - s * 0.2, cx + s * 1.25, cy - s * 0.6], s * 0.1, T.paper, lw * 0.9);
      // drips
      [[-0.35, 0.3], [0.1, 0.42], [0.8, 0.36]].forEach(function (p) { oval(c, cx + p[0] * s, cy + s * (0.62 + p[1] * 0.3), s * 0.07, s * 0.16, T.paper, lw * 0.6); });
      // the head, one eye further down than it was
      oval(c, cx - s * 0.62, cy - s * 0.24, s * 0.56, s * 0.5, T.paper, lw);
      oval(c, cx - s * 1.02, cy + s * 0.02, s * 0.17, s * 0.46, T.ink, lw * 0.6, T.paper, 0.35);
      oval(c, cx - s * 0.78, cy - s * 0.2, s * 0.08, s * 0.1, T.ink);
      oval(c, cx - s * 0.4, cy - s * 0.02, s * 0.08, s * 0.13, T.ink);
      oval(c, cx - s * 0.6, cy + s * 0.02, s * 0.11, s * 0.08, T.ink);
      oval(c, cx - s * 0.56, cy + s * 0.24, s * 0.08, s * 0.2, T.red, lw * 0.5);
      // the helmet and the medal
      c.beginPath(); c.moveTo(cx - s * 1.16, cy - s * 0.46); c.quadraticCurveTo(cx - s * 1.06, cy - s * 1.04, cx - s * 0.6, cy - s * 1.02); c.quadraticCurveTo(cx - s * 0.14, cy - s * 1.02, cx - s * 0.06, cy - s * 0.5); c.quadraticCurveTo(cx - s * 0.6, cy - s * 0.68, cx - s * 1.16, cy - s * 0.46); c.closePath();
      c.fillStyle = T.red; c.fill(); ink(c, lw); c.stroke();
      oval(c, cx - s * 0.6, cy - s * 0.8, s * 0.13, s * 0.15, T.paper, lw * 0.6);
      ink(c, lw * 1.6, T.red); c.beginPath(); c.moveTo(cx - s * 0.24, cy + s * 0.2); c.lineTo(cx - s * 0.12, cy + s * 0.42); c.lineTo(cx + s * 0.02, cy + s * 0.18); c.stroke();
      oval(c, cx - s * 0.12, cy + s * 0.52, s * 0.17, s * 0.17, T.accent, lw * 0.8);
    } else if (kind === "glove") {
      // the glove, eight fingers later
      ink(c, lw);
      c.beginPath(); c.moveTo(x, cy + s * 0.5); c.lineTo(x + w, cy + s * 0.5); c.stroke();
      for (i = x + s * 0.4; i < x + w; i += s * 0.7) { c.beginPath(); c.moveTo(i, cy - s * 0.4); c.lineTo(i, y + h); c.stroke(); }
      c.save(); c.translate(cx, cy + s * 0.42);
      for (i = 0; i < 7; i++) {
        k = i / 6 - 0.5;
        c.save(); c.translate(k * s * 1.0, -s * 0.24); c.rotate(k * 1.5);
        rrect(c, -s * 0.125, -s * (1.02 - k * k * 0.7), s * 0.25, s * 1.1, s * 0.125); c.fillStyle = T.red; c.fill(); ink(c, lw); c.stroke();
        c.restore();
      }
      c.save(); c.translate(-s * 0.5, s * 0.12); c.rotate(-1.25); rrect(c, -s * 0.15, -s * 0.72, s * 0.3, s * 0.8, s * 0.15); c.fillStyle = T.red; c.fill(); ink(c, lw); c.stroke(); c.restore();
      c.beginPath(); c.moveTo(-s * 0.62, -s * 0.26); c.quadraticCurveTo(0, -s * 0.42, s * 0.62, -s * 0.26); c.quadraticCurveTo(s * 0.66, s * 0.3, s * 0.36, s * 0.5); c.lineTo(-s * 0.36, s * 0.5); c.quadraticCurveTo(-s * 0.66, s * 0.3, -s * 0.62, -s * 0.26); c.closePath();
      c.fillStyle = T.red; c.fill();
      ink(c, lw); c.beginPath(); c.moveTo(s * 0.6, -s * 0.2); c.quadraticCurveTo(s * 0.66, s * 0.3, s * 0.36, s * 0.5); c.moveTo(-s * 0.36, s * 0.5); c.quadraticCurveTo(-s * 0.52, s * 0.4, -s * 0.58, s * 0.2); c.stroke();
      rrect(c, -s * 0.44, s * 0.34, s * 0.88, s * 0.24, s * 0.06); c.fillStyle = T.paper; c.fill(); c.stroke();
      c.restore();
    } else if (kind === "moon") {
      // closer than advised
      c.fillStyle = T.ink; c.fillRect(x, y, w, h);
      c.fillStyle = dots(c, T.accent, 1.1); c.fillRect(x, y, w, h);
      [[-1.55, -0.55], [1.6, 0.35], [1.35, -0.75], [-1.35, 0.6]].forEach(function (p) { text(c, "+", cx + p[0] * s, cy + p[1] * s, s * 0.5, null, { align: "center", fill: T.paper }); });
      c.translate(0, s * 0.2);
      var face = new Path2D(); face.arc(cx, cy + s * 0.2, s * 1.02, 0, Math.PI * 2);
      c.fillStyle = T.paper; c.fill(face);
      crescent(c, face, cx, cy + s * 0.2, s * 1.02, s * 1.02);
      ink(c, lw); c.stroke(face);
      oval(c, cx - s * 0.72, cy + s * 0.36, s * 0.14, s * 0.1, null, lw * 0.7);
      oval(c, cx + s * 0.62, cy + s * 0.56, s * 0.2, s * 0.13, null, lw * 0.7);
      glare(c, cx, cy - s * 0.02, s * 0.72, lw, true);
      // a full set of teeth, and then some
      c.beginPath(); c.moveTo(cx - s * 0.5, cy + s * 0.4); c.quadraticCurveTo(cx, cy + s * 0.56, cx + s * 0.5, cy + s * 0.4); c.quadraticCurveTo(cx + s * 0.4, cy + s * 0.9, cx, cy + s * 0.92); c.quadraticCurveTo(cx - s * 0.4, cy + s * 0.9, cx - s * 0.5, cy + s * 0.4); c.closePath();
      c.fillStyle = T.paper; c.fill(); ink(c, lw * 0.9); c.stroke();
      c.save(); c.clip(); ink(c, lw * 0.5); c.beginPath();
      for (i = -5; i <= 5; i++) { c.moveTo(cx + i * s * 0.1, cy + s * 0.3); c.lineTo(cx + i * s * 0.1, cy + s); }
      c.moveTo(cx - s * 0.6, cy + s * 0.68); c.lineTo(cx + s * 0.6, cy + s * 0.68); c.stroke(); c.restore();
      // a party hat
      c.save(); c.translate(cx + s * 0.42, cy - s * 0.56); c.rotate(0.42);
      c.beginPath(); c.moveTo(-s * 0.3, s * 0.06); c.lineTo(0, -s * 0.46); c.lineTo(s * 0.3, s * 0.06); c.quadraticCurveTo(0, s * 0.16, -s * 0.3, s * 0.06); c.closePath(); c.fillStyle = T.red; c.fill(); ink(c, lw * 0.9); c.stroke();
      oval(c, 0, -s * 0.46, s * 0.09, s * 0.09, T.accent, lw * 0.6);
      c.restore();
    } else if (kind === "sofa") {
      // an armchair, technically
      c.fillStyle = shade(c); c.fillRect(x, y + h * 0.84, w, h * 0.16);
      ink(c, lw * 0.6); c.beginPath(); c.moveTo(x, y + h * 0.84); c.lineTo(x + w, y + h * 0.84); c.stroke();
      sofa(c, cx, cy, s, lw);
      glare(c, cx, cy - s * 0.3, s * 0.72, lw, true);
      ink(c, lw); c.beginPath(); c.moveTo(cx - s * 0.2, cy + s * 0.02); c.quadraticCurveTo(cx, cy + s * 0.16, cx + s * 0.2, cy + s * 0.02); c.stroke();
      [-1, 1].forEach(function (d) {
        limb(c, [cx + d * s * 1.14, cy + s * 0.25, cx + d * s * 1.95, cy + s * 0.3, cx + d * s * 1.62, cy - s * 0.34], s * 0.24, T.paper, lw);
        c.save(); c.translate(cx + d * s * 1.55, cy - s * 0.5); c.scale(d, 1);
        item(c, "hand", 0, 0, s * 0.56, 0.12);
        c.restore();
      });
    } else if (kind === "bins") {
      // they said it wouldn't last
      c.fillStyle = shade(c); c.fillRect(x, y + h * 0.84, w, h * 0.16);
      ink(c, lw * 0.6); c.beginPath(); c.moveTo(x, y + h * 0.84); c.lineTo(x + w, y + h * 0.84); c.stroke();
      bin(c, cx - s * 0.72, cy + s * 0.76, s * 0.98, lw, T.ink);
      bin(c, cx + s * 0.72, cy + s * 0.76, s * 0.98, lw, T.red);
      glare(c, cx - s * 0.68, cy + s * 0.02, s * 0.5, lw, true);
      glare(c, cx + s * 0.68, cy + s * 0.02, s * 0.5, lw, true);
      ink(c, lw * 0.9, T.paper); c.beginPath(); c.moveTo(cx - s * 0.84, cy + s * 0.32); c.quadraticCurveTo(cx - s * 0.68, cy + s * 0.44, cx - s * 0.52, cy + s * 0.32); c.moveTo(cx + s * 0.52, cy + s * 0.32); c.quadraticCurveTo(cx + s * 0.68, cy + s * 0.44, cx + s * 0.84, cy + s * 0.32); c.stroke();
      // hands held, a bow tie, a veil
      limb(c, [cx - s * 0.32, cy + s * 0.3, cx, cy + s * 0.62, cx + s * 0.32, cy + s * 0.3], s * 0.11, T.paper, lw * 0.8);
      oval(c, cx, cy + s * 0.46, s * 0.13, s * 0.12, T.paper, lw * 0.8);
      c.beginPath(); c.moveTo(cx - s * 0.7, cy + s * 0.56); c.lineTo(cx - s * 0.94, cy + s * 0.44); c.lineTo(cx - s * 0.94, cy + s * 0.68); c.lineTo(cx - s * 0.7, cy + s * 0.56); c.lineTo(cx - s * 0.46, cy + s * 0.44); c.lineTo(cx - s * 0.46, cy + s * 0.68); c.closePath(); c.fillStyle = T.red; c.fill(); ink(c, lw * 0.6, T.paper); c.stroke();
      c.beginPath(); c.moveTo(cx + s * 0.16, cy - s * 0.5); c.quadraticCurveTo(cx + s * 0.7, cy - s * 1.0, cx + s * 1.26, cy - s * 0.5); c.quadraticCurveTo(cx + s * 1.5, cy + s * 0.1, cx + s * 1.42, cy + s * 0.7); c.quadraticCurveTo(cx + s * 1.26, cy + s * 0.2, cx + s * 1.1, cy - s * 0.34); c.closePath(); c.fillStyle = T.paper; c.fill(); ink(c, lw * 0.8); c.stroke();
      heart(c, cx, cy - s * 0.42, s * 0.24, T.red);
      heart(c, cx - s * 0.2, cy - s * 0.8, s * 0.13, T.red);
    } else if (kind === "pothole") {
      // nature is healing
      road(c, x, y, w, h, s, lw);
      hole(c, cx - s * 0.05, cy + s * 0.56, s * 1.1, lw, T.accent);
      c.save(); c.beginPath(); c.rect(x, y, w, h * 0.5 + s * 0.6); c.clip();
      c.translate(cx - s * 0.05, cy + s * 0.14); c.rotate(-0.1);
      var fish = new Path2D(), back = new Path2D();
      // up out of the hole, over, and a beak on the end
      fish.moveTo(-s * 0.7, s * 0.8);
      fish.quadraticCurveTo(-s * 0.8, -s * 0.42, s * 0.08, -s * 0.6);
      fish.lineTo(s * 0.0, -s * 0.92); fish.quadraticCurveTo(s * 0.36, -s * 0.88, s * 0.42, -s * 0.58);
      fish.quadraticCurveTo(s * 0.86, -s * 0.5, s * 0.98, -s * 0.18);
      fish.quadraticCurveTo(s * 1.4, -s * 0.12, s * 1.38, s * 0.04);
      fish.quadraticCurveTo(s * 1.1, s * 0.18, s * 0.82, s * 0.14);
      fish.quadraticCurveTo(s * 0.2, s * 0.1, -s * 0.06, s * 0.8);
      fish.closePath();
      c.fillStyle = T.paper; c.fill(fish);
      c.save(); c.clip(fish);
      back.moveTo(-s, s * 0.8); back.quadraticCurveTo(-s * 0.52, -s * 0.2, s * 0.3, -s * 0.28); back.quadraticCurveTo(s * 0.8, -s * 0.26, s * 1.0, -s * 0.16); back.lineTo(s, -s * 1.2); back.lineTo(-s, -s * 1.2); back.closePath();
      c.fillStyle = T.ink; c.fill(back); c.restore();
      ink(c, lw); c.stroke(fish);
      c.beginPath(); c.moveTo(s * 0.44, s * 0.06); c.quadraticCurveTo(s * 0.56, s * 0.42, s * 0.34, s * 0.56); c.quadraticCurveTo(s * 0.14, s * 0.38, s * 0.16, s * 0.14); c.closePath(); c.fillStyle = T.ink; c.fill(); ink(c, lw * 0.5, T.paper); c.stroke();
      oval(c, s * 0.78, -s * 0.08, s * 0.08, s * 0.1, T.paper, lw * 0.5); oval(c, s * 0.79, -s * 0.07, s * 0.035, s * 0.05, T.ink);
      ink(c, lw * 0.7); c.beginPath(); c.moveTo(s * 1.3, s * 0.02); c.quadraticCurveTo(s * 1.04, s * 0.1, s * 0.9, s * 0.02); c.stroke();
      c.restore();
      // the splash
      [[-1.05, 0.2, 0.1], [-0.85, -0.12, 0.07], [0.5, 0.36, 0.09], [0.72, 0.14, 0.06], [-1.25, -0.05, 0.05]].forEach(function (p) { oval(c, cx + p[0] * s, cy + p[1] * s, p[2] * s, p[2] * s * 1.2, T.accent, lw * 0.5); });
      // the cone's staying where it is
      c.beginPath(); c.moveTo(cx + s * 1.5, cy + s * 0.72); c.lineTo(cx + s * 1.68, cy - s * 0.02); c.lineTo(cx + s * 1.76, cy - s * 0.02); c.lineTo(cx + s * 1.94, cy + s * 0.72); c.closePath(); c.fillStyle = T.red; c.fill(); ink(c, lw * 0.8); c.stroke();
    } else if (kind === "jumper") {
      // one for every arm
      [[-0.5, -0.4, -1.25, 0.42], [0.5, -0.4, 1.25, 0.42], [-0.5, -0.2, -1.5, -0.42], [0.5, -0.2, 1.5, -0.42], [0.3, 0.6, 1.02, 0.94]].forEach(function (p) { sleeve(c, cx + p[0] * s, cy + p[1] * s, cx + p[2] * s, cy + p[3] * s, s * 0.95, lw); });
      knit(c, cx, cy, s, lw);
      // two necks
      [-0.26, 0.26].forEach(function (p) { oval(c, cx + p * s, cy - s * 0.68, s * 0.24, s * 0.11, T.paper, lw * 1.1); oval(c, cx + p * s, cy - s * 0.68, s * 0.15, s * 0.055, T.ink); });
    } else {
      // forty years at the bottom of the sea, for this
      c.fillStyle = shade(c); c.fillRect(x, y + h * 0.42, w, h * 0.2);
      ink(c, lw * 0.7); c.beginPath();
      for (i = x; i < x + w; i += s * 0.5) { c.moveTo(i, y + h * 0.42); c.quadraticCurveTo(i + s * 0.12, y + h * 0.36, i + s * 0.25, y + h * 0.42); }
      c.stroke();
      oval(c, x + w - s * 0.55, y + s * 0.42, s * 0.28, s * 0.28, T.paper, lw * 0.8);
      c.translate(-s * 0.12, s * 0.16);
      // the deckchair, side on
      ink(c, lw * 1.5); c.beginPath(); c.moveTo(cx - s * 1.3, cy + s * 0.98); c.lineTo(cx + s * 0.95, cy - s * 0.6); c.moveTo(cx + s * 0.9, cy + s * 0.98); c.lineTo(cx - s * 0.95, cy + s * 0.3); c.stroke();
      c.beginPath(); c.moveTo(cx + s * 0.95, cy - s * 0.62); c.quadraticCurveTo(cx + s * 0.3, cy + s * 0.72, cx - s * 1.0, cy + s * 0.36); ink(c, s * 0.2); c.stroke(); ink(c, s * 0.12, T.paper); c.stroke();
      // the prawn: tail, segments, head
      [[-1.42, 0.02, -0.5], [-1.4, 0.2, 0.1], [-1.3, 0.34, 0.6]].forEach(function (p) { oval(c, cx + p[0] * s, cy + p[1] * s, s * 0.24, s * 0.1, T.red, lw * 0.8, null, p[2]); });
      for (i = 0; i < 6; i++) {
        k = i / 5;
        var px = cx + s * (-1.1 + k * 1.55), py = cy + s * (0.16 + Math.sin(k * Math.PI) * 0.12 - k * k * 0.72), pr = s * (0.2 + k * 0.15);
        ink(c, lw * 0.8); c.beginPath(); c.moveTo(px - s * 0.02, py - pr * 0.7); c.lineTo(px - s * 0.12, py - pr - s * 0.16); c.stroke();
        oval(c, px, py, pr, pr * 0.98, T.red, lw * 0.9);
      }
      oval(c, cx + s * 0.72, cy - s * 0.62, s * 0.42, s * 0.34, T.red, lw, null, -0.6);
      ink(c, lw * 0.7);
      c.beginPath(); c.moveTo(cx + s * 0.98, cy - s * 0.84); c.quadraticCurveTo(cx + s * 1.5, cy - s * 1.2, cx + s * 1.9, cy - s * 0.5); c.moveTo(cx + s * 1.02, cy - s * 0.76); c.quadraticCurveTo(cx + s * 1.5, cy - s * 0.8, cx + s * 1.62, cy - s * 0.1); c.stroke();
      // sunglasses, and a drink
      c.save(); c.translate(cx + s * 0.68, cy - s * 0.7); c.rotate(-0.35);
      rrect(c, -s * 0.3, -s * 0.1, s * 0.26, s * 0.2, s * 0.06); c.fillStyle = T.ink; c.fill(); rrect(c, s * 0.02, -s * 0.1, s * 0.26, s * 0.2, s * 0.06); c.fill(); ink(c, lw * 0.9); c.beginPath(); c.moveTo(-s * 0.3, -s * 0.06); c.lineTo(s * 0.28, -s * 0.06); c.stroke();
      c.restore();
      limb(c, [cx + s * 0.2, cy - s * 0.3, cx - s * 0.05, cy - s * 0.66, cx - s * 0.3, cy - s * 0.52], s * 0.07, T.red, lw * 0.7);
      c.beginPath(); c.moveTo(cx - s * 0.52, cy - s * 0.86); c.lineTo(cx - s * 0.16, cy - s * 0.86); c.lineTo(cx - s * 0.24, cy - s * 0.42); c.lineTo(cx - s * 0.44, cy - s * 0.42); c.closePath(); c.fillStyle = T.paper; c.fill();
      c.save(); c.clip(); c.fillStyle = T.accent; c.fillRect(cx - s * 0.6, cy - s * 0.72, s * 0.5, s * 0.4); c.restore(); ink(c, lw * 0.8); c.stroke();
      ink(c, lw * 0.9, T.red); c.beginPath(); c.moveTo(cx - s * 0.36, cy - s * 0.6); c.lineTo(cx - s * 0.2, cy - s * 1.04); c.stroke();
    }
    c.restore();
  }

  function catShape(c, cx, cy, s, lw, fill) {
    c.beginPath();
    c.moveTo(cx - s * 0.5, cy + s * 0.85);
    c.quadraticCurveTo(cx - s * 0.65, cy - s * 0.1, cx - s * 0.32, cy - s * 0.2);
    c.lineTo(cx - s * 0.42, cy - s * 0.8);
    c.lineTo(cx - s * 0.12, cy - s * 0.58);
    c.lineTo(cx + s * 0.1, cy - s * 0.58);
    c.lineTo(cx + s * 0.36, cy - s * 0.8);
    c.lineTo(cx + s * 0.3, cy - s * 0.2);
    c.quadraticCurveTo(cx + s * 0.62, cy, cx + s * 0.5, cy + s * 0.85);
    c.closePath();
    c.fillStyle = fill; c.fill();
    ink(c, lw * 0.8, T.paper);
    if (fill === T.ink) c.stroke();
  }
  function ground(c, x, y, w, h, lw) {
    c.fillStyle = shade(c);
    c.fillRect(x, y + h * 0.78, w, h * 0.22);
    ink(c, lw * 0.6);
    c.beginPath(); c.moveTo(x, y + h * 0.78); c.lineTo(x + w, y + h * 0.78); c.stroke();
  }

  // ---------------------------------------------------------------------------
  // A post in the feed. p: { type: real | slop | fact, kind, item, name, look,
  // caption, trending, slopped }. The card's top left is 0,0; w by h.
  // Likes are drawn live by the game, top right, so they can count up.
  // ---------------------------------------------------------------------------
  // Where everything on a card goes. Its print is never under 12px, so on a
  // phone the rows it's in are a bit deeper and the picture has the rest.
  function parts(w, h) {
    var pad = 1.4, name = Math.max(2.9, SMALL), cap = Math.max(2.75, SMALL), ar = Math.max(2.5, name * 0.8);
    var top = pad + ar * 2 + 0.8, foot = cap + 1.8;
    return { pad: pad, name: name, cap: cap, ar: ar, x: pad, y: top, w: w - pad * 2, h: h - top - foot, capY: h - foot / 2 };
  }
  function card(c, p, w, h) {
    if (p.type === "fact") { factCard(c, w, h); return; }
    var g = parts(w, h), pad = g.pad, ar = g.ar;
    var sloppy = p.type === "slop" || p.slopped;
    rrect(c, 0, 0, w, h, 1.6);
    c.fillStyle = T.paper;
    c.fill();
    if (sloppy) {
      // slop gets a slime border, so the feed turns green as it goes
      ink(c, 1.1, T.accent);
      rrect(c, 0.55, 0.55, w - 1.1, h - 1.1, 1.2);
      c.stroke();
    }
    // the poster
    var ax = pad + ar, ay = pad + ar;
    if (p.type === "slop") {
      oval(c, ax, ay, ar, ar, T.accent, 0.4);
      item(c, "smiley", ax, ay + 0.2, ar * 0.72);
    } else {
      head(c, ax, ay, ar, { mood: p.slopped ? "cross" : "calm", gaze: p.slopped ? -0.8 : 0, look: p.look, lw: 0.34 });
    }
    text(c, p.name, ax + ar + 1.2, ay + 0.15, g.name, w - (ax + ar + 1.2) - g.name * 3.4, { fill: T.ink });

    // the picture
    if (p.type === "slop") {
      // slop that was slop already: a sickly green glow, the thing in the middle
      c.save();
      c.beginPath(); c.rect(g.x, g.y, g.w, g.h); c.clip();
      c.fillStyle = dots(c, T.accent, 0.9); c.fillRect(g.x, g.y, g.w, g.h);
      c.fillStyle = T.paper;
      c.beginPath(); c.ellipse(g.x + g.w / 2, g.y + g.h / 2, g.h * 0.75, g.h * 0.5, 0, 0, Math.PI * 2); c.fill();
      ink(c, 0.25, T.accent);
      for (var i = 1; i <= 3; i++) { c.beginPath(); c.ellipse(g.x + g.w / 2, g.y + g.h / 2, g.h * (0.75 + i * 0.35), g.h * (0.5 + i * 0.22), 0, 0, Math.PI * 2); c.stroke(); }
      c.restore();
      item(c, p.item, g.x + g.w / 2, g.y + g.h / 2 + g.h * 0.06, g.h * 0.42);
    } else if (p.slopped) {
      slopPicture(c, p.kind, g.x, g.y, g.w, g.h);
      drips(c, g.x, g.y, g.w, g.h);
    } else {
      picture(c, p.kind, g.x, g.y, g.w, g.h);
    }
    ink(c, 0.35);
    c.strokeRect(g.x, g.y, g.w, g.h);
    if (p.trending && !p.slopped) {
      // a red tag across the picture's corner
      var ts = Math.max(2.7, SMALL), tw = measure(c, "Trending", ts) + ts * 0.7, th = ts * 1.4;
      c.save();
      c.translate(g.x + g.w - 0.6, g.y + 0.6);
      rrect(c, -tw, 0, tw, th, 0.5);
      c.fillStyle = T.red; c.fill(); ink(c, 0.35); c.stroke();
      text(c, "Trending", -tw / 2, th * 0.53, ts, null, { align: "center", fill: T.paper });
      c.restore();
    }
    // the caption
    text(c, p.slopped ? p.slopCaption : p.caption, pad, g.capY, g.cap, w - pad * 2, { fill: T.ink });
    rrect(c, 0, 0, w, h, 1.6);
    ink(c, 0.45);
    c.stroke();
  }

  // What's left of the splash once it's run off: slime along the top of the
  // picture and down its sides, so a slopped post is green from across the room
  function drips(c, x, y, w, h) {
    c.save();
    c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.beginPath();
    c.moveTo(x - 1, y - 1);
    c.lineTo(x - 1, y + h * 0.42);
    var ds = [[0.03, 0.5], [0.07, 0.13], [0.115, 0.3], [0.16, 0.07], [0.24, 0.08], [0.275, 0.15], [0.31, 0.045], [0.5, 0.05], [0.7, 0.045], [0.735, 0.13], [0.77, 0.06], [0.85, 0.08], [0.895, 0.34], [0.94, 0.12], [0.985, 0.56]];
    ds.forEach(function (d, i) {
      var px = x + d[0] * w, py = y + d[1] * h, prev = i ? x + ds[i - 1][0] * w : x - 1;
      c.quadraticCurveTo((prev + px) / 2, py, px, py);
    });
    c.lineTo(x + w + 1, y + h * 0.36);
    c.lineTo(x + w + 1, y - 1);
    c.closePath();
    c.fillStyle = T.accent; c.fill();
    ink(c, 0.4); c.stroke();
    c.restore();
  }

  // The splash as it lands: goo over the whole picture, dripping down, with the
  // thing it was carrying stuck in it. The game slides it off to show what's
  // underneath now. Drawn in a box w by h, its middle at the box's middle.
  function splat(c, w, h, kind) {
    var cx = w / 2, cy = h * 0.42, rx = Math.min(w * 0.34, h * 1.02), ry = h * 0.36;
    // the splat and its drips, wound the same way so they fill as one shape
    var blobPath = new Path2D(), runs = new Path2D(), goo = new Path2D();
    var n = 26;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      var k = 1 + 0.18 * Math.sin(a * 4 + 1) + 0.09 * Math.cos(a * 7);
      var px = cx + Math.cos(a) * rx * k, py = cy + Math.sin(a) * ry * k;
      if (!i) blobPath.moveTo(px, py); else blobPath.lineTo(px, py);
    }
    blobPath.closePath();
    // drips running off the bottom
    [-0.62, -0.2, 0.2, 0.55].forEach(function (d, j) {
      var dx = cx + d * rx, top = cy + ry * 0.5, len = h * (0.24 + (j % 3) * 0.1);
      runs.moveTo(dx + 1, top);
      runs.lineTo(dx + 0.9, top + len);
      runs.arc(dx, top + len, 0.95, 0, Math.PI, false);
      runs.lineTo(dx - 1, top);
      runs.closePath();
    });
    goo.addPath(blobPath);
    goo.addPath(runs);
    c.fillStyle = T.accent;
    c.fill(goo, "nonzero");
    c.save(); c.clip(goo, "nonzero"); c.fillStyle = shade(c);
    c.beginPath(); c.ellipse(cx + rx * 0.5, cy + ry * 0.5, rx * 0.8, ry * 0.9, 0, 0, Math.PI * 2); c.fill(); c.restore();
    // the outline goes round the outside of the lot: the splat's edge where
    // there are no drips, and the drips' edges outside the splat
    ink(c, 0.45);
    function outsideOf(path) {
      var o = new Path2D();
      o.rect(-4, -4, w + 8, h + 8);
      o.addPath(path);
      return o;
    }
    c.save(); c.clip(outsideOf(runs), "evenodd"); c.stroke(blobPath); c.restore();
    c.save(); c.clip(outsideOf(blobPath), "evenodd"); c.stroke(runs); c.restore();
    item(c, kind, cx, cy + h * 0.02, h * 0.34, -0.12);
  }

  // A fact check: it bounces slop straight back. Context added. Read by nobody.
  function factCard(c, w, h) {
    rrect(c, 0, 0, w, h, 1.6);
    c.fillStyle = T.paper; c.fill();
    ink(c, 0.45); c.stroke();
    var g = parts(w, h), pad = 1.6;
    // a magnifying glass
    oval(c, pad + 2, pad + 2.2, 1.6, 1.6, null, 0.55);
    ink(c, 0.7); c.beginPath(); c.moveTo(pad + 3.1, pad + 3.3); c.lineTo(pad + 4.5, pad + 4.7); c.stroke();
    text(c, "Fact check", pad + 6, pad + 2.6, g.name, w - pad * 2 - 6, { fill: T.ink });
    // the stamp
    var sh = Math.max(6.8, Math.min(9, h * 0.25)), size = sh * 0.54, sw = Math.min(w - 6, measure(c, "Context added", size) + sh * 0.9);
    c.save();
    c.translate(w / 2, h * 0.46);
    c.rotate(-0.06);
    c.strokeStyle = T.red;
    c.lineWidth = 0.55;
    c.strokeRect(-sw / 2, -sh / 2, sw, sh);
    c.strokeRect(-sw / 2 + 0.9, -sh / 2 + 0.9, sw - 1.8, sh - 1.8);
    text(c, "Context added", 0, 0.25, size, sw - 3, { align: "center", fill: T.red });
    c.restore();
    // the context, which nobody reads
    c.fillStyle = shade(c);
    for (var i = 0; i < 2; i++) c.fillRect(pad, h * 0.46 + sh * 0.5 + 1.8 + i * 2.1, (w - pad * 2) * (i ? 0.62 : 0.94), 1.2);
    text(c, "Read by 0 people", pad, g.capY, g.cap * 0.9, w - pad * 2, { fill: T.ink });
  }

  // A heart, for likes
  function heart(c, x, y, s, fill) {
    c.beginPath();
    c.moveTo(x, y + s * 0.85);
    c.bezierCurveTo(x - s * 1.3, y - s * 0.05, x - s * 0.6, y - s * 0.95, x, y - s * 0.3);
    c.bezierCurveTo(x + s * 0.6, y - s * 0.95, x + s * 1.3, y - s * 0.05, x, y + s * 0.85);
    c.closePath();
    c.fillStyle = fill || T.red;
    c.fill();
    ink(c, Math.max(0.25, s * 0.22));
    c.stroke();
  }

  // ---------------------------------------------------------------------------
  // The cannon: a barrel on a carriage with one big wheel showing.
  // x, y: the pivot. angle: radians up from flat. o: { recoil, swell, load, jam }
  // ---------------------------------------------------------------------------
  var BARREL = 15;    // pivot to muzzle
  function cannon(c, x, y, angle, o) {
    o = o || {};
    var lw = 0.75;
    // the carriage: a trail down to the floor behind
    c.beginPath();
    c.moveTo(x + 3, y - 1);
    c.lineTo(x - 2.5, y - 2.4);
    c.lineTo(x - 10.5, y + 6.4);
    c.lineTo(x - 6.5, y + 6.6);
    c.lineTo(x + 4, y + 3.6);
    c.closePath();
    c.fillStyle = T.ink; c.fill(); ink(c, lw, T.paper); c.stroke();

    // the barrel
    c.save();
    c.translate(x, y);
    c.rotate(-angle);
    c.translate(-(o.recoil || 0), 0);
    var sw = 1 + (o.swell || 0) * 0.16;
    c.scale(1, sw);
    var b = new Path2D();
    b.moveTo(-3, -3.4);
    b.lineTo(BARREL - 2, -2.8);
    b.lineTo(BARREL - 2, -3.7);
    b.lineTo(BARREL, -3.7);
    b.lineTo(BARREL, 3.7);
    b.lineTo(BARREL - 2, 3.7);
    b.lineTo(BARREL - 2, 2.8);
    b.lineTo(-3, 3.4);
    b.arc(-3, 0, 3.4, Math.PI / 2, Math.PI * 1.5);
    b.closePath();
    c.fillStyle = T.ink;
    c.fill(b);
    // a shine along the top, in paper halftone
    c.save(); c.clip(b);
    c.fillStyle = dots(c, T.paper);
    c.fillRect(-6, -3.8, BARREL + 8, 2.2);
    c.fillStyle = T.red;
    c.fillRect(3.4, -4, 1.8, 8);
    c.restore();
    ink(c, lw, T.paper);
    c.stroke(b);
    // the mouth: slop waiting, if it's loaded
    oval(c, BARREL + 0.2, 0, 0.9, 3.2, o.load ? T.accent : T.ink, lw * 0.8, o.load ? T.ink : T.paper);
    c.restore();

    // the wheel
    var wx = x - 0.5, wy = y + 1.8, wr = 5;
    oval(c, wx, wy, wr, wr, T.ink, lw, T.paper);
    oval(c, wx, wy, wr - 0.8, wr - 0.8, null, 1.1, T.paper);
    ink(c, 0.55, T.paper);
    c.beginPath();
    for (var s = 0; s < 8; s++) {
      var a = s * Math.PI / 4 + 0.2;
      c.moveTo(wx + Math.cos(a) * 1.2, wy + Math.sin(a) * 1.2);
      c.lineTo(wx + Math.cos(a) * (wr - 1), wy + Math.sin(a) * (wr - 1));
    }
    c.stroke();
    oval(c, wx, wy, 1.4, 1.4, T.red, 0.5, T.paper);

    if (o.jam) {
      // a fact check came back: the cannon's wearing it
      c.save();
      c.translate(x, y);
      c.rotate(-angle);
      c.beginPath();
      c.moveTo(0, -4.4);
      c.quadraticCurveTo(6, -6.4, 12, -4.2);
      c.quadraticCurveTo(13, 0, 11, 4.6);
      c.quadraticCurveTo(10.4, 7.4, 9.6, 4.6);
      c.quadraticCurveTo(5, 5.4, 3, 4.4);
      c.quadraticCurveTo(2.2, 7.8, 1.4, 4.4);
      c.quadraticCurveTo(-1.4, 0, 0, -4.4);
      c.closePath();
      c.fillStyle = T.accent; c.fill(); ink(c, lw); c.stroke();
      c.restore();
    }
  }

  // The vat the slop comes out of
  function vat(c, x, y, w, h) {
    var lw = 0.8;
    // legs
    ink(c, 1.4, T.paper);
    c.beginPath(); c.moveTo(x + w * 0.2, y + h); c.lineTo(x + w * 0.2, y + h - 4); c.moveTo(x + w * 0.8, y + h); c.lineTo(x + w * 0.8, y + h - 4); c.stroke();
    var body = new Path2D();
    body.moveTo(x, y + 2);
    body.lineTo(x, y + h - 6);
    body.ellipse(x + w / 2, y + h - 6, w / 2, 2.4, 0, Math.PI, 0, true);
    body.lineTo(x + w, y + 2);
    body.closePath();
    c.fillStyle = T.ink;
    c.fill(body);
    c.save(); c.clip(body);
    c.fillStyle = dots(c, T.paper);
    c.fillRect(x, y, w * 0.18, h);
    c.restore();
    ink(c, lw, T.paper);
    c.stroke(body);
    // bands
    ink(c, 0.6, T.paper);
    [0.3, 0.75].forEach(function (k) {
      c.beginPath(); c.ellipse(x + w / 2, y + 2 + (h - 8) * k, w / 2, 1.6, 0, 0, Math.PI); c.stroke();
    });
    // the label
    c.save();
    c.translate(x + w / 2, y + 10.5);
    c.rotate(-0.05);
    rrect(c, -w * 0.36, -3.4, w * 0.72, 6.8, 0.6);
    c.fillStyle = T.paper; c.fill(); ink(c, 0.5); c.stroke();
    text(c, "Slop", 0, 0.35, 5, w * 0.62, { align: "center", fill: T.red });
    c.restore();
    // the top, overflowing
    oval(c, x + w / 2, y + 2, w / 2, 2.4, T.accent, lw);
    c.beginPath();
    c.moveTo(x - 0.6, y + 2);
    c.quadraticCurveTo(x - 1.4, y + 6, x - 0.2, y + 9);
    c.quadraticCurveTo(x + 1, y + 10.4, x + 1.4, y + 4.2);
    c.quadraticCurveTo(x + w * 0.4, y + 5.4, x + w * 0.62, y + 4.2);
    c.quadraticCurveTo(x + w * 0.72, y + 8.6, x + w * 0.8, y + 4);
    c.quadraticCurveTo(x + w + 0.8, y + 3.6, x + w + 0.6, y + 2);
    c.closePath();
    c.fillStyle = T.accent; c.fill(); ink(c, lw * 0.8); c.stroke();
  }

  // Somebody's thumb, flicking the feed on: the back of it, from the right of
  // the phone, as big as the phone is. The middle of its pad is at x, y.
  function thumb(c, x, y, size) {
    var lw = 0.9, k = size || 1;
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.rotate(-0.72);
    var body = new Path2D();
    body.moveTo(-6.4, 2);
    body.quadraticCurveTo(-7, -7.6, 0, -7.8);
    body.quadraticCurveTo(7, -7.6, 6.6, 2);
    body.quadraticCurveTo(6.2, 9, 7.4, 16);
    body.quadraticCurveTo(9.6, 30, 12, 60);
    body.lineTo(-11, 60);
    body.quadraticCurveTo(-9.4, 30, -7.2, 16);
    body.quadraticCurveTo(-6, 9, -6.4, 2);
    body.closePath();
    c.fillStyle = T.paper; c.fill(body);
    c.save(); c.clip(body);
    c.fillStyle = shade(c);
    c.beginPath(); c.moveTo(3, -9); c.quadraticCurveTo(5.4, 6, 4.4, 14); c.quadraticCurveTo(5.4, 32, 7, 62); c.lineTo(16, 62); c.lineTo(16, -9); c.closePath(); c.fill();
    c.restore();
    ink(c, lw * 1.7); c.stroke(body);
    ink(c, lw * 0.4, T.paper); c.stroke(body);
    ink(c, lw); c.stroke(body);
    // the nail, bitten
    c.beginPath();
    c.moveTo(-3.7, 1.6); c.quadraticCurveTo(-4.2, -4.8, -2.4, -5.2); c.quadraticCurveTo(-1.2, -4.6, 0, -5.4); c.quadraticCurveTo(1.2, -4.6, 2.4, -5.2); c.quadraticCurveTo(4.2, -4.8, 3.7, 1.6);
    c.quadraticCurveTo(0, 3.8, -3.7, 1.6);
    c.closePath();
    c.fillStyle = T.paper; c.fill(); ink(c, 0.6); c.stroke();
    // the knuckle
    ink(c, 0.6);
    c.beginPath();
    c.moveTo(-4, 12); c.quadraticCurveTo(0, 13.6, 4, 12);
    c.moveTo(-3.2, 14.2); c.quadraticCurveTo(0, 15.4, 3.2, 14.2);
    c.moveTo(-3.6, 9.8); c.quadraticCurveTo(0, 11, 3.6, 9.8);
    c.stroke();
    c.restore();
  }

  // A bobbing arrow pointing down, with its word on an ink tag over it
  // (DESIGN.md, section 10). The tag keeps the word clean where it sits on a
  // post, over the post's own name and likes.
  function arrow(c, x, y, word, size) {
    var k = (size || 1);
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(-1.6, -6.6); c.lineTo(1.6, -6.6); c.lineTo(1.6, -3); c.lineTo(3.8, -3); c.lineTo(0, 1.2); c.lineTo(-3.8, -3); c.lineTo(-1.6, -3);
    c.closePath();
    c.fillStyle = T.paper; c.fill();
    ink(c, 0.7); c.stroke();
    var w = measure(c, word, 3.6) + 2.8;
    rrect(c, -w / 2, -12.2, w, 5.6, 0.9);
    c.fillStyle = T.ink; c.fill();
    ink(c, 0.45, T.paper); c.stroke();
    text(c, word, 0, -9.3, 3.6, null, { align: "center", fill: T.paper });
    c.restore();
  }

  window.SlopArt = {
    init: init, dots: dots, shade: shade, ink: ink, oval: oval, rrect: rrect, text: text, measure: measure,
    head: head, gaffer: gaffer, moderator: moderator, NET: NET,
    item: item, blob: blob, ITEMS: ITEMS, KINDS: KINDS, picture: picture, slopPicture: slopPicture,
    card: card, parts: parts, splat: splat, thumb: thumb, heart: heart, cannon: cannon, BARREL: BARREL, vat: vat, arrow: arrow
  };
})();
