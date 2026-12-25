// Groceries' views: a tile to tick things off, and a full page to add, sort and clear them.
// Colours and fonts come from the frame's theme.

const css = `
  button, input { font: inherit; color: inherit; }
  button { cursor: pointer; border: 0; background: none; padding: 0; text-align: left; }
  :focus-visible { outline: 3px solid var(--accent); outline-offset: -3px; }
  [hidden] { display: none !important; }
  svg { display: block; width: 1.3em; height: 1.3em; flex: none; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  h1, h2, p, ul { margin: 0; padding: 0; } ul { list-style: none; }
  h1, .open { font-family: var(--font-display); font-weight: 700; }
  .count { color: var(--dim); font-weight: 400; margin-left: .45em; }
  h2 { font-size: .85em; font-weight: 700; color: var(--accent); break-after: avoid; overflow-wrap: anywhere; }
  .check { display: flex; gap: .55em; align-items: flex-start; min-width: 0; line-height: 1.3; }
  .check .name { overflow-wrap: anywhere; min-width: 0; }
  /* The face is after the name if both fit on one line. If not it drops to a line with no height, and is cut off: the name comes first. */
  .line { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; column-gap: .4em; overflow: clip; }
  .line .face { font-size: .84em; height: 1.5em; margin: .02em 0 -1.52em auto; }
  .check svg { color: var(--dim); }
  .check[aria-checked=true] svg { color: var(--accent); }
  .off .check[aria-checked=true] { color: var(--dim); } .off .check[aria-checked=true] .name { text-decoration: line-through; }
  li, .whole { break-inside: avoid; }
  .problem { color: var(--danger); }

  .tile { height: 100%; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; }
  .open { display: flex; align-items: center; width: 100%; padding: .55em .8em .35em; font-size: 1.1em; }
  .open svg { margin-left: auto; color: var(--dim); }
  .tile .scroll { overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; padding: 0 .85em .4em; }
  .tile .scroll.more { mask: linear-gradient(#000 calc(100% - 2em), transparent); }
  .tile .groups { columns: 8.5em; column-gap: 1.2em; }
  .tile section { padding-bottom: .5em; }
  .tile .check { width: 100%; padding: .26em 0; font-size: 1.05em; }
  .none { color: var(--dim); padding: .3em 0; }
  .tile .problem { padding: 0 .9em .5em; }

  /* Sized in cells, like the tiles: 1em is 0.3 of one, and the top row is one cell. Only fingers need more. */
  .page { --tap: 2.2em; container-type: inline-size; height: 100%; display: grid; grid-template-rows: auto minmax(0, 1fr); }
  @media (pointer: coarse) { .page { font-size: max(1em, 16px); --tap: max(2.2em, 44px); } }
  /* The page may be glass, so nothing passes under the top: only what's below it scrolls. */
  .head { padding: .55em .9em; display: grid; gap: .5em; }
  .body { overflow-y: auto; overscroll-behavior: contain; padding: 0 .9em 1.2em; }
  .top { display: grid; grid-template: "back title acts" "add add add" / auto minmax(0, 1fr) auto; align-items: center; gap: .5em; }
  .top > form { grid-area: add; flex-wrap: nowrap; } .top input { flex-basis: 4em; } .acts { display: flex; gap: .5em; }
  h1 { font-size: 1.25em; line-height: 1.2; padding: 0 .3em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .words { display: none; }
  @container (min-width: 36em) {
    .top { grid-template: "back title add acts" / auto auto minmax(0, 1fr) auto; }
    .top > form { margin-left: .4em; } .acts { grid-column: -2; }
  }
  @container (min-width: 46em) { .words { display: inline; } .words + svg { display: none; } }
  @container (max-width: 45.99em) { .back, .tags { padding: 0; width: var(--tap); justify-content: center; } }
  @container (max-width: 35.99em) { h1 { font-size: 1em; padding: 0; } h1 .count { display: none; } .acts .btn:not(.tags) { padding: .3em .6em; } }
  .btn { min-height: var(--tap); padding: .3em .9em; border-radius: .6em; background: var(--field); font-weight: 600; display: inline-flex; align-items: center; gap: .45em; }
  .btn.main, .btn[aria-pressed=true] { background: var(--accent); color: var(--on-accent); }
  .btn.bad { color: var(--danger); }
  form, .chips { display: flex; flex-wrap: wrap; gap: .5em; }
  input { flex: 1 1 8em; min-width: 0; min-height: var(--tap); padding: .3em .8em; border: 2px solid var(--line); border-radius: .6em; background: var(--field); }
  ::placeholder { color: var(--dim); opacity: 1; }
  .note { display: flex; flex-wrap: wrap; align-items: center; gap: .4em 1em; color: var(--dim); }
  p.note { margin-bottom: .7em; }
  .page .groups { columns: 15em; column-gap: 1.6em; }
  .page section { padding: .35em 0 .55em; }
  .page h2 { font-size: 1em; }
  .page li { display: flex; flex-wrap: wrap; align-items: center; gap: .3em; border-bottom: 1px solid var(--line); }
  .page li form { flex: 1; padding: .5em 0; }
  .page li input { flex-basis: 100%; }
  .chips { flex: 1 1 100%; align-items: center; } .chips .face { font-size: .9em; }
  .page .check { flex: 1; padding: .25em 0; min-height: var(--tap); align-items: center; }
  /* Under the item, so the name has the row to itself. */
  .was { flex: 1 1 100%; padding-left: 1.5em; min-height: var(--tap); display: flex; align-items: center; gap: .35em; color: var(--dim); font-size: .85em; } .was span { overflow-wrap: anywhere; } .was svg { width: 1.2em; height: 1.2em; }
  .icon { min-width: var(--tap); min-height: var(--tap); display: grid; place-content: center; color: var(--dim); }
  .icon > .face { font-size: .9em; }
  .icon:disabled { opacity: .3; cursor: default; }
  .got { margin-top: .6em; } .got h2 { color: var(--dim); }
  .page .none { padding: 2em 0; text-align: center; }
  .cats { max-width: 34em; }
  .cats b { flex: 1; padding: .3em 0; font-weight: 600; overflow-wrap: anywhere; } .cats small { color: var(--dim); font-weight: 400; margin-left: .5em; }
`;

const ICONS = {
  box: '<rect x="4" y="4" width="16" height="16" rx="3"/>',
  ticked: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12.2l2.8 2.8L16 9.5"/>',
  more: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
  back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  up: '<path d="M5.5 14.5L12 8l6.5 6.5"/>',
  down: '<path d="M5.5 9.5L12 16l6.5-6.5"/>',
  tags: '<path d="M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11"/>',
  undo: '<path d="M8.5 5L4 9.5 8.5 14M4 9.5h10a5 5 0 0 1 0 10h-3"/>',
  edit: '<path d="M5 19h3.5L19 8.5 15.5 5 5 15.5zM13 7.5l3.5 3.5"/>',
};
const icon = (name) => {
  const box = document.createElement("template");
  box.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
  return box.content.firstChild;
};

/** An element. Text always goes in as text, never as HTML. */
function make(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k.includes("-") || k === "role" ? el.setAttribute(k, v) : (el[k] = v);
  el.append(...children.filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

/** Who added an item, or null. Named, because its size depends on where it is. */
const faceOf = (frame, by) => {
  const face = by && frame.face?.(by);
  if (face) face.classList.add("face");
  return face || null;
};
const check = (text, ticked, onclick, face) => make("button", { className: "check", role: "checkbox", "aria-checked": String(ticked), "data-key": "check", onclick }, icon(ticked ? "ticked" : "box"), make("span", { className: "line" }, make("span", { className: "name" }, text), face));

/** Swaps what's in a list, leaving a keyboard where it was. */
function redraw(list, rows) {
  const at = list.getRootNode().activeElement;
  const [id, key] = list.contains(at) ? [at.closest("li")?.dataset.id, at.dataset.key] : [];
  list.replaceChildren(...rows);
  if (id && key) [...list.querySelectorAll("li")].find((li) => li.dataset.id === id)?.querySelector(`[data-key="${key}"]`)?.focus();
}

/** Items under their categories, in the family's order, then the ones that have none. */
export function groupsOf({ cats, items }) {
  const groups = [
    ...cats.map((c) => ({ name: c.name, items: items.filter((i) => i.cat === c.id) })),
    { name: "Sorting…", items: items.filter((i) => !i.cat && i.sorting) },
    { name: "Not sorted", items: items.filter((i) => !i.cat && !i.sorting) },
  ].filter((g) => g.items.length);
  // With nothing sorted at all, it's just a list.
  if (groups.length === 1 && groups[0].name === "Not sorted") groups[0].name = "";
  return groups;
}
const sections = (state, row) => groupsOf(state).map((g) => make("section", { className: g.items.length < 7 ? "whole" : "" }, g.name && make("h2", {}, g.name), make("ul", {}, ...g.items.map(row))));

const [SAM, MIA] = [{ name: "Sam", color: "#b4552d" }, { name: "Mia", color: "#5b5bc0" }];
const EXAMPLE = {
  rev: 1, problem: "", canRetry: false, people: [],
  cats: ["Produce", "Dairy", "Bakery", "Household"].map((name, i) => ({ id: String(i), name, knows: 5 })),
  items: [["Apples", 0, MIA], ["Spinach", 0, SAM], ["Tomatoes", 0, SAM], ["2 Milk", 1, SAM], ["Yogurt", 1, MIA], ["Bread", 2], ["Dish soap", 3, SAM], ["Light bulbs", 3, MIA]].map(([text, cat, by], i) => ({ id: String(i), text, cat: String(cat), by, done: null })),
};

/** The line to the server half. Shows the newest list, now and whenever something changes on any screen. */
function connect(frame, show) {
  let rev = 0;
  const take = (state) => {
    if (state.rev < rev) return; // an older answer that arrived late
    rev = state.rev;
    show(state);
  };
  const load = async () => take(await frame.call("list"));
  return {
    send: async (path, body) => frame.example || take(await frame.call(path, body)),
    start() {
      if (frame.example) return show(EXAMPLE);
      frame.onRefresh(() => load().catch((e) => console.error("groceries:", e)));
      return load(); // if this fails, the frame shows why in the tile
    },
  };
}

// ---- the tile

/** How long a ticked item stays, for a tap that was a mistake. */
const UNDO_MS = 4000;

function tile(el, frame) {
  let state = { items: [], cats: [] };
  const going = new Map();
  const count = make("span", { className: "count" });
  const list = make("div", { className: "groups off" });
  const scroll = make("div", { className: "scroll", onscroll: () => fade() }, list);
  const problem = make("p", { className: "problem", role: "alert", hidden: true });
  el.append(make("div", { className: "tile" },
    make("button", { className: "open", "aria-label": "Groceries. Open", onclick: () => frame.openFull() }, "Groceries", count, icon("more")), scroll, problem));

  /** Fades the bottom edge only while there's more below. */
  const fade = () => scroll.classList.toggle("more", scroll.scrollTop + scroll.clientHeight < scroll.scrollHeight - 4);
  const draw = () => {
    const open = state.items.filter((i) => !i.done || going.has(i.id));
    count.textContent = open.filter((i) => !going.has(i.id)).length || "";
    redraw(list, open.length
      ? sections({ ...state, items: open }, (i) => make("li", { "data-id": i.id }, check(i.text, going.has(i.id), () => tick(i.id, !going.has(i.id)), faceOf(frame, i.by))))
      : [make("p", { className: "none" }, "Nothing to buy")]);
    fade();
  };
  const forget = (id) => { clearTimeout(going.get(id)); going.delete(id); };
  const data = connect(frame, (next) => {
    state = next;
    // Brought back on another screen.
    for (const id of going.keys()) if (!state.items.find((i) => i.id === id)?.done) forget(id);
    draw();
  });
  const mark = (id, done) => { state = { ...state, items: state.items.map((i) => (i.id === id ? { ...i, done: done ? Date.now() : null } : i)) }; };
  const tick = async (id, done) => {
    forget(id);
    if (done) going.set(id, setTimeout(() => { going.delete(id); draw(); }, UNDO_MS));
    mark(id, done);
    draw();
    try {
      await data.send("done", { id, done });
      problem.hidden = true;
    } catch (e) {
      forget(id);
      mark(id, !done);
      draw();
      problem.textContent = e.message;
      problem.hidden = false;
    }
  };
  return { start: data.start, stop: () => [...going.values()].forEach(clearTimeout) };
}

// ---- the full page

/** Back to the wall after this long untouched, or longer with something half done. */
const IDLE_MS = 2 * 60_000;
const IDLE_BUSY_MS = 10 * 60_000;

/**
 * What someone is in the middle of. Outside the page, because a keyboard opening can resize the screen, and then the frame
 * draws the page again. `mode` is the list, "bought" (checking what was) or "categories"; `edit` is one item or category.
 */
const nothing = () => ({ mode: "list", add: "", edit: null, got: null });
let doing = nothing();

function page(el, frame) {
  let state = { items: [], cats: [], people: [], problem: "" };
  let idle;
  const title = make("h1");
  const back = make("button", { className: "btn back", "aria-label": "Back" }, icon("back"), make("span", { className: "words" }, "Back"));
  const buttons = make("div", { className: "acts" });
  const problem = make("p", { className: "problem", role: "alert" });
  const note = make("div", { className: "note" });
  const add = make("input", { value: doing.add, placeholder: "Add items: milk, eggs…", maxLength: 1000, autocomplete: "off", enterKeyHint: "done", "aria-label": "Add items, with commas between" });
  const body = make("div", { className: "body" });

  const leave = () => {
    doing = nothing();
    frame.close();
  };
  const stir = () => {
    clearTimeout(idle);
    if (!frame.example) idle = setTimeout(leave, doing.add || doing.edit || doing.mode !== "list" ? IDLE_BUSY_MS : IDLE_MS);
  };
  /** Does one thing, and says so if it didn't work. */
  const act = async (path, what) => {
    try {
      await data.send(path, what);
      problem.textContent = "";
      return true;
    } catch (e) {
      problem.textContent = e.message;
      return false;
    }
  };
  const go = (changes) => {
    if (changes.mode) body.scrollTop = 0;
    doing = { ...doing, edit: null, ...changes };
    problem.textContent = "";
    draw(true);
    stir();
  };
  back.onclick = () => (doing.mode === "list" ? leave() : go({ mode: "list" }));

  /** A form in place of a row. Its fields keep what's typed in `doing.edit`. */
  const editor = (save, ...children) => make("form", {
    onsubmit: (e) => { e.preventDefault(); save(); },
    onkeydown: (e) => { if (e.key === "Escape") go({}); },
  }, ...children);
  const field = (key, label) => make("input", { value: doing.edit[key], maxLength: 80, autocomplete: "off", placeholder: label, "aria-label": label, oninput: (e) => { doing.edit[key] = e.target.value; stir(); } });

  const itemEditor = (item) => {
    const chips = make("div", { className: "chips", role: "group", "aria-label": "Category" });
    const other = field("name", "Name the new category");
    const drawChips = () => {
      const { cat } = doing.edit;
      const chip = (id, name) => make("button", { className: "btn", type: "button", "aria-pressed": String(cat === id), onclick: () => { doing.edit.cat = id; drawChips(); if (id === "new") other.focus(); stir(); } }, name);
      chips.replaceChildren(...state.cats.map((c) => chip(c.id, c.name)), chip("new", "New category"));
      other.hidden = cat !== "new";
    };
    drawChips();
    const whose = make("div", { className: "chips", role: "group", "aria-label": "Added by", hidden: !state.people.length });
    const drawWhose = () => whose.replaceChildren("Added by", ...[...state.people, { id: null, name: "Nobody" }].map((p) =>
      make("button", { className: "btn", type: "button", "aria-pressed": String(doing.edit.by === p.id), onclick: () => { doing.edit.by = p.id; drawWhose(); stir(); } }, faceOf(frame, p.id), p.name)));
    drawWhose();
    const save = async () => {
      const { text, cat, name } = doing.edit;
      // A category that nobody touched isn't a choice.
      const category = cat === "new" ? { name } : cat && cat !== item.cat ? cat : undefined;
      const by = doing.edit.by === item.by ? undefined : doing.edit.by;
      if (await act("edit", { id: item.id, text, category, by })) go({});
    };
    return editor(save, field("text", "Item"), chips, other, whose,
      make("button", { className: "btn main" }, "Save"),
      make("button", { className: "btn", type: "button", onclick: () => go({}) }, "Cancel"),
      make("button", { className: "btn bad", type: "button", onclick: async () => { if (await act("remove", { ids: [item.id] })) go({}); } }, "Remove"));
  };
  /** Asks again who's there. Whoever they say added this, and whatever they add next is theirs too. No answer changes nothing. */
  const askAgain = async (i) => {
    const who = await frame.who(true);
    if (who && who.id !== i.by) await act("by", { id: i.id, by: who.id });
    stir();
  };
  const faceButton = (i) => {
    const face = faceOf(frame, i.by);
    return face && make("button", { className: "icon", "aria-label": `${i.text} was added by ${i.by.name ?? state.people.find((p) => p.id === i.by)?.name}. Change`, "data-key": "by", onclick: () => askAgain(i) }, face);
  };
  const itemRow = (i) => make("li", { "data-id": i.id }, ...(doing.edit?.id === i.id ? [itemEditor(i)] : [
    check(i.text, !!i.done, () => act("done", { id: i.id, done: !i.done })),
    faceButton(i),
    !i.done && make("button", { className: "icon", "aria-label": `Change ${i.text}`, "data-key": "edit", onclick: () => go({ edit: { id: i.id, text: i.text, cat: i.cat, name: "", by: i.by } }) }, icon("edit")),
    i.was && make("button", { className: "was", "aria-label": `Put back ${i.was}`, "data-key": "was", onclick: () => act("unfix", { id: i.id }) }, icon("undo"), make("span", {}, `was ${i.was}`)),
  ]));

  const catRow = (c, at) => {
    if (doing.edit?.id === c.id) {
      const button = make("button", { className: "btn main" });
      const name = field("name", "Category");
      const label = () => {
        const other = state.cats.find((x) => x.id !== c.id && x.name.toLowerCase() === name.value.trim().toLowerCase());
        button.textContent = other ? `Put together with ${other.name}` : "Save";
      };
      name.addEventListener("input", label);
      label();
      return make("li", { "data-id": c.id }, editor(async () => { if (await act("rename", { id: c.id, name: name.value })) go({}); }, name, button,
        make("button", { className: "btn", type: "button", onclick: () => go({}) }, "Cancel")));
    }
    const move = (by) => {
      const ids = state.cats.map((x) => x.id);
      ids.splice(at + by, 0, ...ids.splice(at, 1));
      return act("order", { ids });
    };
    return make("li", { "data-id": c.id }, make("b", {}, c.name, make("small", {}, `${c.knows} ${c.knows === 1 ? "item" : "items"}`)),
      make("button", { className: "icon", disabled: !at, "aria-label": `Move ${c.name} up`, "data-key": "up", onclick: () => move(-1) }, icon("up")),
      make("button", { className: "icon", disabled: at === state.cats.length - 1, "aria-label": `Move ${c.name} down`, "data-key": "down", onclick: () => move(1) }, icon("down")),
      make("button", { className: "icon", "aria-label": `Rename ${c.name}`, "data-key": "edit", onclick: () => go({ edit: { id: c.id, name: c.name } }) }, icon("edit")));
  };

  const modes = {
    list() {
      const open = state.items.filter((i) => !i.done);
      const ticked = state.items.filter((i) => i.done).sort((a, b) => b.done - a.done);
      title.replaceChildren("Groceries", make("span", { className: "count" }, open.length || ""));
      return {
        buttons: [
          state.cats.length > 0 && make("button", { className: "btn tags", title: "Categories", "aria-label": "Categories", onclick: () => go({ mode: "categories" }) }, make("span", { className: "words" }, "Categories"), icon("tags")),
          state.items.length > 0 && make("button", { className: "btn", onclick: () => go({ mode: "bought", got: new Set(state.items.map((i) => i.id)) }) }, "Done shopping"),
        ],
        rows: [
          open.length ? make("div", { className: "groups" }, ...sections({ ...state, items: open }, itemRow)) : make("p", { className: "none" }, ticked.length ? "Everything's ticked off." : "Nothing to buy yet."),
          ticked.length > 0 && make("section", { className: "got off" }, make("h2", {}, "In the basket"), make("ul", {}, ...ticked.map(itemRow))),
        ],
      };
    },
    // Everything starts as bought, because usually it was. Something added meanwhile isn't.
    bought() {
      const { got } = doing;
      const bought = state.items.filter((i) => got.has(i.id));
      title.replaceChildren("What did you get?");
      return {
        buttons: [make("button", { className: "btn main", disabled: !bought.length, onclick: async () => { if (await act("remove", { ids: bought.map((i) => i.id) })) go({ mode: "list" }); } }, `Clear ${bought.length}`)],
        rows: [
          make("p", { className: "note" }, "Untick what you didn't get. It stays on the list."),
          make("div", { className: "groups" }, ...sections(state, (i) => make("li", { "data-id": i.id }, check(i.text, got.has(i.id), () => { got.has(i.id) ? got.delete(i.id) : got.add(i.id); draw(); stir(); })))),
        ],
      };
    },
    categories() {
      title.replaceChildren("Categories");
      return {
        buttons: [],
        rows: [make("p", { className: "note" }, "Put them in the order you walk through the shop. Two with the same name become one."), make("ul", { className: "cats" }, ...state.cats.map(catRow))],
      };
    },
  };

  function draw(fresh = false) {
    if (doing.edit && ![...state.items, ...state.cats].some((x) => x.id === doing.edit.id)) { doing.edit = null; fresh = true; }
    form.hidden = doing.mode !== "list";
    note.hidden = !state.problem || doing.mode !== "list";
    note.replaceChildren(make("span", {}, state.problem), ...(state.canRetry ? [make("button", { className: "btn", onclick: () => act("sort", {}) }, "Try again")] : []));
    // Someone else's change must not take a field away from under a keyboard.
    if (!fresh && doing.edit && body.querySelector("form")) return;
    const now = modes[doing.mode]();
    buttons.replaceChildren(...now.buttons.filter(Boolean));
    redraw(body, now.rows.filter(Boolean));
    if (fresh && doing.edit) body.querySelector("form input")?.focus();
  }
  const data = connect(frame, (next) => {
    const first = !body.firstChild;
    state = next;
    draw();
    // Drawn again in the middle of a change, which could be far down the list.
    if (first) body.querySelector("form")?.scrollIntoView({ block: "nearest" });
  });

  add.oninput = () => { doing.add = add.value; stir(); };
  const form = make("form", {
    onsubmit: async (e) => {
      e.preventDefault();
      const text = add.value.trim();
      add.focus();
      if (!text) return;
      // Asking who it is never holds up the list. If they aren't known yet, the items get their face once they answer.
      const go = Math.random().toString(36).slice(2);
      const asking = Promise.resolve(frame.who?.() ?? null);
      const who = await Promise.race([asking, new Promise((ok) => setTimeout(ok))]);
      if (who === undefined) asking.then((they) => they && act("by", { go, by: they.id }));
      if (!(await act("add", { text, go, by: who?.id ?? null }))) return;
      // Unless they were already writing the next one.
      if (add.value.trim() === text) add.value = doing.add = "";
      add.focus();
      stir();
    },
  }, add, make("button", { className: "btn main" }, "Add"));

  el.append(make("div", { className: "page", onpointerdown: stir, onkeydown: stir },
    make("div", { className: "head" }, make("div", { className: "top" }, back, title, form, buttons), problem, note), body));
  if (doing.add) add.focus();
  stir();
  return { start: data.start, stop: () => clearTimeout(idle) };
}

export async function mount(el, frame) {
  el.append(make("style", { textContent: css }));
  const { start, stop } = (frame.view === "page" ? page : tile)(el, frame);
  try {
    await start();
  } catch (e) {
    stop();
    throw e;
  }
  return stop;
}
