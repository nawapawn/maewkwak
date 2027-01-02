# MaewKwak Lean-Loop Notes

## Contract
- **Goal**: Ship 4 production local-first subsystems: (1) PWA + Android Share Target, (2) Web + Android Slip Folder Watcher, (3) Android Home Screen Widgets (Daily Budget & Monthly Summary), (4) Signed Release/Debug APK CI + In-App Auto-Updater + push to GitHub.
- **Metric**: `npm run build` (0 errors) + `python tests/playwright_e2e_ux.py` (100% PASS, 0 findings, 0 console errors) + clean Android manifest/Kotlin/CI validation.
- **Stopping Criteria**: All 4 subsystems implemented, verified green on Playwright + Astro build, and pushed to `origin/main`.

## Baseline (2027-01-02)
- `npm run build`: PASS (2.16s)
- `python tests/playwright_e2e_ux.py`: 25/25 PASS, 0 findings, 0 console errors
- Missing: PWA `manifest.webmanifest` & `sw.js` share-target, Web `folderWatcher.ts`, Android `ACTION_SEND`, Android `SlipFolderScanWorker`, Android Home Widgets, Android `AppUpdater` + Release APK CI.

## 2027-01-02 — Iteration 1 (PWA Share Target + Web Folder Watcher + Native Bridge)
- **Hypothesis**: Adding `manifest.webmanifest` (`share_target`), `sw.js` (`/share-target` cache handoff), `folderWatcher.ts` (File System Access API + IndexedDB), and extended JS bridge (`syncWidgetSummary`, `__maewkwakReceiveSharedImage`) enables zero-manual-entry slip flows on Web & Android.
- **Files**: `public/manifest.webmanifest`, `public/sw.js`, `src/layouts/Layout.astro`, `src/components/maewkwak/folderWatcher.ts`, `src/components/maewkwak/nativeBridge.ts`, `src/components/maewkwak/SlipScanModal.tsx`, `src/components/maewkwak/SettingsTab.tsx`, `src/components/maewkwak/MaewKwakApp.tsx`
- **Metric**: `npm run build` PASS (1.98s, 0 errors)
- **Decision**: KEEP

## 2027-01-02 — Iteration 2 (Android Share Target, Folder Worker, Widgets, In-App Updater & Release APK CI)
- **Hypothesis**: Adding Android `ACTION_SEND`/`ACTION_SEND_MULTIPLE`, `SlipFolderScanWorker` + `BootCompletedReceiver`, `DailyBudgetWidgetProvider` & `MonthlySummaryWidgetProvider`, `AppUpdater` (SHA-256 + `FileProvider`), and GitHub Actions Release APK + `latest.json` completes the 100% local-first auto-logging stack.
- **Files**: `android/app/build.gradle.kts`, `android/app/src/main/AndroidManifest.xml`, `android/app/src/main/res/**`, `android/app/src/main/java/app/maewkwak/android/ui/MainActivity.kt`, `android/app/src/main/java/app/maewkwak/android/widget/*`, `android/app/src/main/java/app/maewkwak/android/worker/*`, `android/app/src/main/java/app/maewkwak/android/update/AppUpdater.kt`, `.github/workflows/android-apk.yml`, `tests/playwright_e2e_ux.py`
- **Metric**: Playwright `25/25` → `28/28 PASS` (`0 findings`, `0 console errors`), `npm run build` PASS (2.16s)
- **Decision**: KEEP — Stopping criteria reached. Ready to commit & push to trigger GitHub Actions APK release.
