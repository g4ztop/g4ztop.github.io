# Building the homepage field

Run `npm ci`, then `npm run build:flowers` from the repository root with a recent Node.js release (22.18+ or 24+) and the WebP command line tool `cwebp` installed. Commit the generated renderer, worker and content-addressed files with their source changes. Hosting serves the committed files directly. Changes to the portfolio text alone need no field build.

The source manifest in `media/flower-field/assets/optimized` points to the existing Blender exports. The packer stores a single 12-byte quantized position and normal for each identical pair, followed by a table of 6-byte point IDs and UVs. The index data is unchanged. Both the worker and its fallback restore the original split vertices before uploading to WebGL. The build decodes both versions of every mesh and compares their typed buffers. It also checks for open edges, collapsed UV triangles, missing borders and overlaps across every mesh sharing an atlas.

The build uses the lossless rebaked PNGs under `assets/lod-rebake` for the two browser-native WebP sets. Keep the 512 × 512 PNGs, their JPEG fallbacks, and the UV-matched mesh exports together. Regenerate all three when changing an unwrap. Each specimen has a separate 1024 × 1024 JPEG for the closest mesh. The build updates the WebP references in the source manifest for unbundled studies, then embeds the packed mesh references and motion settings in the renderer. Keep previous hashed assets available for visitors with a cached bundle. Run the build after changing any scene modules, presets, input meshes or textures.

## Verification

- Run `npm run test:flowers` with Chrome installed. Set `CHROME_PATH` if Chrome is outside its standard macOS location. Requests use local files and the production content security policy.
- The check covers desktop and phone startup, playback, a reduced-motion visit, Save-Data, a failed worker, a failed WebP request and unavailable WebGL. It limits the first automatic load to 22 requests and 1.9 MB of uncompressed source files. A manual High setting is deliberately outside this budget.
- Use `?quality=high`, `?quality=balanced` or `?quality=low` to inspect a fixed tier. Use `?ui=1` for the editor. Compare the first frame and moving field at both portrait and landscape aspect ratios, then try pause, pointer attraction, resize and a background tab.
- The two first-frame stills come from paused, time-zero renders of the actual field with the page overlay hidden. The desktop capture is 1600 × 1000 and the portrait capture is 720 × 1440. Encode them with `cwebp -m 6 -q 68 -resize WIDTH 0` at widths of 1200 and 560 respectively. Match the CSS media query to the two HTML preload hints.
- The WOFF2 is a Latin subset of the included Space Grotesk variable font. The original TTF and OFL license stay in the font directory. Regenerate with FontTools and Brotli if the character set changes.
