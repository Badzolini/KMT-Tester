# Contributing

You don't need to write code. Any of these helps, as an issue or a pull request.

## 1. Confirm a laptop you have

1. Open the tester and pick the model.
2. Compare the picture with the real keyboard, then press every key.
3. If everything matches, open an issue with the exact model, the keyboard language and "matches".

In the data, that means adding the model to `verified` in its group in `data/models/<brand>.json`:

```json
{"years": "2019–2020", "keyboard": "dell-latitude-5500", "pad": "old", "status": "estimate",
 "models": ["Latitude 5500", "Latitude 5510"], "verified": {"Latitude 5510": "device"}}
```

Use `device` only if you had the laptop in front of you, and `photo` if you compared it with a photo of that exact model.

## 2. Add a laptop

If an existing keyboard matches, add the model name to a group that uses it. If none matches:

1. Pick the closest keyboard and click **Edit layout**.
2. Click a key in the picture, then press the real key. It gets the right code. Drag, resize, add or delete keys until it matches.
3. Click **Export JSON** and attach the file to an issue, or save it in `data/keyboards/` and add the model in `data/models/`.

The exported file lists which keys you pressed in `tested`. The `source` field should say what you compared it with.

A key is `[code, x, y, width, height]`. The unit is the width of one letter key. Add `"soft"` at the end for a key the browser cannot see, or `"twin"` for a second key with the same code, like the second B on an Alice board. Codes are the standard [`KeyboardEvent.code`](https://developer.mozilla.org/docs/Web/API/UI_Events/Keyboard_event_code_values) values.

`pad` draws the touchpad:

| Value | Touchpad |
|---|---|
| `none` | No separate buttons |
| `two` | Two buttons below |
| `tp` | Three stick buttons above |
| `old` | Three buttons above, two below |
| `click` | Three stick buttons above a one piece pad |
| `five` | Stick buttons are part of the pad |
| `ws` | Three buttons above, three below |
| `hp4` | Two above, two below |
| `hp2` | Two above |

## 3. Fix or add a language

Files are in `data/languages/`. A letter is written once (`"KeyQ": "Q"`). A key with two signs is `[normal, with Shift]`. `form` is the shape sold with that language. `region` is the continent it is listed under: `europe`, `asia`, `africa`, `northamerica`, `southamerica`, `oceania` or `other`. Set `latin` to `true` if the keycaps also carry Latin letters. The first version comes from Linux layouts, so what is printed on real keys can differ.

## Rules

- Run `node tools/check.mjs`. It finds overlapping keys, repeated codes and unknown keyboards.
- Don't add photos to the repository, and don't copy data from a project whose license does not allow it.
- New layouts are published as CC0-1.0, code as GPL-3.0-or-later.
