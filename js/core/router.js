const CartomancieRouter = (() => {
  function slugify(value) {
    return String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function navigate(path) {
    const nextHash = path.startsWith("#") ? path : `#${path}`;
    if (window.location.hash === nextHash) {
      route();
    } else {
      window.location.hash = nextHash;
    }
  }

  function findArcanaBySlug(slug) {
    return [...(globalThis.majorArcanaList || []), ...(globalThis.minorArcanaList || [])]
      .find(arcana => slugify(arcana.Nom) === slug);
  }

  function findSpreadBySlug(categorySlug, spreadSlug) {
    const categories = globalThis.spreadsByCategory || {};
    for (const [category, spreads] of Object.entries(categories)) {
      if (slugify(category) !== categorySlug) continue;
      return (spreads || []).find(spread => slugify(spread.name) === spreadSlug);
    }
    return null;
  }

  function route() {
    const hash = window.location.hash || "#/";
    let segments = [];
    try {
      segments = decodeURIComponent(hash.replace(/^#\/?/, "").replace(/\/$/, "")).split("/").filter(Boolean);
    } catch (error) {
      console.error("Adresse invalide :", error);
    }

    if (segments.length === 0) {
      globalThis.showHome();
      return;
    }

    if (segments[0] === "cartes" && segments.length === 1) {
      globalThis.showArcanaMenu();
      return;
    }

    if (segments[0] === "majeures") {
      globalThis.showMajorArcana();
      return;
    }

    if (segments[0] === "mineures" && segments[1]) {
      const suitMap = { batons: "Bâtons", coupes: "Coupes", epees: "Épées", deniers: "Deniers" };
      globalThis.showMinorArcana(suitMap[segments[1]] || segments[1]);
      return;
    }

    if (segments[0] === "carte" && segments[1]) {
      const arcana = findArcanaBySlug(segments[1]);
      if (arcana) {
        const backPath = arcana.Type === "Majeure"
          ? "#/majeures"
          : arcana.Type === "Mineure" && arcana.Famille
            ? `#/mineures/${slugify(arcana.Famille)}`
            : "#/cartes";
        globalThis.showArcanaDetails(arcana, () => CartomancieRouter.navigate(backPath));
      } else {
        globalThis.showArcanaMenu();
      }
      return;
    }

    if (segments[0] === "comparaison") {
      globalThis.showArcanaComparison();
      return;
    }

    if (segments[0] === "tirages" && segments.length === 1) {
      globalThis.showSpreadCategories();
      return;
    }

    if (segments[0] === "tirages" && segments.length === 3) {
      const spread = findSpreadBySlug(segments[1], segments[2]);
      if (spread) {
        globalThis.showSpreadDetails(spread, Object.keys(globalThis.spreadsByCategory || {})
          .find(category => slugify(category) === segments[1]));
      } else {
        globalThis.showSpreadCategories();
      }
      return;
    }

    if (segments[0] === "journal") {
      globalThis.showSpreadJournal();
      return;
    }

    if (segments[0] === "carte-du-jour") {
      globalThis.showCardOfTheDay();
      return;
    }

    if (segments[0] === "deck-du-jour") {
      globalThis.showDeckOfTheDay();
      return;
    }

    if (segments[0] === "decks") {
      globalThis.showDeckGallery();
      return;
    }

    if (segments[0] === "deck" && segments[1]) {
      const deck = (globalThis.deckList || []).find(item => slugify(item.name) === segments[1]);
      if (deck) globalThis.showDeckImagePreview(deck);
      else globalThis.showDeckGallery();
      return;
    }

    globalThis.showHome();
  }

  function start() {
    window.addEventListener("hashchange", route);
    if (!window.location.hash) {
      history.replaceState(null, "", "#/");
    }
    route();
  }

  return { navigate, slugify, start };
})();

globalThis.CartomancieRouter = CartomancieRouter;
