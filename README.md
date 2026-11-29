# Page exporter (MAS-108)

Turns a JSON config into a public Vue app with one `.vue` page per route.

| Job | Done by |
|---|---|
| Config to `.vue` pages | Mitosis, called by `trial-mitosis/generate.cjs` |
| Pages to routes | Vue Router (`vue-router/vite`) |
| Bundles | Vite |

- `CONFIG.md`: what the config must contain.
- `trial-mitosis`: what a deployment needs. The generator and its Mitosis install, nothing else.
- `sites/complex`: the config-driven reference website. `sites/static`: a simpler one, not used by the checks.
- `example/make-config.cjs`: stands in for the server script.
- `example/generated`: the generated complex website.

    npm install && npm --prefix trial-mitosis install
    npm run generate
    npm run check

`check` builds the source and the generated website and compares them in Chrome: 37 of 38.
The failure, 12b, is expected: it shows what happens when rule 1 of `CONFIG.md` is not followed.

Not proven: real websites, hundreds of websites, loading times.
