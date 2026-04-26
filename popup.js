(function amaVoteHelperPopup(globalScope) {
  const api = globalScope.AMAVoteHelper;

  if (!api || typeof chrome === 'undefined') {
    return;
  }

  const {
    MESSAGE_TYPES,
    DEFAULT_SETTINGS,
    STORAGE_KEYS,
    RUN_STATUSES,
    ARTISTS,
    mergeSettings,
    normalizeName
  } = api;

  const TAYLOR_SWIFT = 'Taylor Swift';
  const PRIORITY_ARTISTS = [TAYLOR_SWIFT].concat(ARTISTS.filter((artist) => artist !== TAYLOR_SWIFT));
  const DISLIKED_ARTISTS = ARTISTS.filter((artist) => artist !== TAYLOR_SWIFT);

  const elements = {
    form: document.getElementById('settings-form'),
    suggestions: document.getElementById('artist-suggestions'),
    startButton: document.getElementById('start-auto-vote'),
    actionTitle: document.getElementById('action-title'),
    actionSubtitle: document.getElementById('action-subtitle'),
    runFeedback: document.getElementById('run-feedback')
  };

  let saveTimer = null;
  let statusPollTimer = null;
  let activeSuggestionInput = null;

  function getFieldValues() {
    const formData = new FormData(elements.form);
    const values = {};

    for (const key of STORAGE_KEYS) {
      values[key] = String(formData.get(key) || '').trim();
    }

    return values;
  }

  function applyFieldValues(settings) {
    for (const key of STORAGE_KEYS) {
      const input = elements.form.elements.namedItem(key);
      if (input) {
        input.value = settings[key] || '';
      }
    }
  }

  function storageGet() {
    return chrome.storage.sync.get(STORAGE_KEYS);
  }

  function storageSet(values) {
    return chrome.storage.sync.set(values);
  }

  async function getActiveTab() {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    return tabs[0] || null;
  }

  async function sendToActiveTab(message) {
    const tab = await getActiveTab();

    if (!tab || !tab.id) {
      throw new Error('No active tab is available.');
    }

    return chrome.tabs.sendMessage(tab.id, message);
  }

  function getFieldArtistList(input) {
    return input && input.name && input.name.startsWith('disliked') ? DISLIKED_ARTISTS : PRIORITY_ARTISTS;
  }

  function getInitials(value) {
    return normalizeName(value)
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('');
  }

  function getSuggestedArtists(input) {
    const artists = getFieldArtistList(input);
    const query = normalizeName(input && input.value);
    const hasExactMatch = artists.some((artist) => normalizeName(artist) === query);

    if (!query || hasExactMatch) {
      return artists;
    }

    return artists.filter((artist) => {
      const normalizedArtist = normalizeName(artist);
      return normalizedArtist.startsWith(query) || getInitials(artist).startsWith(query);
    });
  }

  function hideSuggestions() {
    activeSuggestionInput = null;
    elements.suggestions.hidden = true;
    elements.suggestions.replaceChildren();
  }

  function chooseSuggestion(input, artist) {
    input.value = artist;
    input.removeAttribute('aria-invalid');
    elements.runFeedback.textContent = '';
    scheduleSave();
    hideSuggestions();
  }

  function renderArtistOptions(input, artists) {
    elements.suggestions.replaceChildren();

    for (const artist of artists) {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'suggestion-option';
      option.textContent = artist;
      option.addEventListener('mousedown', (event) => {
        event.preventDefault();
        chooseSuggestion(input, artist);
      });
      elements.suggestions.appendChild(option);
    }
  }

  function showSuggestions(input) {
    const artists = getSuggestedArtists(input);
    if (artists.length === 0) {
      hideSuggestions();
      return;
    }

    activeSuggestionInput = input;
    input.closest('.field').appendChild(elements.suggestions);
    renderArtistOptions(input, artists);
    elements.suggestions.hidden = false;
  }

  function renderStatus(runStatus, fallbackMessage) {
    const status = runStatus || { status: RUN_STATUSES.IDLE };
    const copyMap = {
      [RUN_STATUSES.IDLE]: ['DO ALL THE VOTINGS AT ONCE', 'Click to run'],
      [RUN_STATUSES.RUNNING]: ['Voting now...', 'Following your picks'],
      [RUN_STATUSES.STOPPED]: ['DO ALL THE VOTINGS AT ONCE', 'Click to run'],
      [RUN_STATUSES.ERROR]: ['Try again', 'Something needs attention'],
      [RUN_STATUSES.COMPLETE]: ['Done', 'Your votes are finished']
    };
    const copy = copyMap[status.status] || copyMap[RUN_STATUSES.IDLE];

    elements.actionTitle.textContent = copy[0];
    elements.actionSubtitle.textContent = copy[1];
    elements.startButton.classList.toggle('is-running', status.status === RUN_STATUSES.RUNNING);
    elements.startButton.disabled = status.status === RUN_STATUSES.RUNNING;

    const metaParts = [];
    if (status.currentCategory) {
      metaParts.push('Now on ' + status.currentCategory);
    }
    if (status.chosenNominee) {
      metaParts.push('Picking ' + status.chosenNominee);
    }
    if (status.lastError) {
      metaParts.push(status.lastError);
    }

    elements.runFeedback.textContent = metaParts.join(' | ') || fallbackMessage || '';
  }

  async function syncRunStatus() {
    try {
      const response = await sendToActiveTab({ type: MESSAGE_TYPES.GET_RUN_STATUS });
      renderStatus(response && response.ok ? response.runStatus : null);
    } catch (error) {
      renderStatus(null);
    }
  }

  async function saveSettingsNow() {
    await storageSet(getFieldValues());
  }

  function scheduleSave() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      saveSettingsNow().catch((error) => {
        renderStatus(null, error.message);
      });
    }, 120);
  }

  async function startAutoVote() {
    const settings = mergeSettings(getFieldValues());

    if (!settings.favorite) {
      const favoriteInput = elements.form.elements.namedItem('favorite');
      favoriteInput.setAttribute('aria-invalid', 'true');
      elements.runFeedback.textContent = 'Please choose your favorite artist first.';
      favoriteInput.focus();
      return;
    }

    await storageSet(settings);
    const response = await sendToActiveTab({
      type: MESSAGE_TYPES.START_AUTO_VOTE,
      settings
    });

    if (!response || !response.ok) {
      throw new Error(response && response.error ? response.error : 'Could not start auto voting.');
    }

    renderStatus(response.runStatus);
  }

  function getFriendlyStartError(error) {
    const message = error instanceof Error ? error.message : String(error || '');
    if (
      message.includes('No active tab') ||
      message.includes('Receiving end does not exist') ||
      message.includes('AMA voting controls')
    ) {
      return 'Open the AMA voting page first.';
    }

    return message || 'Something needs attention.';
  }

  async function init() {
    const stored = mergeSettings(await storageGet());
    applyFieldValues(stored);

    elements.form.addEventListener('input', scheduleSave);
    elements.form.addEventListener('input', (event) => {
      if (event.target && event.target.matches('input[name]')) {
        event.target.removeAttribute('aria-invalid');
        if (event.target.name === 'favorite' && event.target.value.trim()) {
          elements.runFeedback.textContent = '';
        }
        showSuggestions(event.target);
      }
    });
    elements.form.addEventListener('focusin', (event) => {
      if (event.target && event.target.matches('input[name]')) {
        showSuggestions(event.target);
      }
    });
    elements.form.addEventListener('click', (event) => {
      if (event.target && event.target.matches('input[name]')) {
        showSuggestions(event.target);
      }
    });
    elements.form.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        hideSuggestions();
      }
      if (event.key === 'Enter' && activeSuggestionInput) {
        const firstOption = elements.suggestions.querySelector('.suggestion-option');
        if (firstOption) {
          event.preventDefault();
          chooseSuggestion(activeSuggestionInput, firstOption.textContent);
        }
      }
    });
    document.addEventListener('mousedown', (event) => {
      if (
        activeSuggestionInput &&
        event.target !== activeSuggestionInput &&
        !elements.suggestions.contains(event.target)
      ) {
        hideSuggestions();
      }
    });

    elements.startButton.addEventListener('click', () => {
      startAutoVote().catch((error) => {
        renderStatus({
          status: RUN_STATUSES.ERROR,
          lastError: getFriendlyStartError(error)
        });
      });
    });

    await syncRunStatus();
    statusPollTimer = window.setInterval(syncRunStatus, 1200);
  }

  init().catch((error) => {
    renderStatus(null, error.message);
  });

  window.addEventListener('unload', () => {
    window.clearTimeout(saveTimer);
    window.clearInterval(statusPollTimer);
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
