#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

function normalizeWhitespace(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function getCardLabel(card) {
  const heading = card.querySelector('h1, h2, h3, h4, h5, h6');
  if (!heading) {
    return '';
  }

  const subtitle = heading.parentElement && Array.from(heading.parentElement.querySelectorAll('p'))
    .map((element) => normalizeWhitespace(element.textContent))
    .find(Boolean);

  return subtitle || normalizeWhitespace(heading.textContent);
}

function getCards(document) {
  const linkedCards = Array.from(document.querySelectorAll('a[data-nominee]'));
  const standaloneCards = Array.from(document.querySelectorAll('h3'))
    .map((heading) => heading.parentElement)
    .filter(Boolean)
    .filter((card) => card.querySelector('p'))
    .filter((card) => !card.closest('a[data-nominee]'));

  return linkedCards.concat(standaloneCards);
}

function extractArtistsFromHtml(html) {
  const dom = new JSDOM(html);
  return getCards(dom.window.document)
    .map(getCardLabel)
    .filter(Boolean);
}

function getInputFiles(args) {
  if (args.length > 0) {
    return args;
  }

  const htmlDir = path.join(process.cwd(), 'ama_structure', 'htmls');
  return fs.readdirSync(htmlDir)
    .filter((name) => name.endsWith('.html'))
    .map((name) => path.join(htmlDir, name));
}

function main() {
  const files = getInputFiles(process.argv.slice(2));
  const seen = new Set();
  const artists = [];
  let cardCount = 0;

  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    const labels = extractArtistsFromHtml(html);
    cardCount += labels.length;

    for (const label of labels) {
      if (seen.has(label)) {
        continue;
      }

      seen.add(label);
      artists.push(label);
    }
  }

  artists.sort((left, right) => left.localeCompare(right));

  console.log(JSON.stringify({
    files: files.length,
    cards: cardCount,
    artists: artists.length,
    list: artists
  }, null, 2));
}

main();
