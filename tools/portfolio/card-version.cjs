// Keep each project's two display sizes and its sharing preview in sync.
const crypto = require('node:crypto');
const fs = require('node:fs');

module.exports = function cardVersion({small, large, social}) {
  const hash = crypto.createHash('sha256');
  for (const file of [small, large, social]) hash.update(fs.readFileSync(file));
  return hash.digest('hex').slice(0, 12);
};
