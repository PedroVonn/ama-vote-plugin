(function amaVoteHelperPopup(globalScope) {
  const api = globalScope.AMAVoteHelper;

  if (!api || typeof chrome === 'undefined') {
    return;
  }

  const { MESSAGE_TYPES, DEFAULT_SETTINGS, STORAGE_KEYS, RUN_STATUSES, mergeSettings } = api;

  const elements = {
    form: document.getElementById('settings-form'),
    datalist: document.getElementById('page-nominees'),
    refreshNominees: document.getElementById('refresh-nominees'),
    startButton: document.getElementById('start-auto-vote'),
    stopButton: document.getElementById('stop-auto-vote'),
    nomineeCount: document.getElementById('nominee-count'),
    statusTitle: document.getElementById('status-title'),
    statusMeta: document.getElementById('status-meta')
  };

  let saveTimer = null;
  let statusPollTimer = null;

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

  function renderNominees(nominees) {
    elements.datalist.replaceChildren();

    for (const nominee of nominees) {
      const option = document.createElement('option');
      option.value = nominee;
      elements.datalist.appendChild(option);
    }

    elements.nomineeCount.textContent = nominees.length
      ? nominees.length + ' nominee suggestion' + (nominees.length === 1 ? '' : 's') + ' loaded from the current page.'
      : 'No nominee suggestions are available from the current page yet.';
  }

  function renderStatus(runStatus, fallbackMessage) {
    const status = runStatus || { status: RUN_STATUSES.IDLE };
    const labelMap = {
      [RUN_STATUSES.IDLE]: 'Idle',
      [RUN_STATUSES.RUNNING]: 'Auto voting in progress',
      [RUN_STATUSES.STOPPED]: 'Auto voting stopped',
      [RUN_STATUSES.ERROR]: 'Auto voting failed',
      [RUN_STATUSES.COMPLETE]: 'Auto voting complete'
    };

    elements.statusTitle.textContent = labelMap[status.status] || 'Idle';

    const metaParts = [];
    if (status.currentCategory) {
      metaParts.push('Category: ' + status.currentCategory);
    }
    if (status.chosenNominee) {
      metaParts.push('Nominee: ' + status.chosenNominee);
    }
    if (status.lastError) {
      metaParts.push(status.lastError);
    }

    elements.statusMeta.textContent = metaParts.join(' | ') || fallbackMessage || 'Ready when the AMA voting page is open.';
  }

  async function syncNominees() {
    try {
      const response = await sendToActiveTab({ type: MESSAGE_TYPES.GET_PAGE_NOMINEES });
      renderNominees(response && response.ok ? response.nominees || [] : []);
    } catch (error) {
      renderNominees([]);
      renderStatus(null, 'Open the AMA voting page in the active tab to load nominees.');
    }
  }

  async function syncRunStatus() {
    try {
      const response = await sendToActiveTab({ type: MESSAGE_TYPES.GET_RUN_STATUS });
      renderStatus(response && response.ok ? response.runStatus : null);
    } catch (error) {
      renderStatus(null, 'Open the AMA voting page in the active tab to begin.');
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

  async function stopAutoVote() {
    const response = await sendToActiveTab({ type: MESSAGE_TYPES.STOP_AUTO_VOTE });
    renderStatus(response && response.ok ? response.runStatus : null, 'Stop request sent.');
  }

  async function init() {
    const stored = mergeSettings(await storageGet());
    applyFieldValues(stored);

    elements.form.addEventListener('input', scheduleSave);
    elements.refreshNominees.addEventListener('click', () => {
      syncNominees().catch((error) => {
        renderStatus(null, error.message);
      });
    });

    elements.startButton.addEventListener('click', () => {
      startAutoVote().catch((error) => {
        renderStatus(null, error.message);
      });
    });

    elements.stopButton.addEventListener('click', () => {
      stopAutoVote().catch((error) => {
        renderStatus(null, error.message);
      });
    });

    await Promise.all([syncNominees(), syncRunStatus()]);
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
