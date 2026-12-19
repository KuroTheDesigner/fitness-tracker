# Business Requirements Document (BRD)

People can compare muscle targets when choosing exercises and reviewing a workout. Form Guide keeps the muscle names and roles under each illustration. History opens separately. Browser checks with sample data verified the drawings, picker, workout breakdown and both tabs.

## Volte 2.2.1 · Reviewing finished workouts · 18 December 2026

The in-place update on the Tecno preserved the signed-in session. Volte 2.2.1 showed Synced after launch.

Users can revisit a movement from a finished workout, see their best weight and follow a superset round by round. The app records the positions at Finish so later plan edits cannot rearrange a saved workout. It leaves earlier workouts without saved positions ungrouped.

In-memory upload and reload tests verified saved positions without touching live accounts. Browser checks with sample data covered uneven supersets, rating prompts, narrow screens, guide navigation, a meal entry and Lessons from Account.

## Volte 2.2.0 · Continuity between phones · 17 December 2026

A user can switch phones after a rated set syncs, keep custom exercises without finishing a workout and resume a paused rest on the same phone. Only finished workouts contribute to progress. Daily maximum weights, the last seven days and five recent personal records supplement the existing calendar views.

Synthetic browser sessions verified recovery and a single finished workout, including the separate exercise library. In-memory backend tests cover isolation, duplicate uploads, offline conflicts, discard and the shared website account. The Tecno passed rest controls in an isolated install. The original neutral-grip video was unavailable from YouTube. Inline playback was checked with a test file. No test workout was saved to the everyday account.

## Personal Android release · 15 December 2026

Version 1.2.1 keeps dropdown arrows clear of the right border. All six dropdowns were checked on the Tecno across Vigor and Vigor Dev, including both rest timers, both Trends selectors and both muscle selectors.

Vigor 1.2 and Vigor Dev 1.2 supersede 1.1 on the Tecno. Selected icons show a cut and lift, tile sweep, weight lift, rising line or profile nod. The active color and underline stay visible when the icon rests. The repeatable workout test passed in Dev 1.2. Independent recovery checks showed a workout saved without network permission reached a second app installation once connectivity returned. No personal workout was added. See PRD.md for evidence and limitations.

The current goal is private daily use on the owner's TECNO KL5. Vigor 1.1 is installed as a signed Android app. Vigor Dev 1.1 uses a separate cloud database for testing. Neither requires a running development server or Vercel website. No public app distribution or website retirement was performed.

Dashboard opens first. The owner can resume training, edit the weekly schedule, review saved workouts and compare weekly load and records. Progress shows an interactive front and back muscle map with editable targets. Coverage uses trained muscle groups because a workout log cannot establish each muscle's share of body mass. Supporting muscles receive half credit. The owner can see which sets contributed to each goal.

The 1.1 dev checks included a completed three-exercise superset, synced history and a repeat workout with the previous results visible. The daily app retained its three old summaries and showed all seven days scheduled. No test workout was added to that account. See [PRD.md](PRD.md) for the device evidence and the scope of each check.

The daily app is linked to the March 4 Google profile through a private device approval. The other profile remains separate. The three earlier summaries have no recorded sets. New workouts are stored on the phone first and sent to Convex with a unique session ID so retries can be recognized. The Tecno recovered an offline workout after restart and uploaded it in the background after reconnection. The release loaded the existing history, while all workout writes for this check used the dev account.

Only finished workout history and its set details are covered by cloud recovery. Routine changes, drafts, targets, profile edits, timer preferences and meals stay on the phone. Preserve app storage when updating. See [ANDROID.md](ANDROID.md) for the signing key location, update steps and annual device reapproval.

The expansion plan below is retained as historical web scope.

## Initiative
Fitness Tracker V1 — UX/Product Expansion Plan (sample-screen aligned)

## Business Goals
- Increase workout logging completion rate and consistency.
- Improve session quality through smarter exercise alternatives and effort tracking.
- Make weekly progress and muscle-volume insights actionable.
- Elevate product polish for stronger first impression and retention.

## In-Scope Requirement Groups

### BR-01: Superset Customization & Drag-and-Drop Editing
- Create supersets from 3-dot menu (`Create Superset`) using existing exercise picker flow.
- Enable drag-to-superset between existing workout exercises.
- Enable drag-in/drag-out for existing supersets (no separate split action).
- Support reorder via drag-and-drop.

### BR-02: Safe Exercise Removal
- Remove exercise via 3-dot menu.
- Remove exercise via left/right swipe with red delete reveal and minimum trigger distance.

### BR-03: Smarter Swap Alternatives
- Recommended alternatives = same muscle + same emphasized sub-region.
- Other alternatives = same muscle group alternatives.
- The app does not need to display explanatory reason text for a recommendation; it only needs to present the Recommended and Other alternatives sets.

### BR-04: Schedule-Day State & Routing Logic
- Day card labels and behavior:
  - Future = `Preview`
  - Today = `Start`
  - Past = `Summary`
- Past/future open summary view variant.
- Today opens active workout tracking session.

### BR-05: Completed/Future Workout Summary Variants
- Completed variant shows completed status + `View Workout` CTA.
- Future variant shows `Preview Workout` CTA.
- `View Workout` opens historical tracking data.
- `Preview Workout` opens tracking with empty kg/reps/effort.
- Warm-up action removed.

### BR-06: Workout Schedule Interaction Upgrades
- Remove top title row and shift hero card to top margin.
- `Get Started` routes to same destination as today `Start`.
- Add day drag-handle icon and cross-day activity move.
- Auto-place rest day when workout is moved away.
- Long-press day card opens contextual add/remove workout submenu.

### BR-07: Navigation / Information Architecture
- Remove AI chat icon from schedule top-right.
- Treat the bottom navigation bar as the **main menu**, with the **Account** tab as the **right-most item**.
- Remove Lessons from main tab navigation.
- Implement idle "levitate and spin" animations for the active bottom nav tab.

### BR-08: Coming Soon Experience
- Nutrition page: dedicated coming-soon design with icon + exact supplied flavor text.
- Lessons page: dedicated coming-soon design with icon + custom flavor text + `Coming soon` label.

### BR-09: Dashboard Redesign (Landing Page)
- Research competitor workout apps.
- Deliver high-impact dashboard structure and visual hierarchy for first screen experience.

### BR-10: Progress Redesign
- Build polished animated charts and trackers.
- Add editable time-range controls.
- Keep design opinionated and distinct.

### BR-11: Account Settings Experience
- Full account settings page.
- Profile photo upload/edit/remove.
- Top banner image (default + replace flow).

### BR-12: Effort, Set States, and Logging UX Fidelity
- Effort selector popup with strong visual background separation.
- In-progress and incomplete row visual states.
- Placeholder behavior from prior session for not-yet-completed sets.
- Read-only `Previous` column with prior effort marker.
- Up/down trend chevrons for unfinished sets.
- Updated done/PR icon behavior.

### BR-13: Workout Completion & PR Rules
- Set completion requires reps + effort (+kg for weighted moves).
- Session progress bar updates by valid completed sets.
- Finish button state changes when all sets complete.
- Robust work/effectiveness PR model across sets/loads/reps.
- Per-set trophy indicator for new best set-level performance.

### BR-14: Post-Workout Summary + Muscle Target Breakdown
- Finish action routes to summary screen.
- Summary shows target-muscle breakdown from exercise metadata.
- `View Workout` returns to that session’s tracking page.

### BR-15: Weekly Muscle Volume System
- Interactive muscle model (faceless/hairless) with tap targets.
- Track workouts completed, muscle coverage, and weekly volume %.
- Weekly volume is measured in **sets per muscle per week**, with a default target of **6 sets per major muscle**, unless overridden per muscle.
- Main target = 1.0 credit per set, secondary target = weighted credit per set (0.5/0.0 by evidence).
- Per-muscle color states by progress bands.
- Muscle detail popup with X/Y sets, remaining sets, contributions.
- Per-muscle custom weekly targets that update global volume calculations.

### BR-16: Exercise Taxonomy & Evidence Mapping
- Validate primary/secondary/emphasized muscle metadata for all exercises.
- Align taxonomy with swap recommendations and weekly volume math.

### BR-17: New-User Onboarding & First Workout Creation
- First-time account users must complete onboarding before normal app navigation.
- Onboarding is a multi-screen interactive slideshow/questionnaire.
- Onboarding must capture preferred workout days of the week.
- Volte schedules only selected days. The user picks the first exercise for the next training day. Volte must leave all other routines empty.
- After onboarding, user is routed directly to the main workout logging screen for their first upcoming workout.
- First workout experience must guide user through:
  - adding a new exercise,
  - creating a superset,
  - separating a superset.
- After completing this first workout creation experience, user is routed to Dashboard.

### BR-18: Auth Experience Expansion (Google + Username/PIN)
- Sign-in page must include a path to a dedicated sign-up page (or equivalent separate sign-up mode).
- Sign-in and sign-up each have their own Google CTA.
- Add direct credential account flow using first name, username, and 4-digit PIN.
- Username should be prefilled from last login where possible; PIN must never be prefilled.
- Returning sign-ins should load existing profile/saved data and skip onboarding.
- New sign-ups should continue through onboarding.
- PIN handling must follow secure baseline practices (strict validation, salted hash storage, generic auth errors).

## Out of Scope for This BRD Revision
- Detailed technical implementation steps.
- Sprint sequencing and estimation.
- UI component-level specs.

## Acceptance for This Planning Phase
- All user-requested feature tasks are captured at requirement level in PRD and BRD.
- Detailed implementation plans are deferred to per-feature execution documents.

## Delivery Status Update — First Pass (Implemented)

| Requirement | Status |
|---|---|
| BR-01 Superset customization (menu-based create) | Partially delivered (create flow shipped; drag/drop pending). |
| BR-02 Safe exercise removal | Delivered (menu remove + swipe safety interaction). |
| BR-04 Schedule-day state/routing | Delivered. |
| BR-05 Completed/future summary variants | Delivered (warm-up removed). |
| BR-06 Workout schedule UI updates | Partially delivered (title cleanup + CTA parity delivered; drag handle/long-press pending). |
| BR-07 Navigation IA updates | Delivered and locally validated for Lessons removal, Account tab move, and non-colliding sign-out placement. |
| BR-07 Navigation IA updates (Idle animations) | Delivered (levitate and spin animation added to active tabs). |
| BR-08 Coming soon experience | Delivered. |
| BR-09 Dashboard redesign | Initial shell delivered (full research-led redesign pending). |
| BR-11 Account settings experience | Initial shell + in-page sign-out delivered and locally validated (media upload persistence pending). |
| BR-17 New-user onboarding + first workout creation | Delivered and locally validated end-to-end (daily-reset guide persistence + add-set persistence included), plus guided-workout UI polish for swipe affordance behavior, onboarding completion CTA pending state, and onboarding-safe navigation; 2026-02-27 re-validation confirms guided-workout checklist completion unblocks onboarding completion to Dashboard. |
| BR-18 Auth experience expansion (Google + Username/PIN) | Delivered and production-verified (separate sign-in/sign-up, credential auth, username prefill, onboarding bypass). |

### Notes
- This status reflects implemented work in the current codebase and local validation.
- Remaining items stay in scope for next implementation passes.

### Engineering Validation (Pre-Live)
- Lint passes.
- Production build passes.
- 2026-05-06 build verification: Convex env configuration guard validated via `npm run build`.
- End-to-end onboarding/guided-workout validation passes (guided steps completion, add-set persistence, mid-flow reload resume + guide-progress persistence, Account sign-out visibility).
- Guided first-workout UI re-validation passes (fresh-account path, add-exercise modal/search/empty state, create+separate superset flow, and finish-onboarding transition feedback).
- 2026-02-27 onboarding completion acceptance re-check passes: guided-workout checklist completion now exits onboarding successfully (evidence in `audit_artifacts/onboarding_fix_validation_20260227/` and `audit_artifacts/onboarding_deep_reaudit_20260227/`, including `09_after_finish_onboarding.png` and `report.json`).

### Additional Context — Sample Screens
- See `SampleScreens-OwnerNotes.md` for the full owner narrative tied to the reference screenshots (workout tracking, summary screens, weekly progress, and PR logic).

### Bottom navigation acceptance (2026-12-15)
In isolated 360 px Chromium previews with web and phone styles, each tab selected the correct destination. Only the current icon animated, with over five seconds of rest between gestures. With reduced motion enabled, the current tab remained distinct without movement.

### Volte 2.1.0 onboarding acceptance · 17 December 2026

BR-17 and the onboarding part of BR-18 are restored on Android. New accounts choose their own schedule and complete the guided workout before normal navigation. Older accounts skip setup even without a plan. An existing Monday, Wednesday and Friday schedule is indistinguishable from one a user chose, so all existing schedules remain intact.

The browser test confirmed custom days, recovery after clearing phone storage, completion without a history entry and returning sign-in. Automated tests covered Google and password accounts, old accounts with no schedule and the daily reset. See [PRD.md](PRD.md) for rollout evidence and the migration review.

### Volte 2.0.1 onboarding review · 17 December 2026

BR-17 and the onboarding part of BR-18 remain unmet on Android. Sign-up returned in 1.4.0 without workout-day selection or the first-workout guide. The earlier onboarding acceptance results cover the website. The Android schedule test confirms that new users get a preset plan.

### Volte 2.0.0 GPU-layered multi-part animation restoration · 17 December 2026

Restored all Volte 2.0.0 multi-part motif choreography (`Volt-V`, `VIG-01`, `Apex Prism`, `Volt-Heart`, `Pin Stack`, `Plasma V`), active BottomNav icon animations (rising ember, alternating fork/knife, counter-swaying flames, lifting barbell, staggered bars, hovering helm), and Sign-In/Rest-pill luminous polish using tightly cropped GPU-compositor-only stacked layers (`transform` + `opacity` only, zero filter/blur/inner-SVG repaints). Verified on **Volte Dev** and installed in-place as signed **Volte 2.0.1** (`versionCode 11`) on the TECNO KL5 (90Hz): idle Stats jank **0.00%–1.00%** (p50 `11 ms`, p90 `14–16 ms`) and interactive 5-tab + scroll jank **0.68%** (`8/1178` frames, p50 `10 ms`, p90 `15 ms`, 0 missed vsyncs), with zero visual alignment drift, zero logcat errors, `16/16` automated tests passing, and zero test writes to live Convex. See [PRD.md](PRD.md) for full measured results.

### Volte 2.0.0 Android WebView performance & responsiveness · 16 December 2026

Optimized Volte for smooth 90Hz responsiveness on the TECNO KL5 Android WebView without altering the 6-motif neon aesthetic, Plasma-V bottom navigation, or user-facing features. Replaced SVG `<feGaussianBlur>` and CSS blur/drop-shadow/box-shadow/inner-SVG repaints with compositor-accelerated root transforms and zero-filter radial gradients, added CSS containment and `touch-action: manipulation`, stabilized React memoization in workout logging and weekly schedule views, and lazy-loaded `Training`, `VolumeTracker`, and `Trends` (-10.2% initial JS, -12.1% CSS). Verified on **Volte Dev** on the TECNO KL5: idle Stats jank fell from **89.11% to 1.11%** (median 57 ms → 14 ms, 0 missed vsyncs) and interactive 5-tab/scroll jank fell from **36.50% to 2.60%** (median 29 ms → 12 ms, p90 61 ms → 18 ms), with zero runtime logcat errors, `16/16` automated tests passing, and zero test writes to live Convex (release APK build/deploy kept separate). See [PRD.md](PRD.md) for full measured results.

### Volte 2.0.0 redesign, rebrand & fingerprint sign-in · 16 December 2026

Rebranded **Vigor** to **Volte** (`2.0.0`, `versionCode 10`) and delivered the unified 6-motif front-end redesign (`Volt-V`, `VIG-01`, `Apex Prism`, `Volt-Heart`, `Pin Stack`, `Plasma V`), 5 distinct custom Plasma-V animated bottom navigation icons (`Nutrition` fork & knife, `Stats`, `Workout`, clean `Progress` bars, clean `Account` silhouette), redesigned Sign-In / Sign-Up screen with reactive `Volt-V` and centered borderless animated Fingerprint trigger, clean direct copy with all instructional how-to paragraphs and Cloud sync local-storage note removed, **Fingerprint sign-in** toggle in Account → Security (with 5-minute background app-lock removed), unclipped weekly schedule swipe underlay, and portaled modals fixing **Discard workout** on scrolled active workouts. Built and installed in-place as signed **Volte 2.0.0** release APK on the TECNO KL5, preserving the owner's session with zero runtime errors and zero test writes (`16/16` unit/backend tests passing). See [PRD.md](PRD.md) for full evidence and limits.

### Vigor 1.6.0 acceptance · 16 December 2026

Micro-animations, directional transitions, 60fps interactive swipe/drag gestures, and Android WebView runtime optimizations are installed in-place on the Tecno across both **Vigor** and **Vigor Dev** (`1.6.0`, `versionCode 9`). All five tabs, sheets, segmented controls, accordions, toggle switch, and day-card swipe interactions verified cleanly on device with zero console errors and zero test writes to the owner's account. See [PRD.md](PRD.md) for the full scope and limits.

### Vigor 1.5.0 acceptance · 16 December 2026

After signing out, people should tap **Sign in with Google**, choose their account and return to Vigor. Cancelling must leave the previous link untouched.

Accepted on the Tecno on 16 December 2026. The owner's account lost its old browser link, gained the new one and kept its history.

### Vigor 1.4.1 acceptance · 16 December 2026

People can choose which Google account to use without leaving the app to log out.

### Vigor 1.4.0 acceptance · 16 December 2026

Other people can now make an account in the app. Google sign-in works again after a sign-out; the owner's account was signed in this way on the Tecno.

### Website in its own repository · 16 December 2026

The website is live again with its own repository, on the app's accounts, plan and history. This replaces the note below that the website is gone. The owner still has to sign in there once.

### Vigor 1.3.0 acceptance · 15 December 2026

The product is now one Android app for one owner. The website, its sign-up and its test accounts are gone. Requirements above that only concern the website are closed.

| Need | Status |
|---|---|
| Plan and food log survive a lost phone | Delivered. They sync to the account. |
| Know when a rest ends with the app in the background | Delivered and tested on the Tecno. |
| Sign in with a password | Delivered and tested on synthetic accounts. |
| Sign in with Google | Built. The owner still has to link an account and sign in once. |
| Fingerprint lock | Built. The owner still has to complete one unlock. |

[PRD.md](PRD.md) lists the test results and known limits.

## Exercise guidance for Android 2.2.2

A user can compare movement positions before adding a library exercise and identify the primary and supporting muscles. A new user can practice rating a sample set without logging it, then build a first workout with visual examples.

Verified in isolated mobile browsers at 320 × 640 and 390 × 844 with sample data. The walkthrough covered practice rating, exercise previews, selection, pairing, separation and Form Guide tabs. No live account was used.

## Whole-word hero titles for Android 2.3.2 · 20 December 2026

A user reads the workout name whole on any phone width; no word breaks in half. Delivered and installed on the Tecno.

## Touch buttons for Android 2.3.1 · 19 December 2026

Every button is big enough for a thumb, and a user can tell the main action from the others at a glance. Delivered and installed on the Tecno.

## Visual pass for Android 2.3.0 · 19 December 2026

A user sees which set comes next and how much rest is left at a glance. Progress leads with the muscle map, and records have their own page. A user can turn a 3D model of each built-in movement to check form. Finishing a workout takes one tap on a green check.

Delivered and installed on the Tecno. The finish dialog, rest ring and records page were tested in a mobile browser only. The website's card and button cleanup sits on a branch until the owner reviews it.
