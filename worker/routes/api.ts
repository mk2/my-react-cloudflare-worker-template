import { Hono } from 'hono'
import type { AppEnv } from '../types'

const api = new Hono<AppEnv>()

api.get('/', c => {
	return c.json({ name: 'Cloudflare' })
})

export { api }
