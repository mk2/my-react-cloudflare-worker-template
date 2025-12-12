# Cloudflare React テンプレート カスタマイズガイド

このドキュメントは、Cloudflare の React + Vite テンプレートに対して行った修正を、新しいテンプレートに再現するための手順書です。

## 概要

以下のカスタマイズを追加しています：

1. **Hono による API ルーティング** - Worker に Hono フレームワークを追加
2. **コード品質ツール** - Prettier + ESLint + lint-staged の設定
3. **Conventional Commits** - commitlint による commit メッセージの検証
4. **テスト環境** - Vitest（Unit）+ Playwright（E2E）の完全なテスト設定
5. **CI/CD** - GitHub Actions によるワークフロー
6. **Claude Code 統合** - 自動フォーマット・テスト実行のフック

---

## 1. 依存関係のインストール

### 1.1 本番依存関係

```bash
bun add hono
```

### 1.2 開発依存関係

```bash
# コード品質ツール
bun add -d prettier eslint-config-prettier

# Git hooks & Conventional Commits
bun add -d husky lint-staged @commitlint/cli @commitlint/config-conventional

# テスト（Unit）
bun add -d vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event

# テスト（E2E）
bun add -d @playwright/test
```

---

## 2. package.json のスクリプト追加

`package.json` に以下のスクリプトを追加：

```json
{
	"scripts": {
		"dev": "vite",
		"build": "tsc -b && vite build",
		"lint": "eslint .",
		"test:app": "vitest -c vitest.config.app.ts",
		"test:app:run": "vitest run -c vitest.config.app.ts",
		"test:worker": "vitest -c vitest.config.worker.ts",
		"test:worker:run": "vitest run -c vitest.config.worker.ts",
		"test": "vitest -c vitest.config.app.ts",
		"test:run": "vitest run -c vitest.config.app.ts",
		"test:all": "bun run test:app:run && bun run test:worker:run",
		"test:e2e": "playwright test",
		"test:e2e:ui": "playwright test --ui",
		"test:e2e:headed": "playwright test --headed",
		"test:e2e:report": "playwright show-report",
		"format": "prettier --write \"**/*.{ts,tsx,js,jsx,json,css,md}\"",
		"format:check": "prettier --check \"**/*.{ts,tsx,js,jsx,json,css,md}\"",
		"preview": "npm run build && vite preview",
		"deploy": "npm run build && wrangler deploy",
		"cf-typegen": "wrangler types",
		"prepare": "husky"
	},
	"lint-staged": {
		"*.{ts,tsx,js,jsx}": ["prettier --write", "eslint --fix"]
	}
}
```

---

## 3. 設定ファイルの作成

### 3.1 Prettier 設定

`.prettierrc.json`:

```json
{
	"semi": false,
	"singleQuote": true,
	"tabWidth": 2,
	"useTabs": true,
	"trailingComma": "es5",
	"printWidth": 80,
	"arrowParens": "avoid"
}
```

`.prettierignore`:

```
node_modules
dist
build
.wrangler
*.lock
coverage
.vscode
.idea
worker-configuration.d.ts
test-results
playwright-report
```

### 3.2 ESLint 設定

`eslint.config.js`:

```javascript
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-config-prettier'
import { globalIgnores } from 'eslint/config'

export default tseslint.config([
	globalIgnores(['dist']),
	{
		files: ['**/*.{ts,tsx}'],
		extends: [
			js.configs.recommended,
			tseslint.configs.recommended,
			reactHooks.configs['recommended-latest'],
			reactRefresh.configs.vite,
		],
		languageOptions: {
			ecmaVersion: 2020,
			globals: globals.browser,
		},
	},
	prettier,
])
```

### 3.3 Commitlint 設定

`commitlint.config.js`:

```javascript
export default { extends: ['@commitlint/config-conventional'] }
```

### 3.4 TypeScript 設定

`tsconfig.json`（ルート）:

```json
{
	"files": [],
	"references": [
		{ "path": "./tsconfig.app.json" },
		{ "path": "./tsconfig.node.json" },
		{ "path": "./tsconfig.worker.json" },
		{ "path": "./e2e/tsconfig.json" }
	],
	"compilerOptions": {
		"types": ["./worker-configuration.d.ts"]
	}
}
```

`tsconfig.app.json`:

```json
{
	"compilerOptions": {
		"types": ["vitest/globals", "@testing-library/jest-dom"],
		"tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
		"target": "ES2022",
		"useDefineForClassFields": true,
		"lib": ["ES2022", "DOM", "DOM.Iterable"],
		"module": "ESNext",
		"skipLibCheck": true,
		"moduleResolution": "bundler",
		"allowImportingTsExtensions": true,
		"verbatimModuleSyntax": true,
		"moduleDetection": "force",
		"noEmit": true,
		"jsx": "react-jsx",
		"strict": true,
		"noUnusedLocals": true,
		"noUnusedParameters": true,
		"erasableSyntaxOnly": true,
		"noFallthroughCasesInSwitch": true,
		"noUncheckedSideEffectImports": true
	},
	"include": ["src"]
}
```

`tsconfig.node.json`:

```json
{
	"compilerOptions": {
		"tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
		"target": "ES2023",
		"lib": ["ES2023"],
		"module": "ESNext",
		"skipLibCheck": true,
		"moduleResolution": "bundler",
		"allowImportingTsExtensions": true,
		"verbatimModuleSyntax": true,
		"moduleDetection": "force",
		"noEmit": true,
		"strict": true,
		"noUnusedLocals": true,
		"noUnusedParameters": true,
		"erasableSyntaxOnly": true,
		"noFallthroughCasesInSwitch": true,
		"noUncheckedSideEffectImports": true
	},
	"include": ["vite.config.ts"]
}
```

`tsconfig.worker.json`:

```json
{
	"extends": "./tsconfig.node.json",
	"compilerOptions": {
		"tsBuildInfoFile": "./node_modules/.tmp/tsconfig.worker.tsbuildinfo",
		"types": ["./worker-configuration.d.ts", "vite/client"]
	},
	"include": ["./worker-configuration.d.ts", "./worker"]
}
```

### 3.5 Vitest 設定

`vitest.config.app.ts`（フロントエンド用）:

```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
	plugins: [react()],
	test: {
		globals: true,
		environment: 'jsdom',
		include: ['src/**/*.test.{ts,tsx}'],
		setupFiles: ['./src/test/setup.ts'],
	},
})
```

`vitest.config.worker.ts`（Worker用）:

```typescript
import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		globals: true,
		include: ['worker/**/*.test.ts'],
	},
})
```

`src/test/setup.ts`:

```typescript
import '@testing-library/jest-dom/vitest'
```

### 3.6 Playwright 設定

`playwright.config.ts`:

```typescript
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
	testDir: './e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: 'html',
	use: {
		baseURL: 'http://localhost:5173',
		trace: 'on-first-retry',
	},
	projects: [
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] },
		},
	],
	webServer: {
		command: 'bun run dev',
		url: 'http://localhost:5173',
		reuseExistingServer: !process.env.CI,
		timeout: 120000,
	},
})
```

`e2e/tsconfig.json`:

```json
{
	"compilerOptions": {
		"target": "ES2023",
		"lib": ["ES2023", "DOM"],
		"module": "ESNext",
		"moduleResolution": "bundler",
		"strict": true,
		"noEmit": true,
		"skipLibCheck": true,
		"types": ["@playwright/test"]
	},
	"include": ["./**/*.ts"]
}
```

---

## 4. Husky の初期化

```bash
# Husky の初期化
bun run prepare

# Pre-commit フック
echo "bunx lint-staged" > .husky/pre-commit

# Commit-msg フック
echo "bunx --no-install commitlint --edit \$1" > .husky/commit-msg
```

---

## 5. .gitignore の更新

`.gitignore` に以下を追加:

```gitignore
# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
dist
dist-ssr
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# wrangler files
.wrangler
.dev.vars*
!.dev.vars.example
.env*
!.env.example

# Playwright
test-results/
playwright-report/
playwright/.cache/
```

---

## 6. Worker に Hono を追加

### 6.1 ディレクトリ構造

```
worker/
├── index.ts          # Worker エントリーポイント
├── index.test.ts     # Worker テスト
├── types.ts          # 型定義
└── routes/
    ├── index.ts      # ルート集約
    ├── api.ts        # API エンドポイント
    └── api.test.ts   # API テスト
```

### 6.2 ファイル内容

`worker/types.ts`:

```typescript
export type AppEnv = {
	Bindings: Env
	Variables: Record<string, unknown>
}
```

`worker/index.ts`:

```typescript
import { Hono } from 'hono'
import type { AppEnv } from './types'
import { routes } from './routes'

const app = new Hono<AppEnv>()

app.route('/', routes)

app.all('/api/*', c => {
	return c.json({ error: 'Not Found' }, 404)
})

export default app
```

`worker/routes/index.ts`:

```typescript
import { Hono } from 'hono'
import type { AppEnv } from '../types'
import { api } from './api'

const routes = new Hono<AppEnv>()
routes.route('/api', api)

export { routes }
```

`worker/routes/api.ts`:

```typescript
import { Hono } from 'hono'
import type { AppEnv } from '../types'

const api = new Hono<AppEnv>()

api.get('/', c => {
	return c.json({ name: 'Cloudflare' })
})

export { api }
```

### 6.3 Worker テスト

`worker/index.test.ts`:

```typescript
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
```

`worker/routes/api.test.ts`:

```typescript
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
```

---

## 7. wrangler.jsonc の設定

```jsonc
{
	"$schema": "node_modules/wrangler/config-schema.json",
	"name": "my-todo-cloudflare",
	"main": "worker/index.ts",
	"compatibility_date": "2025-11-25",
	"assets": {
		"not_found_handling": "single-page-application",
	},
	"observability": {
		"enabled": true,
	},
}
```

---

## 8. E2E テストの追加

`e2e/app.spec.ts`:

```typescript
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

		await Promise.all([
			page.waitForResponse(res => res.url().includes('/api')),
			apiButton.click(),
		])

		await expect(apiButton).toContainText('Name from API is: Cloudflare')
	})
})
```

---

## 9. フロントエンドテストの追加

`src/App.test.tsx`:

```typescript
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
```

---

## 10. GitHub Actions CI/CD

`.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [master]
  pull_request:
    branches: [master]

jobs:
  lint:
    name: Lint & Format Check
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: oven-sh/setup-bun@v2
        with:
          bun-version: latest

      - name: Install dependencies
        run: bun install --frozen-lockfile

      - name: Check formatting
        run: bun run format:check

      - name: Run ESLint
        run: bun run lint

  test:
    name: Test
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: oven-sh/setup-bun@v2
        with:
          bun-version: latest

      - name: Install dependencies
        run: bun install --frozen-lockfile

      - name: Run all tests
        run: bun run test:all

  e2e:
    name: E2E Test
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: oven-sh/setup-bun@v2
        with:
          bun-version: latest

      - name: Install dependencies
        run: bun install --frozen-lockfile

      - name: Install Playwright browsers
        run: bunx playwright install --with-deps chromium

      - name: Run E2E tests
        run: bun run test:e2e

      - name: Upload Playwright report
        uses: actions/upload-artifact@v4
        if: ${{ !cancelled() }}
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
```

---

## 11. Claude Code 統合（オプション）

### 11.1 CLAUDE.md

```markdown
# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

\`\`\`bash
bun run dev # Start development server with HMR
bun run build # Type-check and build for production
bun run lint # Run ESLint
bun run format # Format code with Prettier
bun run format:check # Check formatting without writing
bun run deploy # Build and deploy to Cloudflare Workers
bun run cf-typegen # Generate Cloudflare Worker types
\`\`\`

## Architecture

This is a React + Vite application deployed to Cloudflare Workers with a split frontend/backend architecture:

- **Frontend** (`src/`): React 19 app using Vite with HMR, configured via `tsconfig.app.json`
- **Backend** (`worker/`): Cloudflare Worker handling API routes, configured via `tsconfig.worker.json` and `wrangler.jsonc`

The Cloudflare Vite plugin (`@cloudflare/vite-plugin`) integrates both. The worker serves the SPA for all non-API routes (`not_found_handling: "single-page-application"`).

API routes are prefixed with `/api/` and handled by the worker's fetch handler.

## Code Style

- Uses Prettier with tabs, no semicolons, single quotes
- ESLint with TypeScript and React hooks rules
- Pre-commit hook runs lint-staged (formats and lints changed files)

## Commit rules

- Follow the Conventional Commits

## Docs

### Hono Web Framework

Texts for LLM: https://hono.dev/llms-full.txt
```

### 11.2 Claude Code Hooks

`.claude/settings.json`:

```json
{
	"hooks": {
		"PostToolUse": [
			{
				"matcher": "Edit|Write|NotebookEdit",
				"hooks": [
					{
						"type": "command",
						"command": "bun run prettier --write \"$file_path\" && bun run eslint --fix \"$file_path\"",
						"timeout": 30
					}
				]
			},
			{
				"matcher": "Edit|Write",
				"hooks": [
					{
						"type": "command",
						"command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/run-tests.sh",
						"timeout": 120
					}
				]
			}
		]
	}
}
```

`.claude/hooks/run-tests.sh`:

```bash
#!/bin/bash
# Run tests based on which directory the edited file is in

# Run worker tests if the edited file is in the worker directory
if [[ "$file_path" == *"worker/"* ]] && [[ "$file_path" != *".test.ts" ]]; then
	cd "$CLAUDE_PROJECT_DIR"
	bun run test:worker:run
fi

# Run app tests if the edited file is in the src directory
if [[ "$file_path" == *"src/"* ]] && [[ "$file_path" != *".test.ts"* ]]; then
	cd "$CLAUDE_PROJECT_DIR"
	bun run test:app:run
fi
```

スクリプトに実行権限を付与:

```bash
chmod +x .claude/hooks/run-tests.sh
```

---

## 12. セットアップ完了後の確認

```bash
# フォーマットの確認
bun run format:check

# リントの実行
bun run lint

# 全ユニットテストの実行
bun run test:all

# E2E テストの実行
bun run test:e2e

# 開発サーバーの起動
bun run dev
```

---

## ファイル一覧（作成・変更が必要なもの）

| ファイル                    | 操作                   |
| --------------------------- | ---------------------- |
| `.prettierrc.json`          | 新規作成               |
| `.prettierignore`           | 新規作成               |
| `eslint.config.js`          | 修正                   |
| `commitlint.config.js`      | 新規作成               |
| `tsconfig.json`             | 修正                   |
| `tsconfig.app.json`         | 修正                   |
| `tsconfig.node.json`        | 修正                   |
| `tsconfig.worker.json`      | 新規作成               |
| `vitest.config.app.ts`      | 新規作成               |
| `vitest.config.worker.ts`   | 新規作成               |
| `playwright.config.ts`      | 新規作成               |
| `package.json`              | 修正                   |
| `.gitignore`                | 修正                   |
| `.husky/pre-commit`         | 新規作成               |
| `.husky/commit-msg`         | 新規作成               |
| `.github/workflows/ci.yml`  | 新規作成               |
| `worker/` ディレクトリ全体  | 新規作成               |
| `e2e/` ディレクトリ全体     | 新規作成               |
| `src/test/setup.ts`         | 新規作成               |
| `src/App.test.tsx`          | 新規作成               |
| `CLAUDE.md`                 | 新規作成               |
| `.claude/` ディレクトリ全体 | 新規作成（オプション） |
