import { createHead } from '@unhead/vue/client'
import { createAppInstance } from './main'

const { app, router, pinia } = createAppInstance()
app.use(createHead())
const state = (window as any).__STATE__
if (state) pinia.state.value = state
router.isReady().then(() => { app.mount('#app'); document.documentElement.dataset.mounted = '1' })
