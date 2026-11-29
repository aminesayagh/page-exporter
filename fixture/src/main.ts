import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { createAppRouter } from './router'
import './styles/shared.css'
export function createAppInstance(ssr = false) {
  const app = createSSRApp(App), router = createAppRouter(ssr), pinia = createPinia()
  app.use(pinia).use(router)
  return { app, router, pinia }
}
