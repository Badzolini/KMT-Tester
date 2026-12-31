# KMT Tester: keyboard, mouse and touchpad tester for technicians

One HTML file that tests a laptop or desktop keyboard, its touchpad or mouse, and its pointing stick. It works offline, has no ads, and sends nothing anywhere. Put it on a USB stick and open it in a browser.

### [▶ Open the tester](https://badzolini.github.io/KMT-Tester/dist/keyboard-tester.html)

**Offline:** open [`dist/keyboard-tester.html`](dist/keyboard-tester.html), click **Download raw file**, then open the downloaded file. Chrome and Edge catch the most keys, because in full screen they can also hold Alt+Tab and the Windows key.

## What it does

- Draws the keyboard of the laptop you pick, and marks each key as it works.
- Finds keys that register twice or get stuck.
- Tests touchpad and mouse buttons, scrolling and report rate.
- Tests the pointing stick: four directions, then drift while untouched.
- Saves the test as a PNG picture (keyboard, mouse, key history and problems, without the buttons) or as a TXT report.
- Lets you draw a keyboard that is missing, by pressing its real keys, and export it as JSON.

It starts with a full size PC keyboard in English. Switch to **Laptop** to pick a brand and a model. The interface is in English, Serbian and German.

## What is inside

| | Count |
|---|---|
| Laptop models | 779 |
| Brands | 11, plus generic laptops |
| Physical keyboards | 106 |
| Key legends (languages) | 111 |
| Shapes | ANSI, ISO, JIS, ABNT2 |

## How sure is each model

Laptops of one generation usually share a keyboard, so many models are assigned by generation and nobody has checked them yet. The app shows this for every model.

| Status in the data | Meaning | Models |
|---|---|---|
| `device` | Compared with the real laptop | 1 |
| `photo` | Compared with a photo of that model | 25 |
| `source` | Taken from an open source project | 225 |
| `estimate` | Assumed from its generation, not checked | 528 |

**The most useful thing you can do is check the laptop on your desk.** See [CONTRIBUTING.md](CONTRIBUTING.md).

## How the data is split

A laptop is never drawn on its own. Three sets are combined when you pick one:

- `data/keyboards/` has the physical keyboard: which key sits where.
- `data/languages/` has what is printed on the keys.
- `data/models/` lists the laptops that use each keyboard.

So a new language works on every laptop, and a new laptop is usually one line. Each keyboard is drawn in one shape, and the app derives the other three from it. Real ISO, JIS and ABNT2 versions can differ a little in the bottom row.

## Known limits

- A browser cannot read the laptop model. You have to pick it.
- A browser cannot tell the pointing stick from the touchpad. Both move the same pointer.
- Fn, power, fingerprint and some extra keys are often invisible to a browser. They are drawn hollow and not counted.
- Windows 11 opens Snipping Tool on Print Screen before the browser sees the key. The app then asks if it opened, so you can mark the key as working. You can also turn that shortcut off in Windows keyboard settings.
- Browsers report five mouse buttons. More than that usually need the mouse maker's software.
- The browser sees key codes, not the hardware. A key remapped by the system or by firmware shows up as its new code.
- It cannot measure how a key feels, or a bad contact that happens to work during the test.

## Build

Needs Node 18 or newer and nothing else.

```
node tools/check.mjs     # checks the data
node tools/build.mjs     # writes dist/keyboard-tester.html
python3 test/all.py      # optional browser test, needs Playwright and Chrome
```

`tools/import/` has the scripts that made the first version of the data. They are kept as a record. They expect copies of the source projects next to them, and you don't need them to contribute. After a change to a JSON file, edit that file and do not run them again.

## AI use

Most of the code and data was made with Claude, an AI model by Anthropic, and directed by a technician. That is why every model carries a status and the build checks the data. Corrections from people with the real laptop always win.

## License

GPL-3.0-or-later, see [LICENSE](LICENSE). Data files name their own source and license. Credits are in [THIRD_PARTY.md](THIRD_PARTY.md). Brand and model names belong to their owners and are used only to identify the laptops. This project is not affiliated with any of them.
