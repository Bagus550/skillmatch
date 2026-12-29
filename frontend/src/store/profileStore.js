/**
 * Simple in-memory session profile store.
 * State is kept in module scope (not persisted to localStorage — privacy requirement).
 * React components subscribe via the useProfile() hook.
 */

const _listeners = new Set();

const _defaultState = {
  /** true once the user has submitted a profile this session */
  hasProfile: false,
  /** raw form values from ProfilePage */
  skills: [],          // [{ skill_name, category }]
  position: "",
  experience: "",
  location: "",
  education: "",
  /** results from the last matching call */
  jobResults: null,    // null | JobMatchResult[]
  loading: false,
  error: null,
};

let _state = { ..._defaultState };

function notify() {
  _listeners.forEach((fn) => fn(_state));
}

export function getProfile() {
  return _state;
}

export function setProfile(patch) {
  _state = { ..._state, ...patch };
  notify();
}

export function clearProfile() {
  _state = { ..._defaultState };
  notify();
}

export function subscribe(fn) {
  _listeners.add(fn);
  return () => _listeners.delete(fn);
}
