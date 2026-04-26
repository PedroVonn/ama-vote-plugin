/* Paste this whole file into the browser console on the AMA voting page. */
(async function extractAmaArtistList() {
  function sleep(milliseconds) {
    return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
  }

  function normalizeWhitespace(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function getCategoryLabel(button) {
    const heading = button.querySelector('h1, h2, h3, h4, h5, h6');
    return normalizeWhitespace((heading || button).textContent);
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

  function getPanelForButton(button) {
    const panelId = button.getAttribute('aria-controls');
    return panelId ? document.getElementById(panelId) : null;
  }

  async function waitForPanelCards(button) {
    const startedAt = Date.now();

    while (Date.now() - startedAt < 5000) {
      const panel = getPanelForButton(button);
      const cards = panel ? Array.from(panel.querySelectorAll('a[data-nominee]')) : [];
      if (cards.length > 0) {
        return cards;
      }

      await sleep(50);
    }

    throw new Error('No nominee cards loaded for category: ' + getCategoryLabel(button));
  }

  const buttons = Array.from(document.querySelectorAll('button[aria-controls][data-index]'));
  if (buttons.length === 0) {
    throw new Error('No AMA category accordion buttons found.');
  }

  const byCategory = [];
  const seen = new Set();
  const list = [];

  for (let index = 0; index < buttons.length; index += 1) {
    const liveButtons = Array.from(document.querySelectorAll('button[aria-controls][data-index]'));
    const button = liveButtons[index];
    const category = getCategoryLabel(button);

    if (button.getAttribute('aria-expanded') !== 'true') {
      button.click();
    }

    const cards = await waitForPanelCards(button);
    const artists = cards.map(getCardLabel).filter(Boolean);

    for (const artist of artists) {
      if (!seen.has(artist)) {
        seen.add(artist);
        list.push(artist);
      }
    }

    byCategory.push({ category, cards: cards.length, artists });
  }

  list.sort((left, right) => left.localeCompare(right));

  const result = {
    categories: byCategory.length,
    cards: byCategory.reduce((total, category) => total + category.cards, 0),
    artists: list.length,
    list,
    byCategory
  };

  console.log(JSON.stringify(result, null, 2));
  return result;
})();
