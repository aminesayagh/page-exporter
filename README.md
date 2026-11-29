# Page exporter (MAS-108)

Turns a JSON config into a public Vue app with one `.vue` page per route.

| Job | Done by |
|---|---|
| Config to `.vue` pages | Mitosis, called by `trial-mitosis/generate.cjs` |
| Pages to routes | Vue Router (`vue-router/vite`) |
| Bundles | Vite |

- `CONFIG.md`: what the config must contain.
- `sites/static`, `sites/complex`: config-driven example websites, the reference.
- `trial-mitosis/complex/make-config.cjs`: stands in for the server script.
- `trial-mitosis/site-complex`: the generated complex website.
- `trial-mitosis/gen.cjs`, `check.mjs`, `site-composition`, `site-options`: the first trial, on the static website.

    npm install && npm --prefix trial-mitosis install
    npm run generate
    npm run check

`check` builds the source and the generated website and compares them in Chrome: 37 of 38.
The failure, 12b, is expected: it shows what happens when rule 1 of `CONFIG.md` is not followed.

Not proven: real websites, hundreds of websites, loading times.
