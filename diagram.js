function diagramMarkup(model) {
  const { nodes, edges } = model.graph;
  const arrows = [
    ["normal", "#83baff"], ["success", "#58d4ae"],
    ["hold", "#e8b56d"], ["failure", "#ff947e"],
  ];
  const markers = arrows.map(([key, color]) => `<marker id="arrow-${key}" viewBox="0 0 10 10"
    markerWidth="8" markerHeight="8" refX="8.5" refY="5" orient="auto-start-reverse"
    markerUnits="userSpaceOnUse"><path d="M0 0L10 5 0 10Z" fill="${color}"/></marker>`).join("");
  const paths = edges.map(edge => `<path class="edge ${edge.tone}" d="${edge.path}" marker-end="url(#arrow-${edge.tone})"/>`).join("");
  const labels = edges.map(edge => `<text class="edge-label ${edge.tone}" x="${edge.x}" y="${edge.y}" dominant-baseline="middle">
    ${escapeHTML(edge.label)}</text>`).join("");
  const circles = nodes.map(node => {
    const active = model.state === node.id ? "active" : "";
    return `<g class="graph-node ${active}" data-node="${node.id}" transform="translate(${node.x} ${node.y})">
      <title>${escapeHTML(node.name)}${active ? " (active)" : ""}</title>
      <circle class="node-ring" r="${node.radius + 6}"/><circle class="node-circle" r="${node.radius}"/>
      ${icon(node.icon, "node-icon", 'x="-12" y="-28" width="24" height="24"')}
      ${node.lines.map((line, index) => `<text y="${13 + index * 16}">${escapeHTML(line)}</text>`).join("")}
    </g>`;
  }).join("");
  return `<section class="view-heading">
    <p class="eyebrow">MISSION MODEL</p><h2>State Diagram</h2>
    <p>Drag to pan. Pinch or use the zoom buttons to inspect transitions.</p>
  </section>
  <section class="card diagram-card">
    <div class="diagram-header">
      <div class="active-state"><span class="live-dot"></span><div><span class="eyebrow">ACTIVE STATE</span>
      <strong>${escapeHTML(model.stateName)}</strong></div></div>
      <div class="graph-counts"><span><strong>${nodes.length}</strong> states</span><span><strong>${edges.length}</strong> transitions</span></div>
    </div>
    <div class="graph-controls" aria-label="Diagram controls">
      <button type="button" data-graph="out" aria-label="Zoom out">${icon("minus")}</button>
      <button type="button" data-graph="in" aria-label="Zoom in">${icon("plus")}</button>
      <button type="button" data-graph="fit">${icon("fit")}<span>Fit</span></button>
      <button type="button" data-graph="full" aria-pressed="false">${icon("full")}<span>Full screen</span></button>
    </div>
    <div class="graph-board" tabindex="0" aria-label="State diagram. Use arrow keys to pan and plus or minus to zoom.">
      <svg class="graph-svg" width="100%" height="100%" role="img" aria-label="Discovered operational states and transitions">
        <defs>${markers}</defs><g class="graph-content">${paths}${labels}${circles}</g>
      </svg>
    </div>
    <ul class="graph-legend">
      <li><i class="normal"></i>Operations</li><li><i class="success"></i>Approvals &amp; success</li>
      <li><i class="hold"></i>Hold &amp; recovery</li><li><i class="failure"></i>Failure &amp; abort</li>
    </ul>
  </section>
  <section class="card learning-card">
    <h3>How the mission remembers</h3>
    <p>This operational diagram is an extended finite state machine. Returning to Mission Control keeps earlier approvals in memory. An approval arrow records your decision. The report readings and approval memory can change the next transition.</p>
    <p>A conventional finite state machine would need a separate state for each relevant combination of operating conditions and stored approvals.</p>
    ${edges.length ? `<details class="edge-list"><summary>Discovered transitions</summary><ul>${edges.map(edge => `<li>
      <strong>${escapeHTML(edge.label)}</strong> <span>${escapeHTML(edge.originName)} → ${escapeHTML(edge.targetName)}</span></li>`).join("")}</ul></details>` : ""}
  </section>`;
}

function attachDiagram(ui) {
  const card = ui.view.querySelector(".diagram-card");
  const board = card.querySelector(".graph-board");
  const content = card.querySelector(".graph-content");
  const camera = ui.camera;
  const fingers = new Map();
  let priorSize;

  function draw() {
    content.setAttribute("transform", `translate(${camera.x} ${camera.y}) scale(${camera.scale})`);
  }

  function fit() {
    const box = content.getBBox();
    const padding = board.clientWidth < 450 ? 28 : 64;
    camera.scale = Math.max(.15, Math.min(1.35, (board.clientWidth - padding) / Math.max(1, box.width),
      (board.clientHeight - padding) / Math.max(1, box.height)));
    camera.x = board.clientWidth / 2 - (box.x + box.width / 2) * camera.scale;
    camera.y = board.clientHeight / 2 - (box.y + box.height / 2) * camera.scale;
    camera.manual = false;
    draw();
  }

  function pan(dx, dy) {
    camera.manual = true;
    camera.x += dx;
    camera.y += dy;
    draw();
  }

  function zoom(factor, x = board.clientWidth / 2, y = board.clientHeight / 2) {
    const scale = Math.max(.14, Math.min(4, camera.scale * factor));
    camera.manual = true;
    camera.x = x - (x - camera.x) * scale / camera.scale;
    camera.y = y - (y - camera.y) * scale / camera.scale;
    camera.scale = scale;
    draw();
  }

  function contacts() {
    const [first, second] = fingers.values();
    if (!second) return { x: first.x, y: first.y, distance: 0 };
    return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2,
      distance: Math.hypot(first.x - second.x, first.y - second.y) };
  }

  function resize() {
    const size = [board.clientWidth, board.clientHeight];
    if (!size.every(Boolean)) return;
    if (camera.manual && priorSize) {
      camera.x += (size[0] - priorSize[0]) / 2;
      camera.y += (size[1] - priorSize[1]) / 2;
      draw();
    } else if (camera.manual) draw();
    else fit();
    priorSize = size;
  }

  function fullScreen() {
    ui.expanded = !ui.expanded;
    card.classList.toggle("expanded", ui.expanded);
    ui.root.classList.toggle("diagram-fullscreen", ui.expanded);
    const button = card.querySelector('[data-graph="full"]');
    button.setAttribute("aria-pressed", String(ui.expanded));
    button.querySelector("span").textContent = ui.expanded ? "Exit full screen" : "Full screen";
    fit();
  }

  if (ui.expanded) {
    ui.expanded = false;
    fullScreen();
  }
  const controls = { in: () => zoom(1.3), out: () => zoom(1 / 1.3), fit, full: fullScreen };
  card.querySelectorAll("[data-graph]").forEach(button => button.onclick = controls[button.dataset.graph]);
  board.addEventListener("pointerdown", event => {
    if (fingers.size === 2 || event.button > 0) return;
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    board.setPointerCapture(event.pointerId);
  });
  board.addEventListener("pointermove", event => {
    if (!fingers.has(event.pointerId)) return;
    const previous = contacts();
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const next = contacts();
    pan(next.x - previous.x, next.y - previous.y);
    if (previous.distance > 0 && next.distance > 0) {
      const bounds = board.getBoundingClientRect();
      zoom(next.distance / previous.distance, next.x - bounds.left, next.y - bounds.top);
    }
  });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
    board.addEventListener(name, event => fingers.delete(event.pointerId));
  }
  board.addEventListener("wheel", event => {
    if (!(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    const bounds = board.getBoundingClientRect();
    zoom(Math.exp(-event.deltaY * .006), event.clientX - bounds.left, event.clientY - bounds.top);
  }, { passive: false });
  card.addEventListener("keydown", event => {
    if (event.key === "Escape" && ui.expanded) {
      fullScreen();
      return;
    }
    if (event.target !== board) return;
    const keys = { ArrowLeft: () => pan(35, 0), ArrowRight: () => pan(-35, 0),
      ArrowUp: () => pan(0, 35), ArrowDown: () => pan(0, -35), "+": controls.in,
      "=": controls.in, "-": controls.out, "0": controls.fit };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    keys[event.key]();
  });
  const observer = new ResizeObserver(resize);
  observer.observe(board);
  resize();
  return () => observer.disconnect();
}
