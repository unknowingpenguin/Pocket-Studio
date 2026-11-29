# Pocket Studio — Android starter

This is the first working MVP of Pocket Studio: a local HTML/CSS/JS editor with project files, live preview, autosave, a JavaScript console, image assets, and ZIP import/export.

## What works now
- Starter project with `index.html`, `style.css`, and `script.js`
- File tabs and a simple project explorer
- Editor with syntax highlighting (CodeMirror 5, loaded from CDN)
- Live preview in a sandboxed iframe
- Console forwarding for `console.log`, warnings, errors, and page errors
- Local autosave using browser storage
- Add image/font assets
- ZIP import/export (JSZip loaded from CDN)
- Responsive editor/preview tabs for phones

## Important limitations in this first build
- CodeMirror and JSZip are loaded from a CDN, so those features need internet on first load. Bundle these libraries locally for a fully offline release.
- This is an MVP editor, not a full VS Code clone: no language server, Git, terminal, extensions, or advanced autocomplete yet.
- Imported ZIPs currently import root-level files only. Nested asset folders are not fully restored yet.
- The editor preview is sandboxed; browser APIs and some external resources may behave differently from a normal hosted website.

## Build the Android APK (GitHub Actions)
1. Create a GitHub repository and upload the contents of this folder.
2. In the repository, open **Actions** and enable workflows.
3. Run the **Build Android APK** workflow from the Actions tab.
4. Open the completed workflow run, scroll to **Artifacts**, and download `pocket-studio-debug-apk`.
5. Extract the ZIP artifact and install the APK on your Android phone. Android may ask you to allow installs from that browser/file manager.

The workflow generates the native Android wrapper and builds a debug APK in GitHub's cloud runner. You do not need Android Studio or a computer locally if you can upload the project to GitHub from your phone.

## Local build (optional)
Requires Node.js 20 and Android SDK:
```bash
npm install
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```
APK output: `android/app/build/outputs/apk/debug/app-debug.apk`.
