import { renderToString } from 'vue/server-renderer'
import { createAppInstance } from './main'
export async function render(url: string) {
  const { app, router, pinia } = createAppInstance(true)
  await router.push(url)
  await router.isReady()
  const html = await renderToString(app)
  return { html, state: pinia.state.value }
}
