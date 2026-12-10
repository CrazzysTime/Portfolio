// Mobil navigáció
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Menü bezárása" : "Menü megnyitása");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

// Finom belépő animáció görgetéskor
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

// Automatikus évszám
document.querySelector("#year").textContent = new Date().getFullYear();


// Python projekt kódnézete – popup ablak
(() => {
  let activeCode = null;
  let previousFocus = null;

  const modal = document.createElement("div");
  modal.className = "py-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "pyModalTitle");
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML = `
    <div class="py-modal-panel">
      <div class="py-modal-head">
        <div>
          <span class="py-modal-eyebrow">PYTHON SOURCE CODE</span>
          <h2 id="pyModalTitle">Teljes kód</h2>
        </div>
        <button class="py-modal-close" type="button" aria-label="Ablak bezárása">×</button>
      </div>
      <pre class="py-modal-code"><code></code></pre>
      <div class="py-modal-footer">
        <p class="py-modal-status" role="status" aria-live="polite"></p>
        <button class="py-modal-copy" type="button">Másolás</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const codeView = modal.querySelector(".py-modal-code code");
  const title = modal.querySelector("#pyModalTitle");
  const status = modal.querySelector(".py-modal-status");
  const copyButton = modal.querySelector(".py-modal-copy");
  const closeButton = modal.querySelector(".py-modal-close");

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("py-modal-open");
    if (previousFocus) previousFocus.focus();
    activeCode = null;
  }

  function openModal(button) {
    const codeId = button.getAttribute("aria-controls");
    const source = codeId && document.getElementById(codeId);
    if (!source) return;

    activeCode = source;
    previousFocus = button;
    codeView.textContent = source.textContent.trimEnd();
    const cardTitle = button.closest(".py-card")?.querySelector(".py-body h3");
    title.textContent = cardTitle ? cardTitle.textContent : "Teljes kód";
    status.textContent = "";
    copyButton.textContent = "Másolás";
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("py-modal-open");
    closeButton.focus();
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const temporary = document.createElement("textarea");
    temporary.value = text;
    temporary.setAttribute("readonly", "");
    temporary.style.position = "fixed";
    temporary.style.opacity = "0";
    document.body.appendChild(temporary);
    temporary.select();
    const copied = document.execCommand("copy");
    temporary.remove();
    if (!copied) throw new Error("A másolás nem sikerült.");
  }

  let popupCopyResetTimer = null;

  async function copyCode() {
    if (!activeCode) return;

    if (popupCopyResetTimer) clearTimeout(popupCopyResetTimer);

    try {
      await copyText(activeCode.textContent.trimEnd());
      status.textContent = "Sikeresen kimásolva! ✓";
      copyButton.textContent = "Kimásolva ✓";
    } catch (error) {
      status.textContent = "A másolás nem sikerült. Próbáld meg újra!";
      copyButton.textContent = "Újrapróbálom";
    }

    popupCopyResetTimer = setTimeout(() => {
      status.textContent = "";
      copyButton.textContent = "Másolás";
      popupCopyResetTimer = null;
    }, 2000);
  }

  // Kártyán lévő Másolás gombok – csak a gomb felirata változik meg 2 másodpercre.
  document.querySelectorAll(".py-copy[data-copy-code]").forEach((button) => {
    if (button.disabled) return;

    const originalLabel = button.textContent.trim();
    let resetTimer = null;

    button.addEventListener("click", async () => {
      const codeId = button.getAttribute("data-copy-code");
      const source = codeId && document.getElementById(codeId);
      if (!source) return;

      try {
        await copyText(source.textContent.trimEnd());
        button.textContent = "Kimásolva ✓";
      } catch (error) {
        button.textContent = "Sikertelen";
      }

      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        button.textContent = originalLabel;
        resetTimer = null;
      }, 2000);
    });
  });

  document.querySelectorAll(".py-toggle").forEach((button) => {
    if (button.disabled) return;
    button.addEventListener("click", () => openModal(button));
  });

  copyButton.addEventListener("click", copyCode);
  closeButton.addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });
})();

// Játékidő felszámláló animáció
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const duration = 9900; // az animáció hossza ezredmásodpercben

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);

      const end = Number(target.dataset.hours);
      let start = null;

      const step = (time) => {
        start ??= time;
        const progress = Math.min((time - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // a végén lelassul
        target.textContent = Math.round(end * eased);
        if (progress < 1) requestAnimationFrame(step);
      };

      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });

  document.querySelectorAll(".game-body strong").forEach((el) => {
    el.dataset.hours = el.textContent;
    el.textContent = "0";
    observer.observe(el);
  });
})();
