# Config contract

What the server script sends, so that the generator can write the public Vue app.

    node trial-mitosis/generate.cjs <config.json> <app folder>

From Python: `subprocess.run(["node", "trial-mitosis/generate.cjs", "config.json", "my-app"], check=True)`.

Every run **deletes `src/pages` in the app and writes it again**. Nothing else in the app is touched, so don't edit pages by hand.
The generator does not validate the config: values and code are written into the pages as they are.

Tested with `@builder.io/mitosis` 0.14.4.

## Shape

One entry per page. The key is the route file, the value is one Mitosis component.

```json example
{
  "pages": {
    "product/[id]": {
      "name": "ProductPage",
      "imports": [
        { "imports": { "ProductDetail": "default" }, "path": "@/components/sections/ProductDetail.vue" },
        { "imports": { "useRoute": "useRoute" }, "path": "vue-router" },
        { "imports": { "useHead": "useHead" }, "path": "@unhead/vue" }
      ],
      "hooks": {
        "onMount": [],
        "onEvent": [],
        "preComponent": { "code": "definePage({ name: 'product' })\nconst route = useRoute()\nuseHead({ title: 'Product' })" }
      },
      "children": [
        {
          "name": "section",
          "properties": { "class": "component" },
          "bindings": {},
          "children": [
            {
              "name": "ProductDetail",
              "properties": { "id": "ProductDetail", "currency": "EUR" },
              "bindings": { "productId": { "code": "route.params.id" } }
            }
          ]
        }
      ],
      "refs": {},
      "state": {},
      "context": { "get": {}, "set": {} }
    }
  }
}
```

Required, even when empty, or Mitosis stops with an error:

- page: `imports`, `children`, `refs`, `state`, `context`, `hooks` with `onMount` and `onEvent`
- tag: `name`, `properties`, `bindings`

The key is `children`. The Mitosis documentation shows `nodes`, which produces a page without a template.

## Route file names

| Key | URL |
|---|---|
| `index` | `/` |
| `contact` | `/contact` |
| `product/[id]` | `/product/:id` |
| `blog/[[page]]` | `/blog` and `/blog/:page` |
| `docs/[...path]` | `/docs/` and any depth below |
| `[...path]` | everything else: the 404 page |
| `account` + `account/index` + `account/orders` | parent page with child pages; the parent contains a `RouterView` tag |

Route name and alias: `definePage({ name: 'about', alias: ['/about-us'] })` in `preComponent`. A parent page has no name.
Redirects are not in the config; they stay in the app (`src/router/redirects.ts`).

## Values

| Need | Write |
|---|---|
| Text | `properties`: `"title": "Say \"hi\""` (quotes, line breaks and `{{ }}` are safe) |
| Number, boolean, list, object | `bindings`: `{ "code": "3" }`, `{ "code": "[{ name: 'email' }]" }` |
| Live value | `bindings`: `{ "code": "route.params.id" }` |
| Function or component | import it, then `bindings`: `{ "code": "formatPrice" }` |
| Section inside a section | put it in `children` |
| Several layouts | one `Show` tag per layout, with `bindings.when`: `{ "code": "role === 'admin'" }` |
| SEO | `useHead({ ... })` in `preComponent` |
| Empty page | `"children": []` |

In `bindings`, write `role`, not `role.value`: Vue unwraps it in the template. In `preComponent` code, `.value` is needed.

## Rules

1. **Write a shared section once.** If two layouts contain the same section, put it outside the `Show` tags and make its values live.
   Otherwise it is recreated when the layout changes, and loses its state (typed text, open panel).

   Not `Show en → RichText "Hello"`, `Show fr → RichText "Bonjour"`, but one `RichText` with `"code": "locale === 'fr' ? 'Bonjour' : 'Hello'"`.
2. **A page downloads every section it imports**, including those of layouts that are not shown.
3. **Give full paths to sections**, for example `@/components/forms/ContactForm.vue`. A missing file makes the build fail and names it.
4. **Put API results in the config.** The generator fetches nothing.
5. **Import everything used**, including composables and `useHead`. `definePage` needs no import.
