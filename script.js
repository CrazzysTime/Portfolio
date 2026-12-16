/* ---------- Mobil navigáció ---------- */

const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute(
      "aria-label",
      isOpen ? "Menü bezárása" : "Menü megnyitása"
    );
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Menü megnyitása");
    });
  });
}


/* ---------- Belépő animáció ---------- */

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


/* ---------- Automatikus évszám ---------- */

const yearElement = document.querySelector("#year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


/* ==================================
   PYTHON PROJEKTEK POPUP
================================== */

(() => {
  let activeCode = null;
  let previousFocus = null;
  let popupCopyResetTimer = null;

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

        <button class="py-modal-close" type="button"
          aria-label="Ablak bezárása">×</button>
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

    title.textContent = cardTitle
      ? cardTitle.textContent
      : "Teljes kód";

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

    if (!copied) {
      throw new Error("A másolás nem sikerült.");
    }
  }

  async function copyCode() {
    if (!activeCode) return;

    if (popupCopyResetTimer) {
      clearTimeout(popupCopyResetTimer);
    }

    try {
      await copyText(activeCode.textContent.trimEnd());

      status.textContent = "Sikeresen kimásolva! ✓";
      copyButton.textContent = "Kimásolva ✓";

    } catch (error) {
      status.textContent = "A másolás nem sikerült!";
      copyButton.textContent = "Újrapróbálom";
    }

    popupCopyResetTimer = setTimeout(() => {
      status.textContent = "";
      copyButton.textContent = "Másolás";
      popupCopyResetTimer = null;
    }, 2000);
  }

  // Kártyák másolás gombjai

  document.querySelectorAll(".py-copy[data-copy-code]").forEach((button) => {
    if (button.disabled) return;

    const originalLabel = button.textContent.trim();
    let resetTimer = null;

    button.addEventListener("click", async () => {
      const codeId = button.getAttribute("data-copy-code");
      const source = document.getElementById(codeId);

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
    if (!button.disabled) {
      button.addEventListener("click", () => openModal(button));
    }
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


/* ==================================
   JÁTÉKIDŐ ANIMÁCIÓ
================================== */

(() => {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const duration = 2000;

  document.querySelectorAll(".game-body strong").forEach((element) => {
    const end = Number(element.textContent.trim());

    element.dataset.hours = end;

    if (reduceMotion) return;

    element.textContent = "0";

    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;

        observer.unobserve(target);

        let start = null;

        function step(time) {
          start ??= time;

          const progress = Math.min(
            (time - start) / duration,
            1
          );

          const eased = 1 - Math.pow(1 - progress, 3);

          target.textContent = Math.round(end * eased);

          if (progress < 1) {
            requestAnimationFrame(step);
          }
        }

        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });

    observer.observe(element);
  });
})();

// ==========================================
// GAME SHOWCASE POPUP
// ==========================================

(() => {
    const gameCards = document.querySelectorAll(".game-card");

    if (!gameCards.length) return;

    // Játékok elért eredményei
    const gameAchievements = [
        [
            "Grand Champion 2 in 2v2",
            "1628 peak rating",
            "TOP 0.5% player"
        ],
        [
            "Started in C1 S5",
            "Unreal rank",
            "Overall OG player"
        ],
        [
            "Nine Circles - 64%",
            "All main list beaten",
            "10+ Demons"
        ],
        [
            "Started in CS:GO Prime",
            "Overall OG player",
            "Expensive Inventory"
        ]
    ];

    // Popup létrehozása
    const gameModal = document.createElement("div");
    gameModal.className = "game-modal";
    gameModal.id = "gameModal";
    gameModal.hidden = true;

    gameModal.innerHTML = `
        <div class="game-modal-panel"
             role="dialog"
             aria-modal="true"
             aria-labelledby="gameModalTitle">

            <div class="game-modal-header">
                <div>
                    <span class="py-modal-eyebrow">Játék kollekció</span>
                    <h2 id="gameModalTitle">Játékaim, a mindennapjaimban.</h2>
                </div>

                <button
                    class="game-modal-close"
                    id="gameModalClose"
                    type="button"
                    aria-label="Popup bezárása">
                    &times;
                </button>
            </div>

            <div class="game-modal-grid" id="gameModalGrid"></div>

            <div class="game-modal-footer">
                <span>VÁLASSZ EGY JÁTÉKOT</span>
                <span>CRAZZYS — JÁTÉK KOLLEKCIÓ</span>
            </div>
        </div>
    `;

    document.body.appendChild(gameModal);

    const gameModalGrid = gameModal.querySelector("#gameModalGrid");
    const gameModalClose = gameModal.querySelector("#gameModalClose");

    let previousFocus = null;
    let previousOverflow = "";

    // Játékidő animáció
    function animateCounter(element, end) {
        const duration = 2000;

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            element.textContent = end;
            return;
        }

        element.textContent = "0";

        let start = null;

        function step(time) {
            if (start === null) start = time;

            const progress = Math.min((time - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);

            element.textContent = Math.round(end * eased);

            if (progress < 1) {
                requestAnimationFrame(step);
            }
        }

        requestAnimationFrame(step);
    }

    // Popup kártyák létrehozása
    gameCards.forEach((card, index) => {
        const image = card.querySelector(".game-img");
        const body = card.querySelector(".game-body");

        if (!image || !body) return;

        const modalCard = document.createElement("button");
        modalCard.type = "button";
        modalCard.className = "game-focus-card";
        modalCard.setAttribute("aria-pressed", "false");

        const imageClone = image.cloneNode(true);
        const bodyClone = body.cloneNode(true);

        // Eredeti játékidő kiolvasása
        const originalCounter = body.querySelector("strong");
        const clonedCounter = bodyClone.querySelector("strong");

        let finalHours = 0;

        if (originalCounter) {
            finalHours = Number(
                originalCounter.dataset.hours ||
                originalCounter.textContent.trim()
            );

            if (clonedCounter) {
                clonedCounter.dataset.hours = finalHours;
                clonedCounter.textContent = finalHours;
            }
        }

        modalCard.append(imageClone, bodyClone);

        // Eredmények hozzáadása
        const achievements = document.createElement("div");
        achievements.className = "game-achievements";

        const achievementsTitle = document.createElement("h4");
        achievementsTitle.textContent = "ELÉRT EREDMÉNYEK";

        const achievementsList = document.createElement("ul");

        gameAchievements[index]?.forEach((achievement) => {
            const li = document.createElement("li");
            li.textContent = achievement;
            achievementsList.appendChild(li);
        });

        achievements.append(achievementsTitle, achievementsList);
        modalCard.appendChild(achievements);

        // Játék kiválasztása
        modalCard.addEventListener("click", () => {
            selectGame(index);
        });

        modalCard.dataset.hours = finalHours;

        gameModalGrid.appendChild(modalCard);
    });

    const modalCards = gameModalGrid.querySelectorAll(".game-focus-card");

    // Aktív játék kiválasztása
    function selectGame(selectedIndex) {
        modalCards.forEach((card, index) => {
            const isActive = index === selectedIndex;

            card.classList.toggle("active", isActive);
            card.setAttribute("aria-pressed", String(isActive));
        });
    }

    // Popup megnyitása
    function openGameModal(selectedIndex) {
        previousFocus = document.activeElement;
        previousOverflow = document.body.style.overflow;

        gameModal.hidden = false;
        document.body.style.overflow = "hidden";

        selectGame(selectedIndex);

        // Játékidők animálása
        modalCards.forEach((card) => {
            const counter = card.querySelector(".game-body strong");

            if (counter) {
                const hours = Number(card.dataset.hours);
                animateCounter(counter, hours);
            }
        });

        gameModalClose.focus();
    }

    // Popup bezárása
    function closeGameModal() {
        gameModal.hidden = true;
        document.body.style.overflow = previousOverflow;

        if (previousFocus) {
            previousFocus.focus();
        }
    }

    // Eredeti játék kártyák kattintása
    gameCards.forEach((card, index) => {
        card.style.cursor = "pointer";
        card.tabIndex = 0;
        card.setAttribute("role", "button");

        card.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openGameModal(index);
            }
        });

        card.addEventListener("click", () => {
            openGameModal(index);
        });
    });

    // Bezárás X gombbal
    gameModalClose.addEventListener("click", closeGameModal);

    // Bezárás háttérre kattintva
    gameModal.addEventListener("click", (event) => {
        if (event.target === gameModal) {
            closeGameModal();
        }
    });

    // Bezárás ESC gombbal
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !gameModal.hidden) {
            closeGameModal();
        }
    });

})();

/* ---------- Tab billentyű a nyitott popupon belül marad ---------- */

document.addEventListener("keydown", (event) => {
  const modal = document.querySelector(".py-modal.is-open, .game-modal:not([hidden])");
  if (event.key !== "Tab" || !modal) return;

  const items = [...modal.querySelectorAll("button:not([disabled])")];
  const first = items[0];
  const last = items[items.length - 1];
  const outside = !modal.contains(document.activeElement);

  if (event.shiftKey && (outside || document.activeElement === first)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (outside || document.activeElement === last)) {
    event.preventDefault();
    first.focus();
  }
});
