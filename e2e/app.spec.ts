import { test, expect } from '@playwright/test'

test.describe('App', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/')
	})

	test('should display the main heading', async ({ page }) => {
		await expect(
			page.getByRole('heading', { name: /vite \+ react \+ cloudflare/i })
		).toBeVisible()
	})

	test('should display all logos', async ({ page }) => {
		await expect(page.getByAltText('Vite logo')).toBeVisible()
		await expect(page.getByAltText('React logo')).toBeVisible()
		await expect(page.getByAltText('Cloudflare logo')).toBeVisible()
	})

	test('should increment counter when clicking the count button', async ({
		page,
	}) => {
		const countButton = page.getByRole('button', { name: /increment/i })

		await expect(countButton).toContainText('count is 0')
		await countButton.click()
		await expect(countButton).toContainText('count is 1')
		await countButton.click()
		await expect(countButton).toContainText('count is 2')
	})

	test('should fetch and display name from API', async ({ page }) => {
		const apiButton = page.getByRole('button', { name: /get name/i })

		await expect(apiButton).toContainText('Name from API is: unknown')

		// Click and wait for the API response
		await Promise.all([
			page.waitForResponse(res => res.url().includes('/api')),
			apiButton.click(),
		])

		await expect(apiButton).toContainText('Name from API is: Cloudflare')
	})
})
