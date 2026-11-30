# Web-to-Markdown AI Clipper

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4.svg)](manifest.json)

One-click **Chrome / Edge Manifest V3** extension that extracts any web page, technical documentation, blog post, or GitHub Issue into clean Markdown for Claude, ChatGPT, or Notion — preserving code blocks, tables, and estimating LLM token counts.

## Features

- **Privacy-first minimal permissions**: Only uses `activeTab` and `scripting` (runs only when you click the icon, zero background tracking, zero external servers).
- **Clean content extraction**: Automatically targets `<article>` / `<main>` and strips navbars, footers, ads, and scripts.
- **Preserves developer content**: Fenced code blocks with language detection, Markdown tables, headings, lists, links, and blockquotes.
- **Optional YAML frontmatter**: Includes title, source URL, and clip date.
- **Instant LLM token estimate**: See approximate token count before pasting into Claude or ChatGPT.

## Load Locally in Chrome / Edge

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select this folder.
4. Click the extension icon on any web page to copy or download clean Markdown.

## License

MIT
