// Run from repo root with Node, FFmpeg + ffprobe, and sharp on NODE_PATH.
// The published site and the regular site generator use only the prebuilt
// derivatives and media.json. Rebuild here only for new art or edited clips.
const {execFileSync, spawnSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const cardVersion = require('./card-version.cjs');
const {posters} = require('./shots.json');
const cards = Object.fromEntries(require('../../content/projects.json').map(p => [p.slug, p.card]));
const dir = 'media/portfolio';
const index = {};

async function extract(video, seconds) {
  const [stream] = JSON.parse(execFileSync('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0', '-show_entries',
    'stream=width,height,sample_aspect_ratio', '-of', 'json', video,
  ])).streams;
  const [x, y] = (stream.sample_aspect_ratio || '1:1').split(':').map(Number);
  // The three PITSTOP masters are anamorphic. Normalize to square pixels.
  const width = stream.width;
  const height = Math.round(stream.height * (y / x || 1));
  const maxEdge = video.includes('labeled_v2') ? 800 : 1280;
  const ratio = Math.min(1, maxEdge / Math.max(width, height));
  const frame = execFileSync('ffmpeg', [
    '-v', 'error', '-ss', String(seconds), '-i', video, '-an', '-frames:v', '1',
    '-f', 'image2pipe', '-vcodec', 'png', '-',
  ], {maxBuffer: 24 * 1024 * 1024});
  const file = path.parse(video).name.replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
  const poster = dir + '/posters/' + file + '.webp';
  if (Object.values(index).some(item => item.poster === poster)) throw new Error('Duplicate poster path ' + poster);
  await sharp(frame).resize(Math.round(width * ratio), Math.round(height * ratio), {
    fit: 'fill',
  }).webp({quality: 78, effort: 5}).toFile(poster);
  // volumedetect reports digital silence as -91 dB after its 16-bit conversion.
  const volume = spawnSync('ffmpeg', [
    '-nostdin', '-hide_banner', '-i', video, '-vn', '-af', 'volumedetect', '-f', 'null', '-',
  ], {encoding: 'utf8'});
  const peak = volume.stderr.match(/max_volume: ([-.0-9]+) dB/);
  const hasAudio = /Stream #\d+:\d+.*Audio:/.test(volume.stderr);
  if (hasAudio && (!peak || volume.status !== 0)) throw new Error('Audio analysis failed for ' + video);
  index[video] = {poster, width, height, silent: !hasAudio || Number(peak[1]) <= -91};
}

function canvas(width, height, layers) {
  return sharp({create: {width, height, channels: 3, background: '#090909'}})
    .composite(layers);
}

async function templateStrip() {
  const tiles = ['01-astronaut-helmet', '10-donut-clear', '05-mountain-climber', '14-3d-stacking-game'];
  const layers = await Promise.all(tiles.map(async (name, i) => ({
    input: await sharp('media/effect-maker/templates/' + name + '.webp')
      .resize(317, 720, {position: i === 1 || i === 3 ? 'left' : 'centre'}).png().toBuffer(),
    left: i * 321, top: 0,
  })));
  return canvas(1280, 720, layers).png().toBuffer();
}

async function card(slug, source) {
  const input = slug === 'effectmaker' ? await templateStrip()
    : slug === 'pitstop' ? index['media/pitstop-album-promos/video/03-incworks-Analogue-Remote-3-1-optimized.mp4'].poster
    : source.replace('/thumbs/', '/');
  const small = dir + '/cards/' + slug + '-640.webp';
  const large = dir + '/cards/' + slug + '-1280.webp';
  for (const [dest, width] of [[small, 640], [large, 1280]]) {
    if (slug === 'hometopia' && width === 1280) {
      fs.copyFileSync(input, dest);
      continue;
    }
    await sharp(input).resize(width, width * 9 / 16, {
      position: slug === 'ai-art-control' ? 'top' : 'centre',
    }).webp({quality: 80, effort: 5}).toFile(dest);
  }
  const social = large.replace('.webp', '.jpg');
  await sharp(large).jpeg({quality: 88, mozjpeg: true}).toFile(social);
  const art = {small, large, social, width: 1280, height: 720};
  index[source] = {...art, version: cardVersion(art)};
}

async function cover() {
  const images = [
    ['media/ai-art-control/images/02-velvet-dumbo-walk.webp', 0, 0, 480, 630],
    [index[cards.effectmaker].large, 486, 0, 714, 312],
    [cards.moncler, 486, 318, 714, 312],
  ];
  const layers = await Promise.all(images.map(async ([file,left,top,w,h]) =>
    ({input: await sharp(file).resize(w,h, {position: top ? 'top' : 'centre'}).png().toBuffer(),left,top})));
  await canvas(1200, 630, layers).jpeg({quality: 87, mozjpeg: true}).toFile(dir + '/work-social.jpg');
}

(async () => {
  for (const subdir of ['posters', 'cards']) fs.mkdirSync(dir + '/' + subdir, {recursive: true});
  for (const [source, seconds] of Object.entries(posters)) await extract(source, seconds);
  for (const [slug, source] of Object.entries(cards)) await card(slug, source);
  await cover();
  fs.writeFileSync(path.join(__dirname, 'media.json'), JSON.stringify(index, null, 2) + '\n');
})().catch(error => { console.error(error); process.exitCode = 1; });
