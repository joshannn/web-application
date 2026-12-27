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

const local = createStore('localStorage');
const session = createStore('sessionStorage');
