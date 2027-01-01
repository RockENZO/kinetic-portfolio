# Rock Wang — Kinetic portfolio

[![The ribbed sculpture melting into liquid metal and setting in a new form, a day over Adelaide turning into night, the flight through light into the projects, the ring of live numbers, the wall of aerial photos, the tube writing hello, and the wormhole back to the top](docs/preview.webp)](https://rockenzo.github.io/kinetic-portfolio/)

**[Open the live site](https://rockenzo.github.io/kinetic-portfolio/)**

A browser portfolio built around one ribbed WebGL tube. It draws itself from a wire into a sculpture, opens into a ring, and becomes the frame around each of seven playable project recordings. Between projects it winds back up into a sculpture and takes the next project's colour.

![Selected Work and the seven projects, each with its own pair of light and tube colours](docs/projects.webp)

To run it locally, open [Rock-Wang-V4.html](Rock-Wang-V4.html) directly for the self-contained version, or open [index.html](index.html) with the other files in place. No package installation or API keys are required.

## Interaction

- The first page and About stand in Adelaide's own light. The sun's real position at this minute sets the colour of the page, the side the tube is lit from and the length of its shadow. After sunset the tube glows from inside, under the stars and the moon phase that are really over the city: looking north from the first page, south from About.
- The weather is Adelaide's too. Real cloud cover, rain and wind are drawn as fine level lines behind the page, and moving the day moves the weather through the past week and into tomorrow's forecast.
- Now opens the sculpture into a ring of 160 ribs that carry live numbers. Each rib is one of the last 160 days, the same day for AI tokens, GitHub contributions and Adelaide's highest temperature. The brighter the rib, the higher the number. The pointer, a finger or the arrow keys pick a day, and all three rows read that day. The three sources take turns every seven seconds, and the line over a row fills up until the next one. They wait while a day is being read, and a row chosen by hand stays.
- The button in the ring plays those days as music, in about twenty seconds. The ring empties and every day comes back as it is struck: tokens are a marimba, GitHub is a bell, and the warmth of every four days is the bass. More is higher and louder, an empty day is silent, and all notes belong to one scale of five. Press the ring to move to a day. Nothing sounds before the button is pressed, and leaving the page stops it.
- Aerial is a wall of photographs taken from the air, from edge to edge. The ring from Now grows past the edges of the window, and behind it the wall turns into place rib by rib. Under the pointer the ring lands on a photo, unwinds into a frame and lifts it a little, with the whole wall still in view. A click carries it out until it fills the window, another one puts it back. All of it hangs on springs: the wall ripples and stretches, and the frame glides from one photo to the next. Left alone, the photos are shown one after the other. On a phone, tap a photo. The arrow keys, Enter and Escape work, too.
- When the International Space Station really passes over Adelaide at night, it crosses the first page's sky. There is another way to call it.
- Turning the sculpture turns the sky with it: once round is one day, and it finds its own way back to now. The sun and the moon lean towards a pointer that comes near and can be carried anywhere by hand: over the top is noon, below the horizon is night, and when let go they glide back to their real place for that hour. Click the sun to watch a whole day pass.
- The clock in the header can be dragged as well. Click it to return to now, or, from now, to watch a whole day pass. The arrow keys work too, and Escape returns to now.
- The mouse carries a small light. The ribs near it brighten, the shadow falls away from it and the glow behind each project leans towards it. On a phone the light follows the finger and moves by itself on the first page.
- Pull the tube and it bends, stretches and turns, and it rings back into shape when you let go. It pushes the titles, buttons and cards it runs into. This works on the first page, on Selected Work and on About. Drag beside the tube to only spin it. Click it or use its arrows to change form.
- Scroll through the ring, pick a thumbnail or use Work to enter the projects.
- Drag slowly on a phone or trackpad and the projects change shape under your hand, forwards or backwards. One flick, or one click of a mouse wheel, turns exactly one page.
- The lit part of a frame shows how far the recording has played. Drag along the frame to seek.
- Switch projects with the arrow keys. Space toggles playback when the page has focus.
- Back to top, and the logo from any project, turn the sculpture into a wormhole. Every letter, button and picture bends like a soft sheet as it is pulled in, circles in the tunnel, and is thrown out at the other end, where it finds its place on the first page. Scrolling or pressing a key speeds it up.
- Still, the tube is ribbed. Whenever it changes its form or its place it is liquid metal, on every page: poured at the opening, melted between pages and projects, gliding from photo to photo, and inside the wormhole. It sets rib by rib where it arrives. Under the pointer it melts, too. On Now a drop of metal runs round the ring when the source changes and leaves the new numbers behind it.
- Sixteen finds are hidden in things the page already does. Each one lights a ray of the logo and is a small ribbed sculpture on the shelf, which opens from the count beside the logo once there is something on it. The names are the only clues. Whoever finds all sixteen gets a fifth form of the sculpture, in gold.
- The browser’s reduced motion setting disables autoplay, smooth scrolling, the moving light and continuous rotation. The tube then only spins.

## Editing

Edit `page.html`, `style.css` and the scripts, then run `python3 pack.py`. It writes `index.html`, the page visitors get, with the styles, scripts and title letters inside so the first screen arrives in one request, and it rebuilds the single file. Do not edit `index.html` by hand.

The rules for how the site looks, moves and feels are in [DESIGN.md](DESIGN.md).

- `work.js`: the project list, page movement and playback. The last two values of each project are a pair: the light behind the frame, and the colour of the tube, buttons and outlines. Pick a tube colour that is brighter than the light and a different hue.
- `sky.js`: where the sun is over Adelaide and the colours that follow from it (`day`, by the sun's height). It sits in the head so the first paint already has the right light.
- `stars.js`: 713 stars and the moon. It is fetched after the first screen and draws only when it is dark and the minute changes.
- `sculpture.js`: the tube, its forms, the opening, the liquid metal (`liquid` for its look, `smelt` for when it melts and sets), the wave that runs through its ribs (`pluck`) and the light at the pointer (`spot`).
- `now.js`: the Now page, its rows and the numbers in the ring. Each source is an entry in `feeds`. Everything is asked for by the visitor's browser, without keys, when Now comes near, and again every five minutes. The notes are made with Web Audio (`VOICES`, `SCALE`), so there is no sound file. A source that does not answer within ten seconds, three times in a row, is replaced by its last real answer from the visitor's own browser (`localStorage`, up to 14 days old), marked with its age. Without one it says so, and the other sources carry on. A day no source knows about shows a dash, never a nought.
- `aerial.js`: the Aerial page. It shows what `media/aerial/list.json` lists and is fetched after the first screen; the photos are only fetched when the page comes near.
- `air.js`: clouds, rain, wind and the space station. Both files arrive after the first screen.
- `finds.js`: the finds, their sculptures, the shelf and the visitor's record, which stays in their own browser (`localStorage`). Name, line, colour and shape of each are one row in `FINDS`; what sets it off is `window.award(id)`, called at the end of that file or where it happens. `finds.all()` and `finds.none()` in the console light and clear everything. Past the end of Adelaide's forecast it always rains, so one of them never depends on the season.
- `light.js`: the light behind each demo.
- `paintEdges` in work.js: the colours that carry the page on behind the browser's own bars. iPhone Safari reads them from the two `.edge` strips.
- `warp.js`: the wormhole, and the streaks of light on the way into the first project. It is fetched after the first screen, lowers its resolution where frames take too long, and gives way to plain scrolling if that is not enough. If you change what `work.js` and `warp.js` expect from each other, raise `LINK` in both.
- `soft.js`: the give of the tube, simulated as 48 points tied to their neighbours, and everything it shoves. It is also fetched after the first screen, and does no work until the pointer touches the tube.

Every recording in `media` needs an MP4, a WebP still with the same name, a 512 px copy in `media/thumbs` and a 176 px copy in `media/thumbs/mini`. The first screen loads only the 176 px copies. The rest follows when the visitor starts to move or the page has settled.

## Aerial photos

The photos come from the Pinterest board [Periōpē](https://www.pinterest.com/RockENZO88/peri%C5%8Dp%C4%93/) by themselves. Once a week, or when started by hand on the Actions page, `.github/workflows/aerial.yml` runs `tools/aerial.py`, which looks for new and removed pins, saves each new photo in up to four sizes, picks the colour of its ring and publishes the result. Nothing needs to be edited here.

- What is on the board is on the page. The account and the board are named in `tools/aerial.json`.
- The newest photo comes first, up to 36. A description written on Pinterest becomes the caption.
- The Pinterest button beside the title leads to the board. Its address is in `page.html`.
- Every visitor gets the smallest copy that is sharp on their screen, so upload the largest original there is: 3840 px on the long side or more. To replace a photo, save the new one to the board and delete the old pin.
- If Pinterest does not answer, the page keeps the photos it has. To update at once, run the workflow by hand from the Actions tab.

## Credits

The frame around each demo is the same sculpture mesh. Between projects it winds up into one of the four forms (`sequence` in work.js) and opens around the next recording. Files named `.av1.mp4` are smaller copies for browsers that can play AV1 (`ffmpeg -i in.mp4 -c:v libsvtav1 -preset 6 -crf 40 -pix_fmt yuv420p -movflags +faststart -an out.av1.mp4`), and the plain MP4 is the fallback. The list of recordings with an AV1 copy is `slim` in work.js.

Roadster & Beyond and Touch Grass were rendered frame by frame at 1080p from the projects. The other recordings are silent MP4 conversions of the author's [GitHub profile demos](https://github.com/RockENZO/rockenzo/tree/HEAD/assets). The site links out to live projects and source repositories. The sculpture is plain WebGL2 with no library. Its liquid metal is written after the liquid metal shader of [Paper Shaders](https://github.com/paper-design/shaders) ([Apache-2.0](PAPER-LICENSE.txt)). The star positions, brightness and colours come from [d3-celestial](https://github.com/ofrohn/d3-celestial) ([BSD-3-Clause](STARS-LICENSE.txt)). Token counts come from [tokens.ci](https://tokens.ci/docs), contributions from [GitHub](https://github.com/RockENZO) through [github-contributions-api](https://github.com/grubersjoe/github-contributions-api), weather from [Open-Meteo](https://open-meteo.com/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) and the station's position from [Where the ISS at](https://wheretheiss.at/). Anton (subset to basic Latin) is distributed with OFL.txt.
