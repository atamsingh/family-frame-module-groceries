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

- **Tap an item** to tick it off. It stays for four seconds after your last tap, so rows don't move while you're ticking.
  Tap again to undo.
- **Tap +** to add something, or the heading for the full page.
- **Any size works**, from 2x2 to 12x12. A long list goes in columns, in calm letters, and a short one gets larger ones. When not
  everything fits it says how many more there are: tap that to see them. Faces go first where there's no room, and then the
  categories. A very small tile only says how many things there are to buy. **Text size**, under Arrange the wall, makes it all smaller or larger.

## The full page

![The full page, by day and at night](docs/page.png)

The same on a phone:

![The full page on a phone, by day and at night](docs/phone.png)

- **Add** one thing, or several with commas between. Something already on the list isn't added twice.
- **Change** an item's words or its category with the pencil. Your choice is kept, and the AI follows your example.
- **Categories** renames them and puts them in the order you walk through the shop. Give two the same name to put them
  together.
- **Done shopping** clears what you ticked off while you were in the shop, and the rest stays on the list. If you ticked nothing off, everything
  starts as bought: untick what you didn't get.

On a shared screen the frame goes back to the wall by itself. On your own phone the list stays open while you shop.

## Who added it

Once your family is in Settings, under Family, a small face shows who added each item. The first time, the frame asks
"Who's this?". The items are on the list before you answer, and you can skip it.

- **Wrong face?** On the full page, press it and choose who added it, or Nobody. That changes everything from the same Add.
- **For one item**, or one that has no face, use the pencil.
- An item stays with whoever added it first. Once it's ticked off, it goes to the next one who adds it.
- On the wall, a long name comes first: the face is left out where it doesn't fit.
- With only one person in the family there are no faces. If someone joins, they appear, also on what's there already.
- Someone who leaves the family takes their face with them. Their items stay.

## Ask an assistant

You can also just ask Claude, or another assistant. Connect it first, in Settings, under Assistants. Then say things like:

- "Add milk, eggs and bread."
- "What do we still need?"
- "We've got everything but the bread."

It can see the list, add, tick off, change and remove. What it adds gets your face, and gets sorted like the rest. The
wall shows it within seconds.

## The AI

Each new item is asked about once. The answer is saved for good, also after you've bought it, and "2 Milk" counts as
"milk". So a family's costs shrink over time, to about nothing: one question sorts up to 40 new items, and a small, cheap
model is enough. You choose the key and the model, and your frame shows how much was used.

**Typos** are fixed in the same answer, so "2 mlik" becomes "2 milk". Only clear slips of a letter or two are, whatever the
AI says: brands and words from other languages stay as you wrote them. The full page shows what
it was, under the item, for a day. Tap that to put it back, and it's never changed again.

The AI service sees the names of new items, your categories, and a few examples of what's in each, but not who
added them. It's told to use your categories when it can, and to name a new one only when nothing fits.

If it can't be reached, items wait under "Not sorted". The frame tries again a few times, and there's a button for it.

## Themes

Colours and fonts come from the frame's theme.

![In every theme](docs/themes.png)

## Change it

There's no build step: `views.js` draws, `server.js` keeps the list and asks. `node --test` checks the server half, what
assistants can do and how a tile decides what fits, with a pretend AI and family. To redo the pictures, run this in a copy of the Family Frame repo:

```bash
npm run pictures -- ../family-frame-module-groceries
```

To release a version, change `version` in `module.json`, commit, and tag the commit with the same number, like
`v1.3.0`.

## Licence

[MIT](LICENSE).
