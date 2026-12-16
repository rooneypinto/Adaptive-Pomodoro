# Desktop Distribution & Code Signing Guide

Adaptive Pomodoro ships as a standalone Tauri v2 desktop application for **macOS (Universal Apple Silicon + Intel)**, **Windows (NSIS & MSI)**, and **Linux (AppImage, `.deb`, `.rpm`)**.

Releases are automated by [`.github/workflows/release.yml`](../.github/workflows/release.yml) whenever a version tag (`v*`, e.g., `v1.2.0`) is pushed.

---

## 1. macOS Signing & Notarization (Apple Developer ID + App Store Connect API)

Without signing secrets, the release workflow still succeeds and uploads an **unsigned draft DMG** for internal testing. Once the secrets below are configured in GitHub, every `v*` tag automatically signs (Hardened Runtime via `src-tauri/entitlements.plist`) and notarizes the universal `.dmg` with Apple so macOS Gatekeeper accepts it cleanly.

### Step 1: Create & Export a Developer ID Application Certificate

1. Open **Apple Developer Portal** → **Certificates, Identifiers & Profiles** → **Certificates** → **+**.
2. Choose **Developer ID Application** (for distributing macOS apps outside the Mac App Store).
3. Follow the CSR prompt using **Keychain Access** on macOS, download the `.cer` file, and double-click it to install it into your **login** keychain.
4. In **Keychain Access**, select the installed certificate (`Developer ID Application: Your Name (TEAMID)`), right-click → **Export** → save as `developer-id.p12` with a strong export password.
5. Base64-encode the `.p12` file for GitHub Secrets:
   ```bash
   base64 -i developer-id.p12 | pbcopy
   ```
6. Note your exact signing identity string:
   ```bash
   security find-identity -v -p codesigning
   # Example: Developer ID Application: Rooney Pinto (ABCDE12345)
   ```

### Step 2: Create an App Store Connect API Key (for Notarization)

1. Open **App Store Connect** → **Users and Access** → **Integrations** → **App Store Connect API** → **Team Keys**.
2. Click **Generate API Key**, give it a name (e.g., `GitHub Actions Notarization`), and assign the **Developer** (or **Admin**) role.
3. Copy the **Issuer ID** (UUID) shown at the top of the page.
4. Copy the **Key ID** (10-character alphanumeric ID) for the newly created key.
5. Download the private key file (`AuthKey_<KEY_ID>.p8`). You can only download this file once.

### Step 3: Add GitHub Repository Secrets

Go to your GitHub repository → **Settings** → **Secrets and variables** → **Actions** → **New repository secret** and add:

| GitHub Secret | Value |
| --- | --- |
| `APPLE_CERTIFICATE` | Base64-encoded contents of `developer-id.p12` |
| `APPLE_CERTIFICATE_PASSWORD` | Export password chosen when creating `developer-id.p12` |
| `APPLE_SIGNING_IDENTITY` | Exact identity string, e.g. `Developer ID Application: Your Name (TEAMID)` |
| `APPLE_API_ISSUER` | App Store Connect **Issuer ID** (UUID) |
| `APPLE_API_KEY` | App Store Connect **Key ID** (e.g. `AB12CD34EF`) |
| `APPLE_API_KEY_P8` | Raw PEM contents (or base64-encoded contents) of `AuthKey_<KEY_ID>.p8` |

> **How `APPLE_API_KEY_PATH` is handled:** `.github/workflows/release.yml` writes `APPLE_API_KEY_P8` to a temporary `chmod 600` file (`$RUNNER_TEMP/AuthKey_<KEY_ID>.p8`) and exports `APPLE_API_KEY_PATH` only when signing secrets are present. If secrets are omitted, the job cleanly builds an unsigned draft DMG.

---

## 2. $0 Windows Trust & Verification Options

Paid Windows OV/EV code-signing certificates are **not required**. Adaptive Pomodoro uses three zero-cost trust paths on Windows:

### Option 1: Microsoft Store Individual Account + MSIX Auto-Signing ($0)

Microsoft waives registration fees for individual developer accounts in many regions (and Microsoft Store signs submitted **MSIX** packages with Microsoft's own trusted certificate at no cost, completely eliminating Windows SmartScreen warnings).

1. Register an individual developer account in **Microsoft Partner Center**.
2. Package the Tauri release binary (`src-tauri/target/release/adaptive-pomodoro.exe`) as an **MSIX** using `msix-packaging` / `makeappx.exe` (or `tauri-plugin` / `cargo-packager`) with `publisher` matching your Partner Center CN.
3. Submit the unsigned MSIX to **Partner Center** → Microsoft automatically signs and distributes it via the Microsoft Store and `winget`.

### Option 2: SignPath Foundation for MIT Open-Source Projects ($0)

[SignPath Foundation](https://signpath.org/) provides **free, trusted Windows code signing** for qualifying open-source projects (MIT license, public GitHub repository, reproducible CI builds).

1. Apply at <https://signpath.org/> using the `rooneypinto/Adaptive-Pomodoro` repository.
2. Once approved, connect the GitHub Actions release workflow to SignPath's official GitHub Action (`signpath/github-action-submit-signing-request`) to sign the `.exe` and `.msi` installers automatically on tag pushes.

### Option 3: SHA-256 Checksums + GitHub Artifact Attestations ($0 — Already Active)

Every release automatically publishes:
- **`SHA256SUMS.txt`** alongside all installers.
- **SLSA Build Provenance Attestations** via `actions/attest-build-provenance@v2`, cryptographically proving that the binary was built directly from a tagged commit in this repository on GitHub-hosted runners.

Users can verify any downloaded Windows, macOS, or Linux installer with the GitHub CLI:

```bash
# Verify cryptographic build provenance (zero-trust supply-chain check)
gh attestation verify Adaptive.Pomodoro_1.2.0_x64-setup.exe \
  --repo rooneypinto/Adaptive-Pomodoro

# Verify SHA-256 checksum
sha256sum -c SHA256SUMS.txt --ignore-missing
```

On Windows PowerShell:

```powershell
Get-FileHash .\Adaptive.Pomodoro_1.2.0_x64-setup.exe -Algorithm SHA256
```

---

## 3. Homebrew Cask Formula Template (`Casks/adaptive-pomodoro.rb`)

Publish this cask in a Homebrew tap repository (e.g., `rooneypinto/homebrew-tap` at `Casks/adaptive-pomodoro.rb`) so macOS users can install with:

```bash
brew install --cask rooneypinto/tap/adaptive-pomodoro
```

Replace `<SHA256_FROM_SHA256SUMS_TXT>` with the `.dmg` hash from the release's `SHA256SUMS.txt`:

```ruby
cask "adaptive-pomodoro" do
  version "1.2.0"
  sha256 "<SHA256_FROM_SHA256SUMS_TXT>"

  url "https://github.com/rooneypinto/Adaptive-Pomodoro/releases/download/v#{version}/Adaptive.Pomodoro_#{version}_universal.dmg"
  name "Adaptive Pomodoro"
  desc "Energy-aware Pomodoro Flow Copilot with silent flow overtime and offline nature audio"
  homepage "https://github.com/rooneypinto/Adaptive-Pomodoro"

  livecheck do
    url :url
    strategy :github_latest
  end

  depends_on macos: ">= :monterey"

  app "Adaptive Pomodoro.app"

  zap trash: [
    "~/Library/Application Support/io.adaptivepomodoro.app",
    "~/Library/Caches/io.adaptivepomodoro.app",
    "~/Library/Preferences/io.adaptivepomodoro.app.plist",
    "~/Library/Saved Application State/io.adaptivepomodoro.app.savedState",
  ]
end
```

---

## 4. Phase 2 Desktop Features & In-App Auto-Updater (`tauri-plugin-updater`)

### Desktop Integrations

- **Global System-Wide Shortcut**: Configured via `tauri-plugin-global-shortcut` (default `CommandOrControl+Shift+P`, with selectable presets in Settings). Pressing the shortcut restores/focuses the main window and opens the Thought Parking Lot across any timer phase. Registration failures (e.g., shortcut already claimed by another OS app) are surfaced in Settings without blocking app startup.
- **Native macOS Overlay Titlebar**: Configured in `src-tauri/tauri.conf.json` (`titleBarStyle: "Overlay"`, `hiddenTitle: true`, `trafficLightPosition: { x: 16, y: 20 }`, `decorations: true`) with `core:window:allow-start-dragging` in `src-tauri/capabilities/default.json` and `pl-20` traffic-light clearance in the desktop header.

### Updater Signing Setup (Minisign — $0 Across All Platforms)

`tauri-plugin-updater` verifies every downloaded update bundle using Tauri's built-in minisign signature (`.sig` files) and `latest.json` served from GitHub Releases (`https://github.com/rooneypinto/Adaptive-Pomodoro/releases/latest/download/latest.json`).

1. Generate a minisign keypair once locally:
   ```bash
   npx tauri signer generate -w ~/.tauri/adaptive-pomodoro.key
   ```
2. Add the following GitHub Actions secrets in **Settings → Secrets and variables → Actions**:

   | GitHub Secret | Value |
   | --- | --- |
   | `TAURI_SIGNING_PRIVATE_KEY` | Contents of `~/.tauri/adaptive-pomodoro.key` |
   | `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | Password used when generating the key (if any) |
   | `TAURI_SIGNING_PUBLIC_KEY` | Public key string from `~/.tauri/adaptive-pomodoro.key.pub` (alternatively committed to `src-tauri/tauri.conf.json` under `plugins.updater.pubkey`) |

3. **How CI handles signed vs. local/unsigned builds**:
   - `src-tauri/tauri.conf.json` keeps `bundle.createUpdaterArtifacts: false` and `plugins.updater.pubkey: ""` by default so local `npm run desktop:build` and unsigned draft builds succeed without signing keys. When `pubkey` is empty, the Rust backend leaves `tauri-plugin-updater` uninitialized and `check_for_app_update` returns `status: "unconfigured"`.
   - In `.github/workflows/release.yml`, when both `TAURI_SIGNING_PRIVATE_KEY` and an effective public key (`TAURI_SIGNING_PUBLIC_KEY` or `plugins.updater.pubkey`) are configured, CI generates a temporary `--config` overlay enabling `bundle.createUpdaterArtifacts: true`, signs updater archives (`.app.tar.gz.sig`, `-setup.exe.sig`, `.AppImage.sig`), and runs `node scripts/generate-updater-manifest.mjs release-artifacts` to normalize artifact filenames and emit `latest.json` alongside `SHA256SUMS.txt` and SLSA attestations.
   - **Windows ($0 Trust Policy)**: No paid Microsoft OV/EV certificate is required. Initial downloads are verified via `SHA256SUMS.txt`, SLSA attestations, SignPath, or Microsoft Store MSIX, while in-app updates are cryptographically verified by `tauri-plugin-updater` against the minisign `.sig` signature (`installMode: "passive"`).

---

## 5. Triggering a Release

1. Ensure version numbers match across `package.json`, `src-tauri/Cargo.toml`, and `src-tauri/tauri.conf.json`.
2. Tag and push:
   ```bash
   git tag v1.2.0
   git push origin v1.2.0
   ```
3. Review the generated **Draft Release** in GitHub Releases (installers, `SHA256SUMS.txt`, and attestations), then click **Publish release**.
