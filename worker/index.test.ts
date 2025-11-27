import { describe, it, expect } from 'vitest'
import app from './index'

describe('Worker app', () => {
	it('GET /api returns name', async () => {
		const res = await app.request('/api')
		expect(res.status).toBe(200)
		const json = await res.json()
		expect(json).toEqual({ name: 'Cloudflare' })
	})

	it('GET /api/unknown returns 404', async () => {
		const res = await app.request('/api/unknown')
		expect(res.status).toBe(404)
		const json = await res.json()
		expect(json).toEqual({ error: 'Not Found' })
	})
})
