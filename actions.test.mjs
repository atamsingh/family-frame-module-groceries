// What assistants can do. Run with: node --test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { beforeEach, mock, test } from "node:test";
import start from "./server.js";

const MANIFEST = JSON.parse(readFileSync(new URL("./module.json", import.meta.url)));
const SAM = { person: "s", name: "Claude" };
let saved, refreshed, broken, asked, ready, people, server;
const rails = {
  store: {
    list: async () => [...saved].map(([key, value]) => ({ key, value: structuredClone(value) })),
    put: async (key, value) => {
      await new Promise((r) => setImmediate(r));
      if (broken) throw new Error("password=secret");
      saved.set(key, structuredClone(value));
    },
    delete: async (key) => void saved.delete(key),
  },
  refresh: () => refreshed++,
  people: async () => people,
  model: () => ({
    get ready() { return ready; },
    async json(prompt) {
      const names = JSON.parse(prompt.split("Items to sort: ")[1]).map((i) => i.item);
      asked.push(names);
      return { items: names.map((item, i) => ({ number: i + 1, category: "Dairy", spelling: item })) };
    },
  }),
};
const view = async (path, body) => (await server.fetch(new Request(`http://module/${path}`, body && { method: "POST", body: JSON.stringify(body) }))).json();
const act = (id, input = {}, by = SAM) => server.actions[id](input, by);
const wall = async () => (await view("list")).items.map((i) => (i.done ? `(${i.text})` : i.text));
/** Adds these, and gives their ids. */
const add = async (...items) => { const r = await act("add", { items }); return [...r.added, ...r.already_there].map((i) => i.id); };

beforeEach(async () => {
  [saved, refreshed, broken, asked, ready] = [new Map(), 0, false, [], false];
  people = [{ id: "m", name: "Maya", color: "#5b5bc0" }, { id: "s", name: "Sam", color: "#b4552d" }];
  server = await start(rails);
});

test("there's a function for every action, and nothing else", () => {
  assert.deepEqual(Object.keys(server.actions).sort(), MANIFEST.actions.map((a) => a.id).sort());
});

test("adds several, for the person it helps, and the wall sees the same", async () => {
  const { added, already_there } = await act("add", { items: ["Milk", "1,5 l juice"] });
  assert.deepEqual([added.map((i) => i.text), already_there], [["Milk", "1,5 l juice"], []]);
  assert.deepEqual((await view("list")).items.map((i) => [i.id, i.by]), added.map((i) => [i.id, "s"]));
  assert.deepEqual((await act("list")).items[0], { id: added[0].id, text: "Milk", done: false, category: undefined, added_by: "Sam" });
  assert.equal(refreshed, 1);
  // One Add, so the right face for one of them is right for all, as on the wall.
  await view("by", { id: added[0].id, by: "m" });
  assert.deepEqual((await act("list")).items.map((i) => i.added_by), ["Maya", "Maya"]);
});

test("adding again is harmless, and says so", async () => {
  await view("add", { text: "milk", by: "m" });
  const { added, already_there } = await act("add", { items: ["2 Milk", "eggs", "EGGS"] });
  assert.deepEqual([added.map((i) => i.text), already_there.map((i) => i.text)], [["eggs"], ["2 Milk"]]);
  assert.deepEqual(await wall(), ["2 Milk", "eggs"]);
  assert.equal((await act("list")).items[0].added_by, "Maya");
  assert.deepEqual((await act("add", { items: ["2 Milk", "eggs"] })).added, []);
});

test("what was bought before is new again", async () => {
  const ids = await add("milk");
  await act("tick", { ids, done: true });
  assert.deepEqual((await act("add", { items: ["milk"] })).added.map((i) => i.id), ids);
  assert.deepEqual(await wall(), ["milk"]);
});

test("ticks several, all or none", async () => {
  const [milk, eggs] = await add("milk", "eggs");
  assert.deepEqual((await act("tick", { ids: [milk, eggs], done: true })).items.map((i) => i.done), [true, true]);
  assert.deepEqual(await wall(), ["(milk)", "(eggs)"]);
  await act("tick", { ids: [milk], done: false });
  await assert.rejects(act("tick", { ids: [milk, "nope"], done: true }), /"nope".*nothing was changed.*groceries_list/);
  assert.deepEqual(await wall(), ["milk", "(eggs)"]);
});

test("changes the words, the category or both, and keeps who added it", async () => {
  await view("add", { text: "bred, milk", by: "m" });
  const [{ id }] = (await act("list")).items;
  assert.deepEqual((await act("change", { id, text: "bread", category: "Bakery" })).item, { id, text: "bread", done: false, category: "Bakery", added_by: "Maya" });
  assert.equal((await act("change", { id, category: "bakery" })).item.category, "Bakery"); // not a second one
  assert.deepEqual((await act("list")).categories, ["Bakery"]);
  await assert.rejects(act("change", { id }), /what to change/);
  await assert.rejects(act("change", { id: "nope", text: "x" }), /"nope".*groceries_list/);
  await assert.rejects(act("change", { id, text: " " }), /Write something/);
});

test("removes several, and what's gone already is fine", async () => {
  const [milk] = await add("milk", "eggs");
  assert.deepEqual(await act("remove", { ids: [milk, "nope"] }), { removed: ["milk"], not_there: ["nope"] });
  assert.deepEqual(await act("remove", { ids: [milk] }), { removed: [], not_there: [milk] });
  assert.deepEqual(await wall(), ["eggs"]);
});

test("one item that's too long keeps all of them off, and nothing is half done", async () => {
  await assert.rejects(act("add", { items: ["milk", "x".repeat(81)] }), /80 characters/);
  await assert.rejects(act("add", { items: [" , "] }), /Write something/);
  assert.deepEqual(await wall(), []);
});

test("an assistant and a screen at the same time don't undo each other", async () => {
  await Promise.all([act("add", { items: ["milk", "eggs"] }), view("add", { text: "eggs, tea" }), act("add", { items: ["tea", "milk"] })]);
  assert.deepEqual(await wall(), ["milk", "eggs", "tea"]);
  const { items } = await act("list");
  await Promise.all([act("tick", { ids: [items[0].id], done: true }), view("edit", { id: items[0].id, text: "oat milk" })]);
  assert.deepEqual(await wall(), ["(oat milk)", "eggs", "tea"]);
});

test("what an assistant adds gets sorted too, if there's a key", async () => {
  ready = true;
  await act("add", { items: ["milk"] });
  for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r));
  assert.deepEqual([asked, (await act("list")).items[0].category], [[["milk"]], "Dairy"]);
});

test("everything is there after a restart, and someone who left has no name", async () => {
  await add("milk");
  people = [people[0], { id: "x", name: "Kim", color: "#2d6a4f" }];
  server = await start(rails);
  assert.deepEqual((await act("list")).items.map((i) => [i.text, i.added_by]), [["milk", undefined]]);
  // An assistant that helps nobody, or someone who left.
  await server.actions.add({ items: ["tea"] }, undefined);
  await act("add", { items: ["rice"] });
  assert.deepEqual((await view("list")).items.map((i) => i.by), [null, null, null]);
});

test("when saving fails it says so, without what went wrong inside", async (t) => {
  mock.method(console, "error", () => {});
  t.after(() => mock.restoreAll());
  broken = true;
  await assert.rejects(act("add", { items: ["milk"] }), { message: "Couldn't save that. Try again." });
  broken = false;
  assert.equal((await act("add", { items: ["milk"] })).added.length, 1);
});
