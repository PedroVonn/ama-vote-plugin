const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

function load(relativePath) {
  return fs.readFileSync(path.join(__dirname, '..', relativePath), 'utf8');
}

async function loadPopup() {
  const sentMessages = [];
  const dom = new JSDOM(load('popup.html'), {
    runScripts: 'outside-only',
    url: 'chrome-extension://ama-vote-helper/popup.html'
  });

  dom.window.__sentMessages = sentMessages;
  dom.window.chrome = {
    storage: {
      sync: {
        get: async () => ({}),
        set: async () => {}
      }
    },
    tabs: {
      query: async () => [{ id: 1 }],
      sendMessage: async (tabId, message) => {
        sentMessages.push(message);
        return { ok: true, runStatus: { status: 'idle' } };
      }
    }
  };

  for (const file of ['shared/constants.js', 'shared/utils.js', 'shared/artists.js', 'popup.js']) {
    dom.window.eval(load(file));
  }

  await new Promise((resolve) => dom.window.setTimeout(resolve, 0));
  return dom;
}

test('popup uses fixed artist suggestions with Taylor Swift priority rules', async () => {
  const dom = await loadPopup();
  const document = dom.window.document;
  const favorite = document.getElementById('favorite');

  favorite.dispatchEvent(new dom.window.FocusEvent('focusin', { bubbles: true }));
  const priorityOptions = Array.from(document.querySelectorAll('#artist-suggestions .suggestion-option'));

  assert.equal(priorityOptions[0].textContent, 'Taylor Swift');
  assert.equal(document.getElementById('nominee-count'), null);

  const disliked = document.getElementById('disliked1');
  disliked.dispatchEvent(new dom.window.FocusEvent('focusin', { bubbles: true }));
  const dislikedOptions = Array.from(document.querySelectorAll('#artist-suggestions .suggestion-option'));

  assert.equal(dislikedOptions.some((option) => option.textContent === 'Taylor Swift'), false);

  dom.window.dispatchEvent(new dom.window.Event('unload'));
  dom.window.close();
});

test('popup asks for a favorite artist before starting automatic voting', async () => {
  const dom = await loadPopup();
  const document = dom.window.document;

  dom.window.__sentMessages.length = 0;
  document.getElementById('start-auto-vote').click();

  assert.equal(document.getElementById('run-feedback').textContent, 'Please choose your favorite artist first.');
  assert.equal(document.getElementById('favorite').getAttribute('aria-invalid'), 'true');
  assert.equal(dom.window.__sentMessages.length, 0);

  dom.window.dispatchEvent(new dom.window.Event('unload'));
  dom.window.close();
});

test('popup suggestions filter by artist initials while typing', async () => {
  const dom = await loadPopup();
  const document = dom.window.document;
  const favorite = document.getElementById('favorite');

  favorite.value = 'ts';
  favorite.dispatchEvent(new dom.window.Event('input', { bubbles: true }));

  const priorityOptions = Array.from(document.querySelectorAll('#artist-suggestions .suggestion-option'));
  assert.equal(priorityOptions[0].textContent, 'Taylor Swift');

  const disliked = document.getElementById('disliked1');
  disliked.value = 'ts';
  disliked.dispatchEvent(new dom.window.Event('input', { bubbles: true }));

  const dislikedOptions = Array.from(document.querySelectorAll('#artist-suggestions .suggestion-option'));
  assert.equal(dislikedOptions.some((option) => option.textContent === 'Taylor Swift'), false);

  dom.window.dispatchEvent(new dom.window.Event('unload'));
  dom.window.close();
});

test('popup suggestions open for an already selected artist', async () => {
  const dom = await loadPopup();
  const document = dom.window.document;
  const favorite = document.getElementById('favorite');

  favorite.value = 'Taylor Swift';
  favorite.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));

  const suggestions = Array.from(document.querySelectorAll('#artist-suggestions .suggestion-option'));
  assert.equal(document.getElementById('artist-suggestions').hidden, false);
  assert.equal(suggestions.length, 146);
  assert.equal(suggestions[0].textContent, 'Taylor Swift');

  dom.window.dispatchEvent(new dom.window.Event('unload'));
  dom.window.close();
});
