const ICONS = {
  planet: '<circle cx="12" cy="12" r="7"/><path d="M3 16c-2-2 2-6 7-9s11-4 12-2-2 6-7 9-11 4-12 2Zm6-9 2 2m4 6 2 1"/>',
  control: '<path d="M4 5h16v12H4zm5 15h6m-3-3v3M7 12h3l2-4 2 6 1-2h2"/>',
  diagram: '<circle cx="12" cy="11" r="3"/><circle cx="5" cy="4" r="2"/><circle cx="19" cy="4" r="2"/><circle cx="12" cy="20" r="2"/><path d="m6.5 5.5 3.2 3.2m4.6 0 3.2-3.2M12 14v4"/>',
  log: '<path d="M7 3h7l4 4v14H7zM14 3v5h4M10 12h5m-5 4h5"/>',
  weather: '<path d="M5 18a3.5 3.5 0 0 1-.2-7 5.7 5.7 0 0 1 11-1.6A4.3 4.3 0 1 1 18 18H5Zm1 3h9"/>',
  fuel: '<rect x="5" y="5" width="12" height="15" rx="3"/><path d="M9 5V2m4 3V2m-5 18v2m6-2v2m3-12h2a2 2 0 0 1 2 2v3m-10-6-2 4h4l-2 4"/>',
  comms: '<path d="M4 4a11 11 0 0 0 15.5 15.5L4 4Zm6 11-5 5m10-10 4-4m-5-3a7 7 0 0 1 7 7m-6-4a3 3 0 0 1 3 3"/>',
  site: '<path d="M3 21h18m-14-2 5-11 5 11m-8-4h6m-3-7V4m-5 7a7 7 0 0 1 0-7m10 7a7 7 0 0 0 0-7"/><circle cx="12" cy="4" r="1"/>',
  hold: '<circle cx="12" cy="12" r="9"/><path d="M10 8v8m4-8v8"/>',
  countdown: '<circle cx="12" cy="13" r="8"/><path d="M10 2h4m-2 7v4l3 2m3-10 2 2"/>',
  flight: '<path d="M9 15 7 13c1-5 6-9 13-9 0 7-4 12-9 13l-2-2Zm-1-3H5l-2 4 5-1m4 2v3l-4 2 1-5m-2 1c-2 0-3 1-3 3 2 0 3-1 3-3Z"/><circle cx="15" cy="9" r="1.5"/>',
  authorized: '<path d="M12 3 4 7v5c0 4 4 7 8 9 4-2 8-5 8-9V7z"/><path d="m8 12 3 3 5-6"/>',
  success: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  failure: '<path d="M12 3 2 20h20Z"/><path d="M12 9v5m0 3h.01"/>',
  abort: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8Z"/><path d="m9 9 6 6m0-6-6 6"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.4" fill="var(--button-bg,#132539)"/><circle cx="15" cy="17" r="2.4" fill="var(--button-bg,#132539)"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  fit: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/><circle cx="12" cy="12" r="2"/>',
  full: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  restart: '<path d="M4 11a8 8 0 1 1 2 6m-2-11v5h5"/>',
};

function icon(name, classes = "icon", attrs = "") {
  return `<svg class="${classes}" ${attrs} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.control}</svg>`;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function action(label, command, style = "secondary", symbol = "") {
  return `<button type="button" class="button ${style}" data-action="${command}">
    ${symbol ? icon(symbol) : ""}<span>${label}</span></button>`;
}

function readingsMarkup(readings) {
  return `<dl class="readings">${readings.map(([label, value]) => `<div><dt>${escapeHTML(label)}</dt>
    <dd>${escapeHTML(value)}</dd></div>`).join("")}</dl>`;
}

function diagnosticProgress(label) {
  return `<div class="scan-track" role="progressbar" aria-label="${label}"><i></i></div>`;
}

function operationCards(model, review = false) {
  return `<div class="operation-list">${Object.entries(model.systems).map(([key, system]) => {
    const approved = system.status === "Approved";
    if (review && !approved) return "";
    const label = `${review ? "Recheck " : approved ? "" : "Check "}${system.name}`;
    return `<button type="button" class="operation" data-action="check" data-system="${key}"
      aria-label="${escapeHTML(label)}" aria-describedby="description-${key}" ${approved && !review ? "disabled" : ""}>
      <span class="system-symbol system-${key}">${icon(key)}</span>
      <span class="operation-text"><strong>${escapeHTML(label)}</strong>
      <small id="description-${key}">${escapeHTML(system.description)}</small></span>
      <span class="operation-end ${approved && !review ? "is-approved" : ""}">${icon(approved && !review ? "success" : "chevron")}</span>
    </button>`;
  }).join("")}</div>`;
}

function operationPanel(model, reviewing) {
  const { state, system, report, warning, notice, tick } = model;
  const info = model.systems[system];
  if (state === "control") return `<p class="eyebrow">PRE-LAUNCH OPERATIONS</p><h2>System checks</h2>
    <p>Commander, your mission is to prepare the spacecraft for its journey to Mars. Review all system reports carefully before authorizing launch.</p>
    ${notice ? `<p class="alert" role="status">${escapeHTML(notice)}</p>` : ""}${operationCards(model)}`;
  if (state.startsWith("check_")) {
    const heading = report ? `${info.name} report` : `Checking ${info.name}`;
    return `<p class="eyebrow">DIAGNOSTICS · ATTEMPT ${model.attempt}</p><h2>${escapeHTML(heading)}</h2>
      ${report ? `${readingsMarkup(report)}
        <p class="decision-question">What is your decision, Commander?</p><div class="actions">
        ${action("Give Approval", "approve", "primary", "success")}${action("Hold and Resolve Issue", "hold", "warn", "hold")}</div>`
        : `<div class="scan-icon system-${system}">${icon(system)}</div>
        <p class="phase-message" role="status" data-diagnostic>Analyzing ${escapeHTML(info.description.toLowerCase())}…</p>
        ${diagnosticProgress("Diagnostic progress")}`}`;
  }
  if (state === "hold") return `<p class="eyebrow">RECOVERY OPERATIONS</p><h2>Mission hold</h2>
    ${notice ? `<p class="alert" role="status">${escapeHTML(notice)}</p>` : ""}
    <div class="scan-icon recovery-icon">${icon("hold")}</div>
    <p class="phase-message" role="status">${tick === null ? "Recovery complete. Run a fresh diagnostic to confirm the readings."
      : info ? escapeHTML(info.recovery) : "Ground Control is evaluating the wind-shear warning."}</p>
    ${tick === null ? action(`Recheck ${escapeHTML(info.name)}`, "recheck", "primary", system)
      : diagnosticProgress("Recovery progress")}`;
  if (state === "authorized") return `<p class="eyebrow">LAUNCH OPERATIONS</p><h2>${reviewing ? "Review approvals" : "Ready for your command"}</h2>
    <p>${reviewing ? "Rechecking a system withdraws its approval while the other approvals stay in place."
      : "All four approvals received. Awaiting your final launch command."}</p>
    ${reviewing ? `<div class="approval-review">${Object.entries(model.approvedReports).map(([key, values]) =>
      `<details><summary>${escapeHTML(model.systems[key].name)} readings</summary>${readingsMarkup(values)}</details>`).join("")}</div>
      ${operationCards(model, true)}<div class="actions">${action("Back to Launch Controls", "review")}</div>`
      : `<div class="actions">${action("Initiate Launch Countdown", "launch", "primary", "flight")}
        ${action("Review System Approvals", "review", "secondary", "log")}</div>`}`;
  if (state === "countdown") return `<p class="eyebrow">LAUNCH SEQUENCE</p><h2>${warning ? "Countdown paused" : "Countdown"}</h2>
    <div class="count-display" aria-live="polite"><small>T−</small>${model.count}</div>
    ${warning ? `<p class="alert" role="alert">${escapeHTML(warning)}</p>` : ""}
    <div class="actions">${action("Emergency Abort", "abort", "danger", "abort")}
    ${warning ? action("Hold Countdown", "pause", "warn", "hold") + action("Continue Launch", "continue", "secondary") : ""}</div>`;
  if (state === "abort") return `<p class="eyebrow">LAUNCH SEQUENCE</p><h2>Launch aborted</h2>
    <p>The countdown has stopped. Collect fresh approvals before attempting another launch.</p>
    <div class="actions">${action("Return to Mission Control", "return", "primary", "control")}</div>`;
  if (state === "flight") return `<p class="eyebrow">FLIGHT SIMULATION</p><h2>Launch telemetry</h2>
    <dl class="telemetry readings"><div><dt>Altitude</dt><dd data-altitude>—</dd></div>
      <div><dt>Velocity</dt><dd data-velocity>—</dd></div><div><dt>Telemetry link</dt><dd data-link>—</dd></div>
      <div><dt>Flight status</dt><dd data-track>—</dd></div></dl>`;
  if (state === "success") return `<p class="eyebrow success-text">DEPARTURE VERIFIED</p><h2>MISSION SUCCESSFUL</h2>
    <p>Congratulations, Commander! Your decisions have placed the spacecraft on its planned trajectory towards Mars.</p>
    <div class="actions">${resultActions()}</div>`;
  return `<p class="eyebrow failure-text">MISSION INVESTIGATION</p><h2>MISSION FAILED</h2>
    <p class="primary-failure">${escapeHTML(model.investigation[0].title)}</p>
    <p>${escapeHTML(model.investigation[0].cause)}</p>
    <div class="actions">${resultActions()}</div>`;
}

function resultActions() {
  return action("Explore State Diagram", "diagram", "primary", "diagram")
    + action("View Mission Log", "log", "secondary", "log")
    + action("Retry Mission", "restart", "secondary", "restart");
}

function controlMarkup(model) {
  return `<div class="control-grid">
    <div class="card mission-stage" role="img" aria-label="Animated mission visualization">
      <div class="scene-art"></div>
      <div class="stage-top"><span class="stage-caption"><i></i><span class="stage-phase">LAUNCH PAD</span></span></div>
      <div class="stage-bottom"><span class="stage-status">On the launch pad</span><span class="stage-planet">${icon("planet")} MARS</span></div>
    </div>
    <section class="card operations" id="operations"></section>
    <section class="card readiness">
      <div class="readiness-title"><div><p class="eyebrow">MISSION READINESS</p>
        <h2>Approvals received</h2></div><strong><span>${model.approved}</span> of 4</strong></div>
      <div class="approval-track" role="progressbar" aria-label="Approvals received" aria-valuemin="0" aria-valuemax="4" aria-valuenow="${model.approved}">
        <div class="approval-meter"></div><div class="track-notches"><i></i><i></i><i></i></div></div>
      <div class="status-grid">${Object.entries(model.systems).map(([key, item]) => `<div class="status-chip">
       <span class="system-symbol system-${key}">${icon(key)}</span><div><strong>${escapeHTML(item.name)}</strong>
       <span class="status-text status-${item.status.toLowerCase().replace(" ", "-")}"><i></i>${escapeHTML(item.status)}</span></div></div>`).join("")}</div>
    </section>
  </div>${model.state === "failure" ? investigationMarkup(model.investigation) : ""}`;
}

function investigationMarkup(findings) {
  return `<section class="card investigation"><p class="eyebrow">INVESTIGATION FINDINGS</p><h2>Contributing decisions</h2>
    <p>Compare the approved readings with the decisions that could have changed the outcome.</p>
    <div class="finding-grid">${findings.map((item, index) => `<article class="finding">
      <p class="eyebrow failure-text">${index ? "CONTRIBUTING FACTOR" : "PRIMARY FAILURE"}</p><h3>${escapeHTML(item.system)}</h3>
      <p>${escapeHTML(item.cause)}</p>${readingsMarkup(item.readings)}
      <p class="prevention"><strong>Alternative decision</strong>${escapeHTML(item.prevention)}</p></article>`).join("")}</div></section>`;
}

function timeLabel(seconds) {
  return [Math.floor(seconds / 60), seconds % 60].map(unit => String(unit).padStart(2, "0")).join(":");
}

function logMarkup(model) {
  return `<section class="view-heading"><p class="eyebrow">OPERATIONS RECORD</p>
    <h2>Mission Log</h2><p>Review reports, decisions, and state changes in mission time.</p></section>
    <section class="card log-card"><ol class="mission-log">${model.log.map(entry => `<li class="log-row log-${entry.kind}">
      <time>${timeLabel(entry.at)}</time><span class="log-dot ${entry.tone || ""}"></span>
      <div><strong>${escapeHTML(entry.title)}</strong>
      ${entry.detail ? `<p>${escapeHTML(entry.detail)}</p>` : ""}
      ${entry.readings ? readingsMarkup(entry.readings) : ""}</div></li>`).join("")}</ol></section>`;
}

const TABS = [
  ["control", "Mission Control", "control"], ["diagram", "State Diagram", "diagram"],
  ["log", "Mission Log", "log"],
];

function appShell() {
  return `<header class="masthead">
      <div class="brand"><div class="brand-planet">${icon("planet")}</div><div>
        <p class="eyebrow">EXPLORATION PROGRAM</p><h1>Mission Mars</h1>
        <p class="subtitle">Flight Controller Training</p>
      </div></div>
      <button type="button" class="settings-button" data-action="settings" aria-label="Mission settings"
        title="Mission settings">${icon("settings")}<span data-scenario></span></button>
    </header>
    <main class="mission-view"></main>
    <nav class="bottom-nav" aria-label="Mission navigation">${TABS.map(([id, label, symbol]) =>
      `<button type="button" data-tab="${id}">${icon(symbol)}<span>${label}</span></button>`).join("")}</nav>
    <dialog class="settings-dialog" aria-labelledby="settings-title">
      <div class="dialog-heading"><div><p class="eyebrow">MISSION SETUP</p><h2 id="settings-title">Mission settings</h2></div>
        <form method="dialog"><button class="settings-button" aria-label="Close settings">${icon("close")}</button></form></div>
      <form class="settings-form"><label for="scenario-choice">Scenario</label><select id="scenario-choice" name="scenario"></select>
        <p>Restarting clears this session’s approvals, diagram, and mission log.</p>
        <button class="button primary" type="submit">${icon("restart")}<span>Restart Mission</span></button></form>
    </dialog>`;
}

function createMissionUI(root) {
  root.className = "mars-app";
  root.innerHTML = appShell();
  const ui = {
    root, view: root.querySelector(".mission-view"), tab: "control", review: false,
    camera: { x: 0, y: 0, scale: 1, manual: false }, pending: false,
    expanded: false, lastApproved: 0, renderKey: "",
  };
  const dialog = root.querySelector("dialog");
  const selection = dialog.querySelector("select");

  function invalidateView() {
    ui.renderKey = "";
    ui.render();
  }

  function showTab(tab) {
    if (ui.tab === tab) return;
    ui.expanded = false;
    ui.tab = tab;
    root.classList.remove("diagram-fullscreen");
    invalidateView();
    root.scrollIntoView({block: "start"});
  }

  function send(command, system) {
    if (ui.pending) {
      if (command === "restart" || (["tick", "restart"].includes(ui.pending) && command !== "tick" && !ui.queued)) {
        ui.queued = { command, system };
      }
      return;
    }
    ui.pending = command;
    clearTimeout(ui.timer);
    ui.trigger("command", {action: command, system: system ?? null, revision: ui.model.revision});
  }

  function restart(scenario) {
    ui.review = false;
    ui.camera.manual = false;
    showTab("control");
    send("restart", scenario);
  }

  root.querySelector("nav").addEventListener("click", event => {
    const button = event.target.closest("[data-tab]");
    if (button) showTab(button.dataset.tab);
  });
  root.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button || button.disabled) return;
    const command = button.dataset.action;
    if (command === "settings") {
      selection.innerHTML = Object.entries(ui.model.scenarios).map(([key, name]) =>
        `<option value="${key}">${escapeHTML(name)}</option>`).join("");
      selection.value = ui.model.scenario;
      dialog.showModal();
    } else if (command === "review") {
      ui.review = !ui.review;
      invalidateView();
    } else if (command === "diagram" || command === "log") {
      showTab(command);
    } else if (command === "restart") {
      restart(ui.model.scenario);
    } else {
      send(command, button.dataset.system);
    }
  });
  dialog.querySelector(".settings-form").addEventListener("submit", event => {
    event.preventDefault();
    dialog.close();
    restart(selection.value);
  });

  ui.render = () => {
    const model = ui.model;
    const relevant = ui.tab === "diagram" ? [model.state, model.graph] :
      ui.tab === "log" ? model.log : [
        model.state, model.approved, model.scenario, model.report, model.count,
        model.warning, model.notice, model.attempt, model.tick === null, ui.review,
      ];
    const renderKey = JSON.stringify([ui.tab, relevant]);
    if (renderKey !== ui.renderKey) {
      ui.renderKey = renderKey;
      ui.disposeDiagram?.();
      ui.disposeDiagram = null;
      root.querySelectorAll("[data-tab]").forEach(button => {
        if (button.dataset.tab === ui.tab) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
      });
      if (ui.tab === "control") {
        // Keep the illustrated stage mounted across operation changes and countdown ticks.
        const stage = ui.view.querySelector(".mission-stage");
        ui.view.innerHTML = controlMarkup(model);
        if (stage) ui.view.querySelector(".mission-stage").replaceWith(stage);
        ui.view.querySelector(".operations").innerHTML = operationPanel(model, ui.review);
        const meter = ui.view.querySelector(".approval-meter");
        meter.style.width = `${ui.lastApproved * 25}%`;
        requestAnimationFrame(() => { meter.style.width = `${model.approved * 25}%`; });
        ui.lastApproved = model.approved;
      } else if (ui.tab === "diagram") {
        ui.view.innerHTML = diagramMarkup(model);
        ui.disposeDiagram = attachDiagram(ui);
      } else {
        ui.view.innerHTML = logMarkup(model);
      }
    }
    root.querySelector("[data-scenario]").textContent = model.scenarios[model.scenario];
    ui.frame();
  };

  ui.frame = () => {
    cancelAnimationFrame(ui.animation);
    if (ui.tab !== "control") return;
    const model = ui.model;
    const elapsed = model.elapsedPhase + (performance.now() - ui.anchor) / 1000;
    updateFlight(ui.view, model, elapsed);
    const scan = ui.view.querySelector(".scan-track");
    if (scan) {
      const progress = model.duration ? Math.min(1, elapsed / model.duration) : 1;
      scan.querySelector("i").style.width = `${progress * 100}%`;
      scan.setAttribute("aria-valuenow", Math.round(progress * 100));
      const diagnostic = ui.view.querySelector("[data-diagnostic]");
      if (diagnostic && progress > .59) diagnostic.textContent = "Receiving diagnostic data…";
    }
    if (model.state === "flight" || scan) ui.animation = requestAnimationFrame(ui.frame);
  };

  ui.update = (model, trigger) => {
    if (ui.model?.revision !== model.revision) ui.pending = false;
    ui.model = model;
    ui.trigger = trigger;
    ui.anchor = performance.now();
    if (model.state !== "authorized") ui.review = false;
    clearTimeout(ui.timer);
    if (model.tick !== null) ui.timer = setTimeout(() => send("tick"), Math.max(50, model.tick * 1000 + 25));
    ui.render();
    if (!ui.pending && ui.queued) {
      const { command, system } = ui.queued;
      ui.queued = null;
      send(command, system);
    }
  };
  return ui;
}

export default function renderMission({ parentElement, data, setTriggerValue }) {
  const root = parentElement.querySelector("#mission-mars");
  if (!root || !data) return;
  if (!root.missionUI) root.missionUI = createMissionUI(root);
  const ui = root.missionUI;
  ui.update(data, setTriggerValue);
  return () => {
    clearTimeout(ui.timer);
    cancelAnimationFrame(ui.animation);
  };
}
