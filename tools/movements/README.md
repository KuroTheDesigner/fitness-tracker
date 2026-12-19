# Volte movement assets

Run from the repository root on Windows with Blender 5.3 on PATH.

```powershell
blender -b -P tools/movements/build.py
```

With the supplied installation, the equivalent command and a separate round-trip test are

```powershell
$blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
& $blender -b --python-exit-code 1 -P tools/movements/build.py
& $blender -b --python-exit-code 1 -P tools/movements/verify.py
```

The full build takes about six minutes on the build machine using Cycles on the CPU. It reads the exercise table in BRIEF.md in order. The row numbers in poses.py and the list of views in build.py depend on that order. Keep both in sync when changing the brief. For a targeted rebuild after the first complete run, set the environment variable `ONLY` to a comma-separated list of row numbers, for example `11,12`. Clear it before a full build. Row 22 uses row 21.

## Files and playback

- `athlete.py` creates the ring profiles and muscle surfaces. `poses.py` solves joint positions, builds equipment and constrains weights to the grips. `build.py` creates Blender mesh objects, lights and a camera. Cycles renders both endpoints with a shared view. `sheet.py` reads the exported WebPs, checks resolution and transparency, then lays them out with Windows PowerShell, System.Drawing and Segoe UI.
- `export.py` writes a single skinned mesh with a common set of named joints, including equipment joints. Each anatomical section has a rigid weight of one on its joint. Positions are in model space, so the joints share a root. The export uses inverse bind matrices to recover each section's local coordinates. Unused equipment joints stay at rest.
- Enable **EXT_meshopt_compression** in the viewer. The GLBs require a meshopt decoder. No separate texture or animation files are needed. Loop the single clip `rep` from 0 to 2.4 seconds. A cosine ease drives 49 sampled poses, including the finish at 1.2 seconds and the repeated start at 2.4 seconds.
- Load `public/movements/manifest.json` relative to the app's public root. Paths already include `movements/`. Coordinates use metres, +Y up and +Z forward. The stage origin is on the floor. Use the supplied target for orbiting. For a square viewport set a **35° vertical perspective field of view**. Convert azimuth a and elevation e to radians and position the camera at `target + distance * [sin(a)*cos(e), sin(e), cos(a)*cos(e)]` with Y up. Aim at target. The stills use studio lighting. Provide lights in the viewer too.
- The overview is [contact-sheet.png](contact-sheet.png). [ACCURACY.md](ACCURACY.md) describes the endpoints and review limits. Intermediate files, including measured angles, go in the ignored `work/` directory.

## Verification

The build logs elbow and knee angles in right/left order and flags limb length deviations above 5.5%. The separate test reopens the compressed files with Blender's glTF importer. It checks the manifest, duplicate mapping, size limits, primary material, common joint list and clip duration. It compares the evaluated mesh bounds with the modeled bounds at 0, 0.6, 1.2, 1.8 and 2.4 seconds and checks that the moving vertices return to their starting positions. These checks do not evaluate exercise technique or Android playback.

## Provenance

The geometry, rig, animation, lighting and materials were authored procedurally here. No base mesh, texture, add-on or other third-party asset was downloaded. The build calls the meshoptimizer bridge bundled with Blender 5.3 for Windows. [meshoptimizer](https://github.com/zeux/meshoptimizer) is MIT licensed. The Blender installation and its libraries are build tools and are not copied into the app.

