import { renderToString } from 'vue/server-renderer'
import { createHead, transformHtmlTemplate } from '@unhead/vue/server'
import { createAppInstance } from './main'

export async function render(url: string, template: string, session?: Record<string, string>) {
  const { app, router, pinia } = createAppInstance(true)
  const head = createHead()
  app.use(head)
  if (session) pinia.state.value.session = session as any
  await router.push(url)
  await router.isReady()
  const html = await renderToString(app)
  const state = JSON.stringify(pinia.state.value).replace(/</g, '\\u003c')
  return transformHtmlTemplate(head, template
    .replace('<!--app-->', () => html)
    .replace('</body>', () => `<script>window.__STATE__=${state}</script></body>`))
}
