import { Hono } from 'hono'
import type { AppEnv } from '../types'
import { api } from './api'

const routes = new Hono<AppEnv>()
routes.route('/api', api)

export { routes }
