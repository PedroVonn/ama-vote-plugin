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

  function containsNormalizedName(value, expected) {
    const normalizedValue = normalizeName(value);
    const normalizedExpected = normalizeName(expected);

    return Boolean(
      normalizedValue &&
      normalizedExpected &&
      (' ' + normalizedValue + ' ').includes(' ' + normalizedExpected + ' ')
    );
  }

  function equalsNormalizedName(value, expected) {
    const normalizedValue = normalizeName(value);
    const normalizedExpected = normalizeName(expected);

    return Boolean(normalizedValue && normalizedExpected && normalizedValue === normalizedExpected);
  }

  function nomineeMatchesName(nominee, expected) {
    return [nominee.name, nominee.title].some((value) => containsNormalizedName(value, expected));
  }

  function chooseNominee(nominees, settings, randomFn) {
    if (!Array.isArray(nominees) || nominees.length === 0) {
      return null;
    }

    const pickRandom = typeof randomFn === 'function' ? randomFn : Math.random;

    for (const key of ['favorite', 'backup1', 'backup2']) {
      const configuredName = settings[key];
      const nominee = configuredName && (
        nominees.find((option) => [option.name, option.title].some((value) => equalsNormalizedName(value, configuredName))) ||
        nominees.find((option) => nomineeMatchesName(option, configuredName))
      );
      if (nominee) {
        return nominee;
      }
    }

    const disliked = buildDislikedSet(settings);
    const allowed = nominees.filter(
      (nominee) => !Array.from(disliked).some((name) => nomineeMatchesName(nominee, name))
    );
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
