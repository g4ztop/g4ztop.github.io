// Shared entry points into the original series, independent of row packing.
const items = require('./archive-items.json');
const studies = [
  ['2025-02-09_19-44-16_DF3T9KjyDXF_5', 'Landscapes'],
  ['2024-06-23_17-19-28_C8kPwbOu8cO_4', 'Daisies'],
  ['2024-03-14_10-13-08_C4farfJutCQ_4', 'Lettering'],
];

exports.strip = function strip(inArchive = false) {
  const links = studies.map(([base, label]) => {
    if (!items.some(item => item.base === base)) throw Error('Missing archive study ' + base);
    return `<a href="${inArchive ? '' : '/archive'}#study-${base}"><img src="https://storage.googleapis.com/mitchellcraft-net-media/instagram/${base}.webp" width="420" height="300" loading="lazy" alt="">${label} →</a>`;
  });
  return `<nav class="study-strip" aria-label="Selected personal studies">${links.join('')}</nav>`;
};
