function starField() {
  return Array.from({length: 118}, (_, index) => {
    const x = (index * 149.23 + 31) % 680;
    const y = (index * 77.17 + 67) % 390;
    const r = index % 12 === 0 ? 1.5 : 0.45 + index % 5 * .15;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" opacity="${.22 + index % 7 * .09}"/>`;
  }).join("");
}

function rocketArt() {
  return `<g class="rocket-flame">
    <path d="M-9 13Q-9 29 0 57Q9 30 9 13Z" fill="#ed6f48" opacity=".8" filter="url(#soft-glow)"/>
    <path d="M-6 13Q-5 30 0 48Q5 30 6 13Z" fill="#ffb267"/>
    <path d="M-3.5 13Q-3 25 0 36Q3 25 3.5 13Z" fill="#fff1bc"/>
  </g>
  <path d="M-9-2L-15 13V20L-7 14H7L15 20V13L9-2Z" fill="#d47864" stroke="#794e54"/>
  <path d="M-6 9H6L7 15H-7Z" fill="#75889b" stroke="#212e41"/>
  <path d="M0-51Q-10-40-10-27V5L-7 11H7L10 5V-27Q10-40 0-51Z" fill="url(#rocket-metal)" stroke="#dbe4ec" stroke-width=".7"/>
  <path d="M-8-35Q-5-45 0-51Q6-45 8-35Z" fill="#e69a81"/>
  <path d="M-9-1H9V4H-9Z" fill="#aa5d58"/>
  <circle cy="-23" r="4.3" fill="#172f47" stroke="#8eb8cf" stroke-width="1.1"/>
  <path d="M-5-14V-5" stroke="#fff" opacity=".6" stroke-width="1"/>
  <path d="M4-13V-5" stroke="#6b8190" opacity=".7" stroke-width="1"/>`;
}

function missionScene(inSpace) {
  const ground = `<g id="launch-ground">
    <path d="M0 347 42 326 107 321 149 337 204 328 261 342 325 327 418 346 481 324 542 334 617 309 680 328V430H0Z" fill="#142333"/>
    <path d="M0 372 77 351 137 360 207 348 287 356 341 344 404 355 483 350 559 363 618 351 680 353V430H0Z" fill="#182939"/>
    <path d="M0 386 87 372 159 381 217 368 280 369 323 362 396 370 463 365 551 372 613 361 680 372V430H0Z" fill="url(#ground-ink)"/>
    <path d="M0 392H150l30 9h70l18-6h126l19 5h90l29-7h148M0 405h135m382 6h163" fill="none" stroke="#3d5263" opacity=".38"/>
    <path d="M222 356h119l29 13H190Z" fill="#425367"/><path d="M190 369h180v9H190Z" fill="#25394e"/>
    <path d="M206 378h148v6H206Z" fill="#0b1626"/><path d="M215 370h10m73 0h20m12 0h15" stroke="#e8aa72" opacity=".6"/>
    <path d="M228 354v-97h28v97M228 263h28m-28 16h28m-28 16h28m-28 16h28m-28 16h28m-28 16h28M228 263l28 16-28 16 28 16-28 16 28 16-24 13" fill="none" stroke="#8292a3" stroke-width="1.5"/>
    <path d="M223 259h39v-7h-39Zm28 15h37v4h-37Zm-3 46h32v3h-32Z" fill="#536679" stroke="#344456"/>
    <path d="M241 253v-13" stroke="#8b9aac"/><circle cx="241" cy="239" r="2" fill="#ff9b80"/>
    <path d="M159 357v-17m-3 0h7m210 18v-14m-4 0h8m46 15v-22m-4 0h8" stroke="#8091a6" opacity=".7"/>
    <circle cx="159" cy="339" r="2" fill="#ffba7d"/><circle cx="423" cy="336" r="2" fill="#ffba7d"/>
    <path d="M265 350h9m37 0h15" stroke="#f4b77f" opacity=".55"/>
  </g>`;
  const earth = `<g class="earth">
    <circle cx="90" cy="370" r="81" fill="#214670" opacity=".52" filter="url(#soft-glow)"/>
    <circle cx="90" cy="370" r="74" fill="url(#earth-ink)" stroke="#6db9ed" stroke-opacity=".5"/>
    <path d="M46 317q24-18 50-16l18 13-9 16-25 3-10 15-24 4-5-14-19 4m109-19 21 24-10 21-16-3-15 9-16-18 9-19Z" fill="#54ae9e" opacity=".55"/>
    <path d="M30 341q24-15 54-10t59-11M18 367q34-9 56-3t77-8" fill="none" stroke="#a8d7f0" stroke-opacity=".34" stroke-width="3"/>
    <text x="54" y="277" class="scene-label">EARTH</text>
  </g>`;
  const surface = `<circle cx="484" cy="179" r="131" fill="url(#mars-ink)" stroke="#df9a7a" stroke-opacity=".35"/>
    <g clip-path="url(#mars-clip)">
      <circle cx="484" cy="179" r="131" fill="#f3a079" filter="url(#planet-noise)" opacity=".38"/>
      <path d="M365 106q34 11 60-7t48-13l53-5 33-14 40 14-24 25-43 9-24 31-31 16-58-6-42 14-28-14Z" fill="#ffd1a2" opacity=".20"/>
      <path d="M401 191q48-35 93-42l41 18 24-13 30 34 31 16v30l-52-12-47 21-46-8-13-15-41 8Z" fill="#743b3e" opacity=".46"/>
      <path d="M392 242q28-20 62-7t33 39l50 18-100 31-55-41Z" fill="#d28964" opacity=".38"/>
      <path d="M367 132q63-15 119-44m-108 80q34-13 77-8m-73 47q36-29 91-25m-56 81q39-15 69 14m28-148q38-19 72-12" fill="none" stroke="#ffd0a3" opacity=".21" stroke-width="2"/>
      <ellipse cx="433" cy="145" rx="26" ry="13" transform="rotate(-23 433 145)" fill="#9d594d" opacity=".58"/>
      <ellipse cx="432" cy="146" rx="24" ry="12" transform="rotate(-23 432 146)" fill="none" stroke="#e59470" opacity=".53"/>
      <ellipse cx="488" cy="115" rx="12" ry="8" fill="#a4574d" opacity=".44"/>
      <ellipse cx="453" cy="221" rx="18" ry="10" transform="rotate(-14 453 221)" fill="#573141" opacity=".39"/>
      <circle cx="484" cy="179" r="131" fill="url(#mars-shadow)"/>
    </g>`;
  return `<svg class="scene-svg" viewBox="0 0 680 430" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="space-ink" x2="0" y2="1"><stop stop-color="#081222"/><stop offset="1" stop-color="#182b42"/></linearGradient>
      <radialGradient id="sky-halo"><stop stop-color="#7c4b58" stop-opacity=".43"/><stop offset="1" stop-color="#733a48" stop-opacity="0"/></radialGradient>
      <radialGradient id="mars-ink" cx=".28" cy=".2" r=".82"><stop stop-color="#f8b184"/><stop offset=".45" stop-color="#bf6d59"/><stop offset=".8" stop-color="#774052"/><stop offset="1" stop-color="#342a42"/></radialGradient>
      <linearGradient id="mars-shadow" x2="1" y2=".7"><stop offset=".35" stop-color="#0b1428" stop-opacity="0"/><stop offset="1" stop-color="#0b1428" stop-opacity=".55"/></linearGradient>
      <linearGradient id="earth-ink" x1="0" y1="0" x2=".95" y2=".9"><stop stop-color="#387e9f"/><stop offset=".52" stop-color="#194465"/><stop offset="1" stop-color="#091a30"/></linearGradient>
      <linearGradient id="rocket-metal"><stop stop-color="#8199ad"/><stop offset=".32" stop-color="#f5ebe1"/><stop offset=".65" stop-color="#dce8ed"/><stop offset="1" stop-color="#66798b"/></linearGradient>
      <linearGradient id="ground-ink" x2="0" y2="1"><stop stop-color="#182632"/><stop offset="1" stop-color="#0a1422"/></linearGradient>
      <filter id="soft-glow"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="planet-noise"><feTurbulence type="fractalNoise" baseFrequency=".066" numOctaves="3" seed="12" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
      <clipPath id="mars-clip"><circle cx="484" cy="179" r="131"/></clipPath>
    </defs>
    <rect width="680" height="430" fill="url(#space-ink)"/>
    <ellipse cx="457" cy="170" rx="253" ry="210" fill="url(#sky-halo)"/>
    <g fill="#e0eafa">${starField()}</g>
    <g class="planet-art" ${inSpace ? 'transform="translate(178 21) scale(.8)"' : ''}>
      <ellipse cx="484" cy="179" rx="163" ry="111" transform="rotate(-31 484 179)" fill="none" stroke="#f5a585" stroke-opacity=".18" stroke-dasharray="2 6"/>
      ${surface}
    </g>
    ${inSpace ? earth : ground}
    <path id="nominal-route" class="route" d="M156 319C205 267 300 181 471 107"/>
    <path id="deviation-route" class="route fault-route" d="M156 319C189 279 230 246 276 219C312 206 354 244 403 300"/>
    <path id="fuel-route" d="M156 319C175 297 210 260 263 224" fill="none"/>
    <circle class="nav-fix" cx="471" cy="107" r="6" fill="none" stroke="#58d4ae" stroke-width="1.2"/>
    <text class="scene-label nav-fix" x="416" y="88" fill="#a9e3cf">DEPARTURE FIX</text>
    <g class="signal" fill="none" stroke="#83baff" stroke-width="1.8">
      <path d="M192 308q18-20 39-2m-48-7q26-30 55-5m-66-4q35-40 76-8"/>
    </g>
    <g class="pad-warning" fill="none" stroke="#ff947e"><circle cx="292" cy="330" r="53"/><circle cx="292" cy="330" r="66" opacity=".45"/></g>
    <g class="scene-rocket" transform="translate(292 333)">${rocketArt()}</g>
  </svg>`;
}

function flightStatus(model, elapsed) {
  if (model.state === "success") return "Departure confirmed";
  if (model.state === "abort") return "Launch aborted";
  if (model.state === "countdown") return model.warning ? "Countdown paused" : "Launch countdown";
  if (model.state === "authorized") return "Launch authorized";
  if (!(model.state === "flight" || model.state === "failure")) return "On the launch pad";
  if (elapsed < 2 && model.state === "flight") return model.primary === "site" ? "Verifying pad clearance" : "Liftoff";
  if (model.primary === "comms") {
    if (elapsed < 3.3) return "Tracking departure";
    return elapsed < 5 ? "Intermittent signal" : "Signal lost";
  }
  return {
    site: "Launch operation failure", weather: "Trajectory deviation",
    warning: "Trajectory deviation", fuel: "Insufficient propulsion",
  }[model.primary] || "On planned trajectory";
}

function updateFlight(host, model, elapsed) {
  const stage = host.querySelector(".mission-stage");
  if (!stage) return;
  const flight = ["flight", "success", "failure"].includes(model.state);
  const missionTime = model.state === "flight" ? elapsed : model.state === "success" ? 9 : flight ? 9 : 0;
  const inSpace = flight && model.primary !== "site" && missionTime > 1.25;
  if (stage.dataset.space !== String(inSpace)) {
    stage.querySelector(".scene-art").innerHTML = missionScene(inSpace);
    stage.dataset.space = String(inSpace);
  }
  const svg = stage.querySelector("svg");
  const status = flightStatus(model, missionTime);
  stage.querySelector(".stage-status").textContent = status;
  stage.querySelector(".stage-phase").textContent = inSpace ? "DEPARTURE TRACK" : "LAUNCH PAD";
  stage.classList.toggle("site-alert", flight && model.primary === "site" && missionTime > 1.1);
  stage.classList.toggle("space-track", inSpace);
  stage.classList.toggle("deviating", inSpace && ["weather", "warning"].includes(model.primary) && missionTime > 2.3);
  stage.classList.toggle("signal-active", inSpace && model.primary === "comms");
  stage.classList.toggle("signal-down", inSpace && model.primary === "comms" && missionTime > 5);
  stage.classList.toggle("nominal", inSpace && !model.primary);
  stage.classList.toggle("thrusting", model.state === "flight" && model.primary !== "site" &&
    (model.primary !== "fuel" || missionTime < 4.8));
  stage.classList.toggle("stage-fault", (model.state === "failure" || model.state === "abort") ||
    (model.state === "flight" && Boolean(model.primary) && missionTime > 2));
  stage.classList.toggle("stage-clear", model.state === "success");
  const rocket = svg.querySelector(".scene-rocket");
  if (inSpace) {
    const route = ["weather", "warning"].includes(model.primary) ? "deviation" : model.primary === "fuel" ? "fuel" : "nominal";
    const path = svg.querySelector(`#${route}-route`);
    const length = path.getTotalLength();
    const progress = route === "fuel" ? Math.min(.95, 1 - Math.exp(-(missionTime - 1.25) / 1.7))
      : Math.min(1, (missionTime - 1.25) / 6.75);
    const position = path.getPointAtLength(progress * length);
    const ahead = path.getPointAtLength(Math.min(length, progress * length + 2));
    const behind = path.getPointAtLength(Math.max(0, progress * length - 2));
    const direction = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180 / Math.PI + 90;
    rocket.setAttribute("transform", `translate(${position.x} ${position.y}) rotate(${direction}) scale(.59)`);
  } else {
    rocket.setAttribute("transform", `translate(292 ${333 - Math.min(1.25, missionTime) * (model.primary === "site" ? 0 : 95)})`);
  }
  const telemetry = host.querySelector(".telemetry");
  if (!telemetry) return;
  const interrupted = model.primary === "comms" && missionTime >= 3.3;
  const unavailable = interrupted && (missionTime >= 5 || Math.floor(missionTime * 4) % 2 === 0);
  const deviation = ["weather", "warning"].includes(model.primary) ? Math.max(0, missionTime - 2.3) : 0;
  const rates = {
    site: [0, 0],
    fuel: [235 * Math.min(missionTime, 6), Math.max(0, 230 - missionTime * 36)],
  };
  const [altitude, velocity] = rates[model.primary] ||
    [625 * missionTime - 490 * deviation, 108 * missionTime - 82 * deviation + deviation * 12 * Math.sin(missionTime * 5)];
  telemetry.querySelector("[data-altitude]").textContent = unavailable ? "—" : `${Math.round(altitude).toLocaleString("en")} m`;
  telemetry.querySelector("[data-velocity]").textContent = unavailable ? "—" : `${Math.round(velocity)} m/s`;
  telemetry.querySelector("[data-link]").textContent = interrupted ? missionTime >= 5 ? "Signal lost" : "Intermittent" : "Online";
  telemetry.querySelector("[data-track]").textContent = status;
}
