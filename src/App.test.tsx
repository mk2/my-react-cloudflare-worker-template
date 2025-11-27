import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

describe('App', () => {
	it('renders the main heading', () => {
		render(<App />)
		expect(
			screen.getByRole('heading', { name: /vite \+ react \+ cloudflare/i })
		).toBeInTheDocument()
	})

	it('increments the counter when button is clicked', async () => {
		const user = userEvent.setup()
		render(<App />)

		const button = screen.getByRole('button', { name: /increment/i })
		expect(button).toHaveTextContent('count is 0')

		await user.click(button)
		expect(button).toHaveTextContent('count is 1')

		await user.click(button)
		expect(button).toHaveTextContent('count is 2')
	})

	it('renders all logos with correct alt text', () => {
		render(<App />)

		expect(screen.getByAltText('Vite logo')).toBeInTheDocument()
		expect(screen.getByAltText('React logo')).toBeInTheDocument()
		expect(screen.getByAltText('Cloudflare logo')).toBeInTheDocument()
	})
})
