const test = require('node:test');
const assert = require('node:assert/strict');
const artists = require('../shared/artists');
const extracted = require('../scripts/artists.json');

test('fixed artist list matches the browser-extracted list', () => {
  assert.deepEqual(artists.ARTISTS, extracted.list);
});

test('fixed artist list includes Taylor Swift exactly once', () => {
  assert.equal(artists.ARTISTS.filter((artist) => artist === 'Taylor Swift').length, 1);
});
