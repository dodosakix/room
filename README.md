# room

My dorm room at UMass Amherst, as a website: https://dodosakix.github.io/room/

Everything in it can be clicked, picked up, played, driven or thrown. The light follows the real time and weather in Amherst.

## How it is made

- The room is modelled in Blender through Python scripts, written with Claude, from my own photos and a phone scan.
- The light is computed once by a small ray tracer and stored in textures. The sun, the lamp and the screens are live on top of it.
- The page is plain JavaScript with [three.js](https://threejs.org). There is no build step.
- The handwriting is a font made from my own handwriting.

## Credits

| what | who | licence |
| --- | --- | --- |
| the car, [My 2015 Dodge Charger](https://sketchfab.com/3d-models/my-2015-dodge-charger-7e2ce99641454cfb98afe971f3edf826) | Emmanual Robinson, Jr. | CC BY 4.0 (made lighter for the web) |
| its engine, [a 1964 Chrysler V8](https://freesound.org/s/240671/) | lonemonk | CC BY 4.0 (cut into loops) |
| the other sounds | [freesound.org](https://freesound.org) | CC0 |
| the base of Leo's model | [MakeHuman](https://static.makehumancommunity.org) | CC0 |
| three.js | the three.js authors | MIT |

The tapes play Apple's own previews through the iTunes Search API, the radio plays the stations' public streams, and the weather is from [Open-Meteo](https://open-meteo.com).

The photos and the handwriting are my own.
