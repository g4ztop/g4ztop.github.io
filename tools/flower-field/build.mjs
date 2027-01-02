// Run from the repository root. The original, independently loadable assets
// stay in place for local studies and as a source for future rebuilds.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {build} from 'esbuild';
import {packMesh} from './pack.mjs';
import {decodeRequest} from '../../media/flower-field/codec.js';

const field = 'media/flower-field';
const assets = field + '/assets';
const base = assets + '/optimized';
const read = file => JSON.parse(fs.readFileSync(file));
const manifest = read(base + '/manifest.json');
function emit(name, ext, data) {
  const hash = createHash('sha256').update(data).digest('hex').slice(0,12);
  const url = 'data/' + name + '.' + hash + '.' + ext;
  fs.writeFileSync(base + '/' + url, data);
  return {url, bytes:data.length};
}
let saved = 0;
for (const [lod, level] of manifest.lods.entries()) {
  const original = fs.readFileSync(base + '/' + level.url);
  const packed = await packMesh(level, original);
  const before = await decodeRequest({bytes:original, models:level.models});
  const after = await decodeRequest(packed);
  assert.deepEqual(after, before, 'Decoded flower attributes changed at LOD ' + lod);
  saved += original.length - packed.bytes.length;
  manifest.lods[lod] = {...level, ...emit('field-' + lod, 'meshbin', packed.bytes), models:packed.models};
}
console.log('Validated all 32 meshes. Saved', saved, 'bytes across four levels.');

// Native decoding keeps the Basis runtime out of the startup path. Preserve
// the rebaked UV layout and use the existing published JPEGs as fallbacks.
for (const tier of ['balanced','low']) {
  const resize = tier === 'low' ? ['-resize','256','128'] : [];
  manifest.lodTextures[tier] = manifest.lodTextures[tier].map((entry,i) => {
    const webp = execFileSync('cwebp', ['-quiet','-m','6','-q','90','-sharp_yuv',...resize,
      assets + '/lod-rebake/flower-' + i + '.png','-o','-']);
    return {...entry, ...emit('field-' + tier + '-' + i,'webp',webp)};
  });
}
// Several specimens may come from the same original texture.
const originals = new Map();
for (const entry of manifest.textures.high) {
  const hash = createHash('sha256').update(fs.readFileSync(base + '/' + entry.url)).digest('hex');
  if (originals.has(hash)) entry.url = originals.get(hash);
  else originals.set(hash, entry.url);
}
const motion = read(assets + '/motion.json');
const licenses = ['LICENSE','meshoptimizer-LICENSE.md'].map(name =>
  fs.readFileSync(field + '/vendor/' + name,'utf8').trim()).join('\n\n');
const bundle = {
  banner:{js:'/*!\n' + licenses + '\n*/'},
  format:'esm', bundle:true, minify:true, target:'es2020', legalComments:'inline',
  // Escape multiline GLSL strings without editing shader source whitespace.
  supported:{'template-literal':false}
};
await build({...bundle, entryPoints:[field + '/asset-worker.js'], outfile:field + '/asset-worker.min.js'});
await build({...bundle, entryPoints:[field + '/engine.js'], outfile:field + '/renderer.min.js',
  external:['./hud.js','./profiler.js','./scene-settings.js','./controls.js','./vendor/addons/loaders/KTX2Loader.js'],
  define:{FIELD_DATA:JSON.stringify({manifest,motion}), FIELD_WORKER:JSON.stringify('./asset-worker.min.js')}});
