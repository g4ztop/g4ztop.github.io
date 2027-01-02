// Run from the repository root. The original, independently loadable assets
// stay in place for local studies and as a source for future rebuilds.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {build} from 'esbuild';
import {validateFlowers} from './validate.mjs';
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
const packedLevels = [];
const decoded = [];
let saved = 0;
for (const [lod, level] of manifest.lods.entries()) {
  const original = fs.readFileSync(base + '/' + level.url);
  const packed = await packMesh(level, original);
  const before = await decodeRequest({bytes:original, models:level.models});
  const after = await decodeRequest(packed);
  assert.deepEqual(after, before, 'Decoded flower attributes changed at LOD ' + lod);
  saved += original.length - packed.bytes.length;
  decoded.push({bytes: packed.bytes, models: packed.models.map((m,i)=>({...m, ...after.models[i]}))});
  packedLevels[lod] = {...level, ...emit('field-' + lod, 'meshbin', packed.bytes), models:packed.models};
}
validateFlowers(decoded);
console.log('Validated all 32 meshes and UV layouts. Saved', saved, 'bytes across four levels.');

// Native decoding keeps the Basis runtime out of the startup path. Preserve
// the square rebaked UV layout and use matching JPEGs as fallbacks.
for (const tier of ['balanced','low']) {
  const size = tier === 'low' ? 256 : 512;
  const resize = size===256 ? ['-resize','256','256'] : [];
  manifest.lodTextures[tier] = manifest.lodTextures.high.map((_,i) => {
    const webp = execFileSync('cwebp', ['-quiet','-m','6','-q',tier==='low'?'86':'82','-sharp_yuv',...resize,
      assets + '/lod-rebake/flower-' + i + '.png','-o','-']);
    return {...emit('field-' + tier + '-' + i,'webp',webp), width:size, height:size};
  });
}
// Several specimens may come from the same original texture.
const originals = new Map();
for (const entry of manifest.textures.high) {
  const hash = createHash('sha256').update(fs.readFileSync(base + '/' + entry.url)).digest('hex');
  if (originals.has(hash)) entry.url = originals.get(hash);
  else originals.set(hash, entry.url);
}
// Unbundled studies still read the meshopt streams. Keep their maps in sync.
fs.writeFileSync(base + '/manifest.json', JSON.stringify(manifest));
manifest.lods = packedLevels;
const total = entries => entries.reduce((sum,entry)=>sum+entry.bytes,0);
const tiers = {};
for (const tier of ['low','balanced','high']) {
  const close = tier==='high';
  tiers[tier] = {
    textureBytes: total(manifest.lodTextures[tier]) + (close ? total(manifest.textures.high) : 0),
    geometryBytes: total(manifest.lods.slice(close ? 0 : 1)),
    environmentBytes: manifest.environment.bytes
  };
}
fs.writeFileSync(base + '/build-report.json', JSON.stringify({tiers},null,2)+'\n');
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
