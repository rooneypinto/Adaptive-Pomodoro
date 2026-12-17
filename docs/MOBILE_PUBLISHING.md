# Mobile Publishing Guide — Android & iOS

How the native mobile apps are built, and the step-by-step for shipping them to the
**Google Play Store** and the **Apple App Store** in the future.

Both apps wrap the same local-first web build with **[Capacitor](https://capacitorjs.com/)**
(`capacitor.config.ts`, app id **`io.adaptivepomodoro.app`**). The native projects are
**generated on demand** (`npx cap add android` / `npx cap add ios`) and are *not* committed —
CI regenerates them on every release.

---

## 1. What CI already does (Android)

`.github/workflows/release.yml` has an **`android`** job that runs on every `v*` tag:

1. `npm ci` → `npm run build` (produces `dist/`)
2. `npx cap add android && npx cap sync android` (generates the native project, copies the web bundle in)
3. Stamps the version — `versionName` = the tag, `versionCode` = the workflow run number (so Play uploads always increment)
4. Builds with Gradle:
   - **No signing secrets** → unsigned **debug `.apk`** (`…_android-preview.apk`) — installable by sideloading.
   - **Signing secrets present** → signed release **`.apk`** (sideload) **+** **`.aab`** (`…_android-playstore.aab`) for Play upload.
5. The artifacts are attached to the GitHub Release (and covered by `SHA256SUMS.txt` + SLSA provenance).

> The `.apk` is for direct install; the `.aab` is **only** for uploading to the Play Console — end users never download it.

There is also an **`ios`** job (on a `macos-15` runner). Without Apple secrets it just
compiles an unsigned Release build to verify the iOS project still builds; with the secrets in
§4 it archives, exports a signed `.ipa`, and uploads it to **App Store Connect / TestFlight**.
iOS is distributed through Apple, so this job produces no GitHub Release asset.

---

## 2. One-time setup to produce *signed* Android builds

### 2a. Create an upload keystore (once, keep it forever)

```bash
keytool -genkey -v \
  -keystore upload-keystore.jks \
  -alias adaptive-pomodoro \
  -keyalg RSA -keysize 2048 -validity 10000
```

Keep `upload-keystore.jks` **and** its passwords somewhere safe (a password manager). If you
lose it you can ask Google to reset the upload key, but it is far easier not to.

### 2b. Add the GitHub repository secrets

`Settings → Secrets and variables → Actions → New repository secret`:

| Secret | Value |
| :--- | :--- |
| `ANDROID_KEYSTORE_BASE64` | `base64 -w0 upload-keystore.jks` (macOS: `base64 -i upload-keystore.jks`) |
| `ANDROID_KEYSTORE_PASSWORD` | keystore password |
| `ANDROID_KEY_ALIAS` | `adaptive-pomodoro` (the `-alias` above) |
| `ANDROID_KEY_PASSWORD` | key password (often same as keystore password) |

With these present, the next tagged release automatically produces the signed `.apk` and the
Play `.aab`. Without them, you still get the sideloadable debug APK.

---

## 3. Publishing to the Google Play Store

**Prerequisites:** a [Google Play Developer account](https://play.google.com/console/signup)
(**one-time US$25**), and a signed `.aab` (from §2 or built locally with
`cd android && ./gradlew bundleRelease …`).

1. **Create the app** in the Play Console → *Create app*. Set name, default language, "App",
   "Free".
2. **Complete the required declarations** (one-time): Privacy Policy URL, Data safety form
   (declare **no data collected** — this app is local-only), content rating questionnaire,
   target audience, ads declaration (**no ads**), and the App content checklist.
3. **Enable Play App Signing** (default). You upload builds signed with your *upload* key;
   Google re-signs them with the *app signing* key it holds for distribution. This is why the
   upload keystore in §2 is only your upload key.
4. **Create a release** on a track — start with **Internal testing** (instant, up to 100
   testers by email), then promote to **Closed → Open → Production**.
5. **Upload the `.aab`**, add release notes, then **Review → Roll out**.
6. First production submission is **reviewed by Google** (hours to a few days). Later updates
   just need a higher `versionCode` (CI handles that automatically).

**Automating uploads (optional, later):** add a Play Console *service account*, download its
JSON key, store it as a secret, and use the
[`r0adkll/upload-google-play`](https://github.com/r0adkll/upload-google-play) action to push
the `.aab` straight to the Internal track from CI.

---

## 4. Publishing to the Apple App Store

**Prerequisites:** an [Apple Developer Program](https://developer.apple.com/programs/)
membership (**US$99/year**), a **Mac with Xcode**, and the iOS project
(`npm run mobile:add:ios && npm run mobile:sync`).

> Apple does **not** accept PWAs or generic web wrappers the way Play accepts TWAs — the
> Capacitor (WKWebView) app is the supported route, and the listing must look and behave like a
> real app. Keep that in mind for review.

### Manual route (simplest the first time)

1. **App Store Connect → My Apps → +** → create the app with bundle id
   `io.adaptivepomodoro.app` (register it first under
   *Certificates, Identifiers & Profiles → Identifiers*).
2. `npm run mobile:add:ios && npm run mobile:sync && npm run mobile:ios` to open the project in
   Xcode.
3. In Xcode: set the **Team** (signing), bump **Version**/**Build**, pick *Any iOS Device*, then
   **Product → Archive**.
4. From the Organizer, **Distribute App → App Store Connect → Upload**. Xcode handles signing &
   provisioning automatically.
5. In App Store Connect: fill the listing (screenshots for iPhone **and** iPad since this is
   universal, description, keywords, privacy "Nutrition Label" → **no data collected**, support
   URL), attach the build, and **Submit for Review**.
6. Use **TestFlight** (same uploaded build) for beta testers before public release.
7. Apple review typically takes a day or two.

### CI route (the `ios` job)

`release.yml` already has an **`ios`** job that, on each `v*` tag, regenerates the iOS project,
archives it with `xcodebuild`, exports a signed `.ipa`, and uploads it to App Store Connect
(TestFlight) with `xcrun altool`. It runs an unsigned validation build until **all** of these
repository secrets are set:

| Secret | What it is |
| :--- | :--- |
| `APPLE_CERTIFICATE` | base64 of your **Apple Distribution** certificate `.p12` |
| `APPLE_CERTIFICATE_PASSWORD` | password for that `.p12` |
| `APPLE_PROVISIONING_PROFILE_BASE64` | base64 of the **App Store** provisioning profile for `io.adaptivepomodoro.app` |
| `APPLE_TEAM_ID` | your 10-character Apple Developer Team ID |
| `APPLE_API_KEY` | App Store Connect API **Key ID** |
| `APPLE_API_ISSUER` | App Store Connect API **Issuer ID** |
| `APPLE_API_KEY_P8` | the API key `.p8` contents (or its base64) |

> The last three (`APPLE_API_*`) are the same App Store Connect API key already used to
> notarize the desktop `.dmg`. One-time prerequisites in the Apple portal: register the bundle
> id, create an **Apple Distribution** certificate, and create an **App Store** provisioning
> profile for it. Export the cert as `.p12`. To avoid managing certificates by hand, you can
> instead adopt **[Fastlane match](https://docs.fastlane.tools/actions/match/)** later.

---

## 5. Versioning cheatsheet

| | Android | iOS |
| :--- | :--- | :--- |
| User-visible | `versionName` (= git tag, e.g. `1.4.0`) | `CFBundleShortVersionString` |
| Must increment every upload | `versionCode` (CI = run number) | `CFBundleVersion` (build number) |

Keep these aligned with `package.json` / `tauri.conf.json` so desktop, web, and mobile report
the same version.

---

## 6. Quick reference — build locally

```bash
# Android (needs JDK 21 + Android SDK)
npm run build && npx cap sync android
cd android && ./gradlew assembleDebug      # sideloadable debug APK
cd android && ./gradlew bundleRelease       # Play AAB (add signing flags for a store upload)

# iOS (needs macOS + Xcode)
npm run build && npx cap sync ios
npm run mobile:ios                           # opens Xcode to Archive & upload
```
