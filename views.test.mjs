// How the tile decides what fits. Run with: node --test
import assert from "node:assert/strict";
import { test } from "node:test";
import { alike, amongItems, choose, groupsOf, looksFor, zoomFor } from "./views.js";

/** A stand-in for measuring: rows as high as their letters, in columns of 10 wide. */
const room = (high, wide, rowWide = 0) => (look, columns, shown, strict) =>
  Math.ceil(shown / columns) * look.size * (look.lines ? Math.min(look.lines, lines) : lines) <= high && (!strict || (rowWide * look.size <= wide / columns));
let lines = 1;

test("letters are as large as everything fits, in as few columns as that takes", () => {
  const looks = [{ size: 3 }, { size: 2 }, { size: 1 }, { size: 1, last: true }];
  assert.deepEqual(choose(3, looks, 4, room(9, 40)), { look: looks[0], columns: 1, strict: true, shown: 3 });
  assert.deepEqual(choose(6, looks, 4, room(9, 40)), { look: looks[0], columns: 2, strict: true, shown: 6 });
  // Two columns are too narrow for its words.
  assert.deepEqual(choose(6, looks, 4, room(9, 40, 12)), { look: looks[2], columns: 1, strict: true, shown: 6 });
});

test("a word is only broken in two when even one column is too narrow for it", () => {
  const looks = [{ size: 2 }, { size: 1 }, { size: 1, last: true }];
  const { columns, strict, shown } = choose(3, looks, 4, room(9, 40, 50));
  assert.deepEqual({ columns, strict, shown }, { columns: 1, strict: false, shown: 3 });
});

test("what doesn't fit is left out, as little as possible", () => {
  const looks = [{ size: 2 }, { size: 1 }, { size: 1, last: true }];
  const some = choose(50, looks, 3, room(8, 40));
  assert.deepEqual([some.shown, some.columns, some.look.last], [24, 3, true]);
  assert.equal(choose(50, looks, 3, room(8, 40, 15)).shown, 16); // three would break a word
  assert.equal(choose(50, looks, 3, () => false).shown, 1); // never nothing
});

const every = (check) => { for (let cols = 2; cols <= 12; cols++) for (let rows = 2; rows <= 12; rows++) for (const count of [1, 2, 3, 9, 60]) check({ cols, rows }, count); };

test("at every size the letters go from large to readable, and there's a last resort", () => {
  every((frame, count) => {
    const looks = looksFor(frame, count, frame.rows * 1.9);
    assert.equal(looks.filter((look) => look.last).length, 1);
    assert.ok(looks.at(-1).last && looks.at(-1).lines === 2);
    assert.ok(looks.every((look) => look.size >= (frame.cols < 3 ? 0.9 : 1) && look.size <= 4.5));
    assert.equal(looks[0].size, Math.max(...looks.map((look) => look.size)));
  });
});

test("headings go first where there's room for only a few rows, and stay everywhere else", () => {
  assert.ok(looksFor({ cols: 12, rows: 2 }, 9, 3.7).every((look) => look.plain));
  assert.ok(looksFor({ cols: 12, rows: 6 }, 60, 11).every((look) => !look.plain));
  // On a phone 6x4 is as low, in fingers, as 6x3 on a wall.
  const three = looksFor({ cols: 6, rows: 4 }, 9, 4.2).map((look) => look.plain);
  assert.ok(!three[0] && three.at(-1));
});

test("items are under their categories, then what's not sorted", () => {
  const cats = [{ id: "a", name: "Dairy" }, { id: "b", name: "Bakery" }];
  const items = [{ id: "1", cat: "b" }, { id: "2", cat: null }, { id: "3", cat: null, sorting: true }];
  assert.deepEqual(groupsOf({ cats, items }).map((g) => g.name), ["Bakery", "Sorting…", "Not sorted"]);
  assert.deepEqual(groupsOf({ cats, items: [items[1]] }).map((g) => g.name), [""]);
});

test("someone's text size is followed exactly when it's smaller, and as far as it fits when it's larger", () => {
  const upTo = (most) => (zoom) => zoom <= most;
  assert.equal(zoomFor(0.6, () => false), 0.6);
  assert.equal(zoomFor(1.3, upTo(2)), 1.3);
  assert.equal(zoomFor(1.6, upTo(1.27)), 1.25);
  assert.equal(zoomFor(1.6, () => false), 1);
  for (const most of [1, 1.12, 1.33, 1.6]) {
    const all = [60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160].map((percent) => zoomFor(percent / 100, upTo(most)));
    assert.deepEqual(all, all.toSorted((a, b) => a - b));
  }
});

test("at another text size the letters stay in proportion, and only how many items are shown changes", () => {
  const looks = looksFor({ cols: 6, rows: 4 }, 9, 7.6);
  const others = alike(looks, looks[0]);
  assert.ok(others.every((look) => look.size === looks[0].size) && others.filter((look) => look.last).length === 1 && others.at(-1).last);
  // Where 1em is as small as it gets, larger letters shrink down to that and no further.
  assert.deepEqual([3, 1, 0.9].map((size) => alike(looks, { size }, 0.5)[0].size), [1.5, 1, 0.9]);
});

test("a tap counts as among the items only inside the tile, whatever the frame has around it", () => {
  const at = (localName) => ({ localName }), tile = at("div"), around = [tile, at("div"), at("section"), at("body")];
  assert.equal(amongItems([at("button"), at("header"), ...around], tile), false);
  assert.equal(amongItems([...around], tile), false);
  assert.equal(amongItems([at("svg"), at("button"), at("li"), at("ul"), at("section"), at("div"), ...around], tile), true);
});
