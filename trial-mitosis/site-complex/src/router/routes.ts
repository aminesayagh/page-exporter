import { routes as pageRoutes } from 'vue-router/auto-routes'
import { redirects } from './redirects'

export const routes = [...redirects, ...pageRoutes]
