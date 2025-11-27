import { describe, it, expect } from 'vitest'
import { api } from './api'

describe('API routes', () => {
	it('GET / returns name', async () => {
		const res = await api.request('/')
		expect(res.status).toBe(200)
		const json = await res.json()
		expect(json).toEqual({ name: 'Cloudflare' })
	})
})
