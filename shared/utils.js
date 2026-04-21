(function attachUtils(globalScope) {
  const constants = globalScope.AMAVoteHelper || require('./constants');

  function normalizeWhitespace(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function normalizeName(value) {
    return normalizeWhitespace(value)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function parseRemainingVotesText(text) {
    const normalized = normalizeWhitespace(text);
    const match = normalized.match(/(\d+)\s+votes?\s+remaining/i);
    return match ? Number(match[1]) : null;
  }

  function buildDislikedSet(settings) {
    return new Set(
      ['disliked1', 'disliked2', 'disliked3']
        .map((key) => normalizeName(settings[key]))
        .filter(Boolean)
    );
  }

  function chooseNominee(nominees, settings, randomFn) {
    if (!Array.isArray(nominees) || nominees.length === 0) {
      return null;
    }

    const pickRandom = typeof randomFn === 'function' ? randomFn : Math.random;
    const byName = new Map();

    for (const nominee of nominees) {
      const normalized = normalizeName(nominee.name);
      if (normalized && !byName.has(normalized)) {
        byName.set(normalized, nominee);
      }
    }

    for (const key of ['favorite', 'backup1', 'backup2']) {
      const normalized = normalizeName(settings[key]);
      if (normalized && byName.has(normalized)) {
        return byName.get(normalized);
      }
    }

    const disliked = buildDislikedSet(settings);
    const allowed = nominees.filter((nominee) => !disliked.has(normalizeName(nominee.name)));
    const pool = allowed.length > 0 ? allowed : nominees;
    const index = Math.min(pool.length - 1, Math.floor(pickRandom() * pool.length));

    return pool[index] || null;
  }

  function mergeSettings(rawSettings) {
    return Object.assign({}, constants.DEFAULT_SETTINGS, rawSettings || {});
  }

  function uniqueStrings(values) {
    const seen = new Set();
    const result = [];

    for (const value of values || []) {
      const normalized = normalizeName(value);
      if (!normalized || seen.has(normalized)) {
        continue;
      }

      seen.add(normalized);
      result.push(normalizeWhitespace(value));
    }

    return result.sort((left, right) => left.localeCompare(right));
  }

  const api = {
    normalizeWhitespace,
    normalizeName,
    parseRemainingVotesText,
    chooseNominee,
    mergeSettings,
    uniqueStrings
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
    return;
  }

  globalScope.AMAVoteHelper = Object.assign(globalScope.AMAVoteHelper || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : window);
