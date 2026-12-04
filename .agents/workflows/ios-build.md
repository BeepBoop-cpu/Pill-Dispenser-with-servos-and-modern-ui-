---
description: [iOS Build Workflow using Capacitor]
---

# iOS Build Workflow for PillZen

This document outlines the step-by-step process for converting this web application into a native iOS app using Capacitor.

## Prerequisites
- A macOS computer.
- Xcode installed from the macOS App Store.
- CocoaPods (`sudo gem install cocoapods` or `brew install cocoapods`).

## Steps

1. **Install iOS Dependencies**
   Run the following command to add the Capacitor iOS package to your project:
   ```bash
   npm install @capacitor/ios
   ```

2. **Add the iOS Platform**
   Initialize the native iOS codebase:
   ```bash
   npx cap add ios
   ```

3. **Build the Web Asset**
   Before syncing to iOS, ensure you have a fresh build of the Next.js web application.
   ```bash
   npm run build
   ```

4. **Sync with Capacitor**
   Copy your built web assets into the newly created native iOS project folder:
   ```bash
   npx cap sync ios
   ```

5. **Open in Xcode**
   Open the iOS project in Xcode to configure provisioning profiles, app icons, and launch the simulator:
   ```bash
   npx cap open ios
   ```

6. **Build and Run**
   In Xcode, select your target device (e.g., your connected iPhone or an iOS Simulator) and click the **Run** button (Play icon).

## Troubleshooting
- If you encounter CocoaPods errors during `npx cap sync ios`, you may need to navigate into the `/ios/App` directory and run `pod install` manually.
- Make sure `next.config.mjs` retains `output: 'export'` to ensure compatibility with Capacitor builds.
