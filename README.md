# doruk.cfd

Source of my personal website, **[doruk.cfd](https://doruk.cfd)**. I'm Doruk Fetin Çelik, a mechanical engineer working on CFD and aerodynamics, and the site shows my projects and CV.

[![Home page: my name next to streamlines flowing around the letters dfc](docs/home.webp)](https://doruk.cfd)

"cfd" backwards is "dfc", my initials. Hover over the logo to see the letters swap.

## Projects on the site

- [Passive wall cooling with 3D-printed gyroid clay bricks](https://doruk.cfd/gyroid-cladding.html)
- [Active aerodynamics of a Formula Student rear wing](https://doruk.cfd/rear-wing.html) ([OpenFOAM case](https://github.com/Dodo0906/formula-student-rear-wing-overset))
- [Compressible slot jets in a duct](https://doruk.cfd/slot-jets.html)
- [Custom clay extruder for 3D printing](https://doruk.cfd/clay-extruder.html)
- [OzU Rover Team](https://doruk.cfd/rover.html)
- [All projects](https://doruk.cfd/projects.html)

## How the flow on the home page works

The streamlines are computed in the browser, not played from a video. They follow the analytical potential-flow solution around a cylinder, stretched into an ellipse that fits the letters. Particles move through that velocity field on every frame and leave the trails you see.

The code is in [`assets/main.js`](assets/main.js).

## How it is built

Plain HTML, CSS and JavaScript, with no framework and no build step. It is hosted on GitHub Pages. To run it locally:

```sh
git clone https://github.com/Dodo0906/doruk.git
cd doruk
python -m http.server 8000
```

Then open http://localhost:8000.

The text, photos and project images are not free to reuse. Please ask first.
