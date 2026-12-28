# NetRon Subscription Template for PasarGuard

Responsive subscription page template with the custom **NetRon orange & outline fox** theme for **PasarGuard**.

## Features

- Custom **NetRon** identity with orange accents (`#FF6B00` → `#FFB347`) and minimalist outline fox mark
- Default dark mode (`#0F0F11`) and warm cream light mode (`#FBF7F2`)
- Glass status card with compact corner status glow: **Active** (orange), **On Hold** (violet), **Limited** (red), **Expired** (rose), **Disabled** (slate)
- White-label daily subscription update reminder banner (reseller-safe, no channel link)
- Automatic support link and announcement rendering from PasarGuard panel headers
- 6-range usage area chart styled with NetRon orange gradient
- Prominent `SUB` link, one-click copy, QR modal (with Base64 copy), and WireGuard `.conf` download
- Auto-detected OS client apps accordion
- Multilingual UI: `fa` (default), `en`, `ru`, `zh`

## Compatibility

| Subscription Template | PasarGuard Panel |
| --- | --- |
| `v2` | `v3` |
| Other versions | `v2`, `v1` |

## Quick Install (Recommended — from GitHub Release)

> Publish a GitHub Release in `mahdizo3181/Netron-subscription-template` first so GitHub Actions builds and attaches `index.html` and locale assets.

```sh
curl -fsSL https://raw.githubusercontent.com/mahdizo3181/Netron-subscription-template/main/install.sh | sudo bash -s -- --lang fa
```

Supported `--lang` values: `fa` (default), `en`, `zh`, `ru`  
Supported `--version` values: `latest` (default) or a release tag like `v1.0.0`

## Build & Install From Source

```sh
git clone https://github.com/mahdizo3181/Netron-subscription-template.git
cd Netron-subscription-template
npm install --legacy-peer-deps
npm run build
sudo bash install.sh --file dist/index.html
```

Or using Bun:

```sh
bun install
bun run build
sudo bash install.sh --file dist/index.html
```

## Manual Install

1. Copy the built file (`dist/index.html`):

```sh
sudo mkdir -p /var/lib/pasarguard/templates/subscription
sudo cp dist/index.html /var/lib/pasarguard/templates/subscription/index.html
```

2. Configure PasarGuard in `/opt/pasarguard/.env`:

```dotenv
CUSTOM_TEMPLATES_DIRECTORY="/var/lib/pasarguard/templates/"
SUBSCRIPTION_PAGE_TEMPLATE="subscription/index.html"
```

3. Restart PasarGuard:

```sh
pasarguard restart
```

## Appearance Customization

Set these in `.env` and rebuild:

```dotenv
VITE_FALLBACK_LANGUAGE=fa
VITE_PRIMARY_COLOR_LIGHT=#ea580c
VITE_PRIMARY_COLOR_DARK=#ff7a18
VITE_BORDER_RADIUS=0.9rem
```

## Other Languages

- [فارسی (Persian)](README.fa.md)
- [Русский (Russian)](README.ru.md)
- [中文 (Chinese)](README.zh.md)
