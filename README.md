# Rock Wang — Kinetic portfolio

![Cover, sculpture, gallery and playback](preview.jpg)
A browser portfolio built around a morphing WebGL sculpture and seven playable project recordings.

Open [Rock-Wang-V4.html](Rock-Wang-V4.html) directly for the self-contained version, or open [index.html](index.html) with the other files in place. No package installation or API keys are required.

## Interaction

- Drag the orange sculpture to spin it. Click or use its arrows to change form.
- Scroll through the ring, pick a thumbnail or use Work to enter the projects.
- Switch projects with the arrow keys. Space toggles playback when the page has focus.
- The browser’s reduced motion setting disables autoplay, smooth scrolling and continuous rotation.

## Editing

Edit the project list in work.js and replace the matching MP4 and JPEG files in media. The last two values of each project are a pair: the light that light.js puts behind the frame, and the colour of the tube, buttons and outlines. Pick a tube colour that is brighter than the light and a different hue. Change the curve and shader in sculpture.js. Run `python3 pack.py` after every change: it updates the version stamps in index.html and rebuilds the single file.

## Credits

The frame around each demo is the same sculpture mesh. Between projects it winds up into one of the four forms (`sequence` in work.js) and opens around the next recording. Light moving round the frame shows playback progress, and dragging along it seeks. Files named `.av1.mp4` are smaller copies for browsers that can play AV1 (`ffmpeg -i in.mp4 -c:v libsvtav1 -preset 6 -crf 40 -pix_fmt yuv420p -movflags +faststart -an out.av1.mp4`), and the plain MP4 is the fallback. The list of recordings with an AV1 copy is `slim` in work.js.

Roadster & Beyond and Touch Grass were rendered frame by frame at 1080p from the projects. The other recordings are silent MP4 conversions of the author's [GitHub profile demos](https://github.com/RockENZO/rockenzo/tree/HEAD/assets). The site links out to live projects and source repositories. The sculpture is plain WebGL2 with no library. Anton (subset to basic Latin) is distributed with OFL.txt.
