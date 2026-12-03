import { APP_CONFIG } from "./config/constants.js";
import { CartomancieStorage } from "./core/storage.js";

globalThis.CartomancieStorage = CartomancieStorage;

let isLoading = false;

function showLoadingState() {
  globalThis.renderApp(`
    <div class="app-status" role="status" aria-live="polite">
      <p>Chargement des arcanes...</p>
    </div>
  `);
}

function showLoadingError(errorMessages = []) {
  const details = errorMessages.length
    ? `<ul>${errorMessages.map(message => `<li>${globalThis.escapeHTML(message)}</li>`).join("")}</ul>`
    : "";
  globalThis.renderApp(`
    <div class="app-status app-status-error" role="alert">
      <p>Les données sont momentanément indisponibles.</p>
      <p>Vérifie ta connexion puis réessaie.</p>
      ${details}
      <button type="button" id="retryButton">Réessayer</button>
    </div>
  `);
  document.getElementById("retryButton")?.addEventListener("click", initApp);
}

async function initApp() {
  if (isLoading) return;
  isLoading = true;
  showLoadingState();

  try {
    const results = await Promise.allSettled([
      globalThis.fetchCsv(APP_CONFIG.arcanaCsvUrl),
      globalThis.fetchCsv(APP_CONFIG.spreadsCsvUrl),
      globalThis.fetchCsv(APP_CONFIG.decksCsvUrl)
    ]);

    const names = ["Arcanes", "Méthodes de tirage", "Decks"];
    const failures = results
      .map((result, index) => ({ result, name: names[index] }))
      .filter(({ result }) => result.status === "rejected");

    if (results[0].status === "rejected") {
      throw new Error(failures.map(({ name, result }) => `${name}: ${result.reason?.message || "chargement impossible"}`).join("\n"));
    }

    if (failures.length > 0) {
      console.error("Certaines données n'ont pas pu être chargées :", failures);
    }

    const arcaneRows = results[0].status === "fulfilled" ? results[0].value : [];
    const tirageRows = results[1].status === "fulfilled" ? results[1].value : [];
    const deckRows = results[2].status === "fulfilled" ? results[2].value : [];

    const arcanaRows = globalThis.normalizeArcanaRows(arcaneRows);
    globalThis.majorArcanaList = arcanaRows.filter(row => row.Type === "Majeure");
    globalThis.minorArcanaList = arcanaRows.filter(row => row.Type === "Mineure");

    globalThis.spreadsByCategory = {};
    globalThis.normalizeSpreadRows(tirageRows).forEach(spread => {
      if (!globalThis.spreadsByCategory[spread.category]) {
        globalThis.spreadsByCategory[spread.category] = [];
      }
      globalThis.spreadsByCategory[spread.category].push(spread);
    });

    globalThis.deckList = globalThis.normalizeDeckRows(deckRows);
    globalThis.CartomancieRouter.start();
    if (failures.length > 0) {
      const appContainer = document.getElementById("app");
      appContainer?.insertAdjacentHTML(
        "afterbegin",
        `<div class="app-status app-status-error" role="status">
          ${failures.map(({ name }) => `<p>Impossible de charger : ${globalThis.escapeHTML(name)}.</p>`).join("")}
        </div>`
      );
    }
  } catch (error) {
    console.error("Erreur fatale au chargement :", error);
    showLoadingError(String(error.message || error).split("\n"));
  } finally {
    isLoading = false;
  }
}

initApp();
