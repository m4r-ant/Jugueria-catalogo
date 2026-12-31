// Ubicación de la juguería, ubicación del cliente y precio del delivery.
const Envio = (() => {
  const { lat, lng } = LOCAL;

  // Distancia en línea recta, aumentada para aproximar el recorrido por las calles.
  function kilometros(p) {
    const r = Math.PI / 180, a = Math.sin((p.lat - lat) * r / 2) ** 2 + Math.cos(lat * r) * Math.cos(p.lat * r) * Math.sin((p.lng - lng) * r / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(a)) * DELIVERY.factorCalles;
  }
  // Devuelve { km, precio }. El precio es null si está fuera de la zona.
  function calcular(p) {
    const km = Math.round(kilometros(p) * 100) / 100; // se cobra por la misma distancia que se muestra
    if (km > DELIVERY.maximoKm) return { km, precio: null };
    // El precio sube al empezar cada tramo y queda en soles enteros, hacia arriba. El 1e-6 evita errores de decimales.
    const tramos = Math.max(0, Math.ceil((km - DELIVERY.kmIncluidos) / DELIVERY.cadaKm - 1e-6));
    return { km, precio: Math.ceil(DELIVERY.minimo + tramos * DELIVERY.suma) };
  }

  // ---------- Mapa ----------
  const ESTILO = "https://tiles.openfreemap.org/styles/liberty";
  let libreria = null;
  // La librería pesa, por eso se carga recién cuando hace falta un mapa.
  const cargarLibreria = () => libreria ??= new Promise((si, no) => {
    const css = document.createElement("link"), js = document.createElement("script");
    css.rel = "stylesheet"; css.href = "mapa/maplibre-gl.css";
    js.src = "mapa/maplibre-gl.js"; js.onload = () => si(maplibregl); js.onerror = no;
    document.head.append(css, js);
  });

  const marca = clase => { const d = document.createElement("div"); d.className = "marca " + clase; return d; };

  async function crear(caja, opciones = {}) {
    const ml = await cargarLibreria();
    const mapa = new ml.Map({
      container: caja, style: ESTILO, center: [lng, lat], zoom: 15.5, attributionControl: { compact: true },
      dragRotate: false, pitchWithRotate: false, touchPitch: false, maxPitch: 0, ...opciones,
      locale: {
        "NavigationControl.ZoomIn": "Acercar", "NavigationControl.ZoomOut": "Alejar", "Map.Title": "Mapa", "Marker.Title": "Marcador", "AttributionControl.ToggleAttribution": "Ver créditos del mapa",
        "CooperativeGesturesHandler.WindowsHelpText": "Usa Ctrl y la rueda para acercar el mapa", "CooperativeGesturesHandler.MacHelpText": "Usa ⌘ y la rueda para acercar el mapa", "CooperativeGesturesHandler.MobileHelpText": "Usa dos dedos para mover el mapa",
      },
    });
    mapa.touchZoomRotate.disableRotation();
    mapa.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
    new ml.Marker({ element: marca("tienda"), anchor: "bottom" }).setLngLat([lng, lat]).addTo(mapa);
    // Se da por fallido si el estilo no llega.
    await new Promise((si, no) => {
      const tope = setTimeout(no, 15000);
      mapa.once("style.load", () => { clearTimeout(tope); si(); });
      mapa.on("error", () => { if (!mapa.isStyleLoaded() && !mapa.getStyle()) { clearTimeout(tope); no(); } });
    }).catch(() => { mapa.remove(); throw new Error("mapa"); });
    // Los créditos se pliegan a los 5 segundos para no tapar el mapa; quedan en el botón de información.
    setTimeout(() => { const c = caja.querySelector(".maplibregl-ctrl-attrib"); c?.classList.remove("maplibregl-compact-show"); c?.removeAttribute("open"); }, 5000);
    return { ml, mapa };
  }

  // Mapa del carrito: el cliente toca el mapa o arrastra su marcador.
  async function elegir(caja, inicial, alCambiar) {
    const { ml, mapa } = await crear(caja, matchMedia("(pointer: coarse)").matches ? { cooperativeGestures: true } : { scrollZoom: false });
    let pin = null;
    const mostrar = p => {
      if (!pin) {
        pin = new ml.Marker({ element: marca("cliente"), anchor: "bottom", draggable: true });
        pin.on("dragend", () => { const q = pin.getLngLat(); alCambiar({ lat: q.lat, lng: q.lng }); });
        pin.setLngLat([p.lng, p.lat]).addTo(mapa);
      } else pin.setLngLat([p.lng, p.lat]);
    };
    const encuadrar = p => mapa.fitBounds([[Math.min(lng, p.lng), Math.min(lat, p.lat)], [Math.max(lng, p.lng), Math.max(lat, p.lat)]], { padding: { top: 90, bottom: 65, left: 50, right: 50 }, maxZoom: 16.5, duration: 600 });
    mapa.on("click", e => { const p = { lat: e.lngLat.lat, lng: e.lngLat.lng }; mostrar(p); alCambiar(p); });
    if (inicial) { mostrar(inicial); encuadrar(inicial); }
    return { poner(p) { mostrar(p); encuadrar(p); } };
  }

  return { calcular, crear, elegir };
})();
