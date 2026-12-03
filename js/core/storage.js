export const CartomancieStorage = (() => {
  function getRaw(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.error(`Impossible de lire la clé ${key}.`, error);
      return null;
    }
  }

  function getArray(key) {
    const raw = getRaw(key);
    if (!raw) return [];
    try {
      const value = JSON.parse(raw);
      return Array.isArray(value) ? value : [];
    } catch (error) {
      console.error(`Données invalides pour la clé ${key}.`, error);
      return [];
    }
  }

  function getBoolean(key, fallback = false) {
    const raw = getRaw(key);
    return raw === null ? fallback : raw === "true";
  }

  function set(key, value) {
    try {
      localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Impossible d'enregistrer la clé ${key}.`, error);
      return false;
    }
  }

  function remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Impossible de supprimer la clé ${key}.`, error);
      return false;
    }
  }

  return { getRaw, getArray, getBoolean, set, remove };
})();

globalThis.CartomancieStorage = CartomancieStorage;
