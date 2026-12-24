(() => {
  "use strict";

  // Separate presenter scripts & cues (never rendered inside the main slide copy)
  const SCENES = [
    {
      id: 1,
      title: "Introduce Prima",
      script:
        "“Prima is the master brand for a growing family of business software products. Each product addresses a specific need, while belonging to one recognisable family.”",
      cue: "Pause on the complete Prima logo reveal before advancing to the tagline.",
      stops: [0.22, 0.78],
    },
    {
      id: 2,
      title: "Reveal the Prima Core",
      script:
        "“The dot is the Prima Core. It is the constant element that will appear in every Prima product logo—a visual expression of our shared foundation and identity.”",
      cue: "Hold on the highlighted dot, then scroll to assemble the arcs and reveal the complete Prima logo.",
      stops: [0.12, 0.42, 0.92],
    },
    {
      id: 3,
      title: "Explain the Prima symbol",
      script:
        "“The Core is our fixed anchor. Four stepped quarter-arcs interlock around it like clockwise turbine blades—turning static symmetry into forward momentum and driving the eye naturally left-to-right into the Prima wordmark.”",
      cue: "Step through Prima Core → Connected elements → Continuous progress → One product family → Complete logo.",
      stops: [0.14, 0.34, 0.54, 0.74, 0.92],
    },
    {
      id: 4,
      title: "Establish the brand hierarchy",
      script:
        "“Prima is the master brand. PrimaCloud sits within that family as its cloud ERP product. This structure gives future products space to develop their own identities while retaining a clear connection to Prima.”",
      cue: "Introduce PrimaCloud by name here; reserve its full logo reveal for Scene 5.",
      stops: [0.2, 0.52, 0.85],
    },
    {
      id: 5,
      title: "Introduce PrimaCloud",
      script:
        "“PrimaCloud brings the Prima vision into business operations. It connects accounting, inventory, sales, procurement, HR, and manufacturing through one shared database.”",
      cue: "Use the Prima Core dot as the visual bridge into the approved PrimaCloud symbol.",
      stops: [0.15, 0.52, 0.88],
    },
    {
      id: 6,
      title: "Explain the PrimaCloud identity",
      script:
        "“The Prima Core carries the family connection into this product. The cloud form expresses how the platform is delivered, while its connected elements reflect business functions working together. The complete symbol represents PrimaCloud as one unified ERP.”",
      cue: "Highlight Prima Core first, then Cloud foundation, Connected operations, One unified ERP, and the complete logo.",
      stops: [0.14, 0.34, 0.54, 0.74, 0.92],
    },
    {
      id: 7,
      title: "Bring the identity into everyday use",
      script:
        "“The identity moves from the brand story into the places people use the product. Across the application, browser, and devices, PrimaCloud remains recognisable through its symbol, typography, and colour.”",
      cue: "Pause on each moment: One Platform → Desktop → Mobile → App Icon & Favicon → Loaders.",
      stops: [0.10, 0.30, 0.50, 0.70, 0.90],
    },
    {
      id: 8,
      title: "Present the shared visual language",
      script:
        "“The identity extends beyond the logo. Colour, shapes derived from the symbols, and Gilroy typography create a consistent visual language across brand communications and product experiences.”",
      cue: "Move cleanly across Colour palette → Symbols on colour → Brand shapes → Gilroy typography.",
      stops: [0.12, 0.38, 0.64, 0.88],
    },
    {
      id: 9,
      title: "Close with the relationship",
      script:
        "“Prima gives the family its shared identity. PrimaCloud applies it to a specific business purpose. As the family grows, each product can take its own form while carrying the Prima Core forward.”",
      cue: "Highlight the Prima Core in both symbols, then settle on the complete logos for discussion.",
      stops: [0.25, 0.86],
    },
  ];

  const S8_LABELS = [
    "Colour establishes recognition.",
    "Both identities adapt across brand colours and gradients.",
    "Shapes extend the identity.",
    "Typography brings consistency.",
  ];

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * clamp01(t);
  const range = (p, start, end) => clamp01((p - start) / (end - start));

  const tracks = Array.from(document.querySelectorAll(".scene-track"));
  const hudIndex = document.getElementById("hud-index");
  const hudTitle = document.getElementById("hud-scene-title");
  const hudDots = document.getElementById("hud-dots");
  const chapterList = document.getElementById("chapter-list");
  const chapterToggle = document.getElementById("chapter-toggle");
  const chapterDrawer = document.getElementById("chapter-drawer");
  const notesToggle = document.getElementById("notes-toggle");
  const presenterDrawer = document.getElementById("presenter-drawer");
  const scriptSceneLabel = document.getElementById("script-scene-label");
  const scriptText = document.getElementById("script-text");
  const scriptCue = document.getElementById("script-cue");
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  const fullscreenBtn = document.getElementById("fullscreen-toggle");

  // Build chapter dots & drawer items
  const dotEls = [];
  const chapterBtns = [];

  SCENES.forEach((scene, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "hud-dot";
    dot.setAttribute("aria-label", `Scene ${scene.id}: ${scene.title}`);
    dot.title = `${scene.id}. ${scene.title}`;
    dot.addEventListener("click", () => scrollToSceneStop(idx, 0));
    hudDots.appendChild(dot);
    dotEls.push(dot);

    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML = `<span class="chapter-num">${scene.id}</span><span>${scene.title}</span>`;
    btn.addEventListener("click", () => {
      scrollToSceneStop(idx, 0);
      setDrawer(chapterDrawer, chapterToggle, false);
    });
    li.appendChild(btn);
    chapterList.appendChild(li);
    chapterBtns.push(btn);
  });

  // Scene-specific cached DOM refs
  const s3Items = Array.from(document.querySelectorAll(".s3-grid .breakdown-item"));
  const s3Finale = document.querySelector(".s3-finale");
  const s3TurbineVisual = document.getElementById("s3-turbine-visual");
  const s6Items = Array.from(document.querySelectorAll(".s6-grid .breakdown-item"));
  const s6Finale = document.querySelector(".s6-finale");
  const s7Panels = Array.from(document.querySelectorAll(".s7-panel"));
  const s7Pills = Array.from(document.querySelectorAll(".s7-pill"));
  const s8Moments = Array.from(document.querySelectorAll(".s8-moment"));
  const s8Tabs = Array.from(document.querySelectorAll(".s8-tab"));
  const s8Supporting = document.getElementById("s8-supporting");
  const brandShapeArcs = Array.from(document.querySelectorAll(".brand-shape-arc"));

  // Randomized rotate-and-stop choreography for Scene 8 Brand Shapes arcs
  const arcStates = brandShapeArcs.map((el) => ({
    el,
    angle: 0,
    step: Number(el.dataset.step) || 90,
    timer: 0,
  }));
  let shapesMotionActive = false;

  function scheduleArcTurn(state, initial = false) {
    if (!shapesMotionActive) return;
    const delay = initial
      ? 250 + Math.random() * 1400
      : 1100 + Math.random() * 2600;
    state.timer = window.setTimeout(() => {
      if (!shapesMotionActive) return;
      const dir = Math.random() < 0.5 ? 1 : -1;
      const mult = state.step === 90 && Math.random() < 0.35 ? 2 : 1;
      state.angle += dir * state.step * mult;
      state.el.style.transform = `rotate(${state.angle}deg)`;
      scheduleArcTurn(state, false);
    }, delay);
  }

  function setShapesMotion(active) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) active = false;
    if (active === shapesMotionActive) return;
    shapesMotionActive = active;
    arcStates.forEach((state) => {
      window.clearTimeout(state.timer);
      state.timer = 0;
      if (active) scheduleArcTurn(state, true);
    });
  }

  // Direct pill/tab click jumps inside Scene 7 & Scene 8
  s7Pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const m = Number(pill.dataset.jumpMoment);
      scrollToSceneStop(6, m);
    });
  });

  s8Tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const m = Number(tab.dataset.jumpMoment);
      scrollToSceneStop(7, m);
    });
  });

  // Interactive Gilroy weight preview inside Scene 8 Moment 2
  const typeSpecimenAa = document.getElementById("type-specimen-aa");
  const typeSpecimenMeta = document.getElementById("type-specimen-meta");
  const weightBtns = Array.from(document.querySelectorAll(".type-col-weights .tw"));

  function selectWeight(btn) {
    if (!typeSpecimenAa || !typeSpecimenMeta) return;
    typeSpecimenAa.style.fontWeight = btn.dataset.weight || "700";
    typeSpecimenMeta.textContent = btn.dataset.label || "Bold · 700";
    weightBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
  }

  weightBtns.forEach((btn) => {
    btn.addEventListener("click", () => selectWeight(btn));
    btn.addEventListener("mouseenter", () => selectWeight(btn));
  });

  let activeSceneIdx = -1;

  function setDrawer(drawer, trigger, open) {
    drawer.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
  }

  chapterToggle.addEventListener("click", () => {
    const next = chapterDrawer.hidden;
    setDrawer(chapterDrawer, chapterToggle, next);
    if (next) setDrawer(presenterDrawer, notesToggle, false);
  });

  notesToggle.addEventListener("click", () => {
    const next = presenterDrawer.hidden;
    setDrawer(presenterDrawer, notesToggle, next);
    if (next) setDrawer(chapterDrawer, chapterToggle, false);
  });

  document.querySelectorAll(".drawer-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.close;
      if (id === "chapter-drawer") setDrawer(chapterDrawer, chapterToggle, false);
      if (id === "presenter-drawer") setDrawer(presenterDrawer, notesToggle, false);
    });
  });

  fullscreenBtn.addEventListener("click", toggleFullscreen);

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  // Compute target scroll Y for any (sceneIndex, beatIndex)
  function getStopScrollY(sceneIdx, beatIdx) {
    const track = tracks[sceneIdx];
    const scene = SCENES[sceneIdx];
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const stopP = scene.stops[Math.min(beatIdx, scene.stops.length - 1)] ?? 0;
    return track.offsetTop + scrollable * stopP;
  }

  function getAllStops() {
    const list = [];
    SCENES.forEach((scene, sIdx) => {
      scene.stops.forEach((_, bIdx) => {
        list.push({ sIdx, bIdx, y: getStopScrollY(sIdx, bIdx) });
      });
    });
    return list;
  }

  function scrollToSceneStop(sceneIdx, beatIdx, instant = false) {
    const y = getStopScrollY(sceneIdx, beatIdx);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: y,
      behavior: instant || reduce ? "auto" : "smooth",
    });
  }

  function stepBy(delta) {
    const stops = getAllStops();
    const y = window.scrollY;
    const threshold = 48;
    if (delta > 0) {
      const next = stops.find((s) => s.y > y + threshold);
      if (next) scrollToSceneStop(next.sIdx, next.bIdx);
    } else {
      for (let i = stops.length - 1; i >= 0; i--) {
        if (stops[i].y < y - threshold) {
          scrollToSceneStop(stops[i].sIdx, stops[i].bIdx);
          return;
        }
      }
      scrollToSceneStop(0, 0);
    }
  }

  prevBtn.addEventListener("click", () => stepBy(-1));
  nextBtn.addEventListener("click", () => stepBy(1));

  // Keyboard navigation (instant jump on number keys; step on arrows/Space; N/F/C/Esc)
  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      scrollToSceneStop(0, 0);
    } else if (e.key === "End") {
      e.preventDefault();
      scrollToSceneStop(SCENES.length - 1, SCENES[SCENES.length - 1].stops.length - 1);
    } else if (e.key >= "1" && e.key <= "9") {
      const idx = Number(e.key) - 1;
      if (idx < SCENES.length) {
        e.preventDefault();
        scrollToSceneStop(idx, 0, true);
      }
    } else if (e.key === "n" || e.key === "N") {
      e.preventDefault();
      const next = presenterDrawer.hidden;
      setDrawer(presenterDrawer, notesToggle, next);
      if (next) setDrawer(chapterDrawer, chapterToggle, false);
    } else if (e.key === "c" || e.key === "C") {
      e.preventDefault();
      const next = chapterDrawer.hidden;
      setDrawer(chapterDrawer, chapterToggle, next);
      if (next) setDrawer(presenterDrawer, notesToggle, false);
    } else if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      toggleFullscreen();
    } else if (e.key === "Escape") {
      setDrawer(chapterDrawer, chapterToggle, false);
      setDrawer(presenterDrawer, notesToggle, false);
    }
  });

  function updateHUD(idx) {
    if (idx === activeSceneIdx && hudTitle.textContent === SCENES[idx].title) return;
    activeSceneIdx = idx;
    const scene = SCENES[idx];
    hudIndex.textContent = `${scene.id} / ${SCENES.length}`;
    hudTitle.textContent = scene.title;
    scriptSceneLabel.textContent = `Scene ${scene.id} — ${scene.title}`;
    scriptText.textContent = scene.script;
    scriptCue.textContent = scene.cue;

    dotEls.forEach((d, i) => d.classList.toggle("is-active", i === idx));
    chapterBtns.forEach((b, i) => b.classList.toggle("is-active", i === idx));
  }

  // Per-scene choreography updaters
  function updateScene1(el, p) {
    el.style.setProperty("--s1-reveal", String(lerp(0.85, 1, range(p, 0, 0.2))));
    el.style.setProperty("--s1-tag", String(range(p, 0.35, 0.65)));
    el.style.setProperty("--s1-cue", String(1 - range(p, 0.08, 0.25)));
  }

  function updateScene2(el, p) {
    // Discrete GPU-composited choreography states so CSS transitions never fight scroll frames:
    // State 0 (p < 0.22): Complete enlarged Prima symbol centered
    // State 1 (.is-core, 0.22 <= p < 0.58): Surrounding arcs drift & dim; Prima Core spotlight + copy
    // State 2 (.is-assembled, p >= 0.58): Staggered clockwise arc lock-in → symbol glides left → Prima wordmark reveals
    const isCore = p >= 0.22 && p < 0.58;
    const isAssembled = p >= 0.58;
    el.classList.toggle("is-core", isCore);
    el.classList.toggle("is-assembled", isAssembled);
  }

  function updateBreakdown(items, finale, p, turbineEl) {
    let activeStep = 0;
    if (p < 0.24) activeStep = 0;
    else if (p < 0.44) activeStep = 1;
    else if (p < 0.64) activeStep = 2;
    else if (p < 0.82) activeStep = 3;
    else activeStep = 4; // Finale: complete symbol + wordmark

    items.forEach((item, i) => {
      item.classList.toggle("is-revealed", i <= activeStep);
      item.classList.toggle("is-active", i === activeStep || activeStep === 4);
    });
    finale.classList.toggle("is-visible", activeStep === 4);
    if (turbineEl && !turbineEl.dataset.hoverStep) {
      turbineEl.dataset.activeStep = String(activeStep);
    }
  }

  function updateScene4(el, p) {
    el.style.setProperty("--s4-master", String(range(p, 0.02, 0.22)));
    el.style.setProperty("--s4-branch", String(range(p, 0.26, 0.56)));
    el.style.setProperty("--s4-children", String(range(p, 0.52, 0.78)));
  }

  function updateScene5(el, p) {
    // State 0 (p < 0.24): Prima turbine symbol centered with glowing Prima Core
    // State 1 (.is-core, 0.24 <= p < 0.56): Prima arcs dissolve; single glowing Core holds center
    // State 2 (.is-cloud, p >= 0.56): Glowing Core glides smoothly into PrimaCloud → arcs & wordmark bloom
    el.classList.toggle("is-core", p >= 0.24 && p < 0.56);
    el.classList.toggle("is-cloud", p >= 0.56);
  }

  function updateScene7(p) {
    let m = 0;
    if (p < 0.20) m = 0;
    else if (p < 0.40) m = 1;
    else if (p < 0.60) m = 2;
    else if (p < 0.80) m = 3;
    else m = 4;

    s7Panels.forEach((panel, i) => panel.classList.toggle("is-active", i === m));
    s7Pills.forEach((pill, i) => pill.classList.toggle("is-active", i === m));
  }

  let s8ActiveMoment = 0;

  function updateScene8(p) {
    let m = 0;
    if (p < 0.26) m = 0;
    else if (p < 0.52) m = 1;
    else if (p < 0.76) m = 2;
    else m = 3;
    s8ActiveMoment = m;

    s8Moments.forEach((moment, i) => moment.classList.toggle("is-active", i === m));
    s8Tabs.forEach((tab, i) => tab.classList.toggle("is-active", i === m));
    if (s8Supporting.textContent !== S8_LABELS[m]) {
      s8Supporting.textContent = S8_LABELS[m];
    }
  }

  function updateScene9(el, p) {
    // Highlight Prima Core in both symbols, then restore full logos into a stable closing frame
    const highlight = clamp01(range(p, 0.08, 0.32) - range(p, 0.52, 0.78));
    el.style.setProperty("--s9-surrounding", String(lerp(1, 0.22, highlight)));
    el.style.setProperty("--s9-core-glow", String(highlight));
  }

  let rafId = 0;

  function render() {
    rafId = 0;
    const vh = window.innerHeight || 1;
    const scrollY = window.scrollY;
    let currentIdx = 0;

    tracks.forEach((track, idx) => {
      const top = track.offsetTop;
      const scrollable = Math.max(1, track.offsetHeight - vh);
      const p = clamp01((scrollY - top) / scrollable);
      track.style.setProperty("--p", p.toFixed(4));

      if (scrollY + vh * 0.45 >= top) {
        currentIdx = idx;
      }

      switch (idx) {
        case 0:
          updateScene1(track, p);
          break;
        case 1:
          updateScene2(track, p);
          break;
        case 2:
          updateBreakdown(s3Items, s3Finale, p, s3TurbineVisual);
          break;
        case 3:
          updateScene4(track, p);
          break;
        case 4:
          updateScene5(track, p);
          break;
        case 5:
          updateBreakdown(s6Items, s6Finale, p);
          break;
        case 6:
          updateScene7(p);
          break;
        case 7:
          updateScene8(p);
          break;
        case 8:
          updateScene9(track, p);
          break;
      }
    });

    updateHUD(currentIdx);
    setShapesMotion(currentIdx === 7 && s8ActiveMoment === 2);
  }

  // Interactive Scene 7 desktop webapp screen switcher
  const mockWebappObj = document.getElementById("mock-webapp-object");
  const mockAddressUrl = document.getElementById("mock-address-url");
  const mockScreenTabs = Array.from(document.querySelectorAll(".mock-screen-tab"));

  if (mockWebappObj && mockScreenTabs.length) {
    mockScreenTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const src = tab.getAttribute("data-src");
        const url = tab.getAttribute("data-url");
        const label = tab.getAttribute("data-label");
        if (src) mockWebappObj.setAttribute("data", src);
        if (label) mockWebappObj.setAttribute("aria-label", label);
        if (url && mockAddressUrl) mockAddressUrl.textContent = url;
        mockScreenTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
      });
    });
  }

  function requestRender() {
    if (!rafId) rafId = window.requestAnimationFrame(render);
  }

  window.addEventListener("scroll", requestRender, { passive: true });
  window.addEventListener("resize", requestRender);

  // Initial paint (supports optional ?scene=1..9&p=0..1&notes=1 deep links)
  const params = new URLSearchParams(window.location.search);
  const startScene = Number(params.get("scene"));
  if (startScene >= 1 && startScene <= SCENES.length) {
    const idx = startScene - 1;
    const pParam = params.get("p");
    const track = tracks[idx];
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetP = pParam !== null ? clamp01(Number(pParam)) : SCENES[idx].stops[0];
    window.scrollTo(0, track.offsetTop + scrollable * targetP);
  }
  if (params.get("notes") === "1") {
    setDrawer(presenterDrawer, notesToggle, true);
  }
  // Interactive Scene 3 Forward Turbine hover/click inspection
  if (s3TurbineVisual && s3Items.length) {
    s3Items.forEach((item, i) => {
      item.addEventListener("mouseenter", () => {
        s3TurbineVisual.dataset.hoverStep = String(i);
        s3TurbineVisual.dataset.activeStep = String(i);
      });
      item.addEventListener("mouseleave", () => {
        delete s3TurbineVisual.dataset.hoverStep;
        requestRender();
      });
      item.addEventListener("click", () => scrollToSceneStop(2, i));
    });
  }

  // Live 4-world brand theme switcher (2 Dark, 2 Light; 2 Blue, 2 Non-Blue)
  const THEMES = {
    neon: {
      swatches: {
        white: ["#F4F6FA", "R244 G246 B250", "Cloud White · Canvas"],
        cyan: ["#53CCF2", "R83 G204 B242", "Sky Cyan · Motion"],
        navy: ["#090E3E", "R9 G14 B62", "Deep Navy · Anchor"],
        green: ["#CBFF4D", "R203 G255 B77", "Signal Neon · Prima Core"],
        blue: ["#2E6BE0", "R46 G107 B224", "Prima Blue · Primary"],
      },
      stops: ["#CBFF4D", "#53CCF2", "#2E6BE0", "#090E3E"],
      coreRule: [
        "Dark surfaces & dark pills · #CBFF4D",
        "15.1:1 contrast — full Signal Neon intensity",
        "White & light UI · #16A34A companion",
        "Steps to optical emerald on white (or seat #CBFF4D in a dark badge)",
      ],
    },
    daylight: {
      swatches: {
        white: ["#EEF4FD", "R238 G244 B253", "Ice Surface · Canvas"],
        cyan: ["#0EA5E9", "R14 G165 B233", "Sky Electric · Motion"],
        navy: ["#16191B", "R22 G25 B27", "Obsidian · Editorial Ink"],
        green: ["#FF6430", "R255 G100 B48", "Signal Orange · Prima Core"],
        blue: ["#0055FF", "R0 G85 B255", "Electric Cobalt · Primary"],
      },
      stops: ["#FF6430", "#0EA5E9", "#0055FF", "#16191B"],
      coreRule: [
        "Dark badges & accents · #FF6430",
        "5.6:1 contrast on Obsidian #16191B",
        "White & Ice canvas · #FF6430 Core",
        "3.1:1 graphic contrast — engineered for daylight-first UI",
      ],
    },
    carbon: {
      swatches: {
        white: ["#F5F5F2", "R245 G245 B242", "Warm Alabaster · Ink"],
        cyan: ["#2DD4BF", "R45 G212 B191", "Mint Teal · Motion"],
        navy: ["#111315", "R17 G19 B21", "Matte Obsidian · Canvas"],
        green: ["#CBFF4D", "R203 G255 B77", "Signal Neon · Prima Core"],
        blue: ["#0D9488", "R13 G148 B136", "Deep Teal · Primary"],
      },
      stops: ["#CBFF4D", "#2DD4BF", "#0D9488", "#111315"],
      coreRule: [
        "Matte Obsidian surfaces · #CBFF4D",
        "16.8:1 contrast — non-blue industrial precision",
        "White & light UI · #16A34A companion",
        "Steps to optical emerald on white (or dark-backed #CBFF4D pill)",
      ],
    },
    forest: {
      swatches: {
        white: ["#ECECE4", "R236 G236 B228", "Warm Paper · Surface"],
        cyan: ["#22C55E", "R34 G197 B94", "Fresh Sage · Motion"],
        navy: ["#141A17", "R20 G26 B23", "Forest Ink · Typography"],
        green: ["#E85D2A", "R232 G93 B42", "Terracotta · Prima Core"],
        blue: ["#0F6E4A", "R15 G110 B74", "Forest Emerald · Primary"],
      },
      stops: ["#E85D2A", "#22C55E", "#0F6E4A", "#141A17"],
      coreRule: [
        "Dark Forest badges · #E85D2A",
        "5.4:1 contrast on Forest Ink #141A17",
        "Warm Paper canvas · #E85D2A Core",
        "3.5:1 graphic contrast — calm, trustworthy non-blue ERP",
      ],
    },
  };

  const THEME_ORDER = ["neon", "daylight", "carbon", "forest"];
  const themeBtns = Array.from(document.querySelectorAll(".theme-btn"));
  const ccrDarkTitle = document.getElementById("ccr-dark-title");
  const ccrDarkSub = document.getElementById("ccr-dark-sub");
  const ccrLightTitle = document.getElementById("ccr-light-title");
  const ccrLightSub = document.getElementById("ccr-light-sub");

  function applyTheme(name, persist = true) {
    const key = THEMES[name] ? name : "neon";
    document.body.dataset.theme = key;
    const cfg = THEMES[key];

    Object.entries(cfg.swatches).forEach(([slot, [hex, rgb, role]]) => {
      const card = document.querySelector(`.swatch[data-swatch="${slot}"]`);
      if (!card) return;
      const strong = card.querySelector("strong");
      const spans = card.querySelectorAll("span");
      if (strong) strong.textContent = hex;
      if (spans[0]) spans[0].textContent = rgb;
      if (spans[1]) spans[1].textContent = role;
    });

    cfg.stops.forEach((hex, i) => {
      const em = document.querySelector(`[data-stop="${i}"]`);
      if (em) em.textContent = hex;
    });

    if (cfg.coreRule && ccrDarkTitle && ccrDarkSub && ccrLightTitle && ccrLightSub) {
      [ccrDarkTitle.textContent, ccrDarkSub.textContent, ccrLightTitle.textContent, ccrLightSub.textContent] = cfg.coreRule;
    }

    themeBtns.forEach((btn) => {
      const active = btn.dataset.themeChoice === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    if (persist) {
      try {
        window.localStorage.setItem("prima-brand-theme", key);
      } catch (_) {}
    }
  }

  themeBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.themeChoice));
  });

  window.addEventListener("keydown", (e) => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === "t" || e.key === "T") {
      const cur = document.body.dataset.theme || "neon";
      const next = THEME_ORDER[(THEME_ORDER.indexOf(cur) + 1) % THEME_ORDER.length];
      applyTheme(next);
    }
  });

  const urlTheme = params.get("theme");
  let savedTheme = null;
  try {
    savedTheme = window.localStorage.getItem("prima-brand-theme");
  } catch (_) {}
  applyTheme(urlTheme || savedTheme || "neon", false);

  updateHUD(0);
  render();
})();
