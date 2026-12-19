## Product Requirements Document (Audit-Based)

Form Guide shows a highlighted close-up for each of the 13 mapped muscle groups with the name and Primary or Secondary label below. Other uses a dumbbell. History shows daily maximum weights and past sets. The same drawings appear in Add, Swap, superset selection, workout previews and saved muscle breakdowns.

Isolated Edge checks with sample data covered all groups, the fallback, click and keyboard tab switching, the exercise picker and the shared breakdown. Checked the guide at 320, 360 and 400 px. The earlier tab-only build opened on the Tecno and showed Synced.

### Volte 2.2.1 · Workout replay and set entry · 18 December 2026

Installed the signed release (build 14) over 2.2.0 on the Tecno KL5. The installed APK matched the release SHA-256. The app launched from a stopped state and showed Synced without a new sign-in. No workout was logged during the installation check.

Tap a completed exercise to see its form guide and history. Closing the guide returns to the summary. Weighted history shows the all-time maximum above the daily bars. Unrated rows compare reps for that set across the last two times it was logged. One chevron means a change up to 5%, two up to 10% and three above 10%. Equal reps show none.

New workout logs keep the original superset letters and round order through upload, including skipped sets. Earlier logs without grouping stay separate. The check explains missing kg or reps. Bodyweight needs reps only. Every saved set still needs an effort rating. Nutrition retains the food log and adds the original tip. Account opens Lessons without adding a sixth tab.

Verified in isolated mobile browser sessions with sample data, including a 320 px screen, 9998.75 kg, 9999 reps, offline Finish and read-only replay. Automated tests cover stored positions, gaps, legacy logs and trend thresholds.

### Volte 2.2.0 · Android migration follow-up · 17 December 2026

This supersedes the seven differences in the migration review below. The last successful username returns on sign-in. Volte leaves the password blank. Active rest can pause, resume, reset to the original duration while paused, or end. Custom exercises accept equipment details independently of the bodyweight setting. Creating one adds it to the account library even if it leaves the workout.

The form guide embeds YouTube and supported video files, offers external playback and search, and graphs the heaviest set on each local training date. Progress adds Last 7 days through today and the five latest personal records. The first workout establishes a baseline.

Rating a set saves a recoverable account draft with the exercise order, grouping, targets and rated rows. Offline edits retry when connected in the app. Finish writes the routine and history together. Competing edits prompt a choice. Entries blocked by a closed workout stay available on that phone for reference. Unrated inputs, rest countdowns and pictures stay on the phone. The website still uses its own draft editor.

Checked with synthetic data in Chromium against in-memory Convex and a browser substitute for Android’s finished-workout uploader. A separate browser session resumed 42 kg × 8, retained a removed custom exercise and finished once for 336 kg. Checked offline reconnect, discard, username-only prefill, daily maximums, rolling sets and five recent records. A test MP4 played inline. YouTube reported the original neutral-grip press video unavailable, so the guide also offers another search. An isolated Tecno KL5 package passed foreground rest controls and Android media commands in the background. The island appearance and a live two-phone account were not verified.

### Android 1.2.1

The four remaining arrows opened their pickers on the Tecno in Vigor Dev. Selecting Triceps pushdown updated Best Set to 200 kg. The workout timer displayed 3:00 and was restored to 1:30. Both muscle selectors displayed Hamstrings without clipping. The exercise filter returned matching exercises. No custom exercise or workout was saved. See best-selected.png, rest-selected.png, filter-selected.png and custom-selected.png in the evidence folder below.

All six dropdowns use a shared arrow inset of 11 CSS pixels with 36 pixels reserved for the indicator. Checked Account and Trends on the TECNO KL5 and opened the week picker by tapping the arrow. Screenshots are under `audit_artifacts/android-1.2.1/`.

### Personal Android 1.2 · 15 December 2026

- The final device test passed in a single uninterrupted run on Vigor Dev 1.2 on the TECNO KL5. Zero reps were rejected, a rated set survived restart, an edited set synced once, the read-only log matched, and weekly totals and week navigation passed.
- A separate temporary 1.1 test package linked to the same dev profile on the phone. Without Android internet permission, it saved a 10 kg × 7 set, showed one pending session and recovered the pending entry after force-stop. Restoring permission by in-place update allowed Android to retry automatically. On the independent Dev 1.2 install the totals rose from five workouts, seven sets and 1,175 kg to six workouts, eight sets and 1,245 kg. The test package was unlinked and removed. The phone's radios stayed on.
- The new icon motion was recorded on the Tecno in Dev 1.2. All five icons changed on selection and labels stayed fixed. Reduced motion was checked in the isolated browser. All four BlueStacks instances lacked Android WebView, so none was used as proof of native behavior.
- The signed 1.2 release opened with existing history and no test writes. Checked all five tabs and left Progress visible. Both installed packages matched the built APK files. See `audit_artifacts/android-e2e-5cfd/installed.json`. No uncaught JavaScript or fatal Android exceptions matched the final process logs.
- [Motion recording and PR](https://github.com/KuroTheDesigner/fitness-tracker/pull/3) and [workout recording and PR](https://github.com/KuroTheDesigner/fitness-tracker/pull/4) are on GitHub. Both PR checks passed. Automatic Copilot review was unavailable. The separate web test for ActiveWorkoutPage failed on the preexisting main revision as well.

### Personal Android 1.1 · 15 December 2026

Vigor and Vigor Dev were updated in place on the TECNO KL5. The evidence below comes from the installed Android WebView, the browser engine inside each app. Checks that change workout data used the isolated dev account. Screenshots and APKs are local in `audit_artifacts/android-20261215-v1.1/`.

| Area | Observed on the Tecno | Evidence |
|---|---|---|
| Weekly muscle map | Front and back respond to taps. Push-ups credited one chest set and half a triceps set. Changing the dev chest target from six to one turned the chest green and raised volume from 4% to 10%. The target survived a restart. After another workout the map showed 6 of 13 groups and 15% volume. | `chest.png`, `secondary.png`, `map-restarted.png`, `dev-discard-final.png` |
| Schedule | Swiping activated a rest day. Dragging moved Workout C to Thursday, then back. Holding a day opened schedule editing. A future preview showed blank values. A sideways gesture away from a day changed tabs. | `swipe-day.png`, `drag-day.png`, `longpress.png`, `blank-preview.png`, `dev-swipe-final.png` |
| Session editing | Dragged an exercise into a pair and back out. Selected two companions from the menu. Swiping to delete requested confirmation. Checked exercise instructions, history, swap suggestions, duplicate prevention and search by muscle. | `drag-pair.png`, `drag-out.png`, `pair-three.png`, `delete-confirm.png`, `form.png`, `swap.png`, `dev-duplicate.png`, `search-final.png` |
| Logging and recovery | Reopened the three-exercise draft after an update. Logged 15 × 12, 20 × 10 and 30 × 14 with different effort ratings. Removing an effort reduced the count. At 3/3 the completion state changed. The 800 kg session appeared in cloud history after restart and the week totaled 925 kg. Summary shares add to 100%. | `resume-triple.png`, `edit-set.png`, `complete-three.png`, `three-pending.png`, `dev-summary-final.png`, `dev-replay-final.png`, `dev-final.png` |
| Repeat workout | Prior effort, values and rep trend appeared in the next session. A record kept its superset label. Discarding the draft retained three completed workouts. | `repeat-final.png`, `dev-trophy-final.png`, `dev-clean.png` |
| Trends and profile | Checked load, workouts and best sets, switching from four to eight weeks and selecting a zero-workout week. Selected a test picture through the phone file picker for avatar and banner, removed both and deleted the temporary file. | `trends.png`, `trend-best.png`, `trend-selected.png`, `profile-banner.png`, `profile-reset.png` |
| Daily app | Cold launch retained the linked profile and three March summaries. The local schedule showed Workout A through G. Inspected all five tabs, empty chart and chest target without entering a workout. Both installed SHA-256 hashes matched the saved APKs. | `release-dashboard.png`, `release-history.png`, `release-schedule.png`, `release-chest.png`, `release-trends.png`, `release-final.png`, `installed.json` |

Coverage is the share of the 13 mapped groups with credited sets. Workout history cannot measure the owner's physical muscle mass. Unmapped categories can show in the detailed list and do not affect the map percentage. Weekly volume averages each mapped group's share of its own target, capped at 100% per group. The default is six sets.

The live mobile-data interruption and background retry were checked on 1.0 below. Version 1.1 was checked for draft recovery, online upload, repeat sync and persistence. The live interruption was not repeated, and the daily account was not unlinked or used for test writes. This is a record of the checks performed across the 1.1 builds, not exhaustive test coverage.

### Personal Android 1.0 · 15 December 2026

These checks cover the first Android build. The longer web audit below preserves earlier work and ideas beyond the personal release.

| Workflow | TECNO KL5 result |
|---|---|
| Install and startup | Vigor and Vigor Dev installed side by side. Both retained data through in-place updates. The release loaded the six-day plan and three existing summaries after a cold start. |
| Logging | Verified a weighted set of 12.5 kg × 10 and a bodyweight set of 15 reps. Effort, added set, superset and rest timer survived draft recovery. The edited routine stayed on its assigned day after sync. |
| Offline history | Turned mobile data off with Wi-Fi already off. Saved, force-stopped and relaunched offline. One pending workout remained. Restored mobile data and observed the linked workout and set in Convex while the app was in the background. |
| Sync and progress | The dev database held exactly two workouts with one linked set each after reconnect and repeat sync. The app showed 125 kg lifted, muscle volume and the matching history. |
| Navigation and appearance | Verified the final black and green theme, Android Back, workout preview, schedule swipe, account screen and meal entry. |

Device evidence is local under `audit_artifacts/android-20261215/`. See `offline-saved.png`, `offline-restart.png`, `dev-synced.png`, `dev-resumed-final.png`, `dev-week-after-sync.png`, `dev-history-final.png`, `release-history-final.png`, `release-final.png` and `installed.json`. These checks cover the personal workflows above. The older web audit and the full backlog were not rerun.

| Task | task description | Status |
|---|---|---|
| Auth: Google sign-in flow | Shoo + Google sign-in UI and callback flow are wired and reachable from app entry. | Complete (tested) |
| Auth: Sign-out flow | Sign-out is available in Account settings and returns user to auth screen without overlapping workout UI. | Complete (tested) |
| Auth: User auto-provisioning | First-login user creation is implemented via `users.ensureUser`. | Complete (untested) |
| Auth: Separate sign-in/sign-up pages | Sign-in and sign-up have distinct UI modes with separate Google CTAs and direct navigation between modes. | Complete (tested) |
| Auth: Username + PIN account flow | Users can sign up/sign in with first name + username + 4-digit PIN, with username prefill of last user and no PIN prefill. | Complete (tested) |
| Auth: PIN safety baseline | PIN is validated to 4 digits and stored hashed+salted with generic credential error responses. | Complete (tested) |
| Auth: Sign-in onboarding bypass | Returning sign-ins load profile/saved data without forcing onboarding, while sign-ups still enter onboarding. | Complete (tested) |
| Auth: Credential lockout hardening | Implement brute-force protection for username/PIN sign-in: 10 failed attempts → 30-minute lockout window. | yet to start |
| Bottom navigation foundation | App has a 5-item bottom nav and tab switching behavior. | Complete (tested) |
| Bottom navigation idle animations | Active tab icon levitates and spins slowly to indicate focus. | Complete (tested) |
| Workout tab base page shell | Workout tab view exists with hero/schedule structure and skeleton states. | in progress |
| Progress tab base page | Analytics/progress page exists with stats, charts, and PR section scaffolding. | Complete (tested) |
| Lessons tab removal + account replacement | Remove Lessons tab and replace it with Account icon; Account must be right-most item in the bottom-nav main menu. | Complete (tested) |
| Nutrition coming-soon page design | Build a dedicated Nutrition coming-soon page with icon and exact flavor text: "A Good rule of thumb is swap the portion size of your protein and carbs, then double your veggies and fruit." | Complete (untested) |
| Dashboard as landing page redesign | Research top workout apps and redesign Dashboard as high-impact app landing experience. | in progress |
| Progress page full redesign | Build polished, animated progress dashboards with editable time ranges and glanceable insights. | yet to start |
| Account settings page | Build full account settings area with profile management controls. | in progress |
| Profile picture upload/edit | Add user profile image upload, persistence, and edit/remove flows. | in progress |
| Account banner upload/edit | Add top banner image (default first) with replace/edit support. | in progress |
| Workout schedule top-row cleanup | Remove current top title row, move hero card to top margin, and align with requested layout. | Complete (untested) |
| Workout schedule CTA parity | Ensure hero "Get Started" routes to same destination as current-day workout "Start". | Complete (untested) |
| Workout day status states | Implement day card labels/behavior: future=Preview, current=Start, past=Summary. | Complete (untested) |
| Workout day drag-and-drop | Add drag handle icon on day cards and support moving workout/rest day activity between days. | yet to start |
| Rest day auto-fill behavior | Auto-place Rest day when a day has no workout after drag/reorder operations. | yet to start |
| Day-card long-press submenu | Long-press any day card to show add/remove workout actions based on card type. | yet to start |
| Workout summary (state-aware) | Make summary screen vary correctly for completed vs future workouts, with proper CTA text and behavior. | Complete (untested) |
| Remove warm-up action | Remove warm-up button from summary flow per product direction. | Complete (untested) |
| Completed workout view flow | For completed sessions show completed status and "View Workout" that opens that historical logging session. | Complete (untested) |
| Future workout preview flow | "Preview Workout" should open tracking screen with empty kg/reps/effort fields. | Complete (untested) |
| Post-finish destination | After finishing workout, route to completed/past summary screen variant. | Complete (untested) |
| Active workout logging table | Base tracking table exists with set rows, inputs, completion toggles, and rest/add-set controls. | Complete (untested) |
| Weight field conditional rendering | Show KG field only for weighted exercises; hide/adjust for bodyweight where required. | yet to start |
| Set completion rules | Mark set complete only when required fields are filled (kg where applicable, reps, effort). | in progress |
| Exercise progress bar behavior | Session progress bar exists; must be aligned to strict completion rules and full session completion state. | in progress |
| Finish button completion state | Change Finish button style/state when all workout sets are fully completed. | yet to start |
| Effort selector popup | Effort popup exists; improve background/foreground separation to requested polished design standard. | in progress |
| Incomplete-set visual treatment | Implement nuanced row states for in-progress/incomplete sets as shown in reference screenshots. | yet to start |
| Previous column behavior | Populate non-editable Previous column from last session values with effort indicators. | yet to start |
| Placeholder carry-forward behavior | For uncompleted sets, show previous-session kg/reps as placeholders until user logs current values. | yet to start |
| Rep trend chevrons | Add up/down multi-chevron indicators for per-set rep trend vs prior sessions. | yet to start |
| Superset display foundation | Superset metadata rendering exists in workout summary and active workout views. | Complete (untested) |
| Superset creation from menu | Add "Create Superset" action in 3-dot menu for non-superset exercise and selection modal flow. | Complete (untested) |
| Superset drag-and-drop operations | Support drag to create superset, drag into existing superset, drag out of superset, and reordering via drag. | yet to start |
| Superset split handling policy | No separate split action; rely on drag in/out mechanics to split/restructure supersets. | yet to start |
| Remove exercise via menu | Add remove exercise action in 3-dot menu with confirmations/safe behavior. | Complete (untested) |
| Swipe-to-remove safety interaction | Add left/right swipe remove with visible red container and minimum swipe threshold before delete. | Complete (tested) |
| 3-dot menu feature parity | Implement full menu actions needed by product flow (swap/form guide/history/reorder/remove and final policy decisions). | in progress |
| Swap screen foundation | Swap page exists with search, all/muscle grouping, and custom exercise creation. | Complete (untested) |
| Recommended alternatives logic | Implement recommendations for swaps based on same muscle + same emphasized sub-region. | yet to start |
| Other alternatives logic | Show broader alternatives that target same main muscle(s), distinct from recommended set. | yet to start |
| Exercise taxonomy enrichment | Add/validate per-exercise primary muscles, secondary muscles, and emphasized focus metadata. | yet to start |
| Form guide foundation | Exercise detail page has guide/history tabs, media support, and instructions section. | Complete (untested) |
| Effort color system in history/previous | Ensure effort indicators/colors are consistently represented across logging and history contexts. | in progress |
| Done badge behavior | Replace DONE text style with requested green check icon treatment once all required sets for exercise are complete. | yet to start |
| PR badge behavior | Keep PR badge and trigger when average work for exercise exceeds prior session benchmark. | yet to start |
| PR calculation model upgrade | Replace max-weight-only PR logic with robust work/impact model (weight, reps, sets, session context). | in progress |
| Per-set trophy logic | Show trophy on set number when set beats all historical/current comparable set performance criteria. | yet to start |
| Workout history replay API | Add backend queries to fetch and replay full historical session data for "View Workout" flows. | yet to start |
| Workout history view UI | Build calendar/list interface for browsing and opening past workouts. | yet to start |
| Schedule + history data linkage | Properly link `setHistory` and `workoutHistory` records for session-accurate reconstruction. | in progress |
| Weekly progress body model UI | Build faceless/hairless muscle model with per-muscle interactive highlighting. | yet to start |
| Muscle breakdown data visualization | Show real muscle-group focus breakdown sourced from live workout data. | yet to start |
| Weekly progress completion stats | Show weekly completed workouts + body coverage metrics on redesigned weekly progress experience. | yet to start |
| Weekly volume metric | Add total weekly volume % where 100% equals all muscle targets met (default 6 sets/muscle/week). | yet to start |
| Primary/secondary contribution weighting | Count main-target set contribution as 1x and secondary as reduced weighted contribution (e.g., 0.5x/0x per evidence). | yet to start |
| Muscle color thresholds | Implement per-muscle color states (red/dark-orange/yellow/green/electric-green) based on weekly volume bands. | yet to start |
| Muscle detail modal | Tapping a muscle opens deep-dive modal with progress, remaining sets, and exercise contributions. | yet to start |
| Per-muscle custom target editing | Allow custom weekly target sets per muscle and recalculate total body volume accordingly. | yet to start |
| Target muscles summary algorithm | Compute target-muscle percentages on summary screens using exercise-to-muscle mappings and session completion data. | yet to start |
| Backend authorization hardening | Remove client-controlled `userId` trust in mutations/queries; derive user identity server-side from auth context. | yet to start |
| Custom exercise privacy scoping | Restrict custom exercise visibility to owner (plus global/shared exercise library policy). | yet to start |
| Seed/admin safety hardening | Protect or remove seed/admin-like mutations from production paths. | yet to start |
| Schema validation hardening | Re-enable and enforce schema validation for data integrity and safer iteration. | yet to start |
| New-user workout bootstrap | Ensure newly authenticated users always get an initial program/schedule so workout tab does not remain in unresolved loading state. | Complete (untested) |
| New-user onboarding flow | First-time users must complete onboarding slideshow/questionnaire before normal app usage. | Complete (tested) |
| Onboarding workout-day selection | Onboarding must collect preferred workout days of week and persist the selection. | Complete (untested) |
| First workout selection | After onboarding, route user directly into their first upcoming workout logging session to build initial workout content. | Complete (tested) |
| First-workout guided creation | In first workout flow, guide user through adding an exercise, creating a superset, and separating a superset. | Complete (tested) |
| First-workout guide persistence | Guide checklist progress is stored server-side and resets daily until onboarding is completed. | Complete (tested) |
| Add-set persistence to workout template | `ADD SET` increases target sets and persists for future sessions from template data source. | Complete (tested) |
| Onboarding completion routing | After first workout creation flow, return user to Dashboard landing page. | Complete (tested) |
| Validation pipeline | Add and enforce automated tests and checks to prevent regressions across frontend/backend/auth. | yet to start |
| Global error handling + toasts | Add error boundaries and user-facing success/error toasts for key actions. | yet to start |
| PR celebration animation | Add confetti/celebration animation when a new PR is achieved. | yet to start |
| Unit tests for hooks/components | Add focused unit tests for core hooks and reusable UI/workout components. | yet to start |
| Deployment: Convex env config | Ensure `VITE_CONVEX_URL` is available in Vercel builds to prevent client boot failures. | Complete (build verified) |

## Planning Addendum — 2026-02-26 (Sample-Screen-Aligned Scope)

### 1) Workout Tracking & Supersets
- Add `Create Superset` to the 3-dot menu for non-superset exercises.
- Reuse swap/add exercise picker to select one or more exercises and confirm superset creation.
- Add long-press drag-and-drop to:
  - superset two standalone exercises,
  - move a standalone exercise into an existing superset,
  - move an exercise out of a superset,
  - reorder exercises/rows.
- Do not implement a separate `Split Superset` action; drag in/out is the split model.
- Ensure superset card layout follows A/B/C labeling and row pattern (`1A,1B`, `2A,2B`, etc.).

### 2) Exercise Removal UX
- Keep remove in 3-dot menu.
- Add swipe-left and swipe-right delete with safety behavior:
  - visible red delete container slides in from swipe side,
  - healthy minimum swipe threshold before delete triggers.

### 3) Swap Recommendation Logic
- `Recommended alternatives`: same primary muscle group **and** same emphasized sub-region focus.
- `Other alternatives`: same primary muscle group(s) without same-focus requirement.
- No explanatory reason text is required for why recommendations were picked.
  - Recommendations rely on per-exercise taxonomy (primary muscles, secondary muscles, emphasized focus) defined in the Exercise Data/Taxonomy tasks below.

### 4) Workout Schedule Routing & Day-State Rules
- On schedule cards:
  - future day → `Preview`
  - current day → `Start`
  - past day → `Summary`
- Past/future selection opens `Completed or past workout summary` screen variant.
- Current-day selection opens active workout tracking screen.
- Completed summary variant:
  - show completed indicator (top-right),
  - primary CTA = `View Workout`, opening that historical workout tracking session.
- Future summary variant:
  - primary CTA = `Preview Workout`,
  - opens tracking screen with empty kg/reps and blank effort selector.
- Remove warm-up action from summary flows.

### 5) Workout Schedule UI & Interaction Changes
- Treat this page as Workout Schedule (not Home); keep hero card approach.
- Ensure hero `Get Started` routes to same destination as current-day `Start`.
- Remove schedule top title row (`Beginner Phase...`) and align hero card to top margin.
- Remove AI chat icon from top-right.
- Ensure the bottom navigation bar is treated as the **main menu**, with the **Account** tab as the right-most item.
- Add hold-to-drag handle icon (half-up/half-down arrow style) on each day card to move activity between days.
- Auto-insert `Rest` when a day has no workout.
- Long-press day activity card to show floating submenu:
  - `Add Workout` on rest day,
  - `Remove Workout` on workout day.

### 6) Tabs, Coming-Soon, and IA Updates
- Nutrition and Lessons remain in coming-soon state as separate pages.
- Nutrition coming-soon page must include: `A Good rule of thumb is swap the portion size of your protein and carbs, then double your veggies and fruit.`
- Lessons coming-soon page must include custom flavor text and clear `Coming soon` label.
- Remove Lessons tab from main menu navigation (page can remain route-accessible if needed for staged rollout).

### 7) Dashboard & Progress Redesign Scope
- Research top workout apps and redesign Dashboard as primary app landing page.
- Redesign Progress page for at-a-glance progress + polished animated charts.
- Add editable time-range controls across progress analytics.
- Target a distinctive, bold, high-polish visual direction.

### 8) Account Settings Experience
- Account settings are accessed via the **Account** tab in the bottom-nav main menu (right-most item), which opens the full account settings page.
- Include profile photo upload/edit/remove.
- Include top banner area (top third style) with default image and replace flow.

### 9) Effort, Set-State, and Logging Micro-Interactions
- Effort circle click opens effort-level rating popup.
- Improve popup foreground/background separation (clean modal layering treatment).
- Implement nuanced incomplete-set visuals:
  - in-progress row styling,
  - future rows with blank effort indicator,
  - user-entered reps/kg as solid values,
  - prior-session values shown as placeholders until current set is completed.
- `Previous` column is read-only and shows prior-session kg/reps + prior effort indicator.
- Add up/down multi-chevron trend icon for unfinished sets based on recent rep trend.
- Replace done label with green check icon in dark-green circle with light-green border.
- Keep `PR` badge for qualifying exercises.

### 10) Performance/PR Logic & Completion Rules
- Set completion requires:
  - reps entered,
  - effort selected,
  - kg entered when weighted exercise.
- Session progress bar fills per completed set only.
- `Finish` button state updates when all workout sets are complete.
- Show trophy on set index when a just-logged set exceeds all comparable historical/current-session sets for that exercise.
- Use robust workload/effectiveness model for PR decisions (not weight-only), evaluating multi-set/multi-load outcomes.

### 11) Post-Workout Summary & Muscle Target Insights
- After finishing workout, route to completed/past summary screen.
- Remove edit and warm-up actions from this flow.
- `View Workout` returns to logging screen of that completed session.
- Target-muscle summary should derive from exercise-to-muscle metadata and completed workout data.

### 12) Weekly Progress Muscle Model Expansion
- Add interactive faceless/hairless muscle model with highlighted muscle regions.
- Keep weekly completed workouts + body coverage metrics.
- Add weekly `Volume` % metric where 100% = all muscle targets met.
- Weekly volume is measured in **sets per muscle per week**, with a default target of **6 sets per major muscle/week**, unless overridden per muscle.
- Weighted contributions (set-level credits):
  - primary-target set contribution = 1.0,
  - secondary-target set contribution = 0.5 or 0.0 where negligible by evidence.
- Muscle color scale by weekly set progress:
  - 0–2 red,
  - 2–4 dark orange,
  - 4–5 yellow,
  - 6 green,
  - 6+ electric green.
- Tap muscle opens detail popup with:
  - X/Y sets progress,
  - remaining sets to target,
  - week exercise contribution details,
  - editable per-muscle weekly target.
- Recalculate total-body volume after per-muscle target edits.

### 13) Exercise Data/Taxonomy & Research Tasks
- Audit exercise database for primary muscles, secondary muscles, and emphasized focus tags.
- Confirm mappings used by swap recommendations, target-muscle summary, and weekly volume math.
- Define evidence-backed rules for secondary-muscle weighting exceptions.

### 14) Delivery Planning Notes
- This addendum is intentionally feature/task-level only (no implementation sequencing yet).
- Detailed technical implementation plans will be created per feature during execution phases.

### 15) New-User Onboarding & First Workout Creation
- Trigger onboarding for first-time users immediately after account creation/sign-in.
- Onboarding format: multi-screen interactive slideshow/questionnaire.
- Collect preferred workout days of week.
- Use selected workout days to generate the user's initial weekly workout schedule.
- On onboarding completion, route user directly to the main workout logging screen for their first upcoming workout day.
- In that first workout experience, provide guided steps for:
  - adding a new exercise,
  - creating a superset,
  - separating a superset.
- After the user completes this first-workout creation flow, route them to the Dashboard.

## Execution Update — First Implementation Pass (Pre-Live Validation)

| Area | Outcome |
|---|---|
| Workout day status states | Implemented: Future=`Preview`, Current=`Start`, Past=`Summary` in schedule cards. |
| Workout routing | Implemented: current day opens tracking; past/future open summary variant. |
| Summary variants | Implemented: completed indicator + `View Workout`, future `Preview Workout`, warm-up removed. |
| Hero CTA parity | Implemented: `Get Started` now routes through same schedule action logic. |
| Top row cleanup | Implemented: schedule title row removed and hero card moved to top margin. |
| Remove exercise (menu) | Implemented: 3-dot menu action + confirmation dialog. |
| Swipe-to-remove safety | Implemented: red delete reveal + threshold-triggered confirmation flow. |
| Superset creation from menu | Implemented: `Create Superset` in 3-dot menu with multi-select + confirm modal. |
| Navigation IA update | Implemented: Lessons removed from bottom nav; Account tab added in nav. |
| Nutrition coming soon page | Implemented with required exact flavor text and icon. |
| Lessons coming soon page | Implemented dedicated page with icon, flavor text, and `Coming soon`. |
| Dashboard surface | Implemented initial premium shell for landing page direction. |
| Account settings surface | Implemented account page shell with banner area and profile photo edit entry points. |
| Account sign-out placement | Implemented sign-out in Account settings and removed floating global sign-out collision on workout UI. |
| Guided first-workout UI polish | Implemented onboarding-safe back-nav disable, swipe affordance containment, onboarding finish pending/error state, and rest timer formatting polish. |

### Validation Snapshot (Pre-Live)
- `npm run lint`: pass (2 existing warnings in generated Convex files).
- `npm run build`: pass.
- End-to-end onboarding validation: pass (add-set persistence, guided checklist completion flow, mid-flow reload restoration into guided workout with persisted progress, and account-page sign-out placement).
- Guided first-workout onboarding UI re-validation: pass (fresh-account path, add-exercise modal/search/empty state, create+separate superset flow, finish-onboarding pending state/transition, and swipe affordance behavior).
- 2026-02-27 guided-workout checklist fix re-validation: pass (onboarding checklist completes and onboarding completion is unblocked end-to-end to Dashboard). Evidence captured in `audit_artifacts/onboarding_fix_validation_20260227/` and `audit_artifacts/onboarding_deep_reaudit_20260227/` (including `09_after_finish_onboarding.png` and `report.json`).

### Additional Context — Sample Screens
- See `SampleScreens-OwnerNotes.md` for the full owner narrative tied to the reference screenshots (workout tracking, summary screens, weekly progress, and PR logic).

### Bottom navigation motion (2026-12-15)
The selected icon grows by about 10 px and performs one short gesture every six seconds. Nutrition cuts and lifts a bite, Dashboard lights its tiles, Workout lifts a weight, Progress traces an upward line and Account nods. Reduced motion keeps the static highlight.

Verified all five selections, fixed labels, unchanged bar height and reduced motion in isolated 360 px Chromium previews with web and phone styles. Device testing remains separate.

### Volte 2.1.0 · Android onboarding · 17 December 2026

New password and Google accounts start with a welcome screen, a choice of two, three or four training days and an editable week. The three-day option is initially highlighted as on the original website. No schedule is saved until the user confirms at least one day.

In 2.2.2 the user picks one exercise for the next selected day. Other days start empty. This replaces the original three-exercise rotation. Volte keeps A–G names and opens the next chosen day using the phone's local date. The real editor teaches adding an exercise, creating a superset and separating it. Finish saves the routine and opens the dashboard without creating a session. Weights, reps and ratings stay in the local draft if entered.

Convex marks new accounts at creation. Older accounts and completed accounts have no pending marker. A website or older app saving the first week also ends the initial prompt. Guide progress and plan edits sync together. Only unfinished checklists reset at midnight UTC. The separate website still tracks its own guide in browser storage and does not display Android checklist progress.

**Verification.** All 22 tests passed, including the previous account without a schedule, repeat Google sign-up, the original exercise rotation, daily reset and prevention of reopening. ESLint, Convex TypeScript, the release build and APK signature verification passed. Mobile Chrome used an isolated in-memory Convex test database. The test chose Tuesday and Sunday, rejected an empty week, retried interrupted start and finish requests, added an exercise, reloaded, recovered on a clean sign-in, ran the rest timer, paired and separated exercises via menus and confirmed zero sessions after completion. Sign-in with cleared browser storage reopened the dashboard. [Browser captures](audit_artifacts/android-onboarding/output/playwright/) are local and Git-ignored.

**Rollout.** Deployed the shared Convex functions and installed the signed Android release in place on the Tecno KL5. Android reports version 2.1.0 (12), the installed APK hash matches the release and cold launch succeeded. The phone was locked, so the existing account dashboard could not be visually verified on the device. No live test account or workout was created. New-user Google sign-up and drag gestures during onboarding were not exercised on the phone.

### Migration review against web-final · 17 December 2026

Compared the working screens and functions at tag `web-final` (34c6a48) with Android. The web retirement removed the old screens in 45059a7. Sign-up returned in 870b28a. The project history records permission to retire web-only code and later to bring back the website separately. I found no specific approval for the following differences in the records reviewed. This list describes observed behavior, not a decision to restore each item.

| Area | Original website | Current Android |
|---|---|---|
| Returning sign-in | `AuthPage.jsx` prefilled the last username. | `SignIn.jsx` relies on system autofill. |
| Rest timer | `RestTimer.jsx` could pause, resume and reset an active countdown. | The native timer runs in the background. Pause on the island ends the rest. Rest now starts another countdown. |
| Custom exercises | `CustomExerciseModal.jsx` saved free-text equipment such as a bench and dumbbells. | `Training.jsx` offers bodyweight or weighted, without a field for equipment details. |
| Exercise guide | `ExerciseDetailPage.jsx` played linked YouTube videos inside the guide and graphed daily maximum weight. | `Screens.jsx` opens links or search externally and lists past sets. The Trends best-set graph measures a different value. |
| Progress | `ProgressPage.jsx` showed a rolling seven days and up to five entries under Recent PRs. | Trends → 1 week → Sets shows a calendar week. Stats highlights one record and Progress lists best sets by exercise. The rolling window and Recent PRs list are absent. |
| Saving sets | `ActiveWorkoutPage.jsx` sent each completed weighted set to the server immediately. | A draft stays on the phone until Finish. Changing phones before finishing loses access to those entries. |
| Custom exercise storage | The old swap dialog saved a new exercise to the library immediately. | A move can stay in the plan, but a separate library record is created on workout upload. Removing it before then can make it unavailable. |

**Other changes with context.** The old four-digit PIN was replaced by a password, Google and optional fingerprint sign-in. The old Skip for now counted the set with a default effort. Android leaves it incomplete as required by [owner notes, section 6](SampleScreens-OwnerNotes.md). Those notes also removed Lessons from navigation. Its separate coming-soon view is absent, but there was no lesson content. The old Muscle Focus chart expected percentages while its last backend returned raw sets, so it is not counted as a proven working feature. [task.md](task.md) requests A–G workout labels. The user chose to keep profile pictures on the phone.

### Volte 2.0.1 · New account setup · 17 December 2026

Android opens the dashboard with a Monday, Wednesday and Friday plan when a new account has no schedule. The questionnaire and guided first workout are web features. Once the phone syncs that plan, the website sees an existing schedule and skips the questionnaire too.

Verified by reviewing both apps and running all four Android model tests, including the default schedule test. No device or live account test was run for this review.

### Volte 2.0.0 · GPU-Layered Multi-Part Animation Restoration · 17 December 2026

Restored Volte 2.0.0's full multi-part character choreography, active BottomNav icon animations, and Sign-In/Rest-pill luminous polish via tightly-cropped GPU-composited HTML/SVG layers (`transform` + `opacity` only, zero inner-SVG child animation, zero `<feGaussianBlur>`/`drop-shadow`/`backdrop-filter`/`clip-path` repaints), achieving full visual fidelity alongside locked 90Hz Android WebView performance.

| Area | What changed |
|---|---|
| 6-Motif choreography (`VigorMotifs.jsx`, `motifs.css`) | Split every motif's independently moving parts into tightly cropped (`cropBox`) stacked GPU layers with self-contained `<defs>` and `.vm-stage` tap-kick reaction: **Volt-V** (floating body + independent idle eye-blink, flickering thruster chevron, charge sparks, rising `Z z` rest layer, bobbing PR crown), **VIG-01** (breathing chassis + idle eye-blink + pulsing antenna + independently pressing overhead barbell + PR stars), **Apex Prism** (pulsing core + 3 independently drifting obsidian shards at hero sizes / streamlined 2-layer badge at compact sizes), **Volt-Heart** (beating heart core + dual expanding pulse ripple rings), **Pin Stack** (static lower plates + independently lifting upper weight plates + breathing energy beam), and **Plasma V** (counter-swaying outer/inner flames + pulsing white-hot core + rising rotated-square diamond embers). |
| Active BottomNav choreography (`BottomNav.jsx`, `BottomNav.css`) | Kept inactive tabs as a single static `<svg>` and split the active tab into GPU-composited stacked layers with a rising diamond ember and richer luminous radial bloom (no `drop-shadow`): **Nutrition** alternating fork/knife lift, **Stats** dual counter-swaying Plasma-V flames, **Workout** lifting barbell over planted base, **Progress** 3 staggered cascading ascension bars, and **Account** hovering head over planted armored shoulders. |
| Sign-In & Rest-pill polish (`SignIn.jsx`, `phone.css`) | Restored the Sign-In diagonal light-beam sweep as a GPU-composited rotated HTML highlight track (`translate3d` + `opacity`), Sign-In radial glow breathing (`opacity` layer), active rest-timer pill breathing mint halo (`::after` `scale` + `opacity`), and soft emerald radial glow behind the centered Fingerprint trigger. Extended `html.app-hidden` pause rules to `::before`/`::after` pseudo-elements and preserved full `prefers-reduced-motion: reduce` support. |

**Measured & tested on the Tecno (`12680154BE007534`, Volte Dev `com.oshiogwe.fitnesstracker.dev`, 90Hz display):**
- **Idle 3.5s on Stats (`dumpsys gfxinfo`):** **0.00% janky frames** (0/323 frames, ~92fps), frame percentiles (p50/p90/p95/p99) **11/14/15/18 ms** (GPU p50/p99 **2/4 ms**), **0 Missed Vsync**, **0 Slow UI thread**, **0 Slow issue draw commands** (improving over PR #10's 1.11% idle jank and pre-PR10's 89.11%).
- **Interactive 5-tab sweep + scrolling (`dumpsys gfxinfo`):** **0.68% janky frames** (8/1178 frames), frame percentiles (p50/p90/p95/p99) **10/15/17/36 ms** (GPU p50/p99 **2/5 ms**), **0 Missed Vsync**, **2 Slow UI thread** (improving over PR #10's 2.60% interactive jank and pre-PR10's 36.50%).
- Visually verified all 5 tabs (`Stats`, `Workout`, `Progress`, `Nutrition`, `Account`) on device with zero layer alignment drift or cropping artifacts, zero errors in `adb logcat -d -s Chromium:E WebView:E WorkoutSync:E AndroidRuntime:E`, `npm run lint` passing, and `npm test` (16/16) passing. Zero test workouts saved to live Convex.
- **Signed Release Build (`Volte 2.0.1`, `versionCode 11`):** Built (`npm run android:release`) and installed in-place on the TECNO KL5 (`com.oshiogwe.fitnesstracker`). Confirmed preserved live session (`Synced`), mid-blink `Volt-V` / Plasma-V rendering, `1.00%` idle jank (`4/402` frames, p50 `11ms`, p90 `16ms`, 1 missed vsync), and zero `logcat` errors.

### Volte 2.0.0 · Android WebView Performance & Responsiveness Pass · 16 December 2026

Eliminated Android WebView GPU/Skia frame-rate bottlenecks, unnecessary React re-renders, and monolithic initial bundle parsing while keeping the full Volte 2.0.0 6-motif neon aesthetic, Plasma-V bottom nav, fingerprint sign-in, and copy intact.

| Area | What changed |
|---|---|
| Motif & nav rendering | Removed all 6 inline SVG `<feGaussianBlur>` filter pipelines in `VigorMotifs.jsx` and replaced them with zero-filter `<radialGradient>` ambient plasma auras and layered vector glow strokes. Conditionalized inactive state-only SVG nodes (~35–45% fewer DOM nodes per motif). Moved continuous idle/active animations from inner-SVG children (which forced main-thread Skia re-rasterization on every frame) to compositor-accelerated `transform`/`opacity` keyframes on root `.vm-svg` and `.nav-icon` elements. |
| CSS paint & touch latency | Removed redundant `backdrop-filter: blur(...)` on near-opaque `.bottom-nav` and `.training-cockpit`, replaced `filter: drop-shadow(...)` / `filter: blur(18px)` / animated `box-shadow` / `stroke-dashoffset` repaints with static radial halos and opacity transitions, deleted ~60 lines of dead `.party` CSS and ~600 lines of redundant inner-SVG animation rules, added `contain: layout style` on cards/panels/motifs/nav items, and added `touch-action: manipulation` on interactive controls. |
| React re-render & bundle splitting | Moved `breakdown` from `VolumeTracker.jsx` into `src/utils/volumeMath.js` so `react-body-highlighter` no longer loads on startup. Code-split `Training`, `VolumeTracker`, and `Trends` via `React.lazy`. Added functional updater support to `save()` in `main.jsx`, stabilized `Training.jsx` callbacks, pre-indexed `byExercise`/`bestIdx` in `ExerciseCards.jsx` so `memo(ExerciseHeading)` and `memo(SetRow)` skip untouched rows during set typing, and memoized `weekDays` in `Screens.jsx`. |

**Measured & tested on the Tecno (`12680154BE007534`, Volte Dev `com.oshiogwe.fitnesstracker.dev`, 90Hz display):**
- **Idle 3s on Stats (`dumpsys gfxinfo`):** Janky frames dropped **89.11% → 1.11%** (90/101 → 3/270), frame percentiles (p50/p90/p95/p99) improved **57/65/73/85 ms → 14/18/20/29 ms**, Missed Vsync **90 → 0**, Slow UI thread **65 → 1**, Slow issue draw commands **90 → 3**.
- **Interactive 5-tab sweep + scrolling (`dumpsys gfxinfo`):** Janky frames dropped **36.50% → 2.60%** (277/759 → 32/1232), frame percentiles improved **29/61/77/121 ms → 12/18/23/46 ms**, Missed Vsync **196 → 4**, Slow UI thread **185 → 11**, Slow issue draw commands **277 → 30**.
- **Bundle (`dist-android`):** Initial entry JS reduced **399.80 kB → 358.99 kB** (-10.2%; gzip 125.22 kB → 112.15 kB) with lazy chunks (`Training` 21.41 kB, `VolumeTracker` 19.67 kB, `Trends` 2.94 kB); CSS reduced **65.80 kB → 57.86 kB** (-12.1%).
- Visually verified all 5 tabs (`Stats`, `Nutrition`, `Workout`, `Progress`, `Account`) plus lazy-loaded active `Training` screen on device with zero errors in `adb logcat -d -s Chromium:E WebView:E WorkoutSync:E AndroidRuntime:E`, `npm run lint` passing, and `npm test` (16/16) passing. Zero test workouts saved to the live Convex account; signed release APK not built or deployed in this pass.

### Volte 2.0.0 · Core Front-End Redesign, Rebrand & Fingerprint Sign-In · 16 December 2026

Rebranded the Android app from **Vigor** to **Volte** (`2.0.0`, `versionCode 10`; keeping `applicationId` and `localStorage` keys intact for seamless in-place updates), unified 6-motif visual system (`Volt-V`, `VIG-01`, `Apex Prism`, `Volt-Heart`, `Pin Stack`, `Plasma V`), custom Plasma-V animated bottom navigation icons, redesigned Sign-In / Sign-Up screen with active reactive `Volt-V` presence, and native Android fingerprint sign-in tied to Account Security settings.

| Area | What changed |
|---|---|
| Rebrand to Volte | Renamed launcher label (`Volte` / `Volte Dev`), header wordmarks, sign-in wordmark, `<title>`, `capacitor.config.json`, `package.json`, biometric prompt copy, and rest-timer media artist metadata to **Volte** while preserving `com.oshiogwe.fitnesstracker` and local storage keys for in-place updates. |
| Unified 6-motif engine | Added `src/components/motifs/VigorMotifs.jsx` and `src/components/motifs/motifs.css` with shared state system (`idle`, `active`, `rest`, `max`, `pr`), GPU-accelerated animations, tactile tap ripples, and reduced-motion support. Paired both companions cleanly: `Volt-V` leads Auth, Home, Nutrition, and Rest; `VIG-01` leads Workout Schedule, Live Training cockpit, and Effort Rating; both team up in `DuoCelebration` on new PRs. `Pin Stack` binds live weekly workout and protein ratios; `Apex Prism` anchors Progress, PR milestones, and default Account banner; `Volt-Heart` powers the active workout clock, mint rest pill, and workout summary header; `Plasma V` powers the header mark and streak tile. |
| Plasma-V bottom navigation | Rebuilt `BottomNav` with 5 distinct custom animated Plasma-V sculpted geometric SVG icons (`Nutrition` sculpted fork & knife, `Stats` renamed from `Home`, `Workout`, `Progress` clean 3-bar columns without negative-space `V`, `Account` clean head-and-shoulders without visor/eyeball slit) and a sliding molten-green active indicator beam. |
| Sign-In / Sign-Up & Fingerprint Sign-In | Redesigned `SignIn.jsx` (`Monolith Slash` × `Volt Flood`): full-bleed diagonal energy beam, reactive `172px` `Volt-V` (leans in on name/username focus, shifts to privacy pose on password focus, surges on submit/fingerprint), clean dark inputs, stark white primary CTA, Google + mode-switch row, and a centered borderless `52px` animated Fingerprint icon button under Password on Sign In. Extended `WorkoutSync.java` (`unlock(title)`) and `sync.js` so enabling **Fingerprint sign-in** in Account → Security seals the session across sign-out for biometric sign-in and clears cleanly when disabled or invalidated. Removed automatic 5-minute background app-lock timeout and `Locked` overlay screen. |
| Copy, modal & gesture polish | Removed metaphorical/terminal copy, eyebrow badges, filler subheaders, all instructional how-to paragraphs across the app (active workout bottom guide, weekly schedule guide, rest-day swipe hint, muscle breakdown guide, `All muscle targets` explainer, Trends bar hint, Personal bests explainer, profile local-storage note), and the `"Photos and active drafts stay on this phone."` line in Cloud sync. Fixed **Discard workout** (and all modals/sheets on scrolled views) by removing permanent `will-change: transform` / finished `translate3d` containing blocks on `.view-stage` and portaling `ConfirmDialog`, `EffortRating`, and `Sheet` into `document.body`. Stacked the weekly schedule swipe underlay vertically (`Coffee`/`Dumbbell` over Title Case `Rest day`/`Train`) and widened `DAY_SWIPE_MAX` (`124px`) so `"Rest day"` clears the card edge completely before the commit threshold with zero clipping. |

**Tested on the Tecno (`12680154BE007534`, Volte 2.0.0 release & Volte Dev):** Built both `npm run android:dev` and signed `npm run android:release` (`versionCode 10`, `versionName 2.0.0`) and installed in-place. Visually verified Sign-In (with centered `52px` borderless animated fingerprint trigger and unenrolled guidance), Sign-Up, all 5 signed-in tabs (`Nutrition` with distinct Fork & Knife icon, `Stats`, `Workout`, `Progress` without `V` or bottom muscle-map paragraph, `Account` without visor slit, cleaned Cloud sync, and `Security` → `Fingerprint sign-in` toggle with no 5-minute lock copy), live weekly schedule mid-swipe showing `"Rest day"` completely unclipped, live active workout **Discard workout** opening the centered `DISCARD THIS WORKOUT?` confirmation dialog cleanly over the scrolled screen, and the signed **Volte 2.0.0** release launch preserving the owner's live session in-place. Zero JS/WebView/Java errors in `logcat` and zero test workouts saved to the owner's account. `npm run lint`, `npm test` (16/16 including biometric sign-in/sign-out persistence unit test in `src/android/sync.test.js`), and Impeccable UI detector (`[]`) all passed.

**Not tested on device:** End-to-end live fingerprint sign-in after signing out with the toggle enabled (covered by automated unit test in `sync.test.js`) and live active workout PR `DuoCelebration` burst (avoided writing test workouts to the live account).

### Vigor 1.6.0 · Motion, gesture & performance pass · 16 December 2026

App-wide micro-animations, directional transitions, interactive gestures, and Android WebView performance optimizations across all five tabs, active workout logging, sheets, and modals.

| Area | What changed |
|---|---|
| Navigation & transitions | Directional horizontal tab transitions, smooth sliding bottom-nav indicator, animated screen entrances for Active Workout (`Training`) and Workout Summary (`Details`), spinning sync indicator, and animated error toast banner. |
| Sheets, dialogs & controls | Bottom sheets gain a drag handle pill, animated mount/unmount transitions, and interactive swipe-down-to-dismiss. `ConfirmDialog` and `EffortRating` animate in/out cleanly with backdrop dismissal and smooth CSS grid accordions. Fingerprint lock uses a smooth toggle switch; Trends uses a sliding segmented control and staggered bar growth. |
| Gestures & haptics | `DayCard` swipe-to-toggle and `ExerciseHeading` swipe-to-delete track finger movement at 60fps via `requestAnimationFrame` DOM transforms (zero React re-renders during drag) with armed threshold cues, subtle haptic pulses, and smooth spring-back. `DragHandle` uses rAF-throttled hit-testing and auto-scroll with elevated drag state. |
| Performance & battery | Fixed 6-second full-app re-render (`today` updates only on date rollover), memoized `plans`, `history`, `library`, `BodyMaps` SVGs, `Trends`, `Overview`, `Nutrition`, and pre-indexed exercise history lookup (`O(H)`). Deferred `localStorage` writes during rapid set-input typing with synchronous flush on blur/background/save. Replaced `:has()` document selectors and redundant `backdrop-filter` on opaque bottom nav, switched progress bars to GPU `scaleX`, and paused idle CSS animations when backgrounded. |
| Reduced motion | `prefers-reduced-motion: reduce` removes spatial translations/rotations while preserving legible opacity and color feedback. |

**Tested on the Tecno (`12680154BE007534`, Vigor 1.6.0 & Vigor Dev 1.6.0):** Both APKs built cleanly (`versionCode 9`) and installed in-place. Visually verified Sign In on Vigor Dev and Dashboard, Workout schedule (including live Tuesday swipe-to-rest and swipe-back restore), Preview Sheet, Form Guide Sheet, Progress Muscle Map, `All muscle targets` accordion, Trends sliding segmented control, Account security toggle switch, and Nutrition on Vigor. Zero JS console or Android runtime errors in logcat; no test workouts written to the owner's account. `npm run lint`, `npm test` (15/15), `vite build`, and Impeccable UI detector (`[]`) all passed.

**Not tested on device:** Active workout set-rating PR confetti burst and superset drag-and-drop end-to-end (to avoid saving test workouts in the live account).

### Vigor 1.5.0 · Native Google sign-in · 16 December 2026

Android requests an account choice on sign-in, sign-up, Link and Change. Signing out clears the credential provider's state. The website keeps its separate Shoo link.

**Tested on the Tecno** against the live backend with a real Google account. The account list opened on the first sign-in and again after signing out. Cancelling changed nothing. An account with no link got an error and no new account. Link worked in Vigor, and the same Google account then opened the same history in Vigor Dev. Automated tests cover wrong issuers and duplicate links. Sign-up with Google on the new picker has automated tests only.

### Vigor 1.4.1 · 16 December 2026

**Use another Google account** on the sign-in screen opens Google's account list, so nobody has to log out at shoo.dev first. **Change** in Account opens it too; before, it linked the same account again.

**Tested on the Tecno, live backend:** the list opens while Shoo remembers an account; closing it without a choice; picking the linked account and signing in with it; **Change** with the same account.

**Not tested:** signing in with a second Google account that has its own Vigor account.

### Vigor 1.4.0 · 16 December 2026

| Change | How it works |
|---|---|
| Sign-up in the app | First name, username and password, or Google. A Google account nobody uses gets a new account only from the sign-up button. |
| Google sign-in, second time | It failed when Shoo needed no tap, because Chrome then kept the answer. The return page now forwards it to the app. |
| Password on the website | Account can set a username and password, so a Google-only website account can open the app. |

**Tested on the Tecno:** Google sign-in on the live backend, in the case that failed before. On a local copy of the backend: sign-up, a taken username, sign-out, and a website account opened in the app.

**Not tested:** Google sign-up with a Google account that has never used Vigor. The backend part has an automatic test.

### Website in its own repository · 16 December 2026

The website is back, in [fitness-tracker-web](https://github.com/KuroTheDesigner/fitness-tracker-web), at the same address. It uses the app's accounts, plan and history. The backend gained sign-up and a separate Google link for the website; nothing the app uses changed.

**Tested on a local copy of the backend:** sign-up, sign-in, sign-out, onboarding and its three steps, logging, rest timer, superset, swap, custom exercise, remove, reload, an old unfinished workout, finish, records and charts, and a plan change from another device.

**Tested on live:** the page loads the new version, and Google sign-in reaches Shoo and returns after Cancel. Live data did not change.

**Not tested:** signing in on the live website, and Vigor on the Tecno after the backend update.

### Vigor 1.3.0 · 15 December 2026

The website is retired. Vigor is an Android app only, and notes above about web screens, onboarding and Lessons are history. The tag `web-final` holds the last web code.

| Feature | How it works |
|---|---|
| Sign-in | Username and password (8 characters or more), or a linked Google account through Shoo. No sign-up. A signed-in user can set a new password without the old one. |
| Fingerprint lock | Optional. Asks on opening, or on return after five minutes. |
| Cloud backup | Plan, targets, rest times, food log and display name follow the account. Unfinished workouts and pictures stay on the phone. |
| Rest timer | Counts down in the notification and the Tecno's island, and alerts with the app in the background. Skip and pause both end the rest. |
| Plan editing | Save plan keeps changes without logging a workout. A superset uses the rest time of its first exercise. A swap keeps sets, rest and target reps. |
| Form videos | A custom exercise can hold a video link. Others open a YouTube search. |
| Streak and personal bests | Rest days keep a streak. A personal best has to beat an earlier workout. |
| Food log | Groups meals by day, with a total for each. |

**Tested on the Tecno (Vigor Dev 1.3.0, synthetic accounts).** Three full passes covered sign-in, account and plan; workouts and timer; food, progress and odd input. No crash and no lost workout. Totals matched hand sums. The fixes from each pass were rechecked on the phone, except: swapping an exercise, the finish message, the video link message and the island's time bar.

**Tested on live (Vigor 1.3.0).** It updated in place, stayed signed in, kept its draft and history, and uploaded the plan. Android verified the sign-in links of both apps.

**Not tested:** a full Google sign-in, a completed fingerprint unlock, music during a rest, offline use.

**Known limits:** very large numbers crowd the screen. The check button does not say why it is off. An exercise dragged onto a superset goes last in it.

## Android 2.2.2 exercise guidance

The library eye button and Form Guide show two positions for each of 35 built-in exercises. Unrecognized exercises retain their available cues and video links. Thirteen muscle portraits use mint highlights with labels below in Form Guide. A practice rating stays local to the welcome screen. The first workout shows how to add, pair and separate moves.

Verified in isolated mobile browsers at 320 × 640 and 390 × 844 with sample data. The walkthrough covered practice rating, exercise previews, selection, pairing, separation and Form Guide tabs. No live account was used.

## Android 2.3.2 hero titles · 20 December 2026

Hero titles on Home, the Workout tab and a past workout no longer split a word across lines. They wrap between words, and shrink only when their longest word would not fit. The training header keeps its one-line ellipsis.

**Tested in a mobile browser at 320, 360 and 390 px with sample data:** "Workout F", "Upper Body Push Day" (42 px at all three) and "Conditioning Circuit" (27 px at 320, 42 px at 390). **Tested on the Tecno (release 2.3.2, in-place update):** stayed signed in and synced; home title whole. No set was rated or saved.

## Android 2.3.1 touch buttons · 19 December 2026

Buttons follow one phone scale: 44, 48 and 56 px tall, 48 px icon buttons, one 14 px corner. A screen's main action is a solid mint button; secondary actions are mint-tinted; quiet ones are text. A tap shrinks the button and darkens it; there is no glow. Text links such as "Account" and "More" have 44 px tap areas. The rest pill's pause, reset and skip are 44 px. Under each exercise, "Rest now" and "Set" share a row with a minus button that removes the last set.

**Tested in a mobile browser at 390 × 844 and 320 × 700 with sample data:** home, workout, rest pill, exercise sheet, discard dialog, account. **Tested on the Tecno (release 2.3.1, in-place update):** stayed signed in and synced; home and the open workout. No set was rated or saved.

## Android 2.3.0 visual pass · 19 December 2026

| Area | Change |
|---|---|
| Finish | "Unfinished exercises" is the heading. Each one shows a dot per rated set. One green check finishes; the X closes. |
| Workout | The next set to rate carries a mint marker. The rest pill shows a ring that empties as the rest runs down. |
| Motion | Pop-ups, sheets and pages open and close with a short glitch. Swiping between the main tabs does not. |
| Icons | Library rows and suggestions show what the exercise is (bench, bar, cable, body). Muscle portraits stay where the muscle matters. |
| Muscle filter | A grid of portraits replaces the dropdown, in the library and in custom exercises. |
| Progress | The muscle map leads, then Trends, then the three latest records and "More". The stat cards are gone. |
| Personal bests | Own page, grouped by month. Each record shows its pictogram, its gain, and bars for the best and the earlier best. |
| Muscle sheet | Swipe down to close. Shows the muscle zoomed in at full colour with the rest dimmed, sets against target as cells, a stepper, "Lock in", and the exercises that fed it. |
| Form guide | Start and finish stills of 34 movement models built in Blender. Tapping them opens the model, which turns by drag and zooms by pinch. The models ship in the APK. |

**Tested in a mobile browser at 390 × 844 with sample data:** every row above. **Tested on the Tecno (release 2.3.0, in-place update):** it stayed signed in and synced; Progress, the chest sheet with swipe-down, the next-set marker, the form guide stills and the 3D model with drag. No workout was rated or saved.

**Not tested on the Tecno:** the finish dialog, the rest ring and the records page with real records (the account has no history yet).

**Website (branch `web-decard`, not deployed):** lists are rows split by hairlines instead of cards; stat cards became one ruled strip; page-wide wrapper cards are gone. Buttons share one scale: 36, 44 and 48 px tall with 10, 12 and 14 px corners. Checked in a mobile browser with sample data.
