// How the tile decides what fits. Run with: node --test
import assert from "node:assert/strict";
import { test } from "node:test";
import { amongItems, groupsOf, waysOf, arrange, grow, largest, linesOf, measure, STEPS, zoomed } from "./views.js";

// ---- How a list fits its tile. The same in Chores, Groceries and Notes, like the code it checks.

/** Blocks with words of so many letters, each half an em wide. */
const block = (text, more) => ({ space: 0.25, words: text.split(" ").map((w) => ({ wide: w.length / 2, long: w.length > 17 })), side: 2, text, ...more });
const rowsOf = (...texts) => (n) => texts.slice(0, n).map((t) => block(t));
const space = (width, height, letters = 20) => ({ width, height, letters, least: 44 });
const textOf = (layout) => layout.cols.map((col) => col.map((b) => b.text));

test("words go on on the next line where they don't fit, and only one that's too wide is broken in two", () => {
  const words = block("take out the bins");
  assert.deepEqual(linesOf(words, 20), { lines: 1, broken: false });
  assert.deepEqual(linesOf(words, 4), { lines: 2, broken: false });
  assert.deepEqual(linesOf(words, 1), { lines: 8, broken: true });
  assert.equal(linesOf(block("supercalifragilistic"), 5).broken, false, "a very long one may be broken anywhere");
});

test("a list takes as few columns as it needs to be there whole", () => {
  const list = { total: 6, variants: [rowsOf("One", "Two", "Three", "Four", "Five", "Six")] };
  assert.deepEqual(textOf(arrange(list, space(400, 280))), [["One", "Two", "Three", "Four", "Five", "Six"]]);
  assert.deepEqual(textOf(arrange(list, space(400, 140))), [["One", "Two", "Three"], ["Four", "Five", "Six"]]);
  assert.equal(arrange({ ...list, columns: 2 }, space(900, 280)).cols.length, 2, "or more, when one would be too wide");
});

test("columns are as wide as what's in them where equal ones are too narrow", () => {
  const list = { total: 4, variants: [rowsOf("Cat", "Dog", "Empty the dishwasher", "Vacuum the staircase")] };
  const { widths, cols, lines } = arrange(list, space(360, 100));
  assert.equal(cols.length, 2);
  assert.ok(widths[1] > widths[0] * 1.5);
  assert.deepEqual(lines, [1, 1, 1, 1]);
});

test("a heading is never left at the end of a column, and a short group stays together", () => {
  const head = (text) => block(text, { head: true, side: 0 });
  const all = [head("Dairy"), block("Milk"), block("Eggs"), block("Cream"), head("Bakery"), block("Bread"), block("Rolls")];
  for (let height = 90; height < 400; height += 5) {
    const layout = arrange({ total: 5, variants: [(n) => (n === 5 ? all : null)] }, space(600, height));
    for (const col of layout?.cols ?? []) assert.ok(!col.at(-1).head, `${height}`);
  }
  assert.deepEqual(textOf(arrange({ total: 5, variants: [() => all] }, space(600, 190))), [["Dairy", "Milk", "Eggs", "Cream"], ["Bakery", "Bread", "Rolls"]]);
});

test("whatever is in a list and however large its tile is, nothing sticks out and no heading is by itself", () => {
  let seed = 7;
  const any = (n) => (seed = (seed * 16807) % 2147483647) % n, word = () => "x".repeat(1 + any(any(6) ? 9 : 30));
  for (let round = 0; round < 1500; round++) {
    const all = Array.from({ length: 1 + any(30) }, (_, i) => ({ head: !(i % (2 + any(4))), text: Array.from({ length: 1 + any(any(4) ? 3 : 12) }, word).join(" ") }));
    const blocks = (heads) => (n) => { let left = n; const out = all.flatMap((b) => [...(heads && b.head && left ? [block("Heading", { head: true, side: 0 })] : []), ...(left-- > 0 ? [block(b.text)] : [])]); return out; };
    const room = space(100 + any(1200), 50 + any(1000), 14 + any(40)), layout = arrange({ total: all.length, variants: [blocks(true), blocks(false)] }, room);
    if (!layout) continue;
    assert.ok(layout.high <= room.height + 0.01 && layout.air >= 0, `${round}`);
    assert.ok(layout.widths.reduce((a, b) => a + b, 0) <= room.width + 0.01, `${round}`);
    assert.ok(layout.cols.every((col) => col.length && !col.at(-1).head), `${round}`);
    assert.equal(layout.cols.flat().filter((b) => !b.head).length, layout.shown);
  }
});

test("when not everything fits it's as much as there's room for, each on one line", () => {
  const texts = Array.from({ length: 30 }, (_, i) => `Thing ${i}`), layout = arrange({ total: 30, variants: [rowsOf(...texts)] }, space(300, 220));
  assert.deepEqual([layout.shown, layout.whole, layout.cols.length], [10, false, 2]);
  const long = arrange({ total: 3, variants: [rowsOf("Take the old newspapers and the empty bottles to the big green container", "Dishes", "Laundry")] }, space(200, 150));
  assert.deepEqual([long.shown, long.cut, long.stop], [3, true, 2], "a long one is cut before the others are left out");
});

test("what a row has goes before the row does", () => {
  const plain = rowsOf("One", "Two", "Three"), full = (n) => plain(n).map((b) => ({ ...b, small: 1, side: 6 }));
  const list = { total: 3, variants: [full, plain] };
  assert.equal(arrange({ ...list }, space(400, 400)).variant, 0);
  const tight = arrange({ total: 3, variants: [(n) => full(n).map((b) => ({ ...b, side: 18 })), plain] }, space(300, 140));
  assert.deepEqual([tight.variant, tight.shown], [1, 3]);
});

test("letters grow only when everything is still there, on as many lines", () => {
  const list = (texts) => (step) => arrange({ total: texts.length, variants: [rowsOf(...texts)] }, { ...space(400, 300), letters: step * 27 });
  assert.equal(grow(list(["Cat"]), largest(1)).step, 3.2);
  const four = grow(list(["Dishes", "Laundry", "Bins", "Cat"]), largest(4));
  assert.ok(four.step > 1 && four.shown === 4);
  assert.equal(grow(list(Array.from({ length: 20 }, (_, i) => `Thing ${i}`)), largest(20)).step, STEPS.at(-1), "no room to grow");
  assert.ok(grow(list(["Empty the dishwasher", "Cat"]), largest(2)).lines.every((n) => n === 1));
  for (let n = 1; n < 40; n++) assert.ok(largest(n) >= largest(n + 1));
});

test("smaller letters are as small as someone asks, and larger ones go as far as a third of the rows still fits", () => {
  const texts = Array.from({ length: 12 }, (_, i) => `Thing ${i}`), look = (zoom) => arrange({ total: 12, variants: [rowsOf(...texts)] }, { width: 200, height: 300, letters: 20 * zoom, least: 44 * Math.min(1, zoom) });
  const at = (text) => zoomed(text, look(1), look), all = [60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160].map((p) => at(p / 100));
  assert.equal(at(0.6).letters, 12);
  assert.ok(at(0.6).shown > look(1).shown);
  for (const [i, x] of all.entries()) if (i) assert.ok(x.letters >= all[i - 1].letters && x.shown <= all[i - 1].shown, `${i}`);
  assert.ok(all.at(-1).shown >= look(1).shown / 3);
  assert.equal(zoomed(1.6, look(1), (zoom) => (zoom > 1.2 ? null : look(zoom))).letters, 24);
  assert.equal(zoomed(1.3, null, () => null), null);
});

test("rows can be pressed: 44 pixels on a wall, and never under 32 for a finger", () => {
  const box = {}, at = (cell, zoom, finger) => measure({ cols: 6, rows: 4, cell }, box, zoom, finger);
  assert.ok(at(90, 1, false).row >= 44 && at(90, 1, true).row >= 44);
  assert.ok(at(90, 0.6, true).row >= 32 && at(40, 1, true).row >= 32);
  assert.ok(at(60, 1, true).letters(STEPS.at(-1)) >= 15, "readable on a phone");
  assert.ok(at(90, 1, false).letters(STEPS.at(-1)) >= 20);
});
// ---- Until here it's the same in all three

// ---- Groceries

const items = (...texts) => texts.map((text) => ({ text, face: true, block: { space: 0.25, words: text.split(" ").map((w) => ({ wide: w.length / 2 })) } }));
const groups = [{ name: "Produce", head: { space: 0.25, words: [{ wide: 3 }] }, items: items("Apples", "Spinach", "Tomatoes") }, { name: "Dairy", head: { space: 0.25, words: [{ wide: 2 }] }, items: items("Milk", "Yogurt") }];

test("items have their category and a face, and where there's no room the faces go first, then the categories", () => {
  const { total, variants, sparse } = waysOf(groups, { faces: true, headings: true, high: 12 });
  assert.equal(total, 5);
  assert.deepEqual(variants.map((v) => [v.heads, v.signed]), [[true, true], [true, false], [false, true], [false, false]]);
  assert.deepEqual(variants[0](5).map((b) => b.item?.text ?? "-"), ["-", "Apples", "Spinach", "Tomatoes", "-", "Milk", "Yogurt"]);
  assert.deepEqual(variants[0](3).map((b) => b.item?.text ?? "-"), ["-", "Apples", "Spinach", "Tomatoes"], "no heading without items");
  assert.ok(variants[0](1)[1].side > variants[1](1)[1].side);
  assert.ok(sparse.every((v) => v.heads));
});

test("with room for only a few rows of a long list, the categories go before any item does", () => {
  assert.ok(waysOf(groups, { faces: false, headings: true, high: 6 }).sparse.every((v) => !v.heads));
  assert.ok(waysOf(groups, { faces: false, headings: false, high: 12 }).variants.every((v) => !v.heads));
});

test("items are under their categories, then what's not sorted", () => {
  const cats = [{ id: "a", name: "Dairy" }, { id: "b", name: "Bakery" }];
  const items = [{ id: "1", cat: "b" }, { id: "2", cat: null }, { id: "3", cat: null, sorting: true }];
  assert.deepEqual(groupsOf({ cats, items }).map((g) => g.name), ["Bakery", "Sorting…", "Not sorted"]);
  assert.deepEqual(groupsOf({ cats, items: [items[1]] }).map((g) => g.name), [""]);
});

test("a tap counts as among the items only inside the tile, whatever the frame has around it", () => {
  const at = (localName) => ({ localName }), tile = at("div"), around = [tile, at("div"), at("section"), at("body")];
  assert.equal(amongItems([at("button"), at("header"), ...around], tile), false);
  assert.equal(amongItems([...around], tile), false);
  assert.equal(amongItems([at("svg"), at("button"), at("li"), at("ul"), at("section"), at("div"), ...around], tile), true);
});
