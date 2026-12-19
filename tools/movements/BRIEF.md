# Volte movement models: brief for the 3D build

You are building real 3D models for Volte, a personal Android workout app (Capacitor + React, dark UI, mint accent). This is modeling work in Blender, not image generation. Work on your own until done; nobody will answer questions.

## What to make

For each of the 35 built-in exercises below, a rigged 3D scene of one athlete doing that exercise with the right equipment:

1. `public/movements/<slug>.glb`: the athlete, the equipment, and one looping animation clip named `rep` that goes start → finish → start over 2.4 s with ease-in-out. The app will play it and let the user drag to rotate.
2. `public/movements/<slug>-start.webp` and `public/movements/<slug>-finish.webp`: stills of the two positions, 640 × 640, transparent background, from the clearest camera angle for that movement (often a 3/4 side view). Same lighting and framing rules for all 35.
3. `public/movements/manifest.json`: `{ "<exercise name>": { "glb": "movements/<slug>.glb", "start": "...", "finish": "...", "camera": { "azimuth": deg, "elevation": deg, "distance": m }, "target": [x, y, z] } }`. The camera block is the view the stills use, so the app can open the 3D view at the same angle. Two names may point to the same files when the movement is identical (Lateral raise and Dumbbell Lateral Raises).

Slug: lower case, every run of non-letters/digits becomes `-`, trimmed (`3 Point Dumbbell Row` → `3-point-dumbbell-row`).

## Exercises (name | primary | focus | secondary)

Goblet squat | Quads | Squat | Glutes
Barbell squat | Quads | Squat | Glutes
Bodyweight squat | Quads | Squat | Glutes
Reverse lunge | Quads | Lunge | Glutes
Dumbbell press | Chest | Flat press (flat bench, pronated grip) | Triceps, Shoulders
Neutral Grip Dumbbell Press | Chest | Flat press, palms facing each other | Triceps, Shoulders
Bench press | Chest | Flat press, barbell | Triceps, Shoulders
Push-up | Chest | Flat press, bodyweight | Triceps, Shoulders
Incline dumbbell press | Chest | Upper chest, ~30° bench | Triceps, Shoulders
Incline bench press | Chest | Upper chest, barbell, ~30° bench | Triceps, Shoulders
Dumbbell row | Back | Row, one knee and hand on a flat bench | Biceps, Shoulders
3 Point Dumbbell Row | Back | Row, one hand on bench, both feet on floor | Biceps, Shoulders
Cable row | Back | Row, seated cable row with V handle | Biceps, Shoulders
Pull-up | Back | Vertical pull, bar, pronated grip | Biceps
Lat pulldown | Back | Vertical pull, machine, wide bar | Biceps
Romanian deadlift | Hamstrings | Hip hinge, barbell | Glutes, Back
Dumbbell Romanian Deadlift | Hamstrings | Hip hinge, two dumbbells | Glutes, Back
Leg curl | Hamstrings | Knee flexion, lying or seated machine | —
Shoulder press | Shoulders | Overhead press, seated dumbbells | Triceps
Overhead press | Shoulders | Overhead press, standing barbell | Triceps
Lateral raise | Shoulders | Side delts, dumbbells | —
Dumbbell Lateral Raises | (same as Lateral raise; share files) | |
Biceps curl | Biceps | Curl, dumbbells | Forearms
Cable curl | Biceps | Curl, low cable straight bar | Forearms
Hammer curl | Biceps | Neutral grip dumbbells | Forearms
Triceps pushdown | Triceps | Pushdown, cable straight bar | —
Rope pushdown | Triceps | Pushdown, cable rope | —
Overhead extension | Triceps | One dumbbell held overhead with both hands | —
Calf raise | Calves | Plantar flexion, standing on a step edge | —
Hip thrust | Glutes | Hip extension, upper back on bench, barbell on hips | Hamstrings
Crunch | Abs | Trunk flexion, on the floor | —
Deadlift | Back | Hip hinge, conventional barbell from the floor | Glutes, Hamstrings
Wrist curl | Forearms | Wrist flexion, seated, forearms on thighs | —
Hip adduction | Adductors | Seated adduction machine | —
Hip abduction | Abductors | Seated abduction machine | —

## Look

- One shared athlete for every exercise: faceless, hairless, athletic adult with readable anatomy (defined pecs, delts, lats, quads and so on), matte light grey (#b9c4c1 range) like a sculpted anatomy figure. No clothing except plain dark shorts.
- Primary muscles for that exercise use a separate mint material (#3cf08f, slight emissive). Secondary muscles use a dimmer mint (about 45% mix with the grey). Muscle regions should follow real anatomy, not blobs.
- Equipment at real-world proportions (Olympic bar 2.2 m, 20 kg plates 45 cm across, bench pad about 43 cm high, cable stack and machines plausible and simple). Dark steel (#2b3533) with subtle edges. Weights should look like weights.
- Lighting for the stills: soft key from upper front-left, rim light behind so the silhouette reads on a near-black app background. Eevee is fine.

## Accuracy matters most

The owner will use these to check their form. For each exercise write the start and finish joint positions in `tools/movements/ACCURACY.md` (grip, stance width, back angle, elbow/knee angles, bar or dumbbell path) from standard coaching technique, build the poses to match, then render a contact sheet `tools/movements/contact-sheet.png` (all 35 start/finish pairs labeled) and check each pair against what you wrote. Fix anything off: hands must actually hold the handle or bar, feet on the floor or platform, no limbs through equipment or the body, the spine neutral where the movement calls for it. Note any you are not fully sure about in ACCURACY.md.

## Size and format

- glTF binary, Y-up, metres, origin at floor centre under the athlete. Compress with meshopt (`npx gltfpack` or `@gltf-transform/cli`), keep each GLB under about 300 KB and each webp under about 70 KB. Keep the athlete under roughly 12k triangles.
- Bone names and the `rep` clip name must be the same in every file.

## Where to work

- Blender 5.3 is at `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`. Build everything with Python scripts in `tools/movements/` so it can be rebuilt with one command (`blender -b -P tools/movements/build.py`). Write how to rebuild in `tools/movements/README.md`.
- Only create or change files in `tools/movements/` and `public/movements/`. Do not edit `src/`, `convex/`, `android/`, `package.json` or other app files; another developer is editing them now. Do not commit, push, deploy or touch the phone. Keep `.blend` files and other large working files in `tools/movements/work/` (git-ignored by `tools/movements/.gitignore`, which you create).
- Anything you download (a base mesh, an add-on) must be free to use in an app, and you must name its source and licence in README.md. Prefer building from scratch.

## Done means

All 35 names are in the manifest with a GLB and two stills, the contact sheet exists, ACCURACY.md covers every exercise, and your final message lists file sizes, anything you could not get right, and how long a rebuild takes.
