// Run with: node --test
import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import start, { fixOf, nameOf, respell, split } from "./server.js";

let saved, asked, ready, answer, server, people;
const rails = {
  store: {
    list: async () => [...saved].map(([key, value]) => ({ key, value: structuredClone(value) })),
    put: async (key, value) => { await null; saved.set(key, structuredClone(value)); },
    delete: async (key) => void saved.delete(key),
  },
  refresh() {},
  people: async () => structuredClone(people),
  model: () => ({
    get ready() { return ready; },
    async json(prompt) {
      const items = JSON.parse(prompt.split("Items to sort: ")[1]);
      asked.push({ names: items.map((i) => i.item), prompt });
      return { items: (await answer(items)).map((category, i) => ({ number: i + 1, category, spelling: spelling[items[i]?.item] ?? items[i]?.item })).filter((i) => i.category !== undefined) };
    },
  }),
};
/** Fixes nothing, unless it's in here. */
let spelling;
const SHOP = { milk: "Dairy", cheese: "dairy", eggs: "Dairy", apples: "Produce", soap: "Household", asdf: "" };
const ask = async (path, body) => {
  const r = await server.fetch(new Request(`http://module/${path}`, body === undefined ? {} : { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));
  return { status: r.status, ...(await r.json()) };
};
/** Once sorting has finished. */
const settled = async () => {
  for (let i = 0; i < 200; i++) {
    await new Promise((r) => setImmediate(r));
    const s = await ask("list");
    if (!s.items.some((x) => x.sorting)) return s;
  }
  throw new Error("still sorting");
};
const look = (s) => Object.fromEntries([...s.cats, { id: null, name: "?" }].map((c) => [c.name, s.items.filter((i) => i.cat === c.id).map((i) => (i.done ? `(${i.text})` : i.text))]).filter(([, items]) => items.length));
const add = async (text) => { await ask("add", { text }); return settled(); };
const item = (s, text) => s.items.find((i) => i.text === text);
const cat = (s, name) => s.cats.find((c) => c.name === name)?.id;

beforeEach(async () => {
  saved = new Map();
  asked = [];
  spelling = {};
  ready = true;
  people = [{ id: "m", name: "Mia", color: "#5b5bc0" }, { id: "s", name: "Sam", color: "#b4552d" }];
  answer = (items) => items.map((i) => SHOP[i.item]);
  server = await start(rails);
});

test("an item is there at once, and sorted a moment later", async () => {
  let go;
  answer = (items) => new Promise((ok) => (go = () => ok(items.map((i) => SHOP[i.item]))));
  await ask("add", { text: "Milk" });
  await new Promise((r) => setImmediate(r));
  const [milk] = (await ask("list")).items;
  assert.deepEqual([milk.text, milk.cat, milk.sorting], ["Milk", null, true]);
  await new Promise((r) => setTimeout(r, 5));
  go();
  assert.deepEqual(look(await settled()), { Dairy: ["Milk"] });
});

test("nothing is asked about twice: not by another name, after it's bought, or after a restart", async () => {
  assert.deepEqual(look(await add("Milk, apples")), { Dairy: ["Milk"], Produce: ["apples"] });
  assert.deepEqual(asked.map((a) => a.names), [["milk", "apples"]]);
  await ask("remove", { ids: (await ask("list")).items.map((i) => i.id) });
  server = await start(rails);
  assert.deepEqual(look(await add("2 MILK, 3x apples")), { Dairy: ["2 MILK"], Produce: ["3x apples"] });
  assert.equal(asked.length, 1);
  // One it couldn't place isn't asked about again either.
  assert.deepEqual(look(await add("asdf"))["?"], ["asdf"]);
  await add("cheese");
  assert.deepEqual(asked.map((a) => a.names), [["milk", "apples"], ["asdf"], ["cheese"]]);
  assert.equal((await ask("list")).cats.length, 2); // "dairy" was "Dairy"
});

test("an answer that skips an item doesn't ask forever", async () => {
  answer = () => [];
  assert.deepEqual(look(await add("milk, soap")), { "?": ["milk", "soap"] });
  assert.equal(asked.length, 1);
});

test("what people choose wins, and the AI is shown it", async () => {
  let s = await add("milk, eggs");
  await ask("edit", { id: item(s, "eggs").id, category: { name: "Breakfast" } });
  s = await ask("list");
  assert.deepEqual(look(s), { Dairy: ["milk"], Breakfast: ["eggs"] });
  await add("apples");
  assert.match(asked.at(-1).prompt, /"category":"Breakfast","examples":\["eggs"\]/);
  // Moving the last item out of a category ends it.
  await ask("edit", { id: item(s, "eggs").id, category: cat(s, "Dairy") });
  assert.deepEqual((await ask("list")).cats.map((c) => c.name), ["Dairy", "Produce"]);
  // Moved while the AI was thinking.
  let go;
  answer = () => new Promise((ok) => (go = () => ok(["Household"])));
  s = await ask("add", { text: "soap" });
  await new Promise((r) => setTimeout(r, 5));
  await ask("edit", { id: item(s, "soap").id, category: cat(s, "Dairy") });
  go();
  assert.deepEqual(look(await settled()).Dairy, ["milk", "eggs", "soap"]);
});

test("categories can be renamed, put together and put in order, and keep what they know", async () => {
  let s = await add("milk, apples, soap");
  await ask("rename", { id: cat(s, "Dairy"), name: "Fridge" });
  s = await ask("order", { ids: [cat(s, "Household"), cat(s, "Dairy")] });
  assert.deepEqual(s.cats.map((c) => [c.name, c.knows]), [["Household", 1], ["Fridge", 1], ["Produce", 1]]);
  s = await ask("rename", { id: cat(s, "Produce"), name: "fridge" });
  assert.deepEqual(look(s), { Fridge: ["milk", "apples"], Household: ["soap"] });
  await ask("remove", { ids: s.items.map((i) => i.id) });
  assert.deepEqual(look(await add("apples")), { Fridge: ["apples"] });
  assert.equal(asked.length, 1);
});

test("without a key it's a plain list, and sorts itself once there is one", async () => {
  ready = false;
  const s = await add("milk");
  assert.deepEqual([look(s), s.canRetry], [{ "?": ["milk"] }, false]);
  assert.match(s.problem, /choose an AI key/);
  ready = true;
  server = await start(rails); // the frame does this when someone picks a key
  assert.deepEqual(look(await settled()), { Dairy: ["milk"] });
  assert.equal((await ask("list")).problem, "");
});

test("when the AI is down it says so, tries again later, and stops trying in the end", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    answer = async () => { throw new Error("Claude says this key is out of credit."); };
    const s = await add("milk");
    assert.deepEqual([s.problem, s.canRetry, look(s)], ["Claude says this key is out of credit.", true, { "?": ["milk"] }]);
    for (let i = 0; i < 10; i++) { mock.timers.tick(4 * 3_600_000); await settled(); }
    assert.equal(asked.length, 5);
    answer = (items) => items.map((i) => SHOP[i.item]);
    await ask("sort", {});
    assert.deepEqual(look(await settled()), { Dairy: ["milk"] });
  } finally {
    mock.timers.reset();
  }
});

test("no duplicates, and something ticked comes back when it's added again", async () => {
  let s = await add("milk, Milk, 2 milk");
  assert.deepEqual(look(s), { Dairy: ["2 milk"] });
  assert.deepEqual(look(await add("milk")), { Dairy: ["2 milk"] });
  await ask("done", { id: s.items[0].id, done: true });
  assert.deepEqual(look(await ask("list")), { Dairy: ["(2 milk)"] });
  assert.deepEqual(look(await add("milk")), { Dairy: ["milk"] });
});

test("a typo is fixed once, remembered, and can be put back for good", async () => {
  spelling = { mlik: "milk" };
  answer = (items) => items.map(() => "Dairy");
  let s = await add("2 Mlik");
  assert.deepEqual([look(s), s.items[0].was], [{ Dairy: ["2 Milk"] }, "2 Mlik"]);
  await ask("remove", { ids: [s.items[0].id] });
  s = await add("mlik");
  assert.deepEqual([look(s), asked.length], [{ Dairy: ["milk"] }, 1]);
  s = await ask("unfix", { id: s.items[0].id });
  assert.deepEqual([look(s), s.items[0].was], [{ Dairy: ["mlik"] }, null]);
  await ask("remove", { ids: [s.items[0].id] });
  server = await start(rails);
  assert.deepEqual([look(await add("mlik, milk")), asked.length], [{ Dairy: ["mlik", "milk"] }, 1]);
});

test("a typo joins the right item, and comes apart again", async () => {
  spelling = { mlik: "milk" };
  answer = (items) => items.map(() => "Dairy");
  await add("milk");
  let s = await add("3 mlik");
  assert.deepEqual([look(s), s.items[0].was], [{ Dairy: ["3 milk"] }, "3 mlik"]);
  s = await ask("unfix", { id: s.items[0].id });
  assert.deepEqual(look(s), { Dairy: ["3 milk", "3 mlik"] });
  // Both in one go, the wrong one first.
  saved.clear();
  assert.deepEqual(look(await add("mlik, milk")), { Dairy: ["milk"] });
  // Typed again by hand after it was fixed: it's meant that way.
  s = await ask("edit", { id: (await ask("list")).items[0].id, text: "mlik" });
  assert.deepEqual(look(await settled()), { Dairy: ["mlik"] });
});

test("only small slips are fixed, whatever the AI says", () => {
  for (const [from, to] of [["mlik", "milk"], ["brocoli", "broccoli"], ["yougert", "yogurt"], ["tomatos", "tomatoes"]]) assert.equal(fixOf(from, to), to);
  for (const [from, to] of [["tp", "toilet paper"], ["atta", "data"], ["dahi", "yogurt"], ["milk", "milk"], ["milk", ""], ["milk", undefined], ["2% milk", "3% milk"]]) assert.equal(fixOf(from, to), null, from);
  assert.deepEqual([respell("2 Mlik", "milk"), respell("mlik x3", "milk"), respell("MLIK", "milk")], ["2 Milk", "milk x3", "Milk"]);
});

test("reads lists and numbers the way people write them", () => {
  assert.deepEqual(split("milk, eggs,bread\n 1,5 l juice;;  soap "), ["milk", "eggs", "bread", "1,5 l juice", "soap"]);
  for (const [text, name] of [["2 Milk", "milk"], ["milk x3", "milk"], ["2x  Milk", "milk"], ["Milk (2)", "milk"], ["1/2 melon", "melon"], ["2% milk", "2% milk"], ["7up", "7up"], ["12", "12"], ["ਦੁੱਧ 2", "ਦੁੱਧ"], ["Crème", "crème"]]) assert.equal(nameOf(text), name, text);
});

test("says what's wrong, and changes at the same moment all count", async () => {
  for (const body of ["not json", "null", { text: " , " }, { text: 5 }]) assert.equal((await ask("add", body)).status, 400);
  assert.match((await ask("add", { text: "x".repeat(81) })).error, /too long/);
  assert.match((await ask("edit", { id: "nope", text: "a" })).error, /item is gone/);
  assert.match((await ask("rename", { id: "nope", name: "a" })).error, /category is gone/);
  assert.equal((await ask("constructor", {})).status, 404);
  await Promise.all(["milk", "apples", "soap", "cheese"].map((text) => ask("add", { text })));
  assert.deepEqual(look(await settled()), { Dairy: ["milk", "cheese"], Produce: ["apples"], Household: ["soap"] });
});

/** Who added what: { milk: "m" }. */
const whose = (s) => Object.fromEntries(s.items.map((i) => [i.text, i.by]));
const addAs = async (by, text, go = text) => { await ask("add", { text, by, go }); return settled(); };

test("remembers who added what, and only people in the family", async () => {
  await addAs("m", "milk, eggs");
  await addAs("gone", "soap");
  await ask("add", { text: "apples" }); // skipped the question
  saved.set("item:old", { text: "cheese", at: 1, done: null }); // from before 1.1
  let s = await settled();
  assert.deepEqual(whose(s), { cheese: null, milk: "m", eggs: "m", soap: null, apples: null });
  assert.deepEqual(s.people, [{ id: "m", name: "Mia" }, { id: "s", name: "Sam" }]);
  // Ticked and brought back, it's still theirs.
  for (const done of [true, false]) s = await ask("done", { id: item(s, "milk").id, done });
  assert.equal(item(s, "milk").by, "m");
  people = [{ id: "s", name: "Samuel", color: "#000000" }, { id: "n", name: "Noor", color: "#111111" }];
  s = await ask("list");
  assert.deepEqual([item(s, "milk").by, s.people[0].name], [null, "Samuel"]);
});

test("added again, it stays with whoever was first, until it's bought or they're gone", async () => {
  await addAs("m", "milk");
  let s = await addAs("s", "2 milk");
  assert.deepEqual(whose(s), { "2 milk": "m" });
  await ask("done", { id: s.items[0].id, done: true });
  assert.deepEqual(whose(await addAs("s", "milk")), { milk: "s" });
  await addAs(null, "eggs");
  assert.equal(whose(await addAs("m", "eggs")).eggs, "m");
  people = [{ id: "m", name: "Mia" }, { id: "n", name: "Noor" }];
  assert.equal(whose(await addAs("n", "milk")).milk, "n");
});

test("with one person there are no faces, but they're there once there are two", async () => {
  const [mia, sam] = people;
  people = [mia];
  const s = await addAs("m", "milk");
  assert.deepEqual([whose(s), s.people], [{ milk: null }, []]);
  people = [mia, sam];
  assert.deepEqual(whose(await ask("list")), { milk: "m" });
});

test("an answer can come after the items, and a wrong one is put right for all of that Add", async () => {
  await addAs("m", "soap");
  await addAs(null, "milk, eggs", "go1");
  let s = await ask("by", { go: "go1", by: "m" });
  assert.deepEqual(whose(s), { soap: "m", milk: "m", eggs: "m" });
  s = await ask("by", { id: item(s, "eggs").id, by: "s" });
  assert.deepEqual(whose(s), { soap: "m", milk: "s", eggs: "s" });
  // In the item's own form it's about that one.
  s = await ask("edit", { id: item(s, "milk").id, by: null });
  s = await ask("by", { id: item(s, "eggs").id, by: "m" });
  assert.deepEqual(whose(s), { soap: "m", milk: null, eggs: "m" });
  // Items from before 1.1 belong to no Add, so they never change together.
  for (const id of ["a", "b"]) saved.set(`item:${id}`, { text: id, at: 1, done: null });
  s = await ask("by", { id: "a", by: "s" });
  assert.deepEqual([whose(s).a, whose(s).b], ["s", null]);
  assert.match((await ask("by", { id: "a", by: "gone" })).error, /aren't in the family/);
  assert.deepEqual(whose(await ask("by", { by: "m" })), whose(s));
  assert.deepEqual(whose(await ask("by", { id: item(s, "eggs").id, by: null })), { ...whose(s), eggs: null }); // Nobody
});

test("a typo that joins another item leaves its face alone, and takes its own along when it's put back", async () => {
  spelling = { mlik: "milk" };
  answer = (items) => items.map(() => "Dairy");
  await addAs("m", "milk");
  let s = await addAs(null, "3 mlik", "go1");
  assert.deepEqual(whose(s), { "3 milk": "m" });
  await ask("by", { go: "go1", by: "s" }); // they answered once it had already joined
  s = await ask("unfix", { id: s.items[0].id });
  assert.deepEqual(whose(s), { "3 milk": "m", "3 mlik": "s" });
  // Joined with one that nobody was known for, it brings its face.
  saved.clear();
  await addAs(null, "milk");
  assert.deepEqual(whose(await addAs("s", "mlik")), { milk: "s" });
  // A typo that was joined by 1.0 can still be put back.
  saved.set("item:old", { text: "eggs", at: 1, done: null, was: "egsg", fixedAt: Date.now(), joined: true });
  s = await ask("unfix", { id: "old" });
  assert.deepEqual([whose(s).eggs, whose(s).egsg], [null, null]);
});

test("works on a frame that has no family yet", async () => {
  server = await start({ ...rails, people: undefined });
  const s = await addAs("m", "milk");
  assert.deepEqual([look(s), s.people], [{ Dairy: ["milk"] }, []]);
});
