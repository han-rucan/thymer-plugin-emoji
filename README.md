# Emoji — global plugin for Thymer

Type `:` and a name to insert an emoji without leaving the keyboard. Names and keywords work in Italian and English, with or without accents.

| You type | You get |
| --- | --- |
| `:raz` | a list of matching emoji (🚀 razzo · rocket) |
| `:rocket:` | 🚀 straight away, when the name is complete |
| `:*` | a grid of all emoji by category, the recent ones first |
| `:*cuo` | the same grid, filtered |

Use `_` for the spaces in a name: `:cuore_rosso`.

## Keys

- **↑** / **↓**: move in the list. In the grid all four arrows move, and **PgUp** / **PgDn** change category.
- **Enter** or **Tab**, or a click: insert the emoji in place of the text you typed.
- **Esc**: close and keep the text as it is.
- **Ctrl/Cmd+Z** after inserting brings the typed text back.

The `:` counts only at the start of a line or after a space or an open bracket, so `10:30`, `https://` and `note: text` are left alone. Nothing opens inside code. The emoji you use most come first; this is remembered per device.

## Limits

- No skin tones or custom emoji, and it works in the text of notes, not in titles or properties.
- Names made only of digits, such as `:100:`, are not converted, so times stay as they are: type `:cento` or use the grid.
- The kiss smiley `:*` opens the grid: press Esc to keep it.
- The SDK has no API for the cursor, so the plugin reads it from the page and types through Thymer's own input. A Thymer update could break that; your notes are not affected.

## Installation from URL

As a workspace administrator: **Plugins → Add plugin → Install from URL** and paste:

```
https://github.com/han-rucan/thymer-plugin-emoji
```

## Development

```bash
node --test          # parsing, search, grid movement, popup position
node build-data.mjs  # rebuild the emoji list inside plugin.js
```

Reading the cursor and inserting depend on Thymer's DOM: test those in the app.

## License

MIT, see [LICENSE](LICENSE). Emoji names and keywords come from [emojibase](https://emojibase.dev) (MIT).
