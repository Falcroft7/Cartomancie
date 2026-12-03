function setupOverlay(overlay) {
  overlay._previousActiveElement = document.activeElement;
  overlay._previousOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "Aperçu");
  overlay.addEventListener("click", event => {
    if (event.target === overlay) closeOverlay();
  });
  overlay._escapeHandler = event => {
    if (event.key === "Escape") closeOverlay();
    if (event.key === "Tab") {
      const focusable = Array.from(overlay.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ));
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };
  document.addEventListener("keydown", overlay._escapeHandler);
  overlay.querySelector(".overlay-close-button")?.focus();
}

function closeOverlay() {
  const overlay = document.getElementById("revealOverlay");
  if (!overlay) return;
  clearTimeout(overlay._timerId);
  clearTimeout(overlay._removeTimerId);
  document.removeEventListener("keydown", overlay._escapeHandler);
  document.body.style.overflow = overlay._previousOverflow || "";
  overlay.classList.add("fade-out");
  overlay._removeTimerId = setTimeout(() => {
    overlay.remove();
    overlay._previousActiveElement?.focus();
  }, 500);
}

function closeExistingOverlay() {
  const overlay = document.getElementById("revealOverlay");
  if (!overlay) return;
  clearTimeout(overlay._timerId);
  clearTimeout(overlay._removeTimerId);
  document.removeEventListener("keydown", overlay._escapeHandler);
  document.body.style.overflow = overlay._previousOverflow || "";
  overlay.remove();
}

function getCardBackImagePath() {
  return APP_CONFIG.cardBackImagePath;
}

window.addEventListener("DOMContentLoaded", () => {
  const preload = new Image();
  preload.src = getCardBackImagePath();
}, { once: true });
