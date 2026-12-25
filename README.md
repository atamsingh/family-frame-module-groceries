# Groceries

A shopping list for [Family Frame](https://github.com/atamsingh/family-frame) that sorts itself. Add anything, and AI
puts it in a category that makes sense for your list. Nothing is built in: no fixed categories, shops or languages.

## Install

In your frame, open Settings and paste this under Modules:

```
atamsingh/family-frame-module-groceries
```

Then choose an AI key on its page. If you have none yet, it takes you to add one. Without a key it's a plain list, and
everything on it gets sorted as soon as there is one.

## On the wall

![Every size](docs/views.png)

Tap an item to tick it off; tap again within a few seconds to undo. Tap the heading for the full page. Sizes: 12x6, 12x4,
6x6, 6x4, 6x3, 4x6 and 4x4.

## The full page

![The full page, by day and at night](docs/page.png)

- **Add** one thing, or several with commas between. Something already on the list isn't added twice.
- **Change** an item's words or its category with the pencil. Your choice is kept, and the AI follows your example.
- **Categories** renames them and puts them in the order you walk through the shop. Give two the same name to put them
  together.
- **Done shopping** ticks everything. Untick what you didn't get, and the rest is cleared.

It goes back to the wall by itself after two minutes without a touch.

## The AI

Each new item is asked about once. The answer is saved for good, also after you've bought it, and "2 Milk" counts as
"milk". So a family's costs shrink over time, to about nothing: one question sorts up to 40 new items, and a small, cheap
model is enough. You choose the key and the model, and your frame shows how much was used.

**Typos** are fixed in the same answer, so "2 mlik" becomes "2 milk". Only clear slips of a letter or two are, whatever the
AI says: brands and words from other languages stay as you wrote them. The full page shows what it was for a day. Tap that
to put it back, and it's never changed again.

The AI service sees the names of new items, your categories, and a few examples of what's in each. It's told to use your
categories when it can, and to name a new one only when nothing fits.

If it can't be reached, items wait under "Not sorted". The frame tries again a few times, and there's a button for it.

## Themes

Colours and fonts come from the frame's theme.

![In every theme](docs/themes.png)

## Change it

There's no build step: `views.js` draws, `server.js` keeps the list and asks. `node --test` checks the server half with a
pretend AI. To redo the pictures, run this in a copy of the Family Frame repo:

```bash
npm run pictures -- ../family-frame-module-groceries
```

To release a version, change `version` in `module.json`, commit, and tag the commit with the same number, like
`v1.1.0`.
