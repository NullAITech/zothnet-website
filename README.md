# ZothNet Sovereign Web Portal & Download Hub (`zothnet.nullai.tech`)

> Official public web app, interactive simulator testbed, and direct download hub for the **ZothNet** sovereign darknet mesh ecosystem.

- **Primary Custom Domain**: [https://zothnet.nullai.tech](https://zothnet.nullai.tech)
- **Production Netlify Edge**: [https://zothnet-mesh.netlify.app](https://zothnet-mesh.netlify.app)
- **Netlify Project ID**: `ed35e98b-c243-4c36-88ef-defa3ad04a4f`
- **Team**: Neal Frazier Tech (`neal-frazier-tech`)

---

## Features & In-Browser Commodities

1. **Why ZothNet Mission Hub**:
   - Distinctive Bento grid explaining the 4 Human Superpowers:
     - *Blackout-Proof Mesh Routing* (0-cloud, direct UDP/LAN ad-hoc fallback)
     - *Vaelor Feeless L1 DAG* (<20ms finality, $0.00 gas forever)
     - *3-Hop Sphinx Mixnet* (1,280-byte constant MTU frames)
     - *Zero-Cloud Hardware Enclave* (WebCrypto AES-256-GCM + 100,000 PBKDF2 rounds)
     - *ZothPub Decentralized Press* (Ed25519-signed Markdown publishing)

2. **Interactive Infrastructure Blackout Simulator**:
   - Visitors can trigger a simulated global internet outage to visualize cellular tower link failures and real-time device-to-device mesh packet rerouting.

3. **In-Browser Workstation Sandbox**:
   - **Vaelor DAG Faucet**: Real-time +50 VLR testnet faucet minting with dynamic DAG lattice vertex additions.
   - **Sphinx Mixnet Router**: Step-by-step 3-hop onion packet peeling demonstration.
   - **Emergency Peer Keycard Generator**: Generate and save cryptographic QR keycards for family and team emergency protocols.

4. **Automated Client OS Detection**:
   - Automatically detects Android, Linux, Windows, or macOS and highlights the exact matching download button in the hero section.

---

## Downloads Directory

| File | Size | Description |
| :--- | :--- | :--- |
| `public/downloads/zothnet-arm64.apk` | 2.8 MB | Signed Android APK with foreground service |
| `public/downloads/zothnet-linux-amd64` | 7.1 MB | Standalone Linux x86_64 executable |
| `public/downloads/zothnet-desktop-windows.exe` | 5.9 MB | Portable Windows executable |
| `public/downloads/zothnet-desktop-darwin-arm64` | 5.4 MB | Apple Silicon macOS native binary |
| `public/install.sh` | 2.2 KB | Universal one-line Linux installer script |

---

## Deployment & Verification

Deployments are strictly static and fast with zero Node runtime build overhead:

```bash
cd ~/NullAITech/zothnet-website
npx netlify deploy --no-build --dir=public --prod
```

### Headless Verification Invariant
Every deployment must be verified using the automated Chrome DevTools Protocol harness:
```bash
node ~/.gemini/config/skills/ui-verification-loop/scripts/capture.mjs --base "https://zothnet-mesh.netlify.app" --routes "/" --out /tmp/shots --wait 2000
```
- `overflowPx === 0` across mobile, tablet, and desktop
- `errors.length === 0` (zero console errors)
- `imgsMissingAlt === 0`

---

## Attribution & Support

- **Engineered by**: Neal Frazier Tech ([@1nc0gn30](https://github.com/1nc0gn30)) • NullAI Platform
- **100% Free & Open-Access**: Zero paywalls, zero telemetry.
- **Support**:
  - ☕ **Buy Us a Coffee**: [https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X](https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X)
  - 🪙 **Solana Tip Address**: `GG2eQbVh8ut1BK6j1A2tz7pSySdLpD38BgyEhGcxdXoK`
