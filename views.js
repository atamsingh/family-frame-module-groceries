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

  /* The tile. The rows are as large as they fit: see fit(). --row is how high a finger needs them.
     --zoom is how large everything is, next to how it is at 100 percent: what someone chose, or less when that doesn't fit.
     --high and --wide are a hundredth of the room for .say, at 100 percent and then as much larger or smaller. */
  .tile { --zoom: var(--text-scale, 1); --high: 1cqh; --wide: 1cqw; font-size: calc(1em / var(--text-scale, 1) * var(--zoom)); --tap: max(2em, var(--row)); height: 100%; box-sizing: border-box; padding: .35em .5em; overflow: hidden; display: grid; grid-template: "head" auto "list" minmax(0, 1fr) "more" auto "problem" auto / minmax(0, 1fr); }
  @media (pointer: coarse) { .tile { font-size: max(12px, max(1em / var(--text-scale, 1), 12px) * var(--zoom)); } }
  .tile header { grid-area: head; display: flex; align-items: center; gap: .4em; }
  .open { flex: 1; min-width: 0; min-height: var(--tap); padding: 0 .4em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .plus { width: var(--tap); height: var(--tap); flex: none; display: grid; place-items: center; border-radius: .6em; background: var(--field); }
  .tile .list { grid-area: list; column-gap: 1em; overflow: hidden; padding: 0 .4em; }
  .tile section { padding-bottom: calc(.4em + var(--air) / 2); }
  .tile .check { width: 100%; padding: max(.2em + var(--air) / 2, (var(--row) - 1.3em) / 2) 0; }
  .tile .name { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: var(--lines); overflow: hidden; }
  .tile .strict .word { overflow-wrap: normal; }
  .tile .one .line { flex-wrap: nowrap; } .tile .one .name { display: block; white-space: nowrap; flex: none; max-width: 100%; }
  .tile .few .face { margin-left: 0; }
  .tile .plain h2 { display: none; }
  .tile .plain { column-fill: auto; } .tile .plain section { padding: 0; break-inside: auto; }
  .more { grid-area: more; white-space: nowrap; padding: .1em .4em; color: var(--dim); font-weight: 600; }
  .tile .problem { grid-area: problem; padding: .1em .4em; }
  /* Low: the button next to the rows, and no title. Narrow: no title and no boxes, so the words have all of it. */
  .low { grid-template: "list head" minmax(0, 1fr) "more head" auto "problem problem" auto / minmax(0, 1fr) auto; }
  .low .open, .low.slim header, .slim .title, .narrow .check svg, .narrow .face { display: none; }
  .low .list { align-self: center; max-height: 100%; }
  .narrow .check { border-bottom: 1px solid var(--line); } .narrow .more { font-size: .85em; }
  .slim .open { padding-right: 0; } .slim .count { margin: 0; color: var(--accent); font-weight: 700; }
  .slim:not(.narrow, .tight) .count:not(:empty)::after { content: " to buy"; } .slim:has(.say:not([hidden])) .count { display: none; }
  .low:has(.problem:not(:empty)) > :not(.problem) { display: none; } .low .problem { grid-area: 1 / 1 / -1 / -1; align-self: center; }

  /* One thing to say, as large as there's room for: how many there are, or that there's nothing. */
  .say { grid-area: list; container-type: size; min-width: 0; }
  .say > span { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: min(4cqh, .6em); text-align: center; line-height: 1.15; }
  .say svg { width: min(40 * var(--high), 56 * var(--wide), 8em); height: auto; color: var(--accent); stroke-width: 1.5; }
  .say b { font: 700 min(66 * var(--high), 76 * var(--wide) / (var(--digits) * .62), 9em)/1 var(--font-display); color: var(--accent); }
  .say p { font-size: max(.95em, min(14 * var(--high), 11 * var(--wide), 2.4em)); font-weight: 600; }
  .say small { display: none; margin-top: .3em; color: var(--dim); font-weight: 400; font-size: .65em; }
  @container (min-width: 16em) and (min-height: 9em) { .say small { display: block; } }
  @container (min-aspect-ratio: 5/2) {
    .say > span { flex-direction: row; gap: min(3cqw, 1.2em); text-align: left; }
    .say svg { width: min(64 * var(--high), 20 * var(--wide), 8em); }
    .say p { font-size: max(1em, min(36 * var(--high), 6 * var(--wide), 2.4em)); }
  }

  /* Sized in cells, like the tiles: 1em is 0.3 of one, and the top row is one cell. Only fingers need more. */
  .page { --tap: 2.2em; container-type: inline-size; height: 100%; display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); }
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
  /* On a phone the title comes first: a button beside it that's too long for the rest gets two lines. */
  @container (max-width: 24em) {
    .top { grid-template-columns: auto minmax(min-content, 1fr) auto; column-gap: .35em; } .acts { gap: .35em; } h1 { white-space: normal; }
    .acts .btn:not(.tags) { padding: .3em .45em; font-size: .9em; line-height: 1.1; text-align: center; justify-content: center; }
  }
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
  .page li form { flex: 1; min-width: 0; padding: .5em 0; }
  .page li input { flex-basis: 100%; }
  .chips { flex: 1 1 100%; min-width: 0; align-items: center; } .chips .btn { max-width: 100%; overflow-wrap: anywhere; } .chips .face { font-size: .9em; }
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
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  basket: '<path d="M3.5 10h17l-2 9.5h-13zM8 10l3-5.5M16 10l-3-5.5M9.5 13.5v2.5M14.5 13.5v2.5"/>',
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

/** How long a problem is shown. On a wall, nobody comes by to close it. */
const PROBLEM_MS = 10_000;

/** More than any tile has room for. */
const MOST_ROWS = 90;

/**
 * Picks the first look that everything fits in, in as few columns as it takes. If there's none, a `last` one, in the
 * columns that show the most. `fits(look, columns, shown, strict)` tries one. Strict is without breaking a word in two,
 * which happens only where even one column is too narrow for it.
 */
export function choose(count, looks, most, fits) {
  const ways = [...Array.from({ length: most }, (_, i) => ({ columns: i + 1, strict: true })), { columns: 1, strict: false }];
  for (const strict of [true, false])
    for (const look of looks)
      for (const way of ways) if (!look.last && way.strict === strict && fits(look, way.columns, count, strict)) return { look, ...way, shown: count };
  let best = { shown: 0 };
  for (const look of looks.filter((look) => look.last))
    for (const way of ways) {
      let [shown, high] = [0, count - 1];
      while (shown < high) {
        const half = Math.ceil((shown + high) / 2);
        if (fits(look, way.columns, half, way.strict)) shown = half;
        else high = half - 1;
      }
      if (shown > best.shown) best = { look, ...way, shown };
    }
  return best.shown ? best : { look: { ...looks.at(-1), lines: 1 }, columns: 1, strict: false, shown: 1, forced: true };
}

/**
 * How large to make everything, next to 100 percent: what someone chose, or the largest below it that fits. Smaller always
 * fits. It goes down in steps of five hundredths, so choosing more never gives less.
 */
export function zoomFor(chosen, fits) {
  let percent = Math.round(chosen * 100);
  while (!fits(percent / 100) && percent > 100) percent = Math.max(100, percent - 5);
  return percent / 100;
}

/**
 * The looks with letters like in `look`, the one that was best at 100 percent: with everything in them, and then with less.
 * `shrink` is for letters that get smaller than 1em, which is never too small to read.
 */
export function alike(looks, look, shrink = 1) {
  const same = looks.filter((l) => l.size === look.size && !l.last);
  const less = { size: look.size, plain: looks.at(-1).plain, lines: 2, last: true };
  return [...same, { ...look, last: false }, less].map((l) => ({ ...l, size: Math.max(l.size * shrink, Math.min(l.size, 1)) }));
}

/**
 * Lays out the rows of a list, and says how many of the `total` there's no room for. Gives what `choose` chose, and if it `fitted`.
 * With `whole`, no word may break in two.
 */
function fit(list, more, total, looks, most, whole) {
  const rows = [...list.querySelectorAll("li")];
  const groups = [...list.querySelectorAll("section")];
  // Very long words may break at any size, or one of them would make all the others small.
  const words = [...list.querySelectorAll(".name, h2")].filter((el) => !/\S{18}/.test(el.textContent));
  for (const el of words) el.classList.add("word");
  const lines = [...list.querySelectorAll(".line, .line .name")];
  const wide = (el) => el.scrollWidth > el.clientWidth + 1;
  const room = list.parentElement.clientHeight / parseFloat(getComputedStyle(list.parentElement).fontSize);
  const lay = (look, columns, shown, strict) => {
    list.style.fontSize = `${look.size}em`;
    list.style.columnCount = columns;
    list.style.setProperty("--lines", look.lines ?? 99);
    list.classList.toggle("plain", !!look.plain);
    list.classList.toggle("one", !!look.one);
    list.classList.toggle("strict", strict);
    rows.forEach((row, i) => { row.hidden = i >= shown; });
    for (const group of groups) group.hidden = group.querySelector("li").hidden;
    more.hidden = shown === total;
    more.textContent = `and ${total - shown} more`;
  };
  const fits = (look, columns, shown, strict) => {
    if (shown === rows.length && shown < total) return false;
    if (whole && !strict) return false;
    if (shown * look.size * 1.25 > room * columns) return false; // never, so don't try
    lay(look, columns, shown, strict);
    if (list.scrollHeight > list.clientHeight + 1 || list.scrollWidth > list.clientWidth + 1) return false;
    if (strict && words.some(wide)) return false;
    if (look.one && lines.some(wide)) return false;
    // A heading at the bottom of a column, with its items in the next.
    return look.plain || !groups.some((group) => group.children.length > 1 && !group.hidden && group.children[0].offsetLeft !== group.children[1].offsetLeft);
  };
  list.style.setProperty("--air", "0em");
  const best = choose(rows.length, looks, most, fits);
  let fitted = false;
  // What's left over goes between the rows.
  for (const air of [0.8, 0.6, 0.4, 0.2, 0]) {
    list.style.setProperty("--air", `${air}em`);
    if ((fitted = fits(best.look, best.columns, best.shown, best.strict))) break;
  }
  lay(best.look, best.columns, best.shown, best.strict);
  return { ...best, fitted: fitted && !best.forced };
}
const inside = (box) => box.scrollHeight <= box.clientHeight + 1 && box.scrollWidth <= box.clientWidth + 1;

/**
 * How the rows can look, best first. Large letters are for items that then still fit on one line, with the face. A tile
 * without room for more than a few rows, `high`, leaves out the headings before it leaves out items.
 */
export function looksFor({ cols, rows }, count, high) {
  const largest = count < 3 ? Math.min(4.5, Math.max(3.4, Math.min(cols, rows) * 0.5)) : Math.min(2.6, Math.max(2, Math.min(cols, rows) * 0.22));
  const sizes = [cols < 3 ? 0.9 : 1];
  while (sizes[0] * 1.08 < largest) sizes.unshift(sizes[0] * 1.08);
  const looks = (plain) => [...sizes.filter((size) => size > 1.4).map((size) => ({ size, plain, one: true })), ...sizes.map((size) => ({ size, plain }))];
  const few = high < 6.5;
  const plain = rows < 3 || (few && count < 3);
  const least = { size: sizes.at(-1), plain: few, lines: 2 };
  return [...looks(plain), ...(few && !plain ? looks(true) : []), least, { ...least, last: true }];
}

/**
 * Whether something among the items was tapped, going by the path of the tap: ticking has just replaced the box it was on. The
 * path goes on into the frame's own page, so only what's inside the tile counts.
 */
export const amongItems = (path, tile) => path.slice(0, path.indexOf(tile)).some((at) => at.localName === "section");

function tile(el, frame) {
  let latest = { items: [], cats: [] };
  let state = latest;
  let sending = 0;
  let timer, told;
  // Ticked here a moment ago. They leave together, so rows don't move under a finger that's ticking several.
  const going = new Set();
  const count = make("span", { className: "count" });
  const list = make("div", { className: "list off" });
  const more = make("button", { className: "more", hidden: true });
  const say = make("button", { className: "say", hidden: true });
  const problem = make("p", { className: "problem", role: "alert" });
  const title = make("button", { className: "open", "aria-label": "Groceries. Open" }, make("span", { className: "title" }, "Groceries"), count);
  const { cols, rows, cell } = frame;
  const finger = matchMedia("(pointer: coarse)").matches ? Math.min(44, Math.max(32, cell * 0.55)) : 0;
  const box = make("div", {
    className: `tile${rows < 3 ? " low" : ""}${cols < 4 ? " slim" : ""}${cols < 3 ? " narrow" : ""}`,
    // Anywhere but among the items, where it was meant for one.
    onclick: (e) => { if (!amongItems(e.composedPath(), box)) frame.openFull(state.items.some((i) => !i.done) ? null : { add: true }); },
  },
  make("header", {},
    title,
    make("button", { className: "plus", "aria-label": "Add items", onclick: (e) => { e.stopPropagation(); frame.openFull({ add: true }); } }, icon("plus"))),
  list, more, say, problem);
  box.querySelector("header").style.fontSize = `${cols < 4 || rows < 4 ? 1 : Math.min(1.6, Math.max(1.1, Math.min(cols, rows) * 0.17))}em`;
  box.style.setProperty("--row", `${finger}px`);
  el.append(box);

  /** Shows one thing in place of the list: a number or an icon, and words. */
  const tell = (big, words, hint = "") => {
    say.replaceChildren(make("span", {}, big, make("p", {}, words, hint && make("small", {}, hint))));
    say.hidden = false;
    list.hidden = more.hidden = true;
  };
  /** Everything at 100 percent first. That decides how large the rows are, and then it all gets larger or smaller together. */
  const layOut = () => {
    for (const name of ["--high", "--wide"]) box.style.removeProperty(name);
    let first, em, room;
    const at = (zoom) => {
      box.style.setProperty("--zoom", zoom);
      for (const [name, most] of Object.entries(room ?? {})) box.style.setProperty(name, `${(most / 100) * zoom}px`);
      const now = parseFloat(getComputedStyle(box).fontSize);
      em ??= now;
      const done = place(zoom, zoom === 1 ? undefined : (looks) => alike(looks, first.look, em * zoom / now), first);
      first ??= done;
      return done.fitted && done.listed === first.listed && [box, title, more].every(inside);
    };
    at(1);
    const chosen = frame.text ?? 1;
    if (chosen === 1) return;
    const { height, width } = getComputedStyle(say);
    room = { "--high": parseFloat(height) || 0, "--wide": parseFloat(width) || 0 };
    zoomFor(chosen, at);
  };
  /** Gives what `fit` gives, and if the rows are `listed`. `first` is what that was at 100 percent. */
  const place = (zoom, pick = (looks) => looks, first = {}) => {
    const shown = state.items.filter((i) => !i.done || going.has(i.id)).length;
    box.classList.toggle("slim", cols < 4);
    box.classList.remove("tight");
    if (title.scrollWidth > title.clientWidth) box.classList.add("slim"); // a small screen, or a wide font
    box.classList.toggle("tight", zoom > 1 && title.scrollWidth > title.clientWidth); // only the number, then
    if (!shown) {
      tell(icon("basket"), "Nothing to buy", "Tap to add something");
      return { fitted: inside(say) };
    }
    say.hidden = true;
    list.hidden = false;
    list.classList.toggle("few", shown < 3 && cols > 5); // on a wide row, the face is lost at the other end
    const high = box.clientHeight / Math.max(finger, 1.7 * parseFloat(getComputedStyle(box).fontSize));
    // With room for only one or two of them, how many there are says more, unless someone wants larger letters.
    const best = fit(list, more, shown, pick(looksFor(frame, shown, high)), Math.max(1, Math.floor(cols / 2.4 / zoom)), first.strict);
    if (best.shown >= Math.min(shown, first.listed ? 1 : 3)) return { ...best, listed: true };
    const number = make("b", {}, String(shown));
    number.style.setProperty("--digits", String(shown).length);
    tell(number, "to buy");
    return { ...best, fitted: inside(say) };
  };

  /** What the list was laid out for. */
  let drawn = {};
  const draw = () => {
    const open = state.items.filter((i) => !i.done || going.has(i.id));
    count.textContent = open.filter((i) => !going.has(i.id)).length || "";
    const now = { rows: JSON.stringify([groupsOf({ ...state, items: open }).map((g) => [g.name, g.items.map((i) => [i.id, i.text, i.by])]), frame.people?.()]), problem: problem.textContent };
    // While someone's ticking, only the boxes change: no row moves, and none is replaced under a finger.
    if (now.problem === drawn.problem && (going.size || now.rows === drawn.rows)) {
      for (const row of list.querySelectorAll("li")) {
        const box = row.querySelector(".check");
        const ticked = going.has(row.dataset.id);
        if (box.getAttribute("aria-checked") === String(ticked)) continue;
        box.setAttribute("aria-checked", String(ticked));
        box.querySelector("svg").replaceWith(icon(ticked ? "ticked" : "box"));
      }
      return;
    }
    drawn = now;
    let left = MOST_ROWS;
    const some = groupsOf({ ...state, items: open }).flatMap((g) => g.items).filter(() => left-- > 0);
    redraw(list, sections({ ...state, items: some }, (i) => make("li", { "data-id": i.id }, check(i.text, going.has(i.id), () => tick(i.id, !going.has(i.id)), faceOf(frame, i.by)))));
    layOut();
  };
  /** Shows the newest answer, unless one is still on its way that knows about the last tap. */
  const settle = () => {
    if (sending) return;
    state = latest;
    for (const id of going) if (!state.items.find((i) => i.id === id)?.done) going.delete(id); // brought back on another screen
    draw();
  };
  const data = connect(frame, (next) => { latest = next; settle(); });
  const complain = (text) => {
    problem.textContent = text;
    clearTimeout(told);
    if (text) told = setTimeout(() => { problem.textContent = ""; draw(); }, PROBLEM_MS);
  };
  const tick = async (id, done) => {
    if (frame.example) return;
    done ? going.add(id) : going.delete(id);
    clearTimeout(timer);
    timer = setTimeout(() => { going.clear(); draw(); }, UNDO_MS);
    // Shown at once. If it doesn't work, what the server said last comes back.
    state = { ...state, items: state.items.map((i) => (i.id === id ? { ...i, done: done ? Date.now() : null } : i)) };
    draw();
    sending++;
    try {
      await data.send("done", { id, done });
      complain("");
    } catch (e) {
      going.delete(id);
      complain(e.message);
    }
    sending--;
    settle();
  };

  // Fonts differ in width, and may arrive after the items.
  const again = () => requestAnimationFrame(layOut);
  frame.onTheme?.(again);
  document.fonts.addEventListener("loadingdone", again);
  return { start: data.start, stop: () => { clearTimeout(timer); clearTimeout(told); document.fonts.removeEventListener("loadingdone", again); } };
}

// ---- the full page

/** After this long it's someone else at the wall, who shouldn't find half of what was going on. Going back to the wall is up to the frame. */
const FORGET_MS = 10 * 60_000;

/**
 * What someone is in the middle of. Outside the page, because a keyboard opening can resize the screen, and then the frame
 * draws the page again. `at` is the last touch. `mode` is the list, "bought" (checking what was) or "categories"; `edit` is one item or category.
 */
const nothing = () => ({ mode: "list", add: "", edit: null, got: null, at: Date.now() });
let doing = nothing();

function page(el, frame) {
  if (Date.now() - doing.at > FORGET_MS) doing = nothing();
  let state = { items: [], cats: [], people: [], problem: "" };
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
  const stir = () => { doing.at = Date.now(); };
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
  /** Asks who added this. Closing the question changes nothing. */
  const askWhose = async (i) => {
    const by = await frame.pick("Who added this?");
    if (by !== undefined && by !== i.by) await act("by", { id: i.id, by });
    stir();
  };
  const faceButton = (i) => {
    const face = faceOf(frame, i.by);
    return face && make("button", { className: "icon", "aria-label": `${i.text} was added by ${i.by.name ?? state.people.find((p) => p.id === i.by)?.name}. Change`, "data-key": "by", onclick: () => askWhose(i) }, face);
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
          state.items.length > 0 && make("button", { className: "btn", onclick: () => go({ mode: "bought", some: ticked.length > 0, got: new Set((ticked.length ? ticked : open).map((i) => i.id)) }) }, "Done shopping"),
        ],
        rows: [
          open.length ? make("div", { className: "groups" }, ...sections({ ...state, items: open }, itemRow)) : make("p", { className: "none" }, ticked.length ? "Everything's ticked off." : "Nothing to buy yet."),
          ticked.length > 0 && make("section", { className: "got off" }, make("h2", {}, "In the basket"), make("ul", {}, ...ticked.map(itemRow))),
        ],
      };
    },
    // What's in the basket starts as bought. With an empty basket that's everything, because usually it was. Something added meanwhile isn't.
    bought() {
      const { got } = doing;
      const bought = state.items.filter((i) => got.has(i.id));
      title.replaceChildren("What did you get?");
      return {
        buttons: [make("button", { className: "btn main", disabled: !bought.length, onclick: async () => { if (await act("remove", { ids: bought.map((i) => i.id) })) go({ mode: "list" }); } }, `Clear ${bought.length}`)],
        rows: [
          make("p", { className: "note" }, doing.some ? "This is what you ticked off. Tick anything else you got. The rest stays on the list." : "Untick what you didn't get. It stays on the list."),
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
  if (doing.add || frame.opened?.add) add.focus();
  stir();
  return { start: data.start, stop: () => {} };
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
