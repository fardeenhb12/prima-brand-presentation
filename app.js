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
      cue: "Follow the clockwise chase around the fixed Prima Core, then advance to the symbol breakdown.",
      stops: [0.12],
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
      cue: "Show the palette, symbols, shapes, and type. Open Choose a direction. Compare the Projects screen in Prima Neon and Daylight Cobalt, then ask which direction the client wants to develop.",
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
    if (viewer.open || comparison.open) return;
    if (e.key === " " && e.target.closest?.("button")) return;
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

  const loaderButtons = document.querySelectorAll("[data-loader]");
  const loaderItems = document.querySelectorAll(".loader-item");
  function showLoader(index) {
    loaderItems.forEach((item, i) => { item.hidden = i !== index; });
    loaderButtons.forEach(button => button.setAttribute("aria-pressed", String(Number(button.dataset.loader) === index)));
  }
  loaderButtons.forEach(button => button.addEventListener("click", () => showLoader(Number(button.dataset.loader))));
  showLoader(0);

  function updateScene7(p) {
    let m = 0;
    if (p < 0.20) m = 0;
    else if (p < 0.40) m = 1;
    else if (p < 0.60) m = 2;
    else if (p < 0.80) m = 3;
    else m = 4;

    s7Panels.forEach((panel, i) => {
      panel.classList.toggle("is-active", i === m);
      panel.inert = i !== m;
    });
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

    tracks[0].classList.toggle("opening-visible", currentIdx === 0);
    tracks[1].classList.toggle("core-visible", currentIdx === 1);
    tracks[6].classList.toggle("application-visible", currentIdx === 6);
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
        white: ["#F2F5FF", "R242 G245 B255", "Ice Mist · Canvas"],
        cyan: ["#7C93FF", "R124 G147 B255", "Periwinkle Sky · Motion"],
        navy: ["#1D2659", "R29 G38 B89", "Space Indigo · Anchor"],
        green: ["#6FF24B", "R111 G242 B75", "Laser Green · Prima Core"],
        blue: ["#4E63D9", "R78 G99 B217", "Slate Indigo · Primary"],
      },
      stops: ["#6FF24B", "#7C93FF", "#4E63D9", "#1D2659"],
      coreRule: [
        "Dark surfaces & dark pills · #6FF24B",
        "11.2:1 contrast on Space Indigo #1D2659 — full Laser Green energy",
        "White & light UI · #1E9E3E companion",
        "Steps to optical emerald on white (or seat #6FF24B in a dark badge)",
      ],
      webapp: {
        railWordmark: "#FFFFFF",
        railLogoBlue: "#7C93FF",
        divider: "#E3E8F9",
        sectionFill: "#F2F5FF",
        mutedText: "#56608C",
        bodyText: "#313A69",
        accountInk: "#FFFFFF",
        ink: "#1D2659",
        sidebarBg: "#1D2659",
        sidebarLine: "#2C387A",
        inputBg: "#161E47",
        inputBorder: "#34428C",
        activePill: "#2D3B87",
        core: "#6FF24B",
        accentCyan: "#7C93FF",
        primary: "#4E63D9",
        blockSecondary: "#2C3980",
        blockTertiary: "#1E9E3E",
        logoPrimary: "#4E63D9",
        logoCyan: "#7C93FF",
        sidebarIcon: "#98A4D6",
        sidebarMuted: "#A5B0DE",
        sidebarLabel: "#D8DFFA",
        chipBg: "#EAEFFF",
      },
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
      webapp: {
        railWordmark: "#142039",
        railLogoBlue: "#0055D8",
        divider: "#D6E1EF",
        sectionFill: "#F1F5FB",
        mutedText: "#536276",
        bodyText: "#29394F",
        accountInk: "#142039",
        ink: "#16191B",
        sidebarBg: "#EFF4FB",
        sidebarLine: "#CBD8E7",
        inputBg: "#FFFFFF",
        inputBorder: "#C4D1E1",
        activePill: "#0055FF",
        core: "#FF6430",
        accentCyan: "#FFFFFF",
        primary: "#0055FF",
        blockSecondary: "#16191B",
        blockTertiary: "#EA580C",
        logoPrimary: "#0055FF",
        logoCyan: "#0EA5E9",
        sidebarIcon: "#526780",
        sidebarMuted: "#51647B",
        sidebarLabel: "#2B405B",
        chipBg: "#EEF4FD",
      },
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
      webapp: {
        railWordmark: "#F5F5F2",
        railLogoBlue: "#2FC3AE",
        divider: "#D4DFDC",
        sectionFill: "#F0F5F3",
        mutedText: "#52645E",
        bodyText: "#253E36",
        accountInk: "#FFFFFF",
        ink: "#111315",
        sidebarBg: "#111315",
        sidebarLine: "#23272D",
        inputBg: "#1A1D21",
        inputBorder: "#2D3239",
        activePill: "#134E4A",
        core: "#CBFF4D",
        accentCyan: "#2DD4BF",
        primary: "#087569",
        blockSecondary: "#1F2937",
        blockTertiary: "#15803D",
        logoPrimary: "#0D9488",
        logoCyan: "#2DD4BF",
        sidebarIcon: "#9CA3AF",
        sidebarMuted: "#9CA3AF",
        sidebarLabel: "#E5E7EB",
        chipBg: "#E6F7F5",
      },
    },
    iris: {
      swatches: {
        white: ["#F1EFF9", "R241 G239 B249", "Iris Mist · Surface"],
        cyan: ["#8B7BFF", "R139 G123 B255", "Periwinkle · Motion"],
        navy: ["#141126", "R20 G17 B38", "Deep Plum Ink · Anchor"],
        green: ["#00B87C", "R0 G184 B124", "Vivid Mint · Prima Core"],
        blue: ["#5B3DF5", "R91 G61 B245", "Electric Iris · Primary"],
      },
      stops: ["#00B87C", "#8B7BFF", "#5B3DF5", "#141126"],
      coreRule: [
        "Deep Plum badges · #2EE6A6",
        "12.9:1 contrast on Deep Plum #141126",
        "Warm Alabaster UI · #00B87C Core",
        "3.1:1+ graphic contrast — flagship modern product palette",
      ],
      webapp: {
        railWordmark: "#301D60",
        railLogoBlue: "#6242C4",
        divider: "#DED9EA",
        sectionFill: "#F5F2F9",
        mutedText: "#645873",
        bodyText: "#40324E",
        accountInk: "#301D60",
        ink: "#141126",
        sidebarBg: "#F2EFF9",
        sidebarLine: "#D9D1E7",
        inputBg: "#FFFDFF",
        inputBorder: "#D2C9E3",
        activePill: "#36257D",
        core: "#2EE6A6",
        accentCyan: "#A78BFA",
        primary: "#5B3DF5",
        blockSecondary: "#2E2163",
        blockTertiary: "#008F61",
        logoPrimary: "#5B3DF5",
        logoCyan: "#8B7BFF",
        sidebarIcon: "#6A5888",
        sidebarMuted: "#635475",
        sidebarLabel: "#49385F",
        chipBg: "#F1EFF9",
      },
    },
  };

  const THEME_ORDER = ["neon", "daylight", "carbon", "iris"];
  const themeBtns = Array.from(document.querySelectorAll(".theme-btn"));
  const ccrDarkTitle = document.getElementById("ccr-dark-title");
  const ccrDarkSub = document.getElementById("ccr-dark-sub");
  const ccrLightTitle = document.getElementById("ccr-light-title");
  const ccrLightSub = document.getElementById("ccr-light-sub");

  const viewer = document.querySelector("#app-viewer");
  const viewerArt = document.querySelector("#viewer-art");
  const screenSelect = document.querySelector("#viewer-screen");
  const themeSelect = document.querySelector("#viewer-theme");
  mockScreenTabs.forEach((tab, index) => screenSelect.add(new Option(tab.textContent, index)));
  themeBtns.forEach(button => themeSelect.add(new Option(button.textContent.trim(), button.dataset.themeChoice)));

  function syncViewerScreen() {
    const tab = mockScreenTabs.find(tab => tab.classList.contains("is-active"));
    screenSelect.value = mockScreenTabs.indexOf(tab);
    viewerArt.setAttribute("data", tab.dataset.src);
    viewerArt.setAttribute("aria-label", tab.dataset.label);
  }

  document.querySelector("#expand-app").addEventListener("click", () => {
    syncViewerScreen();
    viewer.showModal();
    viewer.querySelector(".viewer-shell").requestFullscreen?.().catch(() => {});
  });
  document.querySelector("#close-viewer").addEventListener("click", () => viewer.close());
  viewer.addEventListener("close", () => {
    if (document.fullscreenElement === viewer.firstElementChild) document.exitFullscreen().catch(() => {});
  });
  screenSelect.addEventListener("change", () => {
    mockScreenTabs[Number(screenSelect.value)].click();
    syncViewerScreen();
  });
  themeSelect.addEventListener("change", () => applyTheme(themeSelect.value));
  viewerArt.addEventListener("load", () => themeWebappSvg(document.body.dataset.theme, viewerArt));

  function fitLaptopScreen() {
    const svg = mockWebappObj.contentDocument?.documentElement;
    const width = mockWebappObj.clientWidth;
    if (!svg?.viewBox || !width || !mockWebappObj.clientHeight) return;
    const sourceWidth = Number(svg.getAttribute("width"));
    const sourceHeight = Number(svg.getAttribute("height"));
    const height = Math.max(sourceHeight, sourceWidth * mockWebappObj.clientHeight / width);
    const artwork = svg.querySelector("g[clip-path]");
    const rail = artwork?.querySelector('path[d^="M0 0H232V"][fill="#090E3E"]');
    if (!rail) return;

    svg.setAttribute("viewBox", `0 0 ${sourceWidth} ${height}`);
    svg.setAttribute("preserveAspectRatio", "xMinYMin meet");
    svg.style.background = "white";
    svg.querySelector("clipPath[id^='clip0_'] rect")?.setAttribute("height", height);
    rail.setAttribute("transform", `scale(1 ${height / sourceHeight})`);

    // Keep the account controls at the foot of the taller canvas.
    let footer = artwork.querySelector(".laptop-account");
    if (!footer) {
      const items = [...artwork.children].filter(el => {
        if (!el.getBBox || el.matches("mask,defs,clipPath")) return false;
        const box = el.getBBox();
        return box.width > 0 && box.x < 232 && box.x + box.width <= 233 &&
          box.y >= sourceHeight - 52 && box.y < sourceHeight;
      });
      footer = svg.ownerDocument.createElementNS(svg.namespaceURI, "g");
      footer.classList.add("laptop-account");
      artwork.append(footer);
      footer.append(...items);
    }
    footer.setAttribute("transform", `translate(0 ${height - sourceHeight})`);
  }
  new ResizeObserver(fitLaptopScreen).observe(mockWebappObj);

  function themeWebappSvg(themeKey, object = mockWebappObj) {
    if (!mockWebappObj) return;
    const w = (THEMES[themeKey] || THEMES.neon).webapp;
    let svgDoc;
    try {
      svgDoc = object.contentDocument;
    } catch (_) {
      return;
    }
    if (!svgDoc || !svgDoc.documentElement) return;
    let styleEl = svgDoc.getElementById("theme-override");
    if (!styleEl) {
      styleEl = svgDoc.createElementNS("http://www.w3.org/2000/svg", "style");
      styleEl.id = "theme-override";
      svgDoc.documentElement.appendChild(styleEl);
    }
    if (object === mockWebappObj) fitLaptopScreen();
    const logo = svgDoc.getElementById("primacloud-logo");
    logo?.setAttribute("transform", "translate(13, 8) scale(.132)");
    styleEl.textContent = `
      #primacloud-logo path[fill="white"] { fill: ${w.railWordmark}; }
      text[x="44.0"][fill="#FFFFFF"] { fill: ${w.accountInk}; }
      [fill="#DCE3F2"] { fill: ${w.divider}; }
      [stroke="#DCE3F2"] { stroke: ${w.divider}; }
      [fill="#F4F6FA"], [fill="#F7F7F8"] { fill: ${w.sectionFill}; }
      [fill="#5E678A"] { fill: ${w.mutedText}; }
      [stroke="#5E678A"] { stroke: ${w.mutedText}; }
      [fill="#3A4369"] { fill: ${w.bodyText}; }
      [stroke="#3A4369"] { stroke: ${w.bodyText}; }
      [fill="#090E3E"] { fill: ${w.ink}; }
      [stroke="#090E3E"] { stroke: ${w.ink}; }
      path[d^="M0 0H232V"][fill="#090E3E"] { fill: ${w.sidebarBg}; }
      [fill="#19225C"] { fill: ${w.sidebarLine}; }
      [fill="#121A54"] { fill: ${w.inputBg}; }
      [fill="#242E6E"] { fill: ${w.inputBorder}; }
      [fill="#1A2B6E"] { fill: ${w.activePill}; }
      rect[fill="#CBFF4D"] { fill: ${w.core}; }
      [stroke="#53CCF2"] { stroke: ${w.accentCyan}; }
      [fill="#2E6BE0"] { fill: ${w.primary}; }
      [fill="#1E2B6D"] { fill: ${w.blockSecondary}; }
      [fill="#1F8A4C"] { fill: ${w.blockTertiary}; }
      #primacloud-logo path[stroke="#1B7BFF"] { stroke: ${w.railLogoBlue}; }
      #primacloud-logo path[stroke="#00D8FF"] { stroke: ${w.logoCyan}; }
      #primacloud-logo circle[fill="#CBFF4D"] { fill: ${w.core}; }
      stop[stop-color="#1B7BFF"] { stop-color: ${w.logoPrimary}; }
      stop[stop-color="#00D8FF"] { stop-color: ${w.logoCyan}; }
      [stroke="#8A99C4"] { stroke: ${w.sidebarIcon}; }
      [stroke="#9AA6CC"] { stroke: ${w.sidebarMuted}; }
      [fill="#9AA6CC"] { fill: ${w.sidebarMuted}; }
      [fill="#CBD4EC"] { fill: ${w.sidebarLabel}; }
      [fill="#EAF0FA"] { fill: ${w.chipBg}; }
    `;
  }

  if (mockWebappObj) {
    mockWebappObj.addEventListener("load", () => {
      themeWebappSvg(document.body.dataset.theme || "neon");
    });
  }

  const comparison = document.querySelector("#palette-comparison");
  for (const button of themeBtns) {
    const key = button.dataset.themeChoice;
    const cfg = THEMES[key];
    const colors = cfg.webapp;
    const sw = cfg.swatches;
    const isDark = ["neon", "carbon"].includes(key);
    const sample = document.querySelector("#palette-sample").content.firstElementChild.cloneNode(true);
    sample.dataset.palette = key;
    sample.querySelector("strong").textContent = button.textContent.trim();
    for (const [token,value] of Object.entries({blue:colors.logoPrimary,cyan:colors.logoCyan,core:colors.core,
      ink:isDark ? "#fff" : colors.ink})) {
      sample.style.setProperty("--sample-" + token,value);
    }
    sample.addEventListener("click", () => { applyTheme(key); comparison.close(); });
    const card = document.createElement("div");
    card.className = "direction-card";
    const screen = document.createElement("object");
    screen.type = "image/svg+xml";
    screen.tabIndex = -1;
    screen.setAttribute("aria-hidden", "true");
    screen.addEventListener("load", () => themeWebappSvg(key, screen));

    // Colour palette comparison layer
    const palLayer = document.createElement("div");
    palLayer.className = "cmp-layer cmp-palette";
    palLayer.setAttribute("aria-hidden", "true");
    const swatchOrder = [
      [sw.white[0], sw.navy[0]],
      [sw.cyan[0], key === "daylight" || key === "iris" ? "#FFFFFF" : sw.navy[0]],
      [sw.blue[0], "#FFFFFF"],
      [sw.green[0], key === "daylight" || key === "iris" ? "#FFFFFF" : sw.navy[0]],
      [sw.navy[0], "#FFFFFF"],
    ];
    palLayer.innerHTML = `
      <div class="cmp-swatches">${swatchOrder
        .map(([bg, fg]) => `<span class="cmp-sw" style="background:${bg};color:${fg}"><em>${bg}</em></span>`)
        .join("")}</div>
      <div class="cmp-spec" style="background:linear-gradient(90deg,${cfg.stops[0]} 0%,${cfg.stops[1]} 36%,${cfg.stops[2]} 68%,${cfg.stops[3]} 100%)"></div>
    `;

    // Symbols on colour comparison layer (2x2 mini treatments)
    const symLayer = document.createElement("div");
    symLayer.className = "cmp-layer cmp-symbols";
    symLayer.setAttribute("aria-hidden", "true");
    const darkBg = sw.navy[0];
    const secBg = cfg.stops[1];
    const priBg = sw.blue[0];
    const coreDot = colors.core;
    const pPair = (a1, a2, dot, c1, c2, cdot) => `
      <svg viewBox="0 0 200 200"><use href="#prima-arc-tr" fill="${a1}"/><use href="#prima-arc-br" fill="${a2}"/><use href="#prima-arc-bl" fill="${a1}"/><use href="#prima-arc-tl" fill="${a2}"/><use href="#prima-core-dot" fill="${dot}"/></svg>
      <svg viewBox="0 -33 266 266"><use href="#cloud-arc-top" stroke="${c1}"/><use href="#cloud-arc-left" stroke="${c1}"/><use href="#cloud-arc-right" stroke="${c2}"/><use href="#cloud-core-dot" fill="${cdot}"/></svg>`;
    symLayer.innerHTML = `
      <div class="cmp-sym-tile" style="background:${darkBg}">${pPair(colors.logoPrimary, colors.logoCyan, coreDot, colors.logoPrimary, colors.logoCyan, coreDot)}</div>
      <div class="cmp-sym-tile" style="background:${secBg}">${pPair(darkBg, darkBg, darkBg, darkBg, darkBg, darkBg)}</div>
      <div class="cmp-sym-tile" style="background:linear-gradient(215deg,${darkBg} 0%,${priBg} 56%,${secBg} 100%)">${pPair("#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF")}</div>
      <div class="cmp-sym-tile" style="background:${priBg}">${pPair("#FFFFFF", "#FFFFFF", coreDot, "#FFFFFF", "#FFFFFF", coreDot)}</div>
    `;

    // Brand shapes comparison layer
    const shpLayer = document.createElement("div");
    shpLayer.className = "cmp-layer cmp-shapes";
    shpLayer.setAttribute("aria-hidden", "true");
    const shpBg = isDark ? sw.navy[0] : (key === "daylight" ? "#FFFFFF" : "#FAF9F7");
    const shpNeutral = isDark ? sw.white[0] : sw.navy[0];
    shpLayer.style.background = shpBg;
    shpLayer.innerHTML = `
      <svg viewBox="0 0 420 164" fill="none">
        <g transform="translate(26 42) scale(0.4)">
          <use href="#prima-arc-tr" fill="${colors.logoPrimary}"/>
          <use href="#prima-arc-br" fill="${colors.logoCyan}"/>
          <use href="#prima-arc-bl" fill="${colors.logoPrimary}"/>
          <use href="#prima-arc-tl" fill="${colors.logoCyan}"/>
          <use href="#prima-core-dot" fill="${sw.green[0]}"/>
        </g>
        <path d="M168 24A34 34 0 0 1 236 24H222A20 20 0 0 0 182 24Z" transform="translate(0 36)" fill="${shpNeutral}"/>
        <path d="M254 58A34 34 0 0 1 288 24V38A20 20 0 0 0 268 58Z" fill="${colors.logoCyan}"/>
        <circle cx="322" cy="41" r="14" fill="${sw.green[0]}"/>
        <path d="M352 24A34 34 0 0 1 386 58H372A20 20 0 0 0 352 38Z" fill="${colors.logoPrimary}"/>
        <circle cx="184" cy="116" r="14" fill="${colors.logoCyan}"/>
        <path d="M220 132A34 34 0 0 1 288 132H274A20 20 0 0 0 234 132Z" fill="${sw.green[0]}"/>
        <path d="M306 98A34 34 0 0 1 374 98H360A20 20 0 0 0 320 98Z" transform="rotate(180 340 115)" fill="${colors.logoPrimary}"/>
        <circle cx="384" cy="116" r="11" fill="${shpNeutral}"/>
      </svg>
    `;

    card.append(sample, screen, palLayer, symLayer, shpLayer);
    comparison.querySelector(".comparison-grid").append(card);
  }
  document.querySelector(".compare-toggle").addEventListener("click", () => {
    comparison.showModal();
    comparison.querySelectorAll("object:not([data])").forEach(screen => {
      screen.data = mockScreenTabs[0].dataset.src;
    });
  });
  comparison.querySelectorAll("[data-preview]").forEach(button => {
    if (button.tagName !== "BUTTON") return;
    button.addEventListener("click", () => {
      comparison.querySelector(".comparison-grid").dataset.preview = button.dataset.preview;
      comparison.querySelectorAll(".comparison-views button").forEach(option =>
        option.setAttribute("aria-pressed", String(option === button)));
    });
  });
  document.querySelector("#replay-launch").addEventListener("click", () => {
    document.querySelectorAll(".launch-mark *").forEach(part => part.getAnimations().forEach(animation => {
      animation.currentTime = 0;
      animation.play();
    }));
  });

  function applyTheme(name) {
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

    themeWebappSvg(key);
    for (const sample of comparison.querySelectorAll(".palette-sample")) {
      const selected = sample.dataset.palette === key;
      sample.setAttribute("aria-pressed", selected);
      sample.querySelector(".sample-action").textContent = selected ? "Selected" : "Apply palette";
    }
    themeSelect.value = key;
    if (viewer.open) themeWebappSvg(key, viewerArt);


  }

  themeBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.themeChoice));
  });

  window.addEventListener("keydown", (e) => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === "t" || e.key === "T") {
      if (comparison.open) return;
      const cur = document.body.dataset.theme || "neon";
      const next = THEME_ORDER[(THEME_ORDER.indexOf(cur) + 1) % THEME_ORDER.length];
      applyTheme(next);
    }
  });

  applyTheme(params.get("theme") || "neon");

  updateHUD(0);
  render();
})();
