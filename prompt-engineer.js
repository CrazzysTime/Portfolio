(() => {
  const $ = (s) => document.querySelector(s);

  // ---------- Szövegek nyelvenként ----------
  const L = {
    hu: {
      objective: "Teljesítsd az alábbi feladatot. Az eredeti szándékon ne változtass, és ne adj hozzá olyan funkciót vagy terjedelmet, amit nem kértem.",
      audience: "Célközönség",
      tone: "Hangnem",
      unspecified: "nincs megadva. Válassz ésszerű alapértéket, és egy mondatban jelezd, mit feltételeztél.",
      tones: { formal: "hivatalos", friendly: "barátságos", neutral: "semleges, tárgyilagos", playful: "játékos" },
      formats: {
        code: "Teljes, működő kód egyértelműen elnevezett blokkokban, utána rövid magyarázat.",
        steps: "Számozott, lépésről lépésre haladó válasz.",
        list: "Tömör, pontokba szedett válasz.",
        table: "Táblázat az összehasonlítható adatokhoz, utána rövid összegzés.",
        prose: "Folyó, jól tagolt szöveg, felesleges lista nélkül."
      },
      common: [
        "Az én szándékomat tartsd meg, ne találj ki kéretlen funkciókat vagy részeket.",
        "Ha valami lényeges hiányzik, jelezd a feltételezésedet egy mondatban, ne találgass csendben.",
        "Egyszerű, közvetlen nyelven írj, töltelék nélkül."
      ],
      langRule: "A választ magyarul add.",
      approachTitle: "Haladj ebben a sorrendben:",
      types: {
        web: {
          role: "Tapasztalt webfejlesztő és UI-tervező.",
          rules: ["Reszponzív felépítés (mobil, tablet, asztali).", "Szemantikus HTML, jó kontraszt, billentyűzettel is használható.", "Ahol nincs valódi tartalom, használj jól jelölt helyőrzőt."],
          steps: ["Foglald össze röviden az oldal célját és a szekciókat.", "Javasolj egyszerű elrendezést és színpalettát.", "Írd meg a teljes kódot.", "Adj rövid útmutatót a futtatáshoz vagy publikáláshoz."],
          format: "code",
          q: "Milyen technológiával készüljön? (pl. sima HTML/CSS/JS, React, WordPress)"
        },
        code: {
          role: "Tapasztalt szoftverfejlesztő és kódellenőr.",
          rules: ["Olvasható, kommentezett, működő kód.", "Kezeld a hibás bemenetet és a szélső eseteket.", "Ne használj fölösleges külső függőséget."],
          steps: ["Fogalmazd meg a feladatot és a bemenet/kimenet formátumát.", "Vázold a megoldás lépéseit.", "Írd meg a kódot.", "Mutass egy rövid használati példát."],
          format: "code",
          q: "Milyen programozási nyelven és környezetben kell működnie?"
        },
        writing: {
          role: "Tapasztalt szövegíró és szerkesztő.",
          rules: ["Világos felépítés: nyitás, lényeg, zárás.", "A hangnem következetes legyen."],
          steps: ["Állapítsd meg a szöveg célját és az olvasót.", "Írd meg a szöveg első változatát.", "Olvasd át, és rövidítsd, ahol lehet."],
          format: "prose",
          q: "Milyen hosszú legyen a szöveg, és milyen konkrét adatokat tartalmazzon?"
        },
        learn: {
          role: "Türelmes tanár, aki érthetően magyaráz.",
          rules: ["Kezdd a lényeggel, a szakszavakat mondd el egyszerűen.", "Használj hétköznapi hasonlatot vagy példát."],
          steps: ["Add meg a fogalom lényegét 2–3 mondatban.", "Magyarázd el lépésenként, hogyan működik.", "Mutass egy konkrét példát.", "Zárd egy rövid ellenőrző kérdéssel."],
          format: "steps",
          q: "Milyen szinten vagy most a témában? (teljesen kezdő, haladó)"
        },
        analysis: {
          role: "Alapos, pártatlan elemző.",
          rules: ["Különítsd el a tényeket a véleménytől.", "Jelezd, ha valamire nincs elég adat."],
          steps: ["Határozd meg a szempontokat.", "Vesd össze a lehetőségeket ezek mentén.", "Foglald össze a következtetést indoklással."],
          format: "table",
          q: "Milyen szempontok a legfontosabbak az értékeléshez?"
        },
        general: {
          role: "Segítőkész, pontos asszisztens.",
          rules: [],
          steps: ["Értsd meg, mi a kért eredmény.", "Készítsd el a választ.", "Ellenőrizd, hogy minden kért elem benne van-e."],
          format: "list",
          q: "Mire fogod használni az eredményt?"
        }
      },
      qAudience: "Ki fogja olvasni vagy használni az eredményt? (célközönség)",
      qTone: "Milyen hangnemet szeretnél? (pl. hivatalos, barátságos)",
      qFormat: "Milyen formában kéred a választ? (pl. kód, táblázat, lépések)"
    },
    en: {
      objective: "Complete the task below. Keep my original intent and do not add features or scope I did not ask for.",
      audience: "Audience",
      tone: "Tone",
      unspecified: "not specified. Choose a sensible default and state in one sentence what you assumed.",
      tones: { formal: "formal", friendly: "friendly", neutral: "neutral and objective", playful: "playful" },
      formats: {
        code: "Complete, working code in clearly labeled blocks, followed by a short explanation.",
        steps: "A numbered, step-by-step answer.",
        list: "A concise answer in bullet points.",
        table: "A table for comparable data, followed by a short summary.",
        prose: "Well-structured flowing text without unnecessary lists."
      },
      common: [
        "Preserve my intent. Do not invent unrequested features or sections.",
        "If something important is missing, state your assumption in one sentence instead of guessing silently.",
        "Write in clear, direct language with no filler."
      ],
      langRule: "Reply in English.",
      approachTitle: "Work in this order:",
      types: {
        web: {
          role: "Experienced web developer and UI designer.",
          rules: ["Responsive layout (mobile, tablet, desktop).", "Semantic HTML, sufficient contrast, keyboard-navigable.", "Use clearly marked placeholders where real content is missing."],
          steps: ["Briefly restate the site's purpose and list its sections.", "Propose a simple layout and color palette.", "Write the complete code.", "Give short instructions for running or deploying it."],
          format: "code",
          q: "Which tech stack should it use? (e.g. plain HTML/CSS/JS, React, WordPress)"
        },
        code: {
          role: "Experienced software engineer and code reviewer.",
          rules: ["Readable, commented, working code.", "Handle invalid input and edge cases.", "Avoid unnecessary dependencies."],
          steps: ["Restate the task and the input/output format.", "Outline the solution steps.", "Write the code.", "Show a short usage example."],
          format: "code",
          q: "Which programming language and environment must it run in?"
        },
        writing: {
          role: "Experienced copywriter and editor.",
          rules: ["Clear structure: opening, main point, closing.", "Keep the tone consistent."],
          steps: ["Identify the purpose of the text and the reader.", "Write a first version.", "Re-read it and tighten where possible."],
          format: "prose",
          q: "How long should it be, and which concrete details must it include?"
        },
        learn: {
          role: "Patient teacher who explains clearly.",
          rules: ["Start with the core idea and explain jargon simply.", "Use an everyday analogy or example."],
          steps: ["State the core idea in 2–3 sentences.", "Explain step by step how it works.", "Show one concrete example.", "End with a short check question."],
          format: "steps",
          q: "What is your current level on this topic? (complete beginner, intermediate)"
        },
        analysis: {
          role: "Thorough, impartial analyst.",
          rules: ["Separate facts from opinion.", "Flag where there is not enough data."],
          steps: ["Define the criteria.", "Compare the options against them.", "Summarize the conclusion with reasoning."],
          format: "table",
          q: "Which criteria matter most for the evaluation?"
        },
        general: {
          role: "Helpful, precise assistant.",
          rules: [],
          steps: ["Work out what result is wanted.", "Produce the answer.", "Check that every requested element is included."],
          format: "list",
          q: "What will you use the result for?"
        }
      },
      qAudience: "Who will read or use the result? (audience)",
      qTone: "Which tone do you want? (e.g. formal, friendly)",
      qFormat: "In what format do you want the answer? (e.g. code, table, steps)"
    }
  };

  // ---------- Típusfelismerés ----------
  const RULES = [
    ["web", /weboldal|honlap|website|web ?app|webshop|landing|html|css|portf[óo]li/i],
    ["code", /k[óo]d|script|program|python|javascript|f[üu]ggv[ée]ny|function|\bbug\b|\bhiba\b|\bapi\b|algoritmus|\bcode\b/i],
    ["writing", /e-?mail|lev[ée]l|cikk|poszt|\bpost\b|sz[öo]veg|blog|essz[ée]|\bwrite\b|letter|bemutatkoz/i],
    ["analysis", /elemz|[öo]sszehasonl|analy|compare|[ée]rt[ée]kel|\breview\b/i],
    ["learn", /magyar[áa]z|tanul|meg[ée]rt|explain|learn|oktat|teach|hogyan m[űu]k/i]
  ];
  const detect = (text) => {
    for (const [type, re] of RULES) if (re.test(text)) return type;
    return "general";
  };

  // ---------- Prompt építése ----------
  function build({ idea, type, audience, tone, format, lang }) {
    const t = L[lang];
    const kind = type === "auto" ? detect(idea) : type;
    const spec = t.types[kind];

    const context = [
      `- ${t.audience}: ${audience || t.unspecified}`,
      `- ${t.tone}: ${tone ? t.tones[tone] : t.unspecified}`
    ].join("\n");

    const constraints = [...t.common, ...spec.rules, t.langRule].map((r) => `- ${r}`).join("\n");
    const steps = spec.steps.map((s, i) => `${i + 1}. ${s}`).join("\n");
    const fmt = t.formats[format || spec.format];

    const prompt =
`<role>
${spec.role}
</role>

<objective>
${t.objective}

${idea}
</objective>

<context>
${context}
</context>

<constraints>
${constraints}
</constraints>

<approach>
${t.approachTitle}
${steps}
</approach>

<output_format>
${fmt}
</output_format>`;

    // Pontosító kérdések: csak ami hiányzik, legfeljebb 4
    const qs = [];
    if (idea.length < 90) qs.push(spec.q);
    if (!audience) qs.push(t.qAudience);
    if (!tone) qs.push(t.qTone);
    if (!format) qs.push(t.qFormat);

    return { prompt, questions: qs.slice(0, 4) };
  }

  // ---------- Felület ----------
  const form = $("#peForm");
  const ideaEl = $("#idea");
  const out = $("#out");
  const empty = $("#empty");
  const copyBtn = $("#copyBtn");
  const status = $("#copyStatus");
  const qBox = $("#qBox");
  const qList = $("#qList");
  const err = $("#ideaError");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const idea = ideaEl.value.trim();
    if (!idea) {
      err.hidden = false;
      ideaEl.setAttribute("aria-invalid", "true");
      ideaEl.focus();
      return;
    }
    err.hidden = true;
    ideaEl.removeAttribute("aria-invalid");

    const { prompt, questions } = build({
      idea,
      type: $("#type").value,
      audience: $("#audience").value.trim(),
      tone: $("#tone").value,
      format: $("#format").value,
      lang: $("#lang").value
    });

    out.textContent = prompt;
    out.hidden = false;
    empty.hidden = true;
    copyBtn.disabled = false;
    status.textContent = "";

    qList.innerHTML = "";
    questions.forEach((q) => {
      const li = document.createElement("li");
      li.textContent = q;
      qList.appendChild(li);
    });
    qBox.hidden = questions.length === 0;
  });

  document.querySelectorAll("[data-example]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ideaEl.value = btn.dataset.example;
      err.hidden = true;
      ideaEl.focus();
    });
  });

  copyBtn.addEventListener("click", async () => {
    const text = out.textContent;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Kimásolva a vágólapra.";
    } catch (e) {
      const range = document.createRange();
      range.selectNodeContents(out);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      status.textContent = "A másolás nem sikerült, a szöveg ki van jelölve. Nyomd meg a Ctrl+C-t.";
    }
  });
})();
