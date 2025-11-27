import { Hono } from 'hono'
import type { AppEnv } from './types'
import { routes } from './routes'

const app = new Hono<AppEnv>()

app.route('/', routes)

app.all('/api/*', c => {
	return c.json({ error: 'Not Found' }, 404)
})

export default app
