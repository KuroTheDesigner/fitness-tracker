# AGENTS.md

This file provides guidance to agents when working with code in this repository.

## Current Task
- **Current Task:** None.

## Build, lint, and test commands (project-specific)
- Build with JDK 21: `npm run android:dev` or `npm run android:release`. See [ANDROID.md](ANDROID.md) for signing and in-place updates.
- `npm run lint` checks the code. `npm test` runs the Vitest files ([`model.test.js`](src/android/model.test.js), [`backend.test.ts`](convex/backend.test.ts)).
- Vigor and Vigor Dev use the same live Convex backend. There is no test backend. A workout saved in Vigor Dev lands in the account it is signed in to, so do not save test workouts in the owner's account.
- BlueStacks has no Android WebView and cannot run the app. Use the Tecno.

## Non-obvious architecture + code conventions
- The app has one entry, [`src/android/main.jsx`](src/android/main.jsx). The website has its own repository, [fitness-tracker-web](https://github.com/KuroTheDesigner/fitness-tracker-web), in the folder `../Fitness Tracker Web`. It uses the functions in `convex/` here, so a change to them can break it.
- Native code sits in one Capacitor plugin, [`WorkoutSync.java`](android/app/src/main/java/com/oshiogwe/fitnesstracker/WorkoutSync.java): uploads, the browser sheet for Google sign-in, the fingerprint prompt and the rest timer.
- The rest timer ([`RestTimer.java`](android/app/src/main/java/com/oshiogwe/fitnesstracker/RestTimer.java)) poses as a silent media player. The Tecno freezes other apps about 5 seconds after you leave them and holds their alarms, jobs and services. Do not replace it with an alarm.
- Sign-in is a username and password, or a linked Google account. The app and the website both have sign-up. `signInWithGoogle` creates an account only when the sign-up button sends `signUp`.
- Google sign-in goes through Shoo in a Chrome sheet (`withGoogle` in [`sync.js`](src/android/sync.js)). Shoo returns to `<convex>.convex.site`, an address Android opens in the app because [`convex/http.ts`](convex/http.ts) lists the signing keys. Shoo accepts only the paths `/shoo/callback` (Vigor) and `/auth/callback` (Vigor Dev). Chrome opens that address in the app only after a tap. When Shoo asks for none, `http.ts` forwards to the app's own scheme, its application ID. A new signing key or Convex address means updating that list or linking again. Shoo gives each address its own ID for a person, so the website's link is separate (`webGoogleSubject`). Shoo remembers the last Google account in Chrome, and apps cannot end that: its log-out form needs a code from its own page. `pickGoogle` opens `shoo.dev/auth/google`, which always shows Google's account list.
- The plan, targets, rest times, food log and display name sync through `phoneState`. Unfinished workouts and pictures stay on the phone.
- Convex runs with `{ schemaValidation: false }` in [`convex/schema.ts`](convex/schema.ts); do not assume runtime schema enforcement for writes.

## Style rules discovered from config/code
- Use `@/` path aliases (configured in [`jsconfig.json`](jsconfig.json) and [`vite.config.js`](vite.config.js)) for src imports; codebase mixes relative imports, so prefer aliasing for new UI code.
- ESLint allows intentionally-unused vars only when names start with uppercase/underscore pattern via [`eslint.config.js`](eslint.config.js); use that convention for reserved placeholders.
- Reuse the shared class combiner [`cn()`](src/lib/utils.js) in [`src/lib/utils.js`](src/lib/utils.js) for Tailwind class composition.

## Existing repository-level agent policy (must retain)
- Keep `Current Task` updated in this file during work and clear it when done.
- Front-end tasks require browser verification evidence (screenshots/recordings).
- Completion workflow requires updating [`PRD.md`](PRD.md) and [`BRD.md`](BRD.md) to reflect tested status.
