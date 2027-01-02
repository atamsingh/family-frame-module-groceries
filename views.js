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
  .line { flex: 1; min-width: 0; display: flex; }
  .check svg { color: var(--dim); }
  .check[aria-checked=true] svg { color: var(--accent); }
  .off .check[aria-checked=true] { color: var(--dim); } .off .check[aria-checked=true] .name { text-decoration: line-through; }
  .page li, .whole { break-inside: avoid; }
  .problem { color: var(--danger); }

  /* The tile. How a list looks is further down, the same as in Chores and Notes. --zoom is how large someone wants the letters. */
  .part { grid-template-rows: auto minmax(0, 1fr) auto; }
  .plus { width: var(--row); height: var(--row); font-size: var(--title); flex: none; display: grid; place-items: center; border-radius: .5em; background: var(--field); } .plus svg { width: 1.1em; height: 1.1em; }
  .open { flex: 0 1 auto; min-width: 0; align-self: stretch; display: flex; align-items: center; gap: .5em; white-space: nowrap; }
  .open .count { margin: 0; } .head .plus:nth-child(2) { margin-left: auto; }
  .list { min-height: 0; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); }
  .tile .check { width: 100%; min-height: calc(var(--row) + var(--air)); gap: 0; align-items: center; line-height: 1.2; }
  .tile .check svg { width: 1.5em; height: 1.5em; margin: -.2em .38em -.2em -.13em; }
  .tile .line { align-items: center; padding: calc(.15em + var(--air) / 2) 0; } .tile .name { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: var(--lines); overflow: hidden; font-weight: 500; }
  .tile .line .face { font-size: .833em; margin: -.3em 0 -.3em auto; }
  .tile .bare .face { display: none; }
  .tile li { list-style: none; } .tile .few .face { margin-left: .45em; }
  .slim .title { display: none; } .slim .open .count { color: var(--accent); font-size: var(--title); font-weight: 700; } .slim:not(.tight) .open .count:not(:empty)::after { content: " to buy"; }
  .tile .problem { padding-top: .2em; } .tile .problem:empty { display: none; }
  .tiny .part { grid-template-rows: minmax(0, 1fr) auto; }
  .low:has(.problem:not(:empty)) .part > :not(.problem) { display: none; }

  /* One thing to say, as large as there's room for: how many there are, or that there's nothing. */
  .say { container-type: size; min-width: 0; align-self: stretch; }
  .say > span { --high: calc(1cqh * var(--zoom)); --wide: calc(1cqw * var(--zoom)); height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: min(4cqh, .6em); text-align: center; line-height: 1.15; }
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
  .page > .head { padding: .55em .9em; display: grid; gap: .5em; }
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

// ---- How a list fits its tile ------------------------------------------------------------------------------------------
// The same in Chores, Groceries and Notes, so that they look like a family next to each other: change it in all three.
// The letters are as small as is easy to read from a few metres, and a list takes the columns it needs to be there whole.
// Only when there's nothing more to tell do they grow.

/** The sizes of letters, in em. An em is 0.3 of a cell. */
export const STEPS = [3.2, 2.5, 2, 1.6, 1.3, 1.15, 1, 0.9, 0.75];
/** The largest letters for so many things. Long lists stay calm. */
export const largest = (count) => (count < 2 ? 3.2 : count < 4 ? 2 : count < 7 ? 1.6 : 1.3);
/** What's in the tile, in em: the room around it, the heading, the space between columns, and a group's heading and small words next to the letters. */
const PAD = { x: 0.7, y: 0.36 }, GAP = 1.2, HEAD = 0.86, SMALL = 0.83, LINE = 1.2;

let ruler;
const widths = new Map(); // forgotten when a font arrives
/** How wide each word is, in em, in the letters of `style`. */
function wordsOf(text, { fontFamily, letterSpacing = "0", fontSize = "1" }, weight) {
  const key = [weight, fontFamily, letterSpacing, fontSize, text].join("\n");
  if (widths.has(key)) return widths.get(key);
  ruler ??= document.createElement("canvas").getContext("2d");
  ruler.font = `${weight} 100px ${fontFamily}`;
  const apart = (parseFloat(letterSpacing) || 0) / parseFloat(fontSize);
  const wide = (word) => ruler.measureText(word).width / 100 + word.length * apart;
  const words = { space: wide(" "), words: text.split(/\s+/).map((word) => ({ wide: wide(word), long: word.length > 17 })) };
  if (widths.size > 2000) widths.clear();
  widths.set(key, words);
  return words;
}

/** How wide words are on one line, in em. */
const wideOf = ({ words, space }) => words.reduce((x, w, i) => x + w.wide + (i ? space : 0), 0);

/** How many lines words take in a width, and whether an ordinary one had to be broken in two. */
export function linesOf({ words, space }, width) {
  let lines = 1, x = 0, broken = false;
  for (const { wide, long } of words) {
    if (x && x + space + wide > width) { lines++; x = 0; }
    if (wide > width) {
      const more = Math.ceil(wide / width) - 1;
      lines += more;
      x = wide - more * width;
      broken ||= !long;
    } else x += (x && space) + wide;
  }
  return { lines, broken };
}

/** Puts blocks under each other, in `count` columns at most. A heading stays with what's under it, and with `keep` a short group stays whole. */
function fill(blocks, height, count, keep) {
  const cols = [[]];
  let y = 0;
  for (const [i, b] of blocks.entries()) {
    let ahead = 0;
    if (b.head) {
      const end = blocks.findIndex((x, j) => j > i && x.head), group = blocks.slice(i + 1, end < 0 ? undefined : end).map((x) => x.high);
      const all = group.reduce((x, y) => x + y, 0);
      ahead = keep && group.length < 7 && b.high + all <= height ? all : group[0] ?? 0;
    }
    if (cols.at(-1).length && y + b.lead + b.high + ahead > height) {
      if (cols.length === count) return null;
      cols.push([]);
      y = 0;
    }
    y += b.high + (cols.at(-1).length ? b.lead : 0);
    if (y + (b.head ? ahead : 0) > height) return null;
    cols.at(-1).push(b);
  }
  return cols;
}
const highOf = (col) => col.reduce((y, b, i) => y + b.high + (i ? b.lead : 0), 0);

/**
 * One way to lay blocks out, or null when they don't fit. A block is words with `side`, the room next to them, and `small`, how wide the
 * line of small words under them is, if there is one. Columns are equally wide, or as wide as what's in them. `cut` is after how many lines
 * words stop, and `most` is how many they may have before this isn't the way.
 */
function way(blocks, { width, height, letters, least }, { count, even, keep, most = Infinity, cut = Infinity }) {
  const gap = GAP * letters, each = (width - gap * (count - 1)) / count;
  const rows = [];
  let broken = false, short = false, long = false;
  const sized = blocks.map((b) => {
    const size = letters * (b.head ? HEAD : 1);
    const found = even ? linesOf(b, each / size - b.side - 0.05) : { lines: 1 }, lines = Math.min(found.lines, cut);
    if (!b.head) rows.push(lines);
    broken ||= found.broken;
    short ||= found.lines > cut;
    long ||= found.lines > (b.head ? Math.max(most, 2) : most);
    const high = b.head ? size * (lines * 1.25 + 0.15) : Math.max(b.flat ? 0 : least, size * (lines * LINE + (b.small ? SMALL * LINE : 0) + 0.3));
    return { ...b, high, lead: b.head ? size * 0.5 : 0, size };
  });
  let cols = !long && fill(sized, height, count, keep);
  if (!cols) return null;
  // As high as each other, rather than one full and the next nearly empty.
  for (let [low, high] = [0, height]; high - low > 1;) {
    const half = (low + high) / 2, found = fill(sized, half, count, keep);
    if (found) [cols, high] = [found, half];
    else low = half;
  }
  let wide = cols.map(() => each);
  if (!even) {
    const natural = (b) => b.size * (b.side + 0.1 + Math.max(wideOf(b), (b.small || 0) * SMALL));
    wide = cols.map((col) => Math.max(...col.map(natural)));
    const left = width - gap * (cols.length - 1) - wide.reduce((a, b) => a + b, 0);
    if (left < 0) return null;
    wide = wide.map((w) => w + left / cols.length);
  }
  return { cols, widths: wide, lines: rows, broken, cut: short, stop: short ? cut : 0, letters, high: Math.max(...cols.map(highOf)), air: airOf(cols, height) };
}
/** What's left over goes between the rows, but not so much that they stop being a list. */
const airOf = (cols, height) => Math.max(0, Math.min(...cols.map((col) => { const rows = col.filter((b) => !b.head); return Math.min((height - highOf(col)) / rows.length, rows[0].high * 0.8); })));

/**
 * The best way to lay out a list in a room, which has a `width`, `height`, its `letters` and the `least` height of a row. `variants` are
 * what a row can have, best first: each gives the blocks for its first `n` rows, or null when it can't stop there. It looks for one where
 * everything's there and whole, in `whole` lines at most, then with long words cut short, and then for the one that shows the most.
 */
export function arrange({ total, variants, whole = [1, 2, 3], cut = [3, 2], columns = 1, narrow = 6.2, sparse = variants.slice(-1) }, room) {
  const gap = GAP * room.letters, most = Math.max(1, Math.min(6, total, Math.floor((room.width + gap) / (room.letters * narrow + gap))));
  const counts = Array.from({ length: most }, (_, i) => i + 1).sort((a, b) => (a < columns) - (b < columns) || (a < columns ? b - a : a - b));
  const ways = (one) => counts.flatMap((count) => (one && count > 1 ? [{ count, even: true }, { count, even: false }] : [{ count, even: true }]));
  const found = (blocks, v, how) => {
    for (const keep of blocks.some((b) => b.head) ? [true, false] : [false]) {
      const layout = way(blocks, room, { ...how, keep });
      if (layout && !(layout.broken && how.count > 1)) return { ...layout, way: v, variant: variants.indexOf(v), shown: total, total, whole: !layout.cut };
    }
  };
  for (const strict of [true, false]) for (const lines of whole) for (const v of variants) {
    const blocks = v(total);
    if (blocks) for (const how of ways(lines === 1)) {
      const layout = found(blocks, v, { ...how, most: lines });
      if (layout && !(strict && layout.broken)) return layout;
    }
  }
  for (const lines of cut) for (const v of variants) {
    const blocks = v(total);
    if (blocks) for (const how of ways(false)) { const layout = found(blocks, v, { ...how, cut: lines }); if (layout) return layout; }
  }
  let best = null;
  // Each on one line is easier to read, so more lines only when that shows a good deal more.
  for (const lines of [1, ...cut.slice(-2)]) for (const v of sparse) for (const how of ways(lines === 1)) {
    for (let n = Math.min(total - 1, Math.floor(room.height / (room.letters * 1.4) + 1) * how.count); n > (best?.shown ?? 0) * (lines > 1 && best?.one ? 1.3 : 1); n--) {
      const blocks = v(n), layout = blocks && found(blocks, v, { ...how, ...(lines === 1 ? { most: 1 } : { cut: lines }) });
      if (layout) { best = { ...layout, shown: n, whole: false, one: lines === 1 }; break; }
    }
  }
  return best;
}

/** Whether a layout has all that another has: as many rows, as much about each, and still on one line what was on one. One thing by itself may take three. */
export const asGood = (a, b) => !!a && a.shown >= b.shown && a.variant <= b.variant && a.whole >= b.whole && !(a.broken && !b.broken) && a.lines.every((n, i) => n <= (b.lines[i] > 1 || a.total < 2 ? Math.max(3, b.lines[i] + 1) : 1));
/** The layout with the largest letters that still has everything small ones have. `look` gives the one for a size. */
export function grow(look, most) {
  const small = STEPS.at(-1), least = look(small);
  if (least?.whole) for (const step of STEPS) if (step <= most) { const layout = look(step); if (asGood(layout, least)) return { ...layout, step }; }
  return least && { ...least, step: small };
}
/**
 * The layout for someone who wants letters `text` as large, 1 being the usual size. `look` gives one with everything that much larger. Smaller is
 * exactly as asked, and what comes free is for more rows. Larger shows fewer rows first, down to a third, and then stops growing.
 */
export function zoomed(text, usual, look) {
  let percent = Math.round(text * 100);
  if (percent === 100 || !usual) return usual;
  for (; percent > 100; percent -= 5) {
    const layout = look(percent / 100);
    if (layout && layout.shown >= Math.max(Math.min(usual.shown, 2), usual.shown / 3) && !(layout.broken && !usual.broken) && !(layout.cut && !usual.cut)) return layout;
  }
  return percent === 100 ? usual : look(percent / 100) ?? usual;
}

/** The size of everything in a tile, in pixels, with letters `zoom` as large as usual. */
export function measure({ cols, rows, cell }, box, zoom = 1, finger = matchMedia("(pointer: coarse)").matches) {
  const em = 0.3 * cell * zoom, low = rows < 3, high = Math.min(cols, rows);
  const row = Math.max(0.49 * cell * Math.min(1, zoom), finger ? 32 : 0), small = finger ? Math.max(13, Math.min(cell > 75 ? 13 : 15, 0.25 * cell)) : 0, title = Math.max(em * (high < 6 ? 0.95 : 1.15), small), head = Math.max(row, title * 1.25);
  const pad = { x: em * PAD.x * Math.min(1, cols / 5), y: em * PAD.y };
  const width = (box.clientWidth || (cols - 0.14) * cell) - 2 * pad.x, height = (box.clientHeight || (rows - 0.14) * cell) - 2 * pad.y;
  return {
    em, row, low, head, pad,
    /** For the styles below. */
    vars: { "--em": `${em}px`, "--row": `${row}px`, "--title": `${title}px`, "--least": `${small * 0.85}px`, "--head": `${head}px`, "--x": `${pad.x}px`, "--y": `${pad.y}px` },
    /** On a phone the smallest letters stay readable. */
    letters: (step) => Math.max(step * em, small),
    width, height, /** Under the heading. */ body: height - head - 0.1 * em,
  };
}
/** The columns of a layout, as an element. `draw` gives the one for a block. */
function columnsOf({ cols, widths, letters, air, stop, total }, draw, tag = "div") {
  const list = document.createElement("div");
  list.className = total < 4 ? "columns few" : "columns";
  list.style.fontSize = `${letters}px`;
  list.style.gridTemplateColumns = widths.map((w) => `${Math.floor(w)}px`).join(" ");
  list.style.setProperty("--air", `${air}px`);
  list.style.setProperty("--lines", stop || 99);
  for (const col of cols) {
    const e = document.createElement(tag);
    e.className = "col";
    e.append(...col.map(draw));
    list.append(e);
  }
  return list;
}
const over = (e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1;
/** Whether a heading ends in dots: less than a pixel too wide is enough for that. */
const dotted = (e) => {
  const range = document.createRange();
  range.selectNodeContents(e);
  return range.getBoundingClientRect().width > e.getBoundingClientRect().width + 0.02;
};
/** How that looks. What `way` counts with is what it is here. */
const TILE = `
  .tile { font-size: var(--em); height: 100%; box-sizing: border-box; overflow: hidden; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); cursor: pointer; }
  .tile.beside { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .tile.below { grid-template-rows: auto minmax(0, 1fr); }
  .part { min-width: 0; min-height: 0; box-sizing: border-box; padding: var(--y) var(--x); display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); overflow: hidden; }
  .extra { background: color-mix(in srgb, var(--field) 55%, transparent); } .beside .extra { box-shadow: inset 1px 0 var(--line); } .below .extra { box-shadow: inset 0 1px var(--line); }
  .head { height: var(--head); margin-bottom: .1em; min-width: 0; display: flex; align-items: center; gap: .5em; white-space: nowrap; }
  .head .title { min-width: 0; overflow: hidden; text-overflow: ellipsis; text-align: left; font: 700 var(--title)/1.25 var(--font-display); }
  .head .count, .head .more { flex: none; font-size: max(.72em, var(--title) * .68, var(--least)); color: var(--dim); } .head .more, .head .right { margin-left: auto; }
  .columns { display: grid; column-gap: 1.2em; align-items: start; align-content: start; min-width: 0; min-height: 0; overflow: hidden; }
  .part:only-of-type .few { align-content: center; }
  .col { min-width: 0; }
  .item { display: flex; align-items: center; box-sizing: border-box; width: 100%; min-height: calc(var(--row) + var(--air)); }
  .text { padding: calc(.15em + var(--air) / 2) 0; }
  .item.flat { min-height: 0; }
  .group { margin: .5em 0 0; padding-bottom: .15em; font: 700 .86em/1.25 var(--font); color: var(--accent); overflow-wrap: anywhere; } .col > .group:first-child { margin-top: 0; }
  .text { flex: 1; min-width: 0; }
  .words { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: var(--lines); overflow: hidden; overflow-wrap: anywhere; line-height: 1.2; font-weight: 500; }
  .small { display: block; font-size: .83em; line-height: 1.2; color: var(--dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mark { flex: none; width: 1.25em; margin-right: .5em; display: grid; place-items: center; }
  .whose { flex: none; margin-left: .45em; display: grid; } .mark .ff-face, .whose .ff-face { font-size: .833em; } .tile .ff-face > * { font-size: .95em; }
  .tile.low .part { grid-template: minmax(0, 1fr) / minmax(0, 1fr) auto; column-gap: .5em; align-items: center; }
  .low .side { display: grid; justify-items: center; gap: .2em; color: var(--dim); font-size: max(.6em, var(--least)); line-height: 1.15; text-align: center; width: min-content; }
`;
// ---- Until here it's the same in all three -----------------------------------------------------------------------------

/**
 * The items as blocks, in every way a tile can show them, best first: with categories and with who added them. Where there's room for only a few
 * rows, `high`, the categories go before any item does.
 */
export function waysOf(groups, { faces, headings, high }) {
  const count = groups.reduce((n, g) => n + g.items.length, 0);
  const way = (heads, signed) => Object.assign((n) => {
    const blocks = [];
    for (const g of groups) {
      const some = g.items.slice(0, Math.max(0, n));
      n -= g.items.length;
      if (some.length && heads && g.head) blocks.push({ ...g.head, head: true, side: 0 });
      blocks.push(...some.map((i) => ({ ...i.block, side: 1.75 + (signed && i.face && !i.block.long ? 1.7 : 0), item: i })));
    }
    return blocks;
  }, { heads, signed });
  const heads = headings && groups.some((g) => g.head), whose = faces ? [true, false] : [false];
  return { total: count, variants: (heads ? [true, false] : [false]).flatMap((h) => whose.map((f) => way(h, f))), sparse: whose.map((f) => way(heads && high > 8, f)) };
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
  const more = make("span", { className: "more" });
  const say = make("button", { className: "say", hidden: true });
  const problem = make("p", { className: "problem", role: "alert" });
  const title = make("button", { className: "open", "aria-label": "Groceries. Open" }, make("span", { className: "title" }, "Groceries"), count);
  const { cols, rows } = frame;
  const plus = make("button", { className: "plus", "aria-label": "Add items", onclick: (e) => { e.stopPropagation(); frame.openFull({ add: true }); } }, icon("plus"));
  const low = rows < 3 && cols > 3, tiny = rows < 3 && !low, part = make("div", { className: "part" }, ...(low ? [list, say, make("div", { className: "side" }, plus, more)] : [make("header", { className: "head", hidden: tiny }, title, more, plus), list, say]), problem);
  const box = make("div", {
    className: "tile",
    // Anywhere but among the items, where it was meant for one.
    onclick: (e) => { if (!amongItems(e.composedPath(), box)) frame.openFull(state.items.some((i) => !i.done) ? null : { add: true }); },
  }, part);
  el.append(box);

  /** Shows one thing in place of the list: a number or an icon, and words, as large as someone wants them or as they fit. */
  const tell = (big, words, hint = "") => {
    say.replaceChildren(make("span", {}, big, make("p", {}, words, hint && make("small", {}, hint))));
    say.hidden = false;
    list.hidden = true;
    more.textContent = "";
    for (let zoom = frame.text ?? 1; ; zoom -= 0.05) {
      wear(zoom);
      if (zoom <= 1 || [say, title].every((e) => !over(e))) break;
    }
  };
  const wear = (zoom, m = measure(frame, box, zoom)) => {
    box.className = `tile${low ? " low" : ""}${tiny ? " tiny" : ""}${cols < 4 ? " slim" : ""}`;
    box.style.setProperty("--zoom", zoom);
    for (const [name, value] of Object.entries(m.vars)) box.style.setProperty(name, value);
  };
  let groups = [];
  const layOut = () => {
    const shown = state.items.filter((i) => !i.done || going.has(i.id)).length;
    if (!shown) return tell(icon("basket"), "Nothing to buy", "Tap to add something");
    say.hidden = true;
    list.hidden = false;
    const style = getComputedStyle(box), m = measure(frame, box);
    for (const g of groups) {
      g.head = g.name && { ...wordsOf(g.name, style, 700), name: g.name };
      for (const i of g.items) {
        i.block = wordsOf(i.text, style, 500);
        // A very long name does without its face, and doesn't take everyone else's.
        i.block.long = wideOf(i.block) > 14;
        i.face = !!faceOf(frame, i.by);
      }
    }
    const found = waysOf(groups, { faces: groups.some((g) => g.items.some((i) => i.face)), headings: rows > 2 && shown > 2, high: m.body / m.row });
    const what = { ...found, total: shown, columns: low ? Math.min(shown, Math.floor(cols / 4)) : cols > 7 && shown > 3 ? 2 : 1 };
    for (let tight = 0; tight < 6; tight++) {
      const look = (step, zoom = 1) => {
        const m = measure(frame, box, zoom), share = 1 - tight * 0.02, width = m.width - (low ? m.row + 0.5 * m.em : 0), height = (m.low ? m.height : m.body) - problem.offsetHeight;
        const layout = arrange(what, { width: width * share, height: height * share, letters: m.letters(step), least: m.row });
        return layout && { ...layout, m, zoom };
      };
      const usual = grow(look, largest(shown)), fit = zoomed(frame.text ?? 1, usual, (zoom) => look(usual.step, zoom));
      // With room for only one or two of them, how many there are says more.
      if (!fit || fit.shown < Math.min(shown, tiny ? shown : fit.zoom > 1 ? 1 : 3)) {
        const number = make("b", {}, String(shown));
        number.style.setProperty("--digits", String(shown).length);
        return tell(number, "to buy");
      }
      wear(fit.zoom, fit.m);
      list.classList.toggle("bare", !fit.way.signed);
      redraw(list, [columnsOf(fit, (b) => (b.item ? drawItem(b.item) : make("h2", { className: "group" }, b.name)), "section")]);
      const left = shown - fit.shown;
      more.textContent = left ? (low ? `${left} more` : `and ${left} more`) : "";
      // In a narrow tile, or with large letters, there's no room for all of the heading.
      for (const shorter of [() => { if (left) more.textContent = `${left} more`; }, () => box.classList.add("slim"), () => box.classList.add("tight"), () => { if (left) more.textContent = `+${left}`; }]) if (!m.low && (over(part.firstChild) || over(title) || dotted(title.firstChild))) shorter();
      if (!over(list.firstChild)) break;
    }
  };
  const drawItem = (i) => make("li", { "data-id": i.id }, check(i.text, going.has(i.id), () => tick(i.id, !going.has(i.id)), !i.block.long && faceOf(frame, i.by)));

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
    groups = groupsOf({ ...state, items: some });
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
  const again = () => requestAnimationFrame(() => { widths.clear(); layOut(); });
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
  el.append(make("style", { textContent: frame.view === "page" ? css : TILE + css }));
  const { start, stop } = (frame.view === "page" ? page : tile)(el, frame);
  try {
    await start();
  } catch (e) {
    stop();
    throw e;
  }
  return stop;
}
