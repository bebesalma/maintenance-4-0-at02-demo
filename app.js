"use strict";

const DATA = {
  pareto: [
    { name: "Réparation de bande", hours: 4.8 },
    { name: "Blocage tambour de tension / caoutchouc", hours: 4.17 },
    { name: "Jonction de bande", hours: 2.5 },
    { name: "Contrôle rotation", hours: 2.4 },
    { name: "Glissement tambour", hours: 2 },
    { name: "Débourrage tambour", hours: 1.3 },
    { name: "Racleur", hours: 1 },
    { name: "Déport", hours: 0.58 },
    { name: "Centrage", hours: 0.5 }
  ],
  maturity: [
    { name: "Stratégie", score: 2 },
    { name: "Processus", score: 3 },
    { name: "Données", score: 3 },
    { name: "Technologies", score: 2 },
    { name: "Compétences", score: 2 },
    { name: "Gouvernance", score: 3 }
  ],
  ahp: {
    criteria: [
      { key: "V", name: "Valeur / impact", weight: 0.2972, favorable: true },
      { key: "R", name: "Réalisabilité", weight: 0.4809, favorable: true },
      { key: "E", name: "Effort", weight: 0.1189, favorable: false },
      { key: "D", name: "Dépendance", weight: 0.103, favorable: false }
    ],
    published: [
      { id: "L2", percent: 30.28, rank: 1 },
      { id: "L1", percent: 29.2, rank: 2 },
      { id: "L3", percent: 23.6, rank: 3 },
      { id: "L4", percent: 16.92, rank: 4 }
    ],
    consistencyRatio: 1.81
  },
  lots: [
    {
      id: "L1",
      title: "Structuration des données, inspections et dashboard",
      description: "Périmètre des inspections, données suivies et contenus du dashboard à préciser.",
      capex: 18000,
      avoidedHours: 0.8,
      downtimeCost: 10000,
      opexRate: 10,
      duration: 5,
      dependencies: [],
      scores: { V: 5, R: 4, E: 2, D: 1 }
    },
    {
      id: "L2",
      title: "Fiabilisation mécanique du convoyeur AT02",
      description: "Périmètre des actions de fiabilisation mécanique à préciser.",
      capex: 30000,
      avoidedHours: 2,
      downtimeCost: 10000,
      opexRate: 10,
      duration: 6,
      dependencies: [],
      scores: { V: 5, R: 5, E: 3, D: 2 }
    },
    {
      id: "L3",
      title: "Capteurs, acquisition des données et alertes",
      description: "Présence de capteurs confirmée; inventaire, connectivité et transmission restent à vérifier.",
      capex: 55000,
      avoidedHours: 1.5,
      downtimeCost: 10000,
      opexRate: 10,
      duration: 7,
      dependencies: ["L1"],
      scores: { V: 4, R: 4, E: 4, D: 3 }
    },
    {
      id: "L4",
      title: "Analyse avancée et maintenance prédictive",
      description: "Cas d’usage, données d’apprentissage et critères d’acceptation à préciser.",
      capex: 25000,
      avoidedHours: 0.7,
      downtimeCost: 10000,
      opexRate: 10,
      duration: 6,
      dependencies: ["L1", "L3"],
      scores: { V: 3, R: 3, E: 5, D: 4 }
    }
  ]
};

const state = {
  lots: DATA.lots.map((lot) => ({ ...lot, scores: { ...lot.scores }, selected: true })),
  horizonYears: 5,
  discountRate: 8,
  budget: 128000,
  capacity: 2,
  roadmapHorizon: 24
};

const byId = (id) => document.getElementById(id);
const number = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const sum = (values) => values.reduce((total, value) => total + value, 0);
const nf = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });
const mad = new Intl.NumberFormat("fr-MA", {
  style: "currency",
  currency: "MAD",
  maximumFractionDigits: 0
});
const percent = (value, digits = 2) => `${new Intl.NumberFormat("fr-FR", {
  minimumFractionDigits: digits,
  maximumFractionDigits: digits
}).format(value)} %`;
const displayMad = (value) => mad.format(value).replace(/\u00a0/g, " ");
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[char]));

function renderPareto() {
  const total = sum(DATA.pareto.map((row) => row.hours));
  const max = Math.max(...DATA.pareto.map((row) => row.hours));
  let cumulative = 0;
  const container = byId("pareto-chart");
  container.innerHTML = DATA.pareto.map((row, index) => {
    cumulative += row.hours;
    const share = (row.hours / total) * 100;
    const cumulativeShare = (cumulative / total) * 100;
    return `<div class="pareto-row">
      <span class="pareto-rank">${String(index + 1).padStart(2, "0")}</span>
      <span class="pareto-name" title="${escapeHTML(row.name)}">${escapeHTML(row.name)}</span>
      <span class="pareto-track"><i style="width:${(row.hours / max) * 100}%"></i></span>
      <strong>${nf.format(row.hours)} h</strong>
      <small>${nf.format(cumulativeShare)}%</small>
    </div>`;
  }).join("");
}

function renderMaturity() {
  byId("maturity-list").innerHTML = DATA.maturity.map(({ name, score }) => `
    <span>${escapeHTML(name)}</span>
    <div class="maturity-score"><i style="width:${score * 20}%"></i></div>
    <b>${score}/5</b>`).join("");
}

function calcLot(lot) {
  const opex = lot.capex * (lot.opexRate / 100);
  const gross = lot.avoidedHours * lot.downtimeCost;
  const net = gross - opex;
  const years = state.horizonYears;
  let npv = -lot.capex;
  for (let year = 1; year <= years; year += 1) {
    npv += net / ((1 + state.discountRate / 100) ** year);
  }
  const roi = lot.capex > 0 ? (net / lot.capex) * 100 : null;
  const payback = net > 0 ? lot.capex / net : null;
  return { opex, gross, net, npv, roi, payback };
}

function formatPayback(value) {
  if (value === null) return "—";
  return `${new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)} ans`;
}

function renderEconomicLots() {
  byId("economic-lots").innerHTML = state.lots.map((lot) => `
    <article class="lot-card ${lot.selected ? "is-selected" : ""}" data-lot-card="${lot.id}">
      <div class="lot-card-head">
        <input class="lot-select" type="checkbox" data-field="selected" data-lot="${lot.id}" aria-label="Inclure ${lot.id} dans le scénario" ${lot.selected ? "checked" : ""}>
        <div>
          <span class="lot-code">${lot.id}</span>
          <h3>${escapeHTML(lot.title)}</h3>
          <p class="lot-desc">${escapeHTML(lot.description)}</p>
        </div>
      </div>
      <span class="hypothesis-label">Hypothèse de simulation · modifiable</span>
      <div class="lot-fields">
        <div class="lot-field"><label for="${lot.id}-capex">CAPEX <span>MAD</span></label><input id="${lot.id}-capex" type="number" min="0" step="1000" data-lot="${lot.id}" data-field="capex" value="${lot.capex}"></div>
        <div class="lot-field"><label for="${lot.id}-hours">Arrêts évités / an <span>h/an</span></label><input id="${lot.id}-hours" type="number" min="0" step="0.1" data-lot="${lot.id}" data-field="avoidedHours" value="${lot.avoidedHours}"></div>
        <div class="lot-field"><label for="${lot.id}-cost">Coût arrêt <span>MAD/h</span></label><input id="${lot.id}-cost" type="number" min="0" step="500" data-lot="${lot.id}" data-field="downtimeCost" value="${lot.downtimeCost}"></div>
        <div class="lot-field"><label for="${lot.id}-opex">OPEX <span>% CAPEX/an</span></label><input id="${lot.id}-opex" type="number" min="0" step="1" data-lot="${lot.id}" data-field="opexRate" value="${lot.opexRate}"></div>
      </div>
    </article>`).join("");
}

function renderFinancialResults() {
  const body = byId("financial-results");
  const chart = byId("financial-chart");
  const computed = state.lots.map((lot) => ({ lot, ...calcLot(lot) }));
  const npvHeading = document.querySelector("#financial-results").closest("table").querySelector("#npv-column-heading");
  npvHeading.textContent = `VAN (${state.horizonYears} ans)`;
  body.innerHTML = computed.map((item) => `
    <tr>
      <td><span class="selection-pill ${item.lot.selected ? "included" : ""}">${item.lot.selected ? "Sélectionné" : "Non sélectionné"}</span></td>
      <td class="lot-name-cell">${item.lot.id}<small>${escapeHTML(item.lot.title)}</small></td>
      <td>${displayMad(item.lot.capex)}</td>
      <td>${displayMad(item.gross)}</td>
      <td>${displayMad(item.opex)}</td>
      <td class="${item.net < 0 ? "value-negative" : ""}">${displayMad(item.net)}</td>
      <td>${item.roi === null ? "—" : percent(item.roi, 1)}</td>
      <td>${formatPayback(item.payback)}</td>
      <td class="${item.npv < 0 ? "value-negative" : ""}">${displayMad(item.npv)}</td>
    </tr>`).join("");
  byId("financial-total-npv").textContent = displayMad(sum(computed.map((item) => item.npv)));

  const maxAbsNpv = Math.max(...computed.map((item) => Math.abs(item.npv)), 1);
  chart.innerHTML = computed.map((item) => {
    const width = Math.max(2, (Math.abs(item.npv) / maxAbsNpv) * 100);
    return `<div class="financial-bar-row">
      <span class="financial-bar-label">${item.lot.id} · ${escapeHTML(item.lot.title)}</span>
      <span class="financial-bar-track"><i class="financial-bar-fill ${item.npv < 0 ? "negative" : ""}" style="width:${width}%"></i></span>
      <span class="financial-bar-value">${displayMad(item.npv)}</span>
    </div>`;
  }).join("");
}

function weightedScenarioScore(lot) {
  const raw = sum(DATA.ahp.criteria.map((criterion) => {
    const rating = clamp(number(lot.scores[criterion.key], 1), 1, 5);
    const utility = criterion.favorable ? rating : 6 - rating;
    return criterion.weight * utility / 5;
  }));
  const sumScores = sum(state.lots.map((item) => {
    return sum(DATA.ahp.criteria.map((criterion) => {
      const rating = clamp(number(item.scores[criterion.key], 1), 1, 5);
      return criterion.weight * (criterion.favorable ? rating : 6 - rating) / 5;
    }));
  }));
  return { raw, relative: sumScores > 0 ? (raw / sumScores) * 100 : 0 };
}

function getRankedLots() {
  return state.lots.map((lot) => ({ lot, ...weightedScenarioScore(lot) }))
    .sort((a, b) => b.raw - a.raw || a.lot.id.localeCompare(b.lot.id));
}

function renderAHPSource() {
  const weightMarkup = DATA.ahp.criteria.map((criterion) => `
    <div class="ahp-weight-card">
      <span class="weight-code">${criterion.key}</span>
      <span>${escapeHTML(criterion.name)}</span>
      <strong>${percent(criterion.weight * 100)}</strong>
    </div>`).join("");
  const rankingMarkup = DATA.ahp.published.map((row) => `
    <div class="published-rank"><span class="rank-chip ${row.rank > 2 ? "dim" : ""}">${row.rank}</span><b>${row.id}</b><span>${percent(row.percent)}</span></div>`).join("");
  byId("ahp-source-results").innerHTML = `
    <div class="ahp-source-section"><div class="ahp-source-title">Poids rapportés</div><div class="ahp-weight-grid">${weightMarkup}</div></div>
    <div class="ahp-source-section"><div class="ahp-source-title">Classement publié</div><div class="published-ranks">${rankingMarkup}</div></div>
    <div class="ahp-cr-summary"><span>Ratio de cohérence rapporté (CR)</span><strong>${percent(DATA.ahp.consistencyRatio)}</strong><small>Valeur du classeur, non recalculée (matrice complète non reproduite).</small></div>`;
}

function renderComparison() {
  const ranked = getRankedLots();
  const criteriaHead = DATA.ahp.criteria.map((criterion) => `<th title="${criterion.favorable ? "Critère favorable" : "Critère défavorable, inversé"}">${criterion.key}<br><small>${escapeHTML(criterion.name)}</small></th>`).join("");
  byId("comparison-head").innerHTML = `<tr><th>Inclure</th><th>Lot</th>${criteriaHead}<th>Score simulé</th><th>Rang simulé</th><th>Dépendances</th></tr>`;
  const rankById = Object.fromEntries(ranked.map((item, index) => [item.lot.id, index + 1]));
  byId("comparison-body").innerHTML = state.lots.map((lot) => {
    const score = weightedScenarioScore(lot);
    const dependencyText = lot.dependencies.length ? lot.dependencies.join(" + ") : "Aucune";
    return `<tr>
      <td><input type="checkbox" class="lot-select" data-lot="${lot.id}" data-field="selected" aria-label="Inclure ${lot.id} dans la roadmap" ${lot.selected ? "checked" : ""}></td>
      <td class="lot-name-cell">${lot.id}<br><small>${escapeHTML(lot.title)}</small></td>
      ${DATA.ahp.criteria.map((criterion) => `<td><select data-lot="${lot.id}" data-score="${criterion.key}" aria-label="Note ${criterion.key} de ${lot.id}">${[1, 2, 3, 4, 5].map((value) => `<option value="${value}" ${lot.scores[criterion.key] === value ? "selected" : ""}>${value}</option>`).join("")}</select></td>`).join("")}
      <td class="score-cell">${percent(score.relative)}<span class="score-track"><i style="width:${clamp(score.relative * 2.5, 0, 100)}%"></i></span></td>
      <td><span class="rank-chip ${rankById[lot.id] > 2 ? "dim" : ""}">${rankById[lot.id]}</span></td>
      <td>${escapeHTML(dependencyText)}</td>
    </tr>`;
  }).join("");
  byId("dependency-legend").innerHTML = `<span class="dependency-item"><b>Critères défavorables inversés :</b> E (effort) et D (dépendance).</span><span class="dependency-item"><b>Source des notes :</b> Classeur AHP Maintenance 4.0 AT02; classement simulé recalculé séparément.</span>`;
}

function fitStartMonth(startMonth, duration, capacity, placements, horizon) {
  for (let month = Math.max(1, startMonth); month + duration - 1 <= horizon; month += 1) {
    let fits = true;
    for (let period = month; period < month + duration; period += 1) {
      const active = placements.filter((item) => item.start <= period && item.end > period).length;
      if (active >= capacity) {
        fits = false;
        break;
      }
    }
    if (fits) return month;
  }
  return null;
}

function buildRoadmap() {
  const selected = state.lots.filter((lot) => lot.selected);
  const ranked = getRankedLots();
  const rankById = Object.fromEntries(ranked.map((item, index) => [item.lot.id, index + 1]));
  const placements = [];
  const remaining = new Set(selected.map((lot) => lot.id));
  const selectedIds = new Set(selected.map((lot) => lot.id));
  const planningReasons = new Map();
  let budgetLeft = state.budget;
  while (remaining.size) {
    const ready = ranked.filter(({ lot }) => remaining.has(lot.id)
      && lot.dependencies.every((dependency) => placements.some((placement) => placement.id === dependency)));
    if (!ready.length) break;
    let placedOne = false;
    for (const candidate of ready) {
      const lot = candidate.lot;
      if (lot.capex > budgetLeft) {
        planningReasons.set(lot.id, `Budget insuffisant : ${displayMad(lot.capex)} requis, ${displayMad(budgetLeft)} disponibles.`);
        continue;
      }
      const earliest = lot.dependencies.reduce((month, dependency) => {
        const prerequisite = placements.find((placement) => placement.id === dependency);
        return prerequisite ? Math.max(month, prerequisite.end) : month;
      }, 1);
      const start = fitStartMonth(earliest, lot.duration, state.capacity, placements, state.roadmapHorizon);
      if (start === null) {
        planningReasons.set(lot.id, `Capacité insuffisante : aucun créneau de ${lot.duration} mois disponible avant M${state.roadmapHorizon}.`);
        continue;
      }
      const end = start + lot.duration;
      placements.push({ id: lot.id, start, end, duration: lot.duration, capex: lot.capex, rank: rankById[lot.id] });
      budgetLeft -= lot.capex;
      remaining.delete(lot.id);
      planningReasons.delete(lot.id);
      placedOne = true;
      break;
    }
    if (!placedOne) break;
  }

  placements.sort((a, b) => a.start - b.start || a.end - b.end || a.rank - b.rank);
  const excluded = state.lots.filter((lot) => selected.some((item) => item.id === lot.id) && !placements.some((item) => item.id === lot.id));
  const excludedReason = (lot) => {
    const missingDeps = lot.dependencies.filter((dependency) => !placements.some((item) => item.id === dependency));
    const blockers = [];
    if (missingDeps.length) {
      const details = missingDeps.map((dependency) => {
        if (!selectedIds.has(dependency)) return `${dependency} non sélectionné`;
        const reason = planningReasons.get(dependency);
        return reason ? `${dependency} non planifié (${reason})` : `${dependency} non planifié`;
      });
      blockers.push(`Prérequis non satisfait : ${details.join("; ")}.`);
    }
    const ownReason = planningReasons.get(lot.id)
      || (lot.capex > budgetLeft ? `Budget insuffisant : ${displayMad(lot.capex)} requis, ${displayMad(budgetLeft)} disponibles.` : "");
    if (ownReason && !blockers.includes(ownReason)) blockers.push(ownReason);
    if (!blockers.length) {
      blockers.push(`Capacité/horizon insuffisant : aucun créneau simultané de ${lot.duration} mois disponible avant M${state.roadmapHorizon}.`);
    }
    return blockers.join(" ");
  };
  const totalPlanned = sum(placements.map((item) => item.capex));
  const plannedMarkup = placements.map((placement) => {
    const lot = state.lots.find((item) => item.id === placement.id);
    const left = ((placement.start - 1) / state.roadmapHorizon) * 100;
    const width = (placement.duration / state.roadmapHorizon) * 100;
    return `<article class="roadmap-item planned">
      <div class="roadmap-time">M${placement.start} – M${placement.end - 1}</div>
      <div class="roadmap-content"><strong>${lot.id} · ${escapeHTML(lot.title)}</strong><p>Durée simulée : ${placement.duration} mois · prérequis : ${lot.dependencies.length ? lot.dependencies.join(", ") : "aucun"}.</p><div class="roadmap-track"><i style="left:${left}%;width:${Math.min(width, 100 - left)}%"></i></div></div>
      <div class="roadmap-meta"><b>Planifié · rang ${placement.rank}</b><span>${displayMad(placement.capex)}</span></div>
    </article>`;
  }).join("");
  const unplannedMarkup = excluded.map((lot) => {
    const scenarioRank = rankById[lot.id];
    return `<article class="roadmap-item unplanned">
      <div class="roadmap-time">Non planifié</div>
      <div class="roadmap-content"><strong>${lot.id} · ${escapeHTML(lot.title)}</strong><p>${escapeHTML(excludedReason(lot))} Prérequis : ${lot.dependencies.length ? lot.dependencies.join(", ") : "aucun"}.</p></div>
      <div class="roadmap-meta"><b>À replanifier · rang ${scenarioRank}</b><span>${displayMad(lot.capex)}</span></div>
    </article>`;
  }).join("");
  const unselectedMarkup = state.lots.filter((lot) => !lot.selected).map((lot) => `
    <article class="roadmap-item unplanned">
      <div class="roadmap-time">Non sélectionné</div>
      <div class="roadmap-content"><strong>${lot.id} · ${escapeHTML(lot.title)}</strong><p>Lot non sélectionné pour cette roadmap. Prérequis : ${lot.dependencies.length ? lot.dependencies.join(", ") : "aucun"}.</p></div>
      <div class="roadmap-meta"><b>Hors scénario</b><span>${displayMad(lot.capex)}</span></div>
    </article>`).join("");
  const items = `${plannedMarkup}${unplannedMarkup}${unselectedMarkup}`;
  byId("roadmap-list").innerHTML = items || '<p class="empty-row">Aucun lot sélectionné dans le scénario.</p>';
  byId("roadmap-summary").textContent = `${placements.length} lot(s) planifié(s) · ${displayMad(totalPlanned)} / ${displayMad(state.budget)}`;
  byId("budget-status").innerHTML = `<strong>Capacité : ${state.capacity} lot(s) simultané(s) maximum</strong><br>${displayMad(totalPlanned)} planifiés (${placements.length}/${selected.length} sélectionnés); budget restant : ${displayMad(Math.max(0, budgetLeft))}.`;
  byId("budget-status").classList.toggle("warning", excluded.length > 0 || !selected.length);
  byId("ruler-end").textContent = `Mois ${state.roadmapHorizon}`;
}

function renderDecision() {
  renderAHPSource();
  renderComparison();
  buildRoadmap();
}

function renderAll() {
  renderEconomicLots();
  renderFinancialResults();
  renderDecision();
}

function attachEvents() {
  document.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.id === "horizon-years") {
      state.horizonYears = clamp(Math.round(number(target.value, 5)), 1, 10);
      target.value = String(state.horizonYears);
      renderFinancialResults();
      return;
    }
    if (target.id === "discount-rate") {
      state.discountRate = clamp(number(target.value, 8), 0, 100);
      target.value = String(state.discountRate);
      renderFinancialResults();
      return;
    }
    if (target.id === "budget-limit") {
      state.budget = Math.max(0, number(target.value, 0));
      target.value = String(state.budget);
      buildRoadmap();
      return;
    }
    if (target.id === "capacity-limit") {
      state.capacity = clamp(Math.round(number(target.value, 1)), 1, 4);
      target.value = String(state.capacity);
      buildRoadmap();
      return;
    }
    if (target.id === "roadmap-horizon") {
      state.roadmapHorizon = clamp(Math.round(number(target.value, 24)), 18, 36);
      target.value = String(state.roadmapHorizon);
      buildRoadmap();
      return;
    }
    const lot = state.lots.find((item) => item.id === target.dataset.lot);
    if (!lot || !target.dataset.field || target.type === "checkbox") return;
    lot[target.dataset.field] = Math.max(0, number(target.value, 0));
    renderFinancialResults();
    if (target.dataset.field === "capex") {
      renderDecision();
    }
  });

  document.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
    const lot = state.lots.find((item) => item.id === target.dataset.lot);
    if (!lot) return;
    if (target.type === "checkbox" && target.dataset.field === "selected") {
      lot.selected = target.checked;
      renderAll();
      return;
    }
    if (target instanceof HTMLSelectElement && target.dataset.score) {
      lot.scores[target.dataset.score] = clamp(Math.round(number(target.value, 1)), 1, 5);
      renderDecision();
    }
  });

  document.querySelectorAll(".nav-link, .text-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      const viewName = link.dataset.view;
      if (!viewName) return;
      event.preventDefault();
      showView(viewName);
    });
  });

  byId("menu-toggle").addEventListener("click", () => {
    const isOpen = byId("sidebar").classList.toggle("open");
    byId("mobile-backdrop").classList.toggle("active", isOpen);
    byId("menu-toggle").setAttribute("aria-expanded", String(isOpen));
  });
  byId("mobile-backdrop").addEventListener("click", closeMobileMenu);
  window.addEventListener("hashchange", () => {
    const requestedView = location.hash.replace("#", "");
    if (["accueil", "dashboard", "simulateur", "decision"].includes(requestedView)) showView(requestedView);
  });
}

function closeMobileMenu() {
  byId("sidebar").classList.remove("open");
  byId("mobile-backdrop").classList.remove("active");
  byId("menu-toggle").setAttribute("aria-expanded", "false");
}

function showView(name) {
  const validViews = ["accueil", "dashboard", "simulateur", "decision"];
  if (!validViews.includes(name)) return;
  document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active", view.id === `view-${name}`));
  document.querySelectorAll(".nav-link").forEach((link) => {
    const active = link.dataset.view === name;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  const names = { accueil: "Accueil", dashboard: "Dashboard maintenance", simulateur: "Simulateur économique", decision: "Aide à la décision" };
  byId("current-page").textContent = names[name];
  if (location.hash !== `#${name}`) history.replaceState(null, "", `#${name}`);
  closeMobileMenu();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function boot() {
  renderPareto();
  renderMaturity();
  attachEvents();
  renderAll();
  const requestedView = location.hash.replace("#", "");
  if (requestedView && requestedView !== "accueil") showView(requestedView);
}

boot();
