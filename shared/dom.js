(function attachDomHelpers(globalScope) {
  const utils = globalScope.AMAVoteHelper || require('./utils');

  function isElementVisible(element) {
    if (!element) {
      return false;
    }

    const view = element.ownerDocument && element.ownerDocument.defaultView;
    if (!view || !view.getComputedStyle) {
      return true;
    }

    const style = view.getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
  }

  function getAccordionButtons(root) {
    return Array.from((root || document).querySelectorAll('button[aria-controls][data-index]'));
  }

  function getExpandedAccordionButton(root) {
    return getAccordionButtons(root).find((button) => button.getAttribute('aria-expanded') === 'true') || null;
  }

  function isCategoryComplete(button) {
    return Boolean(button && button.querySelector('svg.chakra-icon[viewBox="0 0 24 24"]'));
  }

  function getPanelForButton(button) {
    if (!button) {
      return null;
    }

    const panelId = button.getAttribute('aria-controls');
    return panelId ? button.ownerDocument.getElementById(panelId) : null;
  }

  function getCategoryLabel(button) {
    if (!button) {
      return '';
    }

    const heading = button.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      return utils.normalizeWhitespace(heading.textContent);
    }

    return utils.normalizeWhitespace(button.textContent);
  }

  function findRemainingVotesElement(scope) {
    if (!scope) {
      return null;
    }

    const root = scope.matches && scope.matches('*') ? [scope] : [];
    const candidates = root.concat(Array.from(scope.querySelectorAll('*')))
      .filter((element) => utils.parseRemainingVotesText(element.textContent) !== null)
      .sort((left, right) => left.textContent.length - right.textContent.length);

    return candidates[0] || null;
  }

  function getRemainingVotes(scope) {
    const element = findRemainingVotesElement(scope);
    return element ? utils.parseRemainingVotesText(element.textContent) : null;
  }

  function getNomineeLinks(scope) {
    return Array.from((scope || document).querySelectorAll('a[data-nominee]'));
  }

  function getNomineeNameFromLink(link) {
    const heading = link && getNomineeHeading(link);
    const subtitle = heading && getNomineeSubtitle(heading);
    if (subtitle) {
      return subtitle;
    }

    if (heading) {
      return utils.normalizeWhitespace(heading.textContent);
    }

    const fallback = link && link.getAttribute('data-nominee');
    return fallback ? utils.normalizeWhitespace(fallback.replace(/-/g, ' ')) : '';
  }

  function getNomineeHeading(link) {
    return link && link.querySelector('h1, h2, h3, h4, h5, h6');
  }

  function getNomineeSubtitle(heading) {
    const container = heading && heading.parentElement;
    if (!container) {
      return '';
    }

    const subtitle = Array.from(container.querySelectorAll('p'))
      .map((element) => utils.normalizeWhitespace(element.textContent))
      .find(Boolean);

    return subtitle || '';
  }

  function getNomineeTitleFromLink(link) {
    const heading = link && getNomineeHeading(link);
    return heading ? utils.normalizeWhitespace(heading.textContent) : getNomineeNameFromLink(link);
  }

  function getNomineeOptions(scope) {
    return getNomineeLinks(scope).map((link) => ({
      slug: link.getAttribute('data-nominee') || '',
      href: link.getAttribute('href') || '',
      name: getNomineeNameFromLink(link),
      title: getNomineeTitleFromLink(link),
      element: link
    }));
  }

  function getPlusButton(scope) {
    return (scope || document).querySelector('button[aria-label="Increase Votes"]');
  }

  function getVoteButton(scope) {
    return (scope || document).querySelector('button.Vote_submit-button');
  }

  function getNomineePanelHeading(scope) {
    const candidates = Array.from((scope || document).querySelectorAll('h1, h2, h3'))
      .map((element) => utils.normalizeWhitespace(element.textContent))
      .filter(Boolean);

    return candidates[0] || '';
  }

  function findOpenNomineePanel(root) {
    const plusButtons = Array.from((root || document).querySelectorAll('button[aria-label="Increase Votes"]'))
      .filter(isElementVisible);

    for (const button of plusButtons) {
      let current = button.parentElement;

      while (current && current !== button.ownerDocument.body) {
        if (
          current.querySelector('button[aria-label="Close Nominee Card"]') &&
          current.querySelector('button.Vote_submit-button') &&
          findRemainingVotesElement(current)
        ) {
          return current;
        }

        current = current.parentElement;
      }
    }

    return null;
  }

  const api = {
    isElementVisible,
    getAccordionButtons,
    getExpandedAccordionButton,
    isCategoryComplete,
    getPanelForButton,
    getCategoryLabel,
    findRemainingVotesElement,
    getRemainingVotes,
    getNomineeLinks,
    getNomineeOptions,
    getPlusButton,
    getVoteButton,
    getNomineePanelHeading,
    findOpenNomineePanel
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
    return;
  }

  globalScope.AMAVoteHelper = Object.assign(globalScope.AMAVoteHelper || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : window);
