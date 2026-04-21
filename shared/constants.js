(function attachConstants(globalScope) {
  const MESSAGE_TYPES = {
    GET_PAGE_NOMINEES: 'GET_PAGE_NOMINEES',
    START_AUTO_VOTE: 'START_AUTO_VOTE',
    STOP_AUTO_VOTE: 'STOP_AUTO_VOTE',
    GET_RUN_STATUS: 'GET_RUN_STATUS'
  };

  const RUN_STATUSES = {
    IDLE: 'idle',
    RUNNING: 'running',
    STOPPED: 'stopped',
    ERROR: 'error',
    COMPLETE: 'complete'
  };

  const DEFAULT_SETTINGS = {
    favorite: '',
    backup1: '',
    backup2: '',
    disliked1: '',
    disliked2: '',
    disliked3: ''
  };

  const STORAGE_KEYS = Object.keys(DEFAULT_SETTINGS);

  const api = {
    MESSAGE_TYPES,
    RUN_STATUSES,
    DEFAULT_SETTINGS,
    STORAGE_KEYS
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
    return;
  }

  globalScope.AMAVoteHelper = Object.assign(globalScope.AMAVoteHelper || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : window);
