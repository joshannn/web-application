// One small wrapper for both kinds of Web Storage.
// localStorage stays after the browser closes; sessionStorage is cleared when the tab closes.
const createStore = (area) => ({
  get: (key, fallback = null) => {
    try {
      const raw = window[area].getItem(`gamchaya_${key}`);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set: (key, value) => {
    try {
      window[area].setItem(`gamchaya_${key}`, JSON.stringify(value));
    } catch (error) {
      console.warn('Could not save', key, error);
    }
  },
  remove: (key) => window[area].removeItem(`gamchaya_${key}`)
});

const local = createStore('localStorage');     // cart, users and profiles, theme
const session = createStore('sessionStorage'); // who is logged in, filter, sample preview
