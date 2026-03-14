---
name: "Playwright Browser Automation"
description: |
  Automated browser control via Playwright MCP. Enables agents to navigate web applications,
  interact with pages, fill forms, capture screenshots, evaluate JavaScript, and inspect
  network requests. Used by Bruno Browser for dynamic web application testing.
type: mcp
version: "1.0.0"
mcp:
  server_name: playwright
  command: npx
  args:
    - "@playwright/mcp@latest"
    - "--config"
    - "_opensquad/config/playwright.config.json"
  transport: stdio
categories:
  - browser
  - testing
  - security
  - qa
---

# Playwright Browser Automation

You have access to a Playwright-controlled browser. Use the following tools for automated
web application testing:

## Available Tools

- **browser_navigate** — Navigate to a URL: `browser_navigate(url="https://example.com")`
- **browser_click** — Click an element by selector or description
- **browser_fill_form** — Fill form fields with values
- **browser_snapshot** — Capture the current page state (accessibility tree + screenshot)
- **browser_evaluate** — Run JavaScript in the page context
- **browser_network_requests** — Capture HTTP requests made by the page
- **browser_resize** — Resize the browser viewport (e.g. to 375px for mobile testing)
- **browser_type** — Type text into the focused element
- **browser_press_key** — Press keyboard keys (e.g., Enter, Tab)
- **browser_wait_for** — Wait for a condition before proceeding

## Usage Guidelines

- Always call `browser_navigate` first before any interaction
- Use `browser_snapshot` after each significant interaction to verify state
- Use `browser_evaluate` to inspect cookies: `document.cookie` or specific properties
- Use `browser_network_requests` after page load to discover API endpoints
- **Never submit destructive actions** (delete, drop, purge) on production environments
- **Always mask credentials** in output — use `***` for passwords and tokens

## Security Testing with Playwright

When testing for OWASP vulnerabilities:
- XSS: Fill form inputs with payloads like `<script>alert('xss-test')</script>` then snapshot
- IDOR: Modify URL parameters (e.g., change `/users/123` to `/users/124`) and observe response
- Auth bypass: Attempt direct URL access to authenticated pages after logout
- Information disclosure: Trigger 404 and 500 errors and observe error page content
- Session management: Use browser_evaluate to inspect cookie attributes (httpOnly, Secure, SameSite)
