const test = require('node:test');
const assert = require('node:assert/strict');
const utils = require('../shared/utils');

test('normalizeName lowercases and strips punctuation and accents', () => {
  assert.equal(utils.normalizeName('  Béyoncé!  '), 'beyonce');
  assert.equal(utils.normalizeName('A$AP Rocky'), 'a ap rocky');
});

test('chooseNominee uses favorite then backups before fallback', () => {
  const nominees = [
    { name: 'Doechii' },
    { name: 'Taylor Swift' },
    { name: 'Sabrina Carpenter' }
  ];

  assert.equal(
    utils.chooseNominee(nominees, { favorite: 'Taylor Swift' }).name,
    'Taylor Swift'
  );

  assert.equal(
    utils.chooseNominee(nominees, { favorite: 'Missing', backup1: 'Sabrina Carpenter' }).name,
    'Sabrina Carpenter'
  );
});

test('chooseNominee excludes disliked artists from random fallback when possible', () => {
  const nominees = [
    { name: 'Artist A' },
    { name: 'Artist B' },
    { name: 'Artist C' }
  ];

  const pick = utils.chooseNominee(
    nominees,
    { disliked1: 'Artist A', disliked2: 'Artist B' },
    () => 0
  );

  assert.equal(pick.name, 'Artist C');
});

test('parseRemainingVotesText reads remaining vote counts', () => {
  assert.equal(utils.parseRemainingVotesText('60 votes per category | 59 votes remaining'), 59);
  assert.equal(utils.parseRemainingVotesText('59 votes remaining'), 59);
  assert.equal(utils.parseRemainingVotesText('No vote text here'), null);
});
