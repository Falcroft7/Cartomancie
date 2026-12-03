function showDeckOfTheDay() {
  revealDailyDeck();
}

const DECKS_TO_REWORK_KEY = "cartomancieDecksToRework";

function getDeckReviewKey(deck) {
  return JSON.stringify([deck.name, deck.type, deck.image]);
}

function showDeckGallery() {
  const decksToRework = CartomancieStorage.getArray(DECKS_TO_REWORK_KEY);
  const content = deckList.length
    ? `<div class="deck-gallery-grid">${deckList.map((deck, index) => {
      const isMarked = decksToRework.includes(getDeckReviewKey(deck));
      return `
        <article class="deck-gallery-card">
          <div class="deck-gallery-image-container">
            <button type="button" class="deck-gallery-zoom-button" data-deck-index="${index}" aria-label="Agrandir l'image de ${escapeHTML(deck.name || "ce deck")}">
              <img class="deck-gallery-image" alt="${escapeHTML(deck.name || "Image du deck")}">
            </button>
            <span class="deck-gallery-image-error" hidden>Image indisponible</span>
          </div>
          <h3>${escapeHTML(deck.name || "Deck sans nom")}</h3>
          <p>${escapeHTML(deck.type || "Tarot")}</p>
          <button type="button" class="deck-review-button${isMarked ? " is-marked" : ""}" data-deck-index="${index}" aria-pressed="${isMarked}">
            ${isMarked ? "À retravailler ✓" : "À retravailler"}
          </button>
        </article>
      `;
    }).join("")}</div>`
    : `<p class="deck-gallery-empty">Aucun deck n'est disponible.</p>`;

  renderPage(
    "Images des decks",
    content,
    () => CartomancieRouter.navigate("#/"),
    "Parcourez toutes les images pour vérifier leur netteté et repérer celles à retravailler."
  );

  document.querySelectorAll(".deck-gallery-zoom-button").forEach(button => {
    const deck = deckList[Number(button.dataset.deckIndex)];
    const image = button.querySelector(".deck-gallery-image");
    image.loading = "lazy";
    const unavailableLabel = image.closest(".deck-gallery-image-container")
      .querySelector(".deck-gallery-image-error");
    if (!deck.image || getSafeImagePath(deck.image) !== deck.image) {
      unavailableLabel.hidden = false;
      button.disabled = true;
    }
    image.addEventListener("error", () => {
      unavailableLabel.hidden = false;
      button.disabled = true;
    }, { once: true });
    setupImage(image, deck.image, deck.name || "Image du deck");
    button.addEventListener("click", () => CartomancieRouter.navigate(`#/deck/${CartomancieRouter.slugify(deck.name)}`));
  });

  document.querySelectorAll(".deck-review-button").forEach(button => {
    button.addEventListener("click", () => {
      const deck = deckList[Number(button.dataset.deckIndex)];
      const deckKey = getDeckReviewKey(deck);
      const marked = button.getAttribute("aria-pressed") !== "true";
      const updatedDecksToRework = CartomancieStorage.getArray(DECKS_TO_REWORK_KEY)
        .filter(key => key !== deckKey);
      if (marked) updatedDecksToRework.push(deckKey);
      CartomancieStorage.set(DECKS_TO_REWORK_KEY, updatedDecksToRework);
      button.setAttribute("aria-pressed", String(marked));
      button.classList.toggle("is-marked", marked);
      button.textContent = marked ? "À retravailler ✓" : "À retravailler";
    });
  });
}

function showDeckImagePreview(deck) {
  closeExistingOverlay();
  const overlay = document.createElement("div");
  overlay.id = "revealOverlay";
  overlay.className = "reveal-overlay deck-image-overlay";
  overlay.innerHTML = `
    <div class="deck-image-preview">
      <h2 class="deck-image-preview-title"></h2>
      <img class="deck-image-preview-image">
    </div>
    <button type="button" class="overlay-close-button" aria-label="Fermer l'aperçu">✕</button>
  `;
  document.body.appendChild(overlay);
  overlay.querySelector(".deck-image-preview-title").textContent = deck.name || "Image du deck";
  setupOverlay(overlay);
  setupImage(overlay.querySelector(".deck-image-preview-image"), deck.image, deck.name || "Image du deck");
  overlay.querySelector(".overlay-close-button").addEventListener("click", () => {
    closeOverlay();
    CartomancieRouter.navigate("#/decks");
  });
}

function revealDailyDeck() {
  const includeOracles = CartomancieStorage.getBoolean("cartomancieIncludeOracles");
  const availableDecks = includeOracles
    ? deckList
    : deckList.filter(deck => String(deck.type).trim().toLowerCase() !== "oracle");

  if (availableDecks.length === 0) {
    alert("La liste des decks n'est pas disponible.");
    return;
  }
  createDeckRevealOverlay(availableDecks[Math.floor(Math.random() * availableDecks.length)]);
}

function createDeckRevealOverlay(deck) {
  closeExistingOverlay();
  const overlay = document.createElement("div");
  overlay.id = "revealOverlay";
  overlay.className = "reveal-overlay";
  overlay.innerHTML = `
    <div class="scene scene-deck">
      <div class="card-flipper" id="cardFlipper">
        <div class="card-face card-back"><img alt="Dos du deck" fetchpriority="high"></div>
        <div class="card-face card-front"><img class="daily-deck-image" alt="Deck révélé"></div>
      </div>
      <p class="reveal-instruction">Le deck se révèle...</p>
      <div id="deckRevealInfo" class="deck-info">
        <span class="deck-type-badge"></span>
        <p class="deck-name"></p>
      </div>
    </div>
    <button type="button" class="overlay-close-button" aria-label="Fermer">✕</button>
  `;
  document.body.appendChild(overlay);
  setupOverlay(overlay);
  setupImage(overlay.querySelector(".card-back img"), getCardBackImagePath(), "Dos du deck");
  setupImage(overlay.querySelector(".daily-deck-image"), deck.image, deck.name || "Deck révélé");
  overlay.querySelector(".deck-type-badge").textContent = deck.type || "Oracle / Tarot";
  overlay.querySelector(".deck-name").textContent = deck.name || "Deck mystère";
  overlay.querySelector(".overlay-close-button").addEventListener("click", closeOverlay);

  const flipper = overlay.querySelector(".card-flipper");
  overlay._timerId = setTimeout(() => {
    flipper.classList.add("is-flipped");
    const instruction = overlay.querySelector(".reveal-instruction");
    instruction.textContent = "Voici le deck du jour !";
    instruction.classList.add("clickable");
    overlay.querySelector("#deckRevealInfo").classList.add("visible");
    flipper.addEventListener("click", closeOverlay, { once: true });
  }, 2500);
}
