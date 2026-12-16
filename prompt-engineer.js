(() => {
  const $ = (s) => document.querySelector(s);
  // Minden szöveg "magyar|angol" formában van
  const TYPES = {
    web: {
      name: "Weboldal", re: /weboldal|honlap|web|html|css|landing|portf[óo]li/i,
      role: "Tapasztalt webfejlesztő és UI-tervező vagy.|You are an experienced web developer and UI designer.",
      qs: [
        ["Mi az oldal fő célja?|Main goal of the site", "bemutatkozás|introduce myself or my business;érdeklődők gyűjtése|collect enquiries;termékek eladása|sell products"],
        ["Milyen részek legyenek rajta?|Sections to include", "kezdőlap, rólunk, árak, kapcsolat|home, about, prices, contact;egyetlen görgethető oldal|a single scrolling page"],
        ["Milyen stílust szeretnél?|Visual style", "letisztult és világos|clean and light;sötét és modern|dark and modern;játékos, színes|playful and colorful"],
        ["Mivel készüljön?|Technology", "sima HTML, CSS, JavaScript|plain HTML, CSS, JavaScript;React|React;WordPress|WordPress"]
      ],
      must: "Legyen mobilbarát és billentyűzettel is használható.|Make it mobile friendly and keyboard accessible.",
      out: "Teljes, futtatható kód fájlonként, utána rövid útmutató.|Complete runnable code, file by file, then short instructions."
    },
    code: {
      name: "Program", re: /k[óo]d|program|script|python|java|f[üu]ggv[ée]ny|bug|api\b/i,
      role: "Tapasztalt szoftverfejlesztő vagy.|You are an experienced software engineer.",
      qs: [
        ["Milyen nyelven készüljön?|Programming language", "Python|Python;JavaScript|JavaScript;C#|C#"],
        ["Mit kap bemenetként, és mit adjon vissza?|Input and expected output", ""],
        ["Hol fog futni?|Where will it run?", "Windows|Windows;böngésző|browser;Linux szerver|Linux server"],
        ["Mennyire értesz hozzá?|My skill level", "kezdő vagyok|beginner;középhaladó|intermediate"]
      ],
      must: "Kezeld a hibás bemenetet, és ne törölj vagy írj felül adatot figyelmeztetés nélkül.|Handle invalid input and never delete or overwrite data without warning.",
      out: "Teljes kód kommentekkel, futtatási lépések és egy példa.|Complete commented code, steps to run it and one example."
    },
    text: {
      name: "Szöveg", re: /e-?mail|lev[ée]l|cikk|poszt|sz[öo]veg|blog|bemutatkoz|write|letter/i,
      role: "Tapasztalt szövegíró vagy.|You are an experienced writer.",
      qs: [
        ["Kinek szól?|Who is it for?", "főnökömnek|my manager;ügyfélnek|a customer;követőimnek|my followers"],
        ["Mit szeretnél elérni vele?|What should it achieve?", ""],
        ["Milyen hangnemben?|Tone", "hivatalos|formal;barátságos|friendly;határozott, de udvarias|firm but polite"],
        ["Milyen hosszú legyen?|Length", "rövid, legfeljebb 100 szó|short, up to 100 words;kb. fél oldal|about half a page"]
      ],
      must: "Ne találj ki adatot; a hiányzó részeket jelöld [szögletes zárójellel].|Do not invent facts; mark missing details with [square brackets].",
      out: "Kész, azonnal elküldhető szöveg.|A finished text that is ready to send."
    },
    learn: {
      name: "Tanulás", re: /magyar[áa]z|tanul|meg[ée]rt|hogyan m[űu]k|explain|learn/i,
      role: "Türelmes, érthetően magyarázó tanár vagy.|You are a patient teacher who explains clearly.",
      qs: [
        ["Mennyit tudsz már a témáról?|What I already know", "teljesen kezdő vagyok|complete beginner;az alapokat ismerem|I know the basics"],
        ["Mire szeretnéd használni?|Why I am learning it", "dolgozatra, vizsgára|for a test or exam;saját projekthez|for my own project"],
        ["Hogyan tanulsz a legjobban?|How I learn best", "példákon keresztül|through examples;lépésről lépésre|step by step;gyakorlófeladatokkal|with exercises"]
      ],
      must: "A szakszavakat magyarázd el, amikor először használod.|Explain each technical term the first time you use it.",
      out: "Rövid lényeg, magyarázat, példa, végül egy ellenőrző kérdés.|Core idea, explanation, example, then one check question."
    },
    other: {
      name: "Egyéb",
      role: "Segítőkész, pontos asszisztens vagy.|You are a helpful, precise assistant.",
      qs: [
        ["Mi legyen a végeredmény?|Desired result", "ötletlista|a list of ideas;összehasonlítás|a comparison;terv|a plan"],
        ["Mit kell tudnia az AI-nak a helyzetedről?|Background", ""],
        ["Mit kerüljön?|What to avoid", ""]
      ],
      must: "Válaszd külön a tényeket és a feltételezéseket.|Separate facts from assumptions.",
      out: "Jól tagolt, tömör válasz.|A concise, well organized answer."
    }
  };

  let lang = 0, picked = null, shown = null, answers = {};
  const tr = (s) => s.split("|")[lang];
  const hu = (s) => s.split("|")[0];
  const idea = $("#idea"), out = $("#out"), copy = $("#copy");
  const current = () => picked || Object.keys(TYPES).find((k) => TYPES[k].re?.test(idea.value)) || "other";

  function make(tag, props) {
    return Object.assign(document.createElement(tag), props);
  }

  Object.entries(TYPES).forEach(([key, t]) => {
    const b = make("button", { type: "button", textContent: t.name });
    b.dataset.type = key;
    b.onclick = () => { picked = key; update(); };
    $("#types").append(b);
  });

  function renderQuestions(key) {
    shown = key;
    $("#questions").replaceChildren(...TYPES[key].qs.map(([q, chips], i) => {
      const id = key + i;
      const box = make("div", { className: "pm-q" });
      const input = make("input", { id, value: answers[id] || "", placeholder: "Nem kötelező" });
      const row = make("div", { className: "pm-chips" });
      input.oninput = () => { answers[id] = input.value; update(); };
      chips.split(";").filter(Boolean).forEach((c) => {
        const b = make("button", { type: "button", textContent: hu(c) });
        b.onclick = () => { input.value = answers[id] = hu(c); update(); };
        row.append(b);
      });
      box.append(make("label", { htmlFor: id, textContent: hu(q) }), input, row);
      return box;
    }));
  }

  function build(key) {
    const t = TYPES[key];
    let done = 0;
    const details = t.qs.map(([q, chips], i) => {
      let a = (answers[key + i] || "").trim();
      if (!a) return "";
      done++;
      // A javaslatgombok válaszait lefordítjuk a prompt nyelvére
      const chip = chips.split(";").find((c) => hu(c) === a);
      if (chip) a = tr(chip);
      return `- ${tr(q).replace("?", "")}: ${a}`;
    }).filter(Boolean);

    const parts = [
      tr(t.role),
      `## ${tr("Feladat|Task")}\n${idea.value.trim()}`,
      details.length ? `## ${tr("Részletek|Details")}\n${details.join("\n")}` : "",
      `## ${tr("Elvárások|Requirements")}\n- ${tr(t.must)}\n- ${tr("Csak azt készítsd el, amit kértem.|Only do what I asked for.")}\n- ${tr("Ha lényeges adat hiányzik, előbb kérdezz rá.|If something essential is missing, ask me first.")}`,
      `## ${tr("A válasz formája|Response format")}\n${tr(t.out)}\n${tr("Válaszolj magyarul.|Reply in English.")}`
    ];
    return { text: parts.filter(Boolean).join("\n\n"), done, total: t.qs.length };
  }

  function update() {
    const key = current();
    if (key !== shown) renderQuestions(key);
    document.querySelectorAll("[data-type]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.type === key));
    const ready = idea.value.trim() !== "";
    const { text, done, total } = build(key);
    out.textContent = ready ? text : "Kezdd el írni az ötleted, és itt megjelenik a prompt.";
    copy.disabled = !ready;
    $("#fill").style.width = ready ? 40 + (60 * done) / total + "%" : "0";
    $("#hint").textContent = !ready ? "Még üres." : done === total ? "Minden részlet megvan." : `Még ${total - done} kérdés teheti pontosabbá.`;
    $("#status").textContent = "";
  }

  idea.addEventListener("input", update);
  document.querySelectorAll("[data-lang]").forEach((b) => {
    b.onclick = () => {
      lang = Number(b.dataset.lang);
      document.querySelectorAll("[data-lang]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      update();
    };
  });
  $("#reset").onclick = () => {
    idea.value = ""; answers = {}; picked = shown = null;
    update();
    idea.focus();
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(out.textContent);
      $("#status").textContent = "Kimásolva a vágólapra.";
    } catch (e) {
      getSelection().selectAllChildren(out);
      $("#status").textContent = "Nyomj Ctrl+C-t a kijelölt szöveg másolásához.";
    }
  };
  update();
})();
