// Import from the TestRelic fixture (not '@playwright/test') so page navigation
// is tracked automatically and reported to TestRelic analytics.
import { test, expect } from '@testrelic/playwright-analytics/fixture'

test.describe('Quorum console, smoke', () => {
  test('landing page loads', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Quorum/i)
    await expect(page.getByText('Quorum').first()).toBeVisible()
  })

  test('navigates to the architecture page', async ({ page }) => {
    await page.goto('/')
    await page.goto('/architecture')
    await expect(page).toHaveURL(/\/architecture/)
  })
})
