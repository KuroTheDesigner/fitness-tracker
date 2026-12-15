# Vigor on the Tecno

Use **Vigor** for everyday workouts. **Vigor Dev** has its own app storage and test database. Both run from the installed APK. The website and the development computer can be offline.

## Daily use

- Vigor 1.2 opens on Dashboard. Resume an unfinished workout there or open Workout for the schedule. Dashboard history opens each saved summary and its read-only log.
- Tap a future workout for a preview. Swipe a day to toggle training or rest, hold it to add or remove training, or drag its grip to exchange days. The phone imports your weekly plan on first connection and keeps the routine letters stable after that.
- Start a workout, enter kilograms when applicable and reps, then tap the check and rate effort. Tap the rating to reopen a set. The three-dot menu includes swap, remove and superset controls.
- Android Back leaves the draft available through Resume workout. Finish saves only rated sets. Check Dashboard for past sessions and Progress for weekly totals.
- In a workout, drag an exercise grip onto another exercise heading to create a superset. Drag into a gap to separate or reorder. You can also select multiple exercises from the three-dot menu. Swipe a heading to request removal, then confirm.
- In Progress, tap either side of the body map for the muscle's weekly target, remaining sets and exercise breakdown. The arrows change weeks. Each primary set earns one and a supporting set earns half. Coverage counts the share of 13 mapped groups worked. Weekly volume averages progress toward their individual targets, capped at 100% per muscle. Extra sets show bright green.
- Below the map, choose 4, 8 or 12 weeks of load, workout frequency or best sets. The chart ends at the selected week. Bodyweight records compare reps, weighted records compare kg × reps. The top set in a session earns a trophy if it beats the previous record. The PR badge on a completed exercise compares the average work per set to its last session.
- Change the profile picture, banner or display name in Account. These changes stay on the phone.
- A pending count means the phone has saved a workout and is waiting for the server to confirm it. Android schedules background delivery when connected. If you force-stop the app, reopen it to resume work. Account → Sync now retries.
- The cloud stores finished workout history and sets. Drafts, changes to the weekly plan, rest settings, muscle targets and meals are local. Clearing app storage or uninstalling loses those and any unsent workouts. Use an in-place update.

## Build and update on Windows

Keep the signing key and its password file together in a secure backup outside Git. They are in the Windows user's `.android` directory as `fitness-tracker.p12` and `fitness-tracker.properties`. Android requires the same signing key for updates. The APK contains neither file.

Use JDK 21, the Android SDK including platform 35 and Node 22. In PowerShell from this checkout:

```powershell
$env:JAVA_HOME = "$env:ProgramFiles\Android\Android Studio\jbr"
npm.cmd ci
npm.cmd run android:dev
npm.cmd run android:release
adb devices -l
adb -s <TECNO_SERIAL> install --no-streaming -r --user 0 android/app/build/outputs/apk/debug/app-debug.apk
adb -s <TECNO_SERIAL> install --no-streaming -r --user 0 android/app/build/outputs/apk/release/app-release.apk
```

Replace the serial placeholder with the current identifier listed for TECNO_KL5. Increase the version code for a new release in `android/app/build.gradle`. The Android build uses `src/android/main.jsx` and bundles fonts locally. The independent web entry and both of its login flows remain in the repository.

## Reconnect a phone

The device stays linked for 365 days. A new installation, expiry or explicit unlink requires authorizing a new code. Use the same account to recover its history and any retained draft or pending workouts.

1. Open Vigor on the intended device. Read its code and remove spaces. The phone keeps the private random value that generated this code.
2. In the authenticated Convex dashboard select the fitness-tracker project and the correct deployment. Release uses `warmhearted-hummingbird-551`. Dev uses `fine-mink-251`. Find the target user ID in the users table. The initial release profile is the Google profile created March 4, 2026.
3. Run the internal function `mobile:approvePhone` as the project owner with `userId` and `challenge` (24 lowercase hexadecimal characters). In PowerShell the equivalent for release is:

```powershell
$link = @{userId = '<USER_ID>'; challenge = '<PHONE_CODE>'} | ConvertTo-Json -Compress
node node_modules/convex/bin/main.js run mobile:approvePhone $link --prod
```

4. Tap **Connect account** within five minutes. The approval is single-use. Omit `--prod` for the dev client. Verify the expected schedule and history.

The Android app uses a device session for its existing cloud account. The Google website callback is unnecessary for this flow. Keep Convex active even if the Vercel site is retired.

