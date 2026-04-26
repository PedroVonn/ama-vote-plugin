(function amaVoteHelperContent(globalScope) {
  const api = globalScope.AMAVoteHelper;

  if (!api || typeof chrome === 'undefined' || !chrome.runtime) {
    return;
  }

  const {
    MESSAGE_TYPES,
    RUN_STATUSES,
    DEFAULT_SETTINGS,
    mergeSettings,
    chooseNominee,
    getAccordionButtons,
    getPanelForButton,
    getCategoryLabel,
    isCategoryComplete,
    getRemainingVotes,
    getNomineeOptions,
    getPlusButton,
    getVoteButton,
    getNomineePanelHeading,
    findOpenNomineePanel
  } = api;

  const runtimeState = {
    status: RUN_STATUSES.IDLE,
    currentCategory: '',
    chosenNominee: '',
    lastError: ''
  };

  const AUTO_VOTE_MAX_FAILURES = 3;
  const AUTO_VOTE_RETRY_DELAY_MS = 5000;

  const automationState = {
    stopRequested: false,
    buttonRefreshTimer: null,
    observer: null
  };

  function isTargetPage() {
    return Boolean(document.querySelector('button[aria-controls][data-index]'));
  }

  function wait(milliseconds) {
    return new Promise((resolve) => {
      window.setTimeout(resolve, milliseconds);
    });
  }

  async function waitFor(check, timeoutMs, intervalMs, failureMessage) {
    const startedAt = Date.now();

    while (Date.now() - startedAt < timeoutMs) {
      const result = check();
      if (result) {
        return result;
      }

      await wait(intervalMs);
    }

    throw new Error(failureMessage || 'Timed out while waiting for the AMA page to update.');
  }

  function getRunStatus() {
    return Object.assign({}, runtimeState);
  }

  function getErrorMessage(error) {
    return error instanceof Error ? error.message : String(error || 'Unknown error');
  }

  function logDetailedError(message, error) {
    if (typeof console !== 'undefined' && console.error) {
      console.error('[AMA Vote Helper] ' + message, error && error.stack ? error.stack : error);
    }
  }

  function updateState(patch) {
    Object.assign(runtimeState, patch);
    renderHud();
  }

  function stopWithError(error) {
    logDetailedError('Auto voting failed.', error);
    updateState({
      status: RUN_STATUSES.ERROR,
      lastError: getErrorMessage(error)
    });
    automationState.stopRequested = false;
  }

  async function waitBeforeRetry(milliseconds) {
    const retryAt = Date.now() + milliseconds;

    while (Date.now() < retryAt) {
      if (automationState.stopRequested) {
        return false;
      }

      await wait(Math.min(250, retryAt - Date.now()));
    }

    return !automationState.stopRequested;
  }

  function getHud() {
    let hud = document.querySelector('.ama-vote-helper-hud');

    if (hud) {
      return hud;
    }

    hud = document.createElement('aside');
    hud.className = 'ama-vote-helper-hud';
    hud.hidden = true;
    hud.innerHTML = [
      '<p class="ama-vote-helper-hud-title">AMA Vote Helper</p>',
      '<p class="ama-vote-helper-hud-status"></p>',
      '<p class="ama-vote-helper-hud-meta"></p>',
      '<div class="ama-vote-helper-hud-actions">',
      '<button type="button" class="ama-vote-helper-hud-stop">Stop</button>',
      '<button type="button" class="ama-vote-helper-hud-dismiss">Hide</button>',
      '</div>'
    ].join('');

    hud.querySelector('.ama-vote-helper-hud-stop').addEventListener('click', () => {
      automationState.stopRequested = true;
      updateState({
        status: RUN_STATUSES.STOPPED,
        lastError: 'Stopped.'
      });
    });

    hud.querySelector('.ama-vote-helper-hud-dismiss').addEventListener('click', () => {
      hud.hidden = true;
    });

    document.documentElement.appendChild(hud);
    return hud;
  }

  function renderHud() {
    const hud = getHud();
    const statusLabel = hud.querySelector('.ama-vote-helper-hud-status');
    const meta = hud.querySelector('.ama-vote-helper-hud-meta');
    const stopButton = hud.querySelector('.ama-vote-helper-hud-stop');

    if (runtimeState.status === RUN_STATUSES.IDLE) {
      hud.hidden = true;
      return;
    }

    hud.hidden = false;
    stopButton.hidden = runtimeState.status !== RUN_STATUSES.RUNNING;

    const labelMap = {
      [RUN_STATUSES.RUNNING]: 'Voting now...',
      [RUN_STATUSES.STOPPED]: 'Stopped',
      [RUN_STATUSES.ERROR]: 'Something needs attention',
      [RUN_STATUSES.COMPLETE]: 'Done'
    };

    statusLabel.textContent = labelMap[runtimeState.status] || runtimeState.status;

    const metaParts = [];
    if (runtimeState.currentCategory) {
      metaParts.push('Now on ' + runtimeState.currentCategory);
    }
    if (runtimeState.chosenNominee) {
      metaParts.push('Picking ' + runtimeState.chosenNominee);
    }
    if (runtimeState.lastError) {
      metaParts.push(runtimeState.lastError);
    }

    meta.textContent = metaParts.join(' | ') || 'Following your picks.';
  }

  function scheduleButtonRefresh() {
    window.clearTimeout(automationState.buttonRefreshTimer);
    automationState.buttonRefreshTimer = window.setTimeout(() => {
      try {
        injectFillAllButton();
      } catch (error) {
        stopWithError(error);
      }
    }, 80);
  }

  function getFillAllButton(scope) {
    return (scope || document).querySelector('.ama-vote-helper-fill-all');
  }

  async function fillAllVotesInPanel(panel) {
    while (!automationState.stopRequested) {
      const remainingVotes = getRemainingVotes(panel);

      if (remainingVotes === null) {
        throw new Error('Could not read remaining votes inside the nominee panel.');
      }

      if (remainingVotes <= 0) {
        return;
      }

      const plusButton = getPlusButton(panel);
      if (!plusButton || plusButton.disabled) {
        throw new Error('The vote increment control became unavailable before votes reached zero.');
      }

      plusButton.click();

      await waitFor(() => {
        const nextVotes = getRemainingVotes(panel);
        return typeof nextVotes === 'number' && nextVotes < remainingVotes;
      }, 1200, 25, 'The page did not acknowledge a vote increment.');
    }
  }

  async function handleManualFill(button) {
    const panel = findOpenNomineePanel(document);
    if (!panel) {
      throw new Error('No open nominee panel was found.');
    }

    const label = button.textContent;
    button.disabled = true;
    button.textContent = 'Giving votes...';

    try {
      await fillAllVotesInPanel(panel);
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  }

  function injectFillAllButton() {
    const openPanel = findOpenNomineePanel(document);
    const existingButtons = Array.from(document.querySelectorAll('.ama-vote-helper-fill-all'));

    for (const button of existingButtons) {
      if (!openPanel || !openPanel.contains(button)) {
        button.remove();
      }
    }

    if (!openPanel) {
      return;
    }

    if (getFillAllButton(openPanel)) {
      return;
    }

    const voteButton = getVoteButton(openPanel);
    if (!voteButton || !voteButton.parentElement) {
      return;
    }

    const fillButton = document.createElement('button');
    fillButton.type = 'button';
    fillButton.className = 'ama-vote-helper-fill-all';
    fillButton.textContent = 'GIVE ALL VOTES';
    fillButton.addEventListener('click', () => {
      handleManualFill(fillButton).catch(stopWithError);
    });

    voteButton.parentElement.insertBefore(fillButton, voteButton);
  }

  async function closeOpenNomineePanel() {
    const openPanel = findOpenNomineePanel(document);
    const closeButton = openPanel && openPanel.querySelector('button[aria-label="Close Nominee Card"]');

    if (!closeButton) {
      return;
    }

    closeButton.click();
    await waitFor(() => !findOpenNomineePanel(document), 2000, 25, 'The nominee panel did not close.');
  }

  async function ensureCategoryOpen(button) {
    if (!button) {
      throw new Error('The requested AMA category button is missing.');
    }

    await closeOpenNomineePanel();

    if (button.getAttribute('aria-expanded') !== 'true') {
      button.click();
    }

    return waitFor(() => {
      const panel = getPanelForButton(button);
      return button.getAttribute('aria-expanded') === 'true' && panel ? panel : null;
    }, 4000, 25, 'The category accordion did not expand.');
  }

  async function openNomineeCard(nominee) {
    nominee.element.click();

    return waitFor(() => {
      const panel = findOpenNomineePanel(document);
      if (!panel) {
        return null;
      }

      const heading = getNomineePanelHeading(panel);
      const normalizedHeading = api.normalizeName(heading);
      const expectedNames = [nominee.name, nominee.title]
        .map(api.normalizeName)
        .filter(Boolean);

      return expectedNames.includes(normalizedHeading) ? panel : null;
    }, 5000, 25, 'The nominee vote panel did not open.');
  }

  async function waitForVoteSubmission(categoryIndex, categoryLabel) {
    await waitFor(() => {
      const buttons = getAccordionButtons(document);
      const currentButton = buttons[categoryIndex];
      const nextButton = buttons[categoryIndex + 1];

      if (nextButton && nextButton.getAttribute('aria-expanded') === 'true') {
        return true;
      }

      if (currentButton) {
        const currentPanel = getPanelForButton(currentButton);
        const remaining = currentPanel ? getRemainingVotes(currentPanel) : null;
        if (remaining === 0 && !findOpenNomineePanel(document)) {
          return true;
        }
      }

      if (!nextButton && !findOpenNomineePanel(document)) {
        return true;
      }

      return false;
    }, 7000, 50, 'The page did not advance after submitting votes for ' + categoryLabel + '.');
  }

  async function findFirstUnfinishedCategoryIndex() {
    const buttons = getAccordionButtons(document);

    for (let index = 0; index < buttons.length; index += 1) {
      if (isCategoryComplete(buttons[index])) {
        continue;
      }

      const panel = await ensureCategoryOpen(buttons[index]);
      const remaining = getRemainingVotes(panel);

      if (remaining === null) {
        continue;
      }

      if (remaining > 0) {
        return index;
      }
    }

    return -1;
  }

  async function runAutoVote(rawSettings) {
    const settings = mergeSettings(rawSettings || DEFAULT_SETTINGS);
    const buttons = getAccordionButtons(document);

    if (buttons.length === 0) {
      throw new Error('No AMA voting categories were found on this page.');
    }

    const startIndex = await findFirstUnfinishedCategoryIndex();

    if (startIndex === -1) {
      updateState({
        status: RUN_STATUSES.COMPLETE,
        currentCategory: '',
        chosenNominee: '',
        lastError: 'Every visible category is already complete.'
      });
      return;
    }

    for (let index = startIndex; index < buttons.length; index += 1) {
      if (automationState.stopRequested) {
        updateState({
          status: RUN_STATUSES.STOPPED,
          lastError: 'Stopped.'
        });
        automationState.stopRequested = false;
        return;
      }

      const liveButtons = getAccordionButtons(document);
      const categoryButton = liveButtons[index];

      if (!categoryButton) {
        throw new Error('The AMA category list changed unexpectedly during auto voting.');
      }

      const categoryLabel = getCategoryLabel(categoryButton);

      if (isCategoryComplete(categoryButton)) {
        continue;
      }

      const categoryPanel = await ensureCategoryOpen(categoryButton);
      const remaining = getRemainingVotes(categoryPanel);

      if (remaining === null) {
        throw new Error('Could not read remaining votes for "' + categoryLabel + '".');
      }

      if (remaining <= 0) {
        continue;
      }

      const nominees = getNomineeOptions(categoryPanel);
      const chosenNominee = chooseNominee(nominees, settings);

      if (!chosenNominee) {
        throw new Error('No nominee could be selected for "' + categoryLabel + '".');
      }

      updateState({
        status: RUN_STATUSES.RUNNING,
        currentCategory: categoryLabel,
        chosenNominee: chosenNominee.name,
        lastError: ''
      });

      const nomineePanel = await openNomineeCard(chosenNominee);
      await fillAllVotesInPanel(nomineePanel);

      if (automationState.stopRequested) {
        updateState({
          status: RUN_STATUSES.STOPPED,
          lastError: 'Stopped.'
        });
        automationState.stopRequested = false;
        return;
      }

      const voteButton = getVoteButton(nomineePanel);
      if (!voteButton) {
        throw new Error('The submit button was not found for "' + chosenNominee.name + '".');
      }

      await waitFor(() => !voteButton.disabled, 4000, 25, 'The submit button never became active.');
      voteButton.click();
      await waitForVoteSubmission(index, categoryLabel);
    }

    updateState({
      status: RUN_STATUSES.COMPLETE,
      currentCategory: '',
      chosenNominee: '',
      lastError: ''
    });
    automationState.stopRequested = false;
  }

  async function runAutoVoteWithRetries(rawSettings) {
    for (let failureCount = 0; failureCount < AUTO_VOTE_MAX_FAILURES;) {
      try {
        await runAutoVote(rawSettings);
        return;
      } catch (error) {
        failureCount += 1;
        logDetailedError('Auto vote failure ' + failureCount + ' of ' + AUTO_VOTE_MAX_FAILURES + '.', error);

        if (failureCount >= AUTO_VOTE_MAX_FAILURES) {
          throw new Error(
            'I tried ' + AUTO_VOTE_MAX_FAILURES + ' times and had to stop. Last message: ' + getErrorMessage(error)
          );
        }

        updateState({
          status: RUN_STATUSES.RUNNING,
          lastError: 'Something got stuck. Trying again in ' +
            Math.round(AUTO_VOTE_RETRY_DELAY_MS / 1000) + ' seconds.'
        });

        if (!await waitBeforeRetry(AUTO_VOTE_RETRY_DELAY_MS)) {
          updateState({
            status: RUN_STATUSES.STOPPED,
            lastError: 'Stopped.'
          });
          automationState.stopRequested = false;
          return;
        }

        updateState({
          status: RUN_STATUSES.RUNNING,
          lastError: ''
        });
      }
    }
  }

  function handleMessage(message, sendResponse) {
    if (!message || !message.type) {
      sendResponse({ ok: false, error: 'Missing message type.' });
      return;
    }

    if (!isTargetPage()) {
      sendResponse({ ok: false, error: 'AMA voting controls are not available on this page.' });
      return;
    }

    switch (message.type) {
      case MESSAGE_TYPES.GET_RUN_STATUS:
        sendResponse({ ok: true, runStatus: getRunStatus() });
        return;

      case MESSAGE_TYPES.STOP_AUTO_VOTE:
        automationState.stopRequested = true;
        updateState({
          status: RUN_STATUSES.STOPPED,
          lastError: 'Stopped.'
        });
        sendResponse({ ok: true, runStatus: getRunStatus() });
        return;

      case MESSAGE_TYPES.START_AUTO_VOTE:
        if (runtimeState.status === RUN_STATUSES.RUNNING) {
          sendResponse({ ok: true, runStatus: getRunStatus() });
          return;
        }

        automationState.stopRequested = false;
        updateState({
          status: RUN_STATUSES.RUNNING,
          currentCategory: '',
          chosenNominee: '',
          lastError: ''
        });

        runAutoVoteWithRetries(message.settings)
          .catch(stopWithError)
          .finally(() => {
            scheduleButtonRefresh();
          });

        sendResponse({ ok: true, runStatus: getRunStatus() });
        return;

      default:
        sendResponse({ ok: false, error: 'Unsupported message type: ' + message.type });
    }
  }

  function installObservers() {
    if (automationState.observer) {
      return;
    }

    automationState.observer = new MutationObserver(() => {
      scheduleButtonRefresh();
    });

    automationState.observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-expanded', 'disabled']
    });

    const historyEvents = ['pushState', 'replaceState'];
    for (const eventName of historyEvents) {
      const original = history[eventName];
      history[eventName] = function wrappedHistoryEvent() {
        const result = original.apply(this, arguments);
        scheduleButtonRefresh();
        return result;
      };
    }

    window.addEventListener('popstate', scheduleButtonRefresh);
  }

  function init() {
    if (!document.documentElement) {
      return;
    }

    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      handleMessage(message, sendResponse);
      return true;
    });

    installObservers();
    scheduleButtonRefresh();
  }

  init();
})(typeof globalThis !== 'undefined' ? globalThis : window);
