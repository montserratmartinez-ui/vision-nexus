/* ============================================================
   SAIMON VISION · MAPAS (sitio y placas) con estilo Nexus
   ------------------------------------------------------------
   MapLibre 4.7.1 + teselas OpenFreeMap, igual que Saimon Nexus.
   Cada mapa se crea la primera vez que su vista se muestra
   (MapLibre necesita un contenedor visible para medirse).

   Todos los datos son FICTICIOS: nombres de cruces reales de la
   zona metropolitana de Guadalajara, coordenadas aproximadas,
   conteos y placas inventados.
   ============================================================ */
(function () {
  if (typeof maplibregl === "undefined") return;

  const STYLES = {
    dark: "https://tiles.openfreemap.org/styles/dark",
    day: "https://tiles.openfreemap.org/styles/positron"
  };
  const token = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  /* Colores semánticos (mismos tokens que el resto de la maqueta) */
  const C = {
    ok: "16,185,129", alarm: "239,68,68", down: "245,158,11", na: "139,147,167",
    alta: "239,68,68", elevada: "245,158,11", normal: "16,185,129", baja: "45,104,248", sin: "139,147,167"
  };
  const ICON = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
  const fmt = n => n.toLocaleString("es-MX");

  /* ---------- Datos de demostración ---------- */
  const SITE_CAMS = [
    { id: "CAM-0101", name: "Av. Alemania y Noruega", lng: -103.3712, lat: 20.6597, state: "alarm", alarms: 2, event: "Multitud · hace 1 min", img: "assets/cam-0412.png" },
    { id: "CAM-0102", name: "Libertad y Colón", lng: -103.3495, lat: 20.6712, state: "alarm", alarms: 1, event: "Cruce indebido · hace 4 min", img: "assets/cam-0501.jpg" },
    { id: "CAM-0110", name: "Buenos Aires y Av. de las Américas", lng: -103.3790, lat: 20.6855, state: "alarm", alarms: 3, event: "Multitud · hace 1 min", img: "assets/cam-0603.jpg" },
    { id: "CAM-0111", name: "Los Ángeles y 28 de Enero", lng: -103.3420, lat: 20.6620, state: "alarm", alarms: 1, event: "Multitud · hace 6 min", img: "assets/cam-0522.jpg" },
    { id: "CAM-0112", name: "Av. Manuel Acuña y Ontario", lng: -103.3818, lat: 20.6904, state: "alarm", alarms: 1, event: "Multitud · hace 12 min", img: "assets/monitor-streetview.jpg" },
    { id: "CAM-0113", name: "San Isidro · acceso norte", lng: -103.4002, lat: 20.7420, state: "alarm", alarms: 1, event: "Atasco · hace 8 min", img: "assets/cam-0603.jpg" },
    { id: "CAM-0103", name: "Riva Palacio y Valentín Gómez Farías", lng: -103.3390, lat: 20.6770, state: "down", event: "Caída · no llega imagen", img: "assets/cam-0522.jpg" },
    { id: "CAM-0105", name: "Calz. Lázaro Cárdenas y Av. 8 de Julio", lng: -103.3600, lat: 20.6450, state: "down", event: "Caída · no llega imagen", img: "assets/monitor-streetview.jpg" },
    { id: "CAM-0114", name: "Ahuehuetes y Av. Jesús Reyes Heroles", lng: -103.4120, lat: 20.6630, state: "down", event: "Caída · detenida", img: "assets/cam-0412.png" },
    { id: "CAM-0115", name: "Av. Juárez y Pavo", lng: -103.3520, lat: 20.6740, state: "down", event: "Caída · no llega imagen", img: "assets/cam-0501.jpg" },
    { id: "CAM-0104", name: "Av. Vallarta y Av. Chapultepec", lng: -103.3745, lat: 20.6745, state: "ok", event: "Sin alarmas · hace 2 min", img: "assets/cam-0603.jpg" },
    { id: "CAM-0116", name: "Av. Patria y Av. Guadalupe", lng: -103.4150, lat: 20.6480, state: "ok", event: "Sin alarmas · hace 5 min", img: "assets/cam-0412.png" },
    { id: "CAM-0117", name: "Av. López Mateos y Av. Niños Héroes", lng: -103.3940, lat: 20.6640, state: "ok", event: "Sin alarmas · hace 1 min", img: "assets/cam-0501.jpg" },
    { id: "CAM-0118", name: "Periférico y Av. Ávila Camacho", lng: -103.4040, lat: 20.7220, state: "ok", event: "Sin alarmas · hace 3 min", img: "assets/cam-0522.jpg" },
    { id: "CAM-0119", name: "Av. Revolución y Calz. Independencia", lng: -103.3330, lat: 20.6560, state: "na", event: "Sin análisis", img: "assets/monitor-streetview.jpg" },
    { id: "CAM-0120", name: "Av. Federalismo y Av. Circunvalación", lng: -103.3560, lat: 20.6950, state: "na", event: "Sin análisis", img: "assets/cam-0603.jpg" },
    { id: "CAM-0121", name: "Plaza Tapatía", lng: -103.3440, lat: 20.6770, state: "ok", event: "Sin alarmas · hace 9 min", img: "assets/cam-0412.png" },
    { id: "CAM-0122", name: "Av. Acueducto y Av. Patria", lng: -103.4230, lat: 20.7020, state: "ok", event: "Sin alarmas · hace 4 min", img: "assets/cam-0501.jpg" }
  ];
  const STATE_LABEL = { alarm: "Con alarma", down: "Caída", ok: "En línea", na: "Sin análisis" };
  const STATE_STATUS = { alarm: "danger", down: "warning", ok: "success", na: "muted" };

  const LPR_CAMS = [
    { id: "LPR-01", name: "Av. López Mateos y Gral. Eulogio Parra", lng: -103.3930, lat: 20.6700, reads: 2410, level: "alta", plates: 2392, conf: 92 },
    { id: "LPR-02", name: "Periférico y Av. Santa Margarita", lng: -103.4190, lat: 20.7330, reads: 1392, level: "elevada", plates: 1371, conf: 88 },
    { id: "LPR-03", name: "Av. de las Américas y Av. Montevideo", lng: -103.3760, lat: 20.6990, reads: 1212, level: "elevada", plates: 1188, conf: 90 },
    { id: "LPR-04", name: "Periférico Norte y Av. Belisario Domínguez", lng: -103.3300, lat: 20.7290, reads: 811, level: "normal", plates: 790, conf: 85 },
    { id: "LPR-05", name: "Av. Vallarta y Av. Patria", lng: -103.4160, lat: 20.6740, reads: 604, level: "normal", plates: 597, conf: 91 },
    { id: "LPR-06", name: "Av. Ávila Camacho y Av. Manuel J. Clouthier", lng: -103.3930, lat: 20.7120, reads: 467, level: "normal", plates: 455, conf: 87 },
    { id: "LPR-07", name: "Av. Guadalupe y Av. Tepeyac", lng: -103.4080, lat: 20.6510, reads: 151, level: "baja", plates: 146, conf: 83 },
    { id: "LPR-08", name: "Calz. Independencia Norte", lng: -103.3400, lat: 20.6960, reads: 63, level: "baja", plates: 60, conf: 79 },
    { id: "LPR-09", name: "Carr. a Colotlán · salida norte", lng: -103.3620, lat: 20.7450, reads: 0, level: "sin", plates: 0, conf: 0 }
  ];
  const LEVEL_LABEL = { alta: "Actividad alta", elevada: "Actividad elevada", normal: "Actividad normal", baja: "Actividad baja", sin: "Sin lecturas" };

  const READS = [
    { plate: "JKL-482-A", cam: "LPR-01", time: "19:00:41", conf: 96, hit: true },
    { plate: "HTR-205-C", cam: "LPR-03", time: "19:00:38", conf: 93 },
    { plate: "JNB-771-B", cam: "LPR-02", time: "19:00:35", conf: 89 },
    { plate: "JGX-118-D", cam: "LPR-01", time: "19:00:31", conf: 97 },
    { plate: "PRT-993-A", cam: "LPR-05", time: "19:00:27", conf: 84 },
    { plate: "JMS-640-E", cam: "LPR-04", time: "19:00:22", conf: 91 },
    { plate: "JDA-305-F", cam: "LPR-06", time: "19:00:18", conf: 88 },
    { plate: "JRW-527-B", cam: "LPR-02", time: "19:00:12", conf: 92 }
  ];

  /* ---------- Utilidades de mapa ---------- */
  const maps = {};

  function styleFor(view) {
    const seg = document.querySelector(`[data-map-style-for="${view}"] [aria-pressed="true"]`);
    return seg ? seg.dataset.style : "dark";
  }

  /* Tinte Nexus sobre el estilo oscuro de OpenFreeMap */
  function tint(map, styleId) {
    if (styleId !== "dark") return;
    if (map.getLayer("background")) map.setPaintProperty("background", "background-color", token("--nx-surface-map"));
    if (map.getLayer("water")) map.setPaintProperty("water", "fill-color", token("--nx-map-water"));
    if (map.getLayer("building")) map.setPaintProperty("building", "fill-color", token("--nx-map-building"));
    /* Las vías del estilo oscuro son casi negras y "agujerean" el azul
       de sala; se aclaran a azul marino, más claras las principales. */
    map.getStyle().layers.forEach(l => {
      if (l.type !== "line") return;
      if (/road|highway|motorway|trunk|primary|bridge|tunnel|street|aeroway/.test(l.id)) {
        const major = /motorway|trunk|primary|major|runway/.test(l.id);
        map.setPaintProperty(l.id, "line-color", major ? "#2f4b7c" : "#1f3458");
      } else if (/railway|waterway|boundary/.test(l.id)) {
        map.setPaintProperty(l.id, "line-color", "#1a2d4f");
      }
    });
  }

  /* Encuadra los marcadores dejando libre la zona de la leyenda */
  function frame(map, points) {
    const b = new maplibregl.LngLatBounds();
    points.forEach(p => b.extend([p.lng, p.lat]));
    /* En pantallas angostas la leyenda va bajo el mapa: sin reserva lateral */
    const wide = map.getContainer().clientWidth > 640;
    const padding = wide ? { top: 60, right: 50, bottom: 60, left: 300 } : 40;
    map.fitBounds(b, { padding, duration: 0, maxZoom: 13.5 });
  }

  function createMap(view, containerId, opts) {
    const styleId = styleFor(view);
    const map = new maplibregl.Map({
      container: containerId,
      style: STYLES[styleId],
      center: opts.center, zoom: opts.zoom,
      attributionControl: { compact: true },
      dragRotate: false, pitchWithRotate: false
    });
    map.on("style.load", () => tint(map, map.__styleId || styleId));
    map.__styleId = styleId;
    maps[view] = map;
    return map;
  }

  function setStyle(view, styleId) {
    const map = maps[view];
    if (!map || map.__styleId === styleId) return;
    map.__styleId = styleId;
    map.setStyle(STYLES[styleId]);
  }

  /* ============================================================
     MAPA DE SITIO
     ============================================================ */
  function buildSite() {
    const map = createMap("mapa", "map-sitio", { center: [-103.377, 20.690], zoom: 11.6 });
    const markers = new Map();
    const list = document.getElementById("sitio-list");
    const sel = document.getElementById("sitio-sel");

    function select(cam, fly) {
      markers.forEach((el, id) => el.classList.toggle("is-selected", id === cam.id));
      list.querySelectorAll(".place").forEach(b => b.setAttribute("aria-current", String(b.dataset.id === cam.id)));
      sel.innerHTML = `
        <div class="sel-card__head">
          <img src="${cam.img}" alt="">
          <div>
            <p class="sel-card__title">${cam.name}</p>
            <p class="sel-card__meta">${cam.id} · ${cam.event}</p>
            <span class="status status--${STATE_STATUS[cam.state]}">${STATE_LABEL[cam.state]}${cam.alarms ? ` · ${cam.alarms}` : ""}</span>
          </div>
        </div>
        <div class="sel-card__actions">
          <button class="btn btn--primary btn--sm" type="button">Ver en vivo</button>
          <button class="btn btn--ghost btn--sm" type="button">Agregar al muro</button>
        </div>`;
      if (fly) map.flyTo({ center: [cam.lng, cam.lat], zoom: Math.max(map.getZoom(), 13.5), speed: 1.4 });
    }

    /* Lista: primero las que tienen alarma, luego caídas */
    const order = { alarm: 0, down: 1, na: 2, ok: 3 };
    SITE_CAMS.slice().sort((a, b) => order[a.state] - order[b.state]).forEach(cam => {
      const li = document.createElement("li");
      li.innerHTML = `
        <button class="place" type="button" data-id="${cam.id}" style="--c:${C[cam.state]}">
          <span class="place__icon">${ICON(cam.state === "alarm" ? "i-alert" : "i-cam")}</span>
          <span><span class="place__name">${cam.name}</span><span class="place__meta">${cam.event}</span></span>
          <span class="status status--${STATE_STATUS[cam.state]}">${cam.alarms ? cam.alarms : STATE_LABEL[cam.state]}</span>
        </button>`;
      li.firstElementChild.addEventListener("click", () => select(cam, true));
      list.appendChild(li);

      /* Marcador */
      const el = document.createElement("button");
      el.type = "button";
      el.className = `mk${cam.state === "alarm" ? " mk--alarm" : ""}`;
      el.style.setProperty("--c", C[cam.state]);
      el.setAttribute("aria-label", `${cam.name}: ${STATE_LABEL[cam.state]}`);
      el.innerHTML = ICON(cam.state === "alarm" ? "i-alert" : "i-cam") + (cam.alarms ? `<span class="mk__badge">${cam.alarms}</span>` : "");
      el.addEventListener("click", e => { e.stopPropagation(); select(cam, false); });
      new maplibregl.Marker({ element: el }).setLngLat([cam.lng, cam.lat]).addTo(map);
      markers.set(cam.id, el);
    });

    select(SITE_CAMS[2], false);
    frame(map, SITE_CAMS);
    return map;
  }

  /* ============================================================
     MAPA DE PLACAS
     ============================================================ */
  function buildLpr() {
    const map = createMap("placas", "map-placas", { center: [-103.380, 20.700], zoom: 12 });
    const markers = new Map();
    const rank = document.getElementById("lpr-rank");
    const sel = document.getElementById("lpr-sel");
    const reads = document.getElementById("lpr-reads");
    const max = Math.max(...LPR_CAMS.map(c => c.reads));

    function select(cam, fly) {
      markers.forEach((el, id) => el.classList.toggle("is-selected", id === cam.id));
      rank.querySelectorAll(".rank").forEach(b => b.setAttribute("aria-current", String(b.dataset.id === cam.id)));
      sel.innerHTML = `
        <div>
          <p class="sel-card__title">${cam.name}</p>
          <p class="sel-card__meta">${cam.id} · última lectura hace ${cam.reads ? "12 s" : "—"}</p>
        </div>
        <div class="sel-card__stats">
          <div class="sel-card__stat"><b>${fmt(cam.reads)}</b><span>Lecturas</span></div>
          <div class="sel-card__stat"><b>${fmt(cam.plates)}</b><span>Con placa</span></div>
          <div class="sel-card__stat"><b>${fmt(cam.reads - cam.plates)}</b><span>Sin placa</span></div>
          <div class="sel-card__stat"><b>${cam.conf ? cam.conf + "%" : "—"}</b><span>Confianza</span></div>
        </div>
        <div class="sel-card__actions">
          <button class="btn btn--primary btn--sm" type="button">Ver cámara</button>
          <button class="btn btn--ghost btn--sm" type="button">Ver lecturas</button>
        </div>`;
      if (fly) map.flyTo({ center: [cam.lng, cam.lat], zoom: Math.max(map.getZoom(), 13.5), speed: 1.4 });
    }

    LPR_CAMS.forEach(cam => {
      /* Ranking (sin las que no tienen lecturas) */
      if (cam.reads) {
        const li = document.createElement("li");
        li.innerHTML = `
          <button class="rank" type="button" data-id="${cam.id}" style="--c:${C[cam.level]}">
            <span class="rank__name">${cam.name}</span>
            <span class="rank__value">${fmt(cam.reads)}</span>
            <span class="rank__track"><span style="width:${(cam.reads / max) * 100}%"></span></span>
            <span class="rank__level">${cam.id} · ${LEVEL_LABEL[cam.level]}</span>
          </button>`;
        li.firstElementChild.addEventListener("click", () => select(cam, true));
        rank.appendChild(li);
      }

      /* Marcador: píldora con conteo */
      const el = document.createElement("button");
      el.type = "button";
      el.className = "mk mk--lpr";
      el.style.setProperty("--c", C[cam.level]);
      el.setAttribute("aria-label", `${cam.name}: ${fmt(cam.reads)} lecturas, ${LEVEL_LABEL[cam.level].toLowerCase()}`);
      el.innerHTML = ICON("i-plate") + `<span>${cam.reads > 999 ? (cam.reads / 1000).toFixed(1) + " k" : cam.reads || "—"}</span>`;
      el.addEventListener("click", e => { e.stopPropagation(); select(cam, false); });
      new maplibregl.Marker({ element: el, anchor: "bottom" }).setLngLat([cam.lng, cam.lat]).addTo(map);
      markers.set(cam.id, el);
    });

    /* Últimas lecturas */
    READS.forEach(r => {
      const cam = LPR_CAMS.find(c => c.id === r.cam);
      const b = document.createElement("button");
      b.type = "button";
      b.className = `read${r.hit ? " read--hit" : ""}`;
      b.innerHTML = `
        <span class="read__shot">
          <img src="assets/cam-lpr-08.jpg" alt="">
          ${r.hit ? '<span class="status status--danger">En lista</span>' : `<span class="status status--muted">${r.conf}%</span>`}
        </span>
        <span class="plate">${r.plate}</span>
        <span class="read__meta"><span class="read__cam">${cam.id} · ${cam.name}</span><span>${r.time}</span></span>`;
      b.addEventListener("click", () => select(cam, true));
      reads.appendChild(b);
    });

    select(LPR_CAMS[0], false);
    frame(map, LPR_CAMS);
    return map;
  }

  /* ---------- Ciclo de vida ---------- */
  const BUILDERS = { mapa: buildSite, placas: buildLpr };

  function onView(view) {
    if (!BUILDERS[view]) return;
    if (!maps[view]) BUILDERS[view]();
    else requestAnimationFrame(() => maps[view].resize());
  }
  window.addEventListener("vx:view", e => onView(e.detail.view));
  /* Si la página abrió directo en una vista de mapa */
  onView(location.hash.slice(1));

  /* Zoom propio (estilo Nexus) */
  document.querySelectorAll("[data-zoom]").forEach(btn => btn.addEventListener("click", () => {
    const map = maps[btn.dataset.map];
    if (!map) return;
    btn.dataset.zoom === "in" ? map.zoomIn() : map.zoomOut();
  }));

  /* Noche / Día por mapa */
  document.querySelectorAll("[data-map-style-for]").forEach(group => {
    group.addEventListener("click", e => {
      const b = e.target.closest("[data-style]");
      if (b) setStyle(group.dataset.mapStyleFor, b.dataset.style);
    });
  });

  /* El tema global arrastra el estilo de ambos mapas */
  new MutationObserver(() => {
    const styleId = document.documentElement.dataset.theme === "light" ? "day" : "dark";
    document.querySelectorAll("[data-map-style-for]").forEach(group => {
      group.querySelectorAll("[data-style]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.style === styleId)));
      setStyle(group.dataset.mapStyleFor, styleId);
    });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
