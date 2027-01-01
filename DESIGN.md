# Design rules

What this site has settled on. Read it before changing how anything looks, moves or feels, and update it when a rule changes. How the code is laid out is in [README.md](README.md#editing).

## Principles

- **One style on every page.** A new material, colour or effect reaches every page and every transition, or it is left out.
- **Looks and speed together.** High design quality, and good performance and compatibility for every visitor. Neither is traded for the other. Weak devices get a simpler version, never a broken one.
- **Details count.** Corners, joins, shadows and the edges around the browser's own bars are part of the design.
- **Interactions explain themselves.** No instructions on screen such as "Drag to spin". A control should look like one instead.
- **No case studies.** A project is its recording, a title, one or two sentences and its links.
- **Show it first.** Visible changes are previewed before they go live.

## The tube

- The page is built around one ribbed tube. It is the sculpture, the ring, the frame around each project, the frame on Aerial and the word on About.
- Its thickness changes as a whole, never in places.
- Still, it is ribbed. Moving or under the pointer, it is liquid metal, and it sets where it arrives. Metal belongs on the smooth tube, not over the ribs.
- Projects keep passing through the original sculpture forms when they change.

## Colour

| Use | Value |
|---|---|
| Paper, `--paper` | `#f4f3ed` |
| Ink, `--ink` | `#161613` |
| Accent, `--hot`, on the first page and About | `#fc500b` |
| Dark pages | `#10100f` |

- The first page and About take their light from Adelaide's real sun, so the paper shifts through the day.
- Each project has a pair in `work.js`: the light behind the frame and the tube. The tube is brighter than the light and has another hue. Buttons and outlines follow the tube.
- The light behind a project breathes visibly and in soft rings, not in smoke or stains.
- The accent on paper has a contrast of about 3:1. Keep it to shapes and large type, not small text.

## Type

- Titles: Anton, in capitals.
- Text: Arial, Helvetica.
- Labels, clock and counters: Courier New, bold, in capitals.
- Arrows are SVG. iPhones turn arrow characters into emoji.

## Motion

- Nothing moves at a constant speed from start to stop. Page movement runs on springs; styles use `--glide` and `--rise`.
- Motion can be interrupted. A hand that touches the page takes over at once, and letting go carries its speed on.
- Every section joins the next smoothly, also when the menu jumps over the pages in between. Check jumps, not only scrolling.
- One flick or one click of a wheel turns one page. A slow drag moves the page as far as the hand does.
- With reduced motion set, autoplay, smooth scrolling and continuous rotation are off.

## Touch

- Aim for 44 px or more for anything that can be tapped. Where the drawing is smaller, enlarge the reach with an invisible `::before` or `::after`, not the drawing. The seven previews on the first page are the exception: they sit side by side, about 29 px wide and 56 px high to a finger.
- The phone menu holds Work, Now, Aerial and About. GitHub is the main button on About.
- Holding a control never selects its label. Links that lead away keep the phone's own menu.
- `:hover` styles that move or cover something sit inside `@media(hover:hover)`.
- Test phones at 30 frames a second as well, which is what iPhones do in Low Power Mode.

## Numbers and sound

- Every number is a real answer from its source. A saved one shows its age, and a day nobody knows shows a dash. Nothing is estimated or filled in.
- Sound only follows a press on a control, comes from what the page shows, and stops when the visitor leaves that page or tab.

## Speed

- The first screen arrives in one request. Everything else is fetched after it, or when the visitor starts to move.
- No animation library and no 3D library.
- A new script must survive an older cached page: check that an element exists before using it.
