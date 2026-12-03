/* ============================================================
   SAIMON VISION · LOOK & FEEL NEXUS — interacción de la maqueta
   Solo teatro visual: cambio de vista, tema, filtros y selección
   de alarma. No hay datos reales ni llamadas a API.
   ============================================================ */
(function () {
  const root = document.documentElement;
  const links = [...document.querySelectorAll(".rail__link[data-view]")];
  const panes = [...document.querySelectorAll("[data-view-pane]")];
  const title = document.getElementById("page-title");
  const otraEyebrow = document.getElementById("otra-eyebrow");

  /* — Cambio de vista (hash = vista, para poder compartir enlace) — */
  function show(view, label) {
    const pane = panes.find(p => p.dataset.viewPane === view) || panes.find(p => p.dataset.viewPane === "wall");
    panes.forEach(p => { p.hidden = p !== pane; });
    links.forEach(l => {
      const on = l.dataset.view === view && (view !== "otra" || l.dataset.label === label);
      if (on) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current");
    });
    const name = view === "otra" ? label : pane.dataset.title;
    title.textContent = name;
    if (view === "otra" && otraEyebrow) otraEyebrow.textContent = label;
    document.title = `${name} · Saimon Vision`;
    /* Aviso para módulos que necesitan la vista visible (mapas). */
    window.dispatchEvent(new CustomEvent("vx:view", { detail: { view: pane.dataset.viewPane } }));
  }

  links.forEach(l => l.addEventListener("click", () => {
    const view = l.dataset.view;
    if (view !== "otra") history.replaceState(null, "", `#${view}`);
    show(view, l.dataset.label);
  }));
  document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => {
    history.replaceState(null, "", `#${b.dataset.go}`);
    show(b.dataset.go);
  }));
  show(location.hash.slice(1) || "wall");
  window.addEventListener("hashchange", () => show(location.hash.slice(1) || "wall"));

  /* — Tema claro / oscuro — */
  const themeBtn = document.getElementById("theme-btn");
  themeBtn.addEventListener("click", () => {
    const light = root.dataset.theme !== "light";
    root.dataset.theme = light ? "light" : "dark";
    themeBtn.setAttribute("aria-pressed", String(light));
    themeBtn.setAttribute("aria-label", light ? "Cambiar a tema oscuro" : "Cambiar a tema claro");
  });

  /* — Grupos de selección única (chips y control segmentado) — */
  document.querySelectorAll(".chips[role=group], .seg").forEach(group => {
    group.addEventListener("click", e => {
      const btn = e.target.closest("button");
      if (!btn) return;
      group.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
    });
  });

  /* — Cola de alarmas: selección actualiza el detalle — */
  const queue = document.getElementById("alarm-queue");
  if (queue) {
    queue.addEventListener("click", e => {
      const item = e.target.closest(".alarm");
      if (!item) return;
      queue.querySelectorAll(".alarm").forEach(a => a.setAttribute("aria-current", String(a === item)));
      document.getElementById("alarm-title").textContent = item.dataset.title;
      document.getElementById("alarm-place").textContent = item.dataset.place;
      const video = document.getElementById("alarm-video");
      if (video.getAttribute("src") !== item.dataset.video) video.src = item.dataset.video;
    });
  }
})();
