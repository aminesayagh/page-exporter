# Page exporter PoC (MAS-108)

`npm install && npm run check` exports `fixture/` to `out/`, builds both for production, and compares them in Chrome.

`fixture/` is a stand-in: it copies the issue's router and renderer, but the real `config.ts` and sections were not available.
Two changes make the sample run: `$route` is `useRoute()`, and the layout key is `route.name` instead of `route.meta.name`.

How it works (`export.mjs`)
1. Vite loads the app's own router and config store, so layouts come from real code.
2. `vue/compiler-sfc` finds the section loop in each view and replaces only that loop.
3. Wrappers are kept verbatim; each section gets an explicit async import and its props.
4. The router points at `src/pages/<route name>.vue`; `stores/config.ts` and the old views are removed.

It stops with an error on: an ambiguous layout key, a missing section file, props that aren't plain data,
a wrapper that reads `item`, leftover config usage, or a non-empty output folder (unless `--force`).

Known differences from the source
- Query or hash changes on a route without params no longer remount its sections.
- `component="[object Object]"` is no longer written on section roots.
- Layouts are frozen at export; a store that changes at runtime is not supported.
