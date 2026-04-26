const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const domHelpers = require('../shared/dom');

function loadFixture(relativePath) {
  return fs.readFileSync(path.join(__dirname, '..', relativePath), 'utf8');
}

test('getNomineeOptions extracts names and slugs from nominee cards', () => {
  const html = loadFixture('ama_structure/htmls/next_category_container.html');
  const dom = new JSDOM(html);
  const nominees = domHelpers.getNomineeOptions(dom.window.document);

  assert.equal(nominees.length, 6);
  assert.equal(nominees[0].slug, 'alex-warren');
  assert.equal(nominees[0].name, 'Alex Warren');
});

test('getNomineeOptions uses card subtitle as the artist name when present', () => {
  const html = [
    '<a data-nominee="the-life-of-a-showgirl" href="/album/the-life-of-a-showgirl">',
    loadFixture('ama_structure/htmls/card_with_a_subtitle.html'),
    '</a>'
  ].join('');
  const dom = new JSDOM(html);
  const nominees = domHelpers.getNomineeOptions(dom.window.document);

  assert.equal(nominees.length, 1);
  assert.equal(nominees[0].name, 'Taylor Swift');
  assert.equal(nominees[0].title.includes('Life of a Showgirl'), true);
});

test('getRemainingVotes parses category remaining votes from DOM fixtures', () => {
  const html = loadFixture('ama_structure/htmls/next_category_container.html');
  const dom = new JSDOM(html);

  assert.equal(domHelpers.getRemainingVotes(dom.window.document), 59);
});

test('isCategoryComplete detects finished accordion buttons', () => {
  const finishedHtml = loadFixture('ama_structure/htmls/finished_accordion_button_with_a_check.html');
  const unfinishedHtml = '<button type="button" data-index="1" aria-expanded="false" aria-controls="accordion-panel-b"><h2>New Artist of the Year</h2><div><svg viewBox="0 0 16 16"></svg></div></button>';
  const dom = new JSDOM(finishedHtml + unfinishedHtml);
  const buttons = domHelpers.getAccordionButtons(dom.window.document);

  assert.equal(domHelpers.isCategoryComplete(buttons[0]), true);
  assert.equal(domHelpers.isCategoryComplete(buttons[1]), false);
});

test('findOpenNomineePanel finds the active vote panel and its controls', () => {
  const html = loadFixture('ama_structure/htmls/nominee_vote_panel.html');
  const dom = new JSDOM(html);
  const panel = domHelpers.findOpenNomineePanel(dom.window.document);

  assert.ok(panel);
  assert.equal(domHelpers.getNomineePanelHeading(panel), 'Taylor Swift');
  assert.equal(domHelpers.getRemainingVotes(panel), 60);
  assert.ok(domHelpers.getPlusButton(panel));
  assert.ok(domHelpers.getVoteButton(panel));
});

test('accordion helpers find the expanded category and panel', () => {
  const html = [
    '<div>',
    '<button type="button" data-index="0" aria-expanded="false" aria-controls="accordion-panel-a"><h2>Artist of the Year</h2></button>',
    '<div id="accordion-panel-a"><p>0 votes remaining</p></div>',
    '<button type="button" data-index="1" aria-expanded="true" aria-controls="accordion-panel-:r1t:"><h2>New Artist of the Year</h2></button>',
    loadFixture('ama_structure/htmls/next_category_container.html'),
    '</div>'
  ].join('');
  const dom = new JSDOM(html);
  const expanded = domHelpers.getExpandedAccordionButton(dom.window.document);

  assert.ok(expanded);
  assert.equal(domHelpers.getCategoryLabel(expanded), 'New Artist of the Year');
  assert.equal(domHelpers.getPanelForButton(expanded).id, 'accordion-panel-:r1t:');
});
