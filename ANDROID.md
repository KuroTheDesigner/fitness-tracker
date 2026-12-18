# Volte on the Tecno

Use **Volte** for everyday workouts. **Volte Dev** is a second copy for trying changes. It has its own app storage but uses the same live backend, so a workout saved there counts in the account it is signed in to. Both run from the installed APK and need no computer.

## Daily use

- Volte 2.2.1 opens on the dashboard for existing users. Resume an unfinished workout there or open Workout for the schedule. In a saved summary, tap an exercise for its guide and history or **View workout log** for the recorded rounds. Older sessions without superset details show separate exercises.
- New users choose a weekly rhythm, adjust their days and tap **Start first workout**. Only the selected days get exercises. The guide opens the next training day, including today.
- Add an exercise, choose **Create superset** from an exercise menu, pair two moves, then choose **Move out of superset**. Tap **Finish onboarding** to save the plan and open the dashboard. This does not count as a completed session.
- Setup needs a connection to start and finish. Unfinished checklists reset at midnight UTC. Your selected days and exercises stay saved. Rated sets can be resumed from your account. Unrated entries stay on this phone.
- Tap a future workout for a preview. Swipe a day to toggle training or rest, hold it to add or remove training, or drag its grip to exchange days. Routine letters stay with their exercises.
- Start a workout, enter kilograms when applicable and reps, then tap the check and rate effort. Tap the rating to reopen a set. The three-dot menu includes swap, remove and superset controls.
- A rest starts when you rate a set. Leave the app and the Tecno shows the seconds left in its island. Pause and resume from the workout or media controls. Reset returns to the original time and waits. Skip ends the rest. "Rest over" arrives when time is up.
- Android Back leaves the draft available through Resume workout. Wait for Synced before switching phones. If two phones edited the same workout, choose which copy to keep. Finish saves only rated sets. Check Dashboard for past sessions and Progress for weekly totals.
- In a workout, drag an exercise grip onto another exercise heading to create a superset. Drag into a gap to separate or reorder. You can also select multiple exercises from the three-dot menu. Swipe a heading to request removal, then confirm.
- In Progress, tap either side of the body map for the muscle's weekly target, remaining sets and exercise breakdown. The arrows change weeks. Each primary set earns one and a supporting set earns half. Coverage counts the share of 13 mapped groups worked. Weekly volume averages progress toward their individual targets, capped at 100% per muscle. Extra sets show bright green.
- Below the map, choose Last 7 days for a rolling window through today, 1 week for daily totals or 4, 8 or 12 weeks for weekly totals. Trends covers load, workout frequency, sets and peak sets. The other ranges end at the selected week. Recent PRs shows the latest five improvements. Bodyweight records compare reps, weighted records compare kg × reps. The top set in a session earns a trophy if it beats the previous record. The PR badge on a completed exercise compares the average work per set to its last session.
- When creating an exercise, add equipment details and an optional HTTPS video link. Open **Form guide & history** for videos, a YouTube search and your highest weight each training day.
- Change the profile picture, banner or display name in Account. Pictures stay on the phone.
- A pending count means the phone has saved a workout and is waiting for the server to confirm it. Android schedules background delivery when connected. If you force-stop the app, reopen it to resume work. Account → Sync now retries.
- The cloud stores finished workouts, the weekly plan, rest times, targets, the food log and your display name. Rated sets and new exercises sync independently of Finish. Pictures, running timers and unrated entries stay on the phone. Clearing app storage or uninstalling loses those and any workout not sent yet. Use an in-place update.
- Account → Fingerprint lock asks for your fingerprint or phone PIN when you open the app, or come back after 5 minutes.

## Build and update on Windows

Keep the signing key and its password file together in a secure backup outside Git. They are in the Windows user's `.android` directory as `fitness-tracker.p12` and `fitness-tracker.properties`. Android requires the same signing key for updates. The APK contains neither file.

Use JDK 21, the Android SDK including platform 35 and Node 22. Register both Android clients in one Google Cloud project using each package and its signing certificate's SHA-1. Use `com.oshiogwe.fitnesstracker.dev` for debug and `com.oshiogwe.fitnesstracker` for release. Set `GOOGLE_WEB_CLIENT_ID` on Convex before deploying and in PowerShell before building. Both need the same Web application client ID from that project. No client secret belongs in the app.

In PowerShell from this checkout:

```powershell
$env:JAVA_HOME = "$env:ProgramFiles\Android\Android Studio\jbr"
npm.cmd ci
npm.cmd run android:dev
npm.cmd run android:release
adb devices -l
adb -s <TECNO_SERIAL> install --no-streaming -r --user 0 android/app/build/outputs/apk/debug/app-debug.apk
adb -s <TECNO_SERIAL> install --no-streaming -r --user 0 android/app/build/outputs/apk/release/app-release.apk
```

If Gradle stops with "Unable to establish loopback connection", give Java a short folder for its sockets and build again:

```powershell
$d = "$env:USERPROFILE\.gradle\sock"; New-Item -ItemType Directory -Force $d | Out-Null
$s = (New-Object -ComObject Scripting.FileSystemObject).GetFolder($d).ShortPath
$env:JAVA_TOOL_OPTIONS = "-Djdk.net.unixdomain.tmpdir=$s"
```

Replace the serial placeholder with the current identifier listed for TECNO_KL5. Increase the version code for a new release in `android/app/build.gradle`. The Android build uses `src/android/main.jsx` and bundles fonts locally.

## Sign in on a phone

New people tap **New here? Sign up** and use a username and password, or Google. Everyone else signs in with their username and password, or with the Google account they linked. A phone stays signed in for 365 days. Your plan and history load after you sign in.

In Account → Sign-in you can set a new username or password. A signed-in phone does not ask for the old password. After 10 wrong passwords the account locks for 15 minutes.

If you forget the password, set a new one from a phone that is still signed in, or sign in with your linked Google account. There is no reset by email, so link Google or keep the password somewhere safe.

### Google sign-in

Tap **Sign in with Google**, then select an account in Android. The app opens the linked Volte account. Only **Sign up with Google** can create one. Cancelling leaves your account unchanged.

To link Google to an account that uses a password, go to **Account → Sign-in → Google → Link**. The website keeps its own link.
