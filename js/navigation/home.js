function showHome() {
  renderApp(`
    <div class="home-container">
      <img src="Images/Banner/Tarot_Banner.jpg" class="home-banner" alt="Illustration du tarot">
      <h1>Explorez la magie des Arcanes</h1>
      <p>
        Les cartes du Tarot sont autant de miroirs qui invitent à la réflexion.<br>
        Elles ne donnent pas nécessairement une réponse définitive, mais proposent des images, des symboles et des pistes pour mieux comprendre une question, une émotion ou une situation.<br>
        Explorez les arcanes, découvrez leurs messages, expérimentez différents tirages et laissez votre intuition donner du sens à chaque carte révélée.
      </p>
      <div class="home-buttons">
        <section class="home-action-section" aria-labelledby="learningActionsHeading">
          <h2 id="learningActionsHeading">Apprendre</h2>
          <div class="button-group">
            <button type="button" id="arcanaButton">Signification des cartes</button>
            <button type="button" id="spreadsButton">Méthodes de tirage</button>
          </div>
        </section>
        <section class="home-action-section" aria-labelledby="dailyActionsHeading">
          <h2 id="dailyActionsHeading">Au quotidien</h2>
          <div class="button-group daily-action-group">
            <button type="button" id="dailyCardButton">Carte du jour</button>
            <div class="daily-deck-control">
              <button type="button" id="dailyDeckButton">Deck du jour</button>
              <label class="include-oracles-label">
                <input type="checkbox" id="includeOraclesCheckbox">
                <span>Inclure les oracles</span>
              </label>
              <div class="home-secondary-actions">
                <button type="button" id="deckGalleryButton" class="deck-gallery-home-button">Voir les images des decks</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `);

  const includeOraclesCheckbox = document.getElementById("includeOraclesCheckbox");
  includeOraclesCheckbox.checked = CartomancieStorage.getBoolean("cartomancieIncludeOracles");
  includeOraclesCheckbox.addEventListener("change", () => {
    CartomancieStorage.set("cartomancieIncludeOracles", String(includeOraclesCheckbox.checked));
  });

  document.getElementById("arcanaButton")?.addEventListener("click", () => CartomancieRouter.navigate("#/cartes"));
  document.getElementById("spreadsButton")?.addEventListener("click", () => CartomancieRouter.navigate("#/tirages"));
  document.getElementById("dailyCardButton")?.addEventListener("click", () => CartomancieRouter.navigate("#/carte-du-jour"));
  document.getElementById("dailyDeckButton")?.addEventListener("click", () => CartomancieRouter.navigate("#/deck-du-jour"));
  document.getElementById("deckGalleryButton")?.addEventListener("click", () => CartomancieRouter.navigate("#/decks"));
}
