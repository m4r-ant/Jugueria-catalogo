{
  const $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  // Un precio en null (o una suma que lo incluye) se muestra como pendiente.
  const soles = n => Number.isFinite(n) ? "S/ " + n.toFixed(2) : "Por confirmar";
  // Los jugos que van con y sin leche reciben la pregunta; los demás no.
  for (const p of CARTA.flatMap(c => c.productos)) if (p.leche === "ambas") p.opciones = ["leche", ...(p.opciones || [])];
  const productos = new Map(CARTA.flatMap(c => c.productos).map(p => [p.id, p]));
  // El vaso descartable se cobra aparte y se muestra en su propia línea.
  const conVaso = new Set(DESCARTABLE ? CARTA.filter(c => c.vaso).flatMap(c => c.productos).map(p => p.id) : []);
  const cuantosVasos = ls => ls.reduce((s, l) => s + (conVaso.has(l.id) ? l.cant : 0), 0);
  const sinTildes = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const CLAVE = "jugueria-pedido";
  // Con menos de 1000 px no hay espacio para el panel: el pedido va en la barra de abajo.
  const celular = matchMedia("(max-width: 999px)");

  // Revisa todo lo que llega de fuera (datos guardados o enlace): producto vigente, tamaño, opciones y cantidad.
  const lineaValida = l => {
    const p = productos.get(l?.id);
    return !!p && !p.agotado && typeof l.tam === "string" && Object.hasOwn(p.precios, l.tam) && Number.isInteger(l.cant) && l.cant >= 1 && l.cant <= 50
      && Array.isArray(l.ops) && (l.ing === undefined || Array.isArray(l.ing) && new Set(l.ing).size === l.ing.length) && opcionesValidas(l);
  };
  const ubicacionValida = u => Number.isFinite(u?.lat) && Number.isFinite(u?.lng) && Math.abs(u.lat) <= 90 && Math.abs(u.lng) <= 180;
  const opcionesValidas = l => {
    const p = productos.get(l.id), ops = p.opciones || [], todos = [...(p.ingredientes || []), ...(p.mezcla || [])];
    if (p.ingredientes ? !l.ing?.length || !l.ing.every(x => todos.includes(x)) : l.ing?.length) return false;
    return l.ops.length === ops.length && ops.every((o, i) => OPCIONES[o].valores.includes(l.ops[i]));
  };

  // ---------- Datos guardados en el celular del cliente ----------
  let lineas = [];   // { id, tam, ops: [..], ing: [..], cant }
  let cliente = {};
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE)) || {};
    // Se descarta lo que ya no está en la carta o se agotó.
    lineas = (Array.isArray(g.lineas) ? g.lineas : []).filter(lineaValida).slice(0, 60).map(({ id, tam, ops, ing = [], cant }) => ({ id, tam, ops, ing, cant }));
    for (const [k, largo] of [["direccion", 160], ["nota", 300], ["pago", 20]]) if (typeof g.cliente?.[k] === "string") cliente[k] = g.cliente[k].slice(0, largo);
    if (ubicacionValida(g.cliente?.ubicacion)) cliente.ubicacion = { lat: g.cliente.ubicacion.lat, lng: g.cliente.ubicacion.lng };
  } catch {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ lineas, cliente })); } catch {} };
  // Con leche puede costar distinto.
  const preciosDe = (p, leche) => leche === "Con leche" && p.preciosLeche || p.precios;
  const precio = l => (preciosDe(productos.get(l.id), l.ops.includes("Con leche") && "Con leche")[l.tam] ?? NaN) * l.cant;

  // ---------- Portada y pie ----------
  $("pie").textContent = $("logo").alt = NEGOCIO.nombre;
  $("logo").src = NEGOCIO.logo;
  $("lema").textContent = $("lema-pie").textContent = NEGOCIO.lema;
  $("frase").textContent = NEGOCIO.frase;
  $("datos").textContent = NEGOCIO.direccion;
  $("desde-delivery").textContent = soles(DELIVERY.minimo);
  $("ver-maps").href = LOCAL.maps;
  $("como-llegar").href = `https://www.google.com/maps/dir/?api=1&destination=${LOCAL.lat},${LOCAL.lng}`;

  // ---------- Horario ----------
  const { abre, cierra, dias } = NEGOCIO.horario;
  const hora = h => { const [a, m] = h.split(":").map(Number); return `${a % 12 || 12}:${String(m).padStart(2, "0")} ${a < 12 ? "a. m." : "p. m."}`; };
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const textoHorario = `${dias.length < 7 ? [1, 2, 3, 4, 5, 6, 0].filter(d => dias.includes(d)).map(d => DIAS[d]).join(", ") + ", " : ""}de ${hora(abre)} a ${hora(cierra)}`;
  // Se usa la hora de Lima aunque el celular tenga otra zona.
  function abierto() {
    const f = new Intl.DateTimeFormat("en-US", { timeZone: "America/Lima", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const p = Object.fromEntries(f.formatToParts(new Date()).map(x => [x.type, x.value])), ya = `${p.hour}:${p.minute}`;
    return dias.includes(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday)) && ya >= abre && ya < cierra;
  }
  function pintarHorario() {
    const si = abierto();
    $("horario").className = si ? "abierto" : "";
    $("horario").innerHTML = `<b>${si ? "Abierto ahora" : "Cerrado ahora"}</b> <span>Atención ${esc(textoHorario)}</span>`;
    document.querySelectorAll(".cerrado").forEach(x => { x.hidden = si; });
  }
  $("atencion").textContent = `Atención: ${textoHorario}`;
  document.querySelectorAll(".cerrado").forEach(x => { x.textContent = `Ahora estamos cerrados. Recibimos pedidos ${textoHorario} Tu pedido queda guardado aquí.`; });
  pintarHorario();
  setInterval(() => { pintarHorario(); actualizar(); }, 60000);

  // ---------- Carta ----------
  // Cada sección es una burbuja del filtro. Un jugo "ambas" sale en las dos listas de jugos.
  const secciones = CARTA.flatMap(c => c.productos.some(p => p.leche) ? [
    { categoria: c.categoria, titulo: `${c.categoria} sin leche`, burbuja: "Sin leche", leche: "Sin leche", productos: c.productos.filter(p => p.leche !== "con") },
    { categoria: c.categoria, titulo: `${c.categoria} con leche`, burbuja: "Con leche", leche: "Con leche", productos: c.productos.filter(p => p.leche && p.leche !== "sin") },
  ] : [{ categoria: c.categoria, titulo: c.categoria, burbuja: c.categoria, productos: c.productos }]);
  $("filtros").innerHTML = ["Todo", ...secciones.map(s => s.burbuja)].map((t, i) => `<button type="button" data-f="${i - 1}" aria-pressed="${!i}">${esc(t)}</button>`).join("");
  const fruta = n => `<img src="fotos/frutas/${esc(sinTildes(n))}.webp" alt="" loading="lazy">`;
  const figura = p => {
    const foto = `<img src="${esc(p.foto || VASO)}" alt="" loading="lazy">`;
    return p.frutas?.length ? `<span class="foto">${foto}<span class="frutas n${Math.min(3, p.frutas.length)}">${p.frutas.slice(0, 3).map(fruta).join("")}</span></span>` : foto;
  };
  // Si falta la imagen de una fruta, no se muestra el cuadro roto.
  document.addEventListener("error", e => { if (e.target.matches?.('img[src^="fotos/frutas/"]')) e.target.remove(); }, true);
  const desde = (p, leche) => { const v = Object.values(preciosDe(p, leche)); if (v.includes(null)) return "Precio por confirmar"; return (v.length > 1 ? "Desde " : "") + soles(Math.min(...v)); };
  $("lista").innerHTML = secciones.map((c, i) => `<section id="cat-${i}"><h2>${esc(c.titulo)}</h2><ul>${c.productos.map(p => `
    <li data-buscar="${esc(sinTildes([p.nombre, p.detalle, c.titulo, ...(p.ingredientes || []), ...(p.mezcla || [])].join(" ")))}"><button type="button" class="item${c.leche === "Con leche" ? " claro" : ""}" data-id="${esc(p.id)}" data-leche="${c.leche || ""}" ${p.agotado ? "disabled" : ""}>
      <span class="figura" style="--c:${esc(p.color || "#ffc72c")}">${figura(p)}</span>
      <span class="info"><b>${esc(p.nombre)}</b><span class="chico">${esc(p.detalle)}</span>
      <span class="precio">${p.agotado ? "Agotado" : `<span>${desde(p, c.leche)}${conVaso.has(p.id) ? `<small>+ ${soles(DESCARTABLE)} por el vaso</small>` : ""}</span>` + '<span class="mas" aria-hidden="true">+</span>'}</span></span>
    </button></li>`).join("")}</ul></section>`).join("");

  let filtro = -1;
  function filtrar() {
    const palabras = sinTildes($("buscar").value).split(/\s+/).filter(Boolean);
    let hay = false;
    document.querySelectorAll("#lista section").forEach((s, i) => {
      let visibles = 0;
      for (const li of s.querySelectorAll("li")) { li.hidden = !palabras.every(q => li.dataset.buscar.includes(q)); visibles += !li.hidden; }
      s.hidden = !visibles || (filtro >= 0 && filtro !== i);
      hay = hay || !s.hidden;
    });
    for (const b of $("filtros").children) b.setAttribute("aria-pressed", +b.dataset.f === filtro);
    $("vacio").hidden = hay;
  }
  $("buscar").addEventListener("input", filtrar);
  $("filtros").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    filtro = +b.dataset.f;
    filtrar();
    animar($("lista"), "cambia");
    b.scrollIntoView({ block: "nearest", inline: "center" });
    $("carta").scrollIntoView();
  });

  // Reinicia una animación de CSS puesta por clase.
  const animar = (el, clase) => {
    el.classList.remove(clase);
    void el.offsetWidth;
    el.classList.add(clase);
  };

  // ---------- De la portada al producto ----------
  // La pieza tocada vuela hasta su tarjeta mientras la página baja con ella.
  let cortarVuelo = null;
  function irA(destino, origen) {
    cortarVuelo?.();
    $("buscar").value = ""; filtro = -1; filtrar();
    const i = secciones.findIndex(c => c.categoria === destino);
    const tarjetas = i >= 0 ? [...document.querySelectorAll(`#cat-${i} .item`)] : [document.querySelector(`.item[data-id="${CSS.escape(destino)}"]`)];
    const tarjeta = tarjetas[0];
    if (!tarjeta) return;
    const foto = tarjeta.querySelector("img");
    const meta = () => {
      const r = (i >= 0 ? $(`cat-${i}`) : tarjeta).getBoundingClientRect();
      const arriba = i >= 0 ? 76 : Math.max(76, (innerHeight - r.height) / 2);
      return Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, scrollY + r.top - arriba));
    };
    const llegar = () => {
      tarjetas.forEach(t => animar(t, "llega"));
      tarjeta.focus({ preventScroll: true });
    };
    if (quieto.matches) { scrollTo({ top: meta(), behavior: "instant" }); llegar(); return; }

    const a = origen.getBoundingClientRect(), y0 = scrollY, y1 = meta(), t0 = performance.now(), dura = 1000;
    const copia = foto.cloneNode();
    copia.className = "vuela";
    copia.removeAttribute("loading");
    document.body.append(copia);
    foto.style.visibility = "hidden";
    let cuadro;
    const fin = () => {
      cancelAnimationFrame(cuadro);
      copia.remove();
      foto.style.visibility = "";
      removeEventListener("wheel", fin); removeEventListener("touchstart", fin);
      cortarVuelo = null;
    };
    cortarVuelo = fin;
    // Si la persona se desplaza por su cuenta, se le devuelve el control.
    addEventListener("wheel", fin, { passive: true }); addEventListener("touchstart", fin, { passive: true });
    const paso = ahora => {
      const t = Math.min(1, Math.max(0, (ahora - t0) / dura)), e = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      scrollTo({ top: y0 + (y1 - y0) * e, behavior: "instant" });
      const b = foto.getBoundingClientRect(), mezcla = (p, q) => p + (q - p) * e;
      const alto = mezcla(a.height, b.height) * (1 + .18 * Math.sin(Math.PI * t));
      copia.style.height = alto + "px";
      copia.style.transform = `translate(${mezcla(a.left + a.width / 2, b.left + b.width / 2)}px,${mezcla(a.top + a.height / 2, b.top + b.height / 2)}px) translate(-50%,-50%) rotate(${Math.sin(Math.PI * t) * -14}deg)`;
      if (t < 1) cuadro = requestAnimationFrame(paso); else { fin(); llegar(); }
    };
    cuadro = requestAnimationFrame(paso);
  }
  window.irAProducto = irA;

  // ---------- Elegir un producto ----------
  const fichas = (nombre, titulo, valores, elegido) => `<legend>${esc(titulo)}</legend><div class="fichas">${valores.map(([v, t]) =>
    `<label><input type="radio" required name="${nombre}" value="${esc(v)}" ${v === elegido ? "checked" : ""}><span>${esc(t)}</span></label>`).join("")}</div>`;

  const casillas = (titulo, valores) => `<legend>${esc(titulo)}</legend><div class="fichas">${valores.map(v =>
    `<label><input type="checkbox" name="ing" value="${esc(v)}"><span class="con-fruta">${fruta(v)}${esc(v)}</span></label>`).join("")}</div>`;

  $("lista").addEventListener("click", e => {
    const b = e.target.closest(".item");
    if (!b) return;
    const p = productos.get(b.dataset.id), tams = Object.keys(p.precios), ops = p.opciones || [];
    let cant = 1;
    $("p-form").innerHTML = `<div class="escena${b.classList.contains("claro") ? " claro" : ""}" style="--c:${esc(p.color || "#ffc72c")}">${figura(p).replaceAll('loading="lazy"', "")}</div>
      <button type="button" class="bajar" data-cerrar aria-label="Cerrar"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="m5 9 7 7 7-7"/></svg></button>
      <div class="cabeza"><h2 id="p-nombre">${esc(p.nombre)}</h2><button type="button" class="cerrar" data-cerrar aria-label="Cerrar">×</button></div>
      <p class="chico">${esc(p.detalle)}</p>
      ${conVaso.has(p.id) ? `<p class="aviso-vaso">Se suman <b>${soles(DESCARTABLE)}</b> por el vaso descartable.</p>` : ""}
      <fieldset ${tams.length < 2 ? "hidden" : ""}>${fichas("tam", "Tamaño", tams.map(t => [t, p.precios[t] === null ? t : `${t} ${soles(p.precios[t])}`]), tams[0])}</fieldset>
      ${ops.map(o => `<fieldset>${fichas(o, OPCIONES[o].nombre, OPCIONES[o].valores.map(v => [v, o === "leche" && p.preciosLeche && tams.length === 1 ? `${v} ${soles(preciosDe(p, v)[tams[0]])}` : v]), o === "leche" ? b.dataset.leche : OPCIONES[o].obligatoria ? null : OPCIONES[o].valores[0])}</fieldset>`).join("")}
      ${p.ingredientes ? `<fieldset>${casillas("Elige tus ingredientes", p.ingredientes)}</fieldset>` : ""}
      ${p.mezcla ? `<fieldset>${casillas("También puedes agregar", p.mezcla)}</fieldset>` : ""}
      <div class="agregar"><div class="cantidad"><button type="button" data-d="-1" aria-label="Quitar uno">−</button><output>1</output><button type="button" data-d="1" aria-label="Agregar uno">+</button></div>
      <button class="boton" value="agregar"></button></div>`;
    const f = $("p-form");
    const elegidos = () => [...f.querySelectorAll("[name=ing]:checked")].map(x => x.value);
    const pintar = () => {
      f.querySelector("output").textContent = cant;
      const unidad = preciosDe(p, f.elements.leche?.value)[f.elements.tam.value], sinIng = p.ingredientes && !elegidos().length;
      const falta = ops.find(o => !f.elements[o].value);
      f.querySelector(".boton").textContent = falta ? "Elige: " + OPCIONES[falta].valores.join(" o ").toLowerCase() : sinIng ? "Elige tus ingredientes" : "Agregar" + (unidad === null ? "" : " · " + soles((unidad + (conVaso.has(p.id) ? DESCARTABLE : 0)) * cant).replace(" ", "\u00a0"));
    };
    f.onchange = pintar;
    f.onclick = ev => {
      const d = ev.target.dataset.d;
      if (d) { cant = Math.min(50, Math.max(1, cant + +d)); pintar(); }
    };
    f.onsubmit = ev => {
      const ing = elegidos();
      if (p.ingredientes && !ing.length) { ev.preventDefault(); f.querySelector("[name=ing]").focus(); return; }
      const nueva = { id: p.id, tam: f.elements.tam.value, ops: ops.map(o => f.elements[o].value), ing, cant };
      const igual = lineas.find(l => l.id === nueva.id && l.tam === nueva.tam && l.ops.join() === nueva.ops.join() && (l.ing || []).join() === ing.join());
      // Lo último que se agrega queda primero en la lista del pedido.
      if (igual) { nueva.cant = Math.min(50, igual.cant + cant); lineas.splice(lineas.indexOf(igual), 1); }
      lineas.push(nueva);
      const foto = f.querySelector(".escena img"), desde = foto.getBoundingClientRect();
      actualizar();
      alCarrito(foto, desde);
    };
    pintar();
    $("producto").showModal();
  });

  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  // El producto vuela de la vista previa al carrito, que está en el panel (PC) o en la barra (celular).
  function alCarrito(foto, a) {
    const lugar = panelVisible() ? $("panel") : $("ver-pedido"), bolsa = lugar.querySelector(".bolsa");
    const llega = () => {
      animar(bolsa, "late");
      if (lugar.id === "panel") animar($("panel-lineas").firstElementChild, "nueva");
    };
    if (quieto.matches) return llega();
    const b = bolsa.getBoundingClientRect(), copia = foto.cloneNode(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    copia.className = "vuela";
    copia.style.height = a.height + "px";
    document.body.append(copia);
    const en = (px, py, s, g) => `translate(${px}px,${py}px) translate(-50%,-50%) scale(${s}) rotate(${g}deg)`;
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2;
    const vuelo = copia.animate([
      { transform: en(x0, y0, 1, 0), easing: "ease-out" },
      { transform: en((x0 + x) / 2, Math.min(y0, y) - 30, .55, -12), offset: .45, easing: "ease-in" },
      { transform: en(x, y, .08, -30), opacity: .6 },
    ], { duration: 620 });
    vuelo.onfinish = () => { copia.remove(); llega(); };
  }

  // Cierra una ventana con una salida corta.
  function cerrar(d) {
    if (quieto.matches || d.dataset.sale) return d.close();
    d.dataset.sale = 1;
    const y = d.style.translate || "0 0";
    d.animate([{ translate: y, opacity: 1 }, { translate: celular.matches ? "0 100%" : "0 40px", opacity: celular.matches ? 1 : 0 }], { duration: 200, easing: "ease-in" })
      .onfinish = () => { d.close(); };
  }
  for (const d of document.querySelectorAll("dialog")) d.addEventListener("close", () => { delete d.dataset.sale; d.style.translate = ""; });

  // En el celular, el pedido se cierra arrastrando su cabecera hacia abajo.
  {
    const d = $("pedido"), asa = d.querySelector(".cabeza");
    let y0 = null;
    asa.addEventListener("pointerdown", e => { if (celular.matches && !e.target.closest("button")) { y0 = e.clientY; asa.setPointerCapture(e.pointerId); } });
    asa.addEventListener("pointermove", e => { if (y0 !== null) d.style.translate = `0 ${Math.max(0, e.clientY - y0)}px`; });
    const soltar = e => {
      if (y0 === null) return;
      const baja = e.clientY - y0;
      y0 = null;
      if (baja > 90 && e.type === "pointerup") return cerrar(d);
      if (!quieto.matches) d.animate([{ translate: d.style.translate }, { translate: "0 0" }], { duration: 180, easing: "ease-out" });
      d.style.translate = "";
    };
    asa.addEventListener("pointerup", soltar); asa.addEventListener("pointercancel", soltar);
  }

  document.addEventListener("click", e => {
    if (e.target.closest("[data-cerrar]") || e.target.nodeName === "DIALOG") {
      const d = e.target.closest("dialog"), r = d.getBoundingClientRect();
      const fuera = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (e.target.closest("[data-cerrar]") || fuera) cerrar(d);
    }
  });

  $("calificar").href = LOCAL.calificar;

  // ---------- Pedido ----------
  delete cliente.entrega; // de una versión anterior, cuando se podía recoger
  if (!NEGOCIO.pagos.includes(cliente.pago)) cliente.pago = NEGOCIO.pagos[0];
  $("c-pago").innerHTML = fichas("pago", "¿Cómo vas a pagar?", NEGOCIO.pagos.map(v => [v, v]), cliente.pago);
  for (const k of ["direccion", "nota"]) $("c-" + k).value = cliente[k] || "";
  $("comentario").open = !!cliente.nota;
  $("mapa-cliente").hidden = $("ayuda-mapa").hidden = true;

  const detalle = l => [...l.ops, ...(l.ing || [])].join(", ");
  const titulo = l => productos.get(l.id).nombre + (Object.keys(productos.get(l.id).precios).length > 1 ? ` (${l.tam.toLowerCase()})` : "");
  const total = () => lineas.reduce((s, l) => s + precio(l), 0);
  const vasos = (ls = lineas) => cuantosVasos(ls) * DESCARTABLE;
  const textoVasos = (ls = lineas) => `Vasos descartables (${cuantosVasos(ls)} x ${soles(DESCARTABLE)})`;

  // ---------- Ubicación de entrega ----------
  let mapaCliente = null, mapaFallo = false;
  const envio = () => cliente.ubicacion ? Envio.calcular(cliente.ubicacion) : null;
  function ponerUbicacion(p) {
    cliente.ubicacion = { lat: +p.lat.toFixed(6), lng: +p.lng.toFixed(6) };
    $("error").textContent = "";
    actualizar();
  }
  function abrirMapa() {
    if (mapaCliente) return;
    $("mapa-cliente").hidden = $("ayuda-mapa").hidden = false;
    $("en-mapa").hidden = true;
    mapaCliente = Envio.elegir($("mapa-cliente"), cliente.ubicacion, ponerUbicacion);
    mapaCliente.catch(() => {
      mapaFallo = true; mapaCliente = null;
      $("mapa-cliente").hidden = true;
      $("ayuda-mapa").textContent = "El mapa no cargó. Usa el botón o escribe tu dirección y coordinamos el delivery por WhatsApp.";
    });
  }
  $("gps").addEventListener("click", () => {
    const texto = $("gps").querySelector("span"), listo = t => { $("gps").disabled = false; texto.textContent = "Usar mi ubicación"; if (t) $("ayuda-mapa").textContent = t; };
    const fallo = () => { abrirMapa(); listo(mapaFallo ? "No pudimos leer tu ubicación. Escribe tu dirección y coordinamos el delivery por WhatsApp." : "No pudimos leer tu ubicación. Toca tu casa en el mapa."); };
    if (!navigator.geolocation) return fallo();
    $("gps").disabled = true; texto.textContent = "Buscando…";
    navigator.geolocation.getCurrentPosition(g => {
      const p = { lat: g.coords.latitude, lng: g.coords.longitude };
      ponerUbicacion(p);
      if (mapaCliente) mapaCliente.then(m => m.poner(p)).catch(() => {}); else abrirMapa();
      listo(mapaFallo ? "" : g.coords.accuracy > 100 ? "La ubicación es aproximada. Arrastra el marcador hasta tu puerta." : "Si no es exacto, arrastra el marcador hasta tu puerta.");
    }, fallo, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  });

  // El mapa de la juguería se carga al acercarse a esa parte de la página.
  const vigia = new IntersectionObserver(e => {
    if (!e.some(x => x.isIntersecting)) return;
    vigia.disconnect();
    Envio.crear($("mapa-local"), { cooperativeGestures: true }).catch(() => { $("mapa-local").hidden = true; });
  }, { rootMargin: "300px" });
  vigia.observe($("mapa-local"));

  const totalFinal = () => total() + vasos() + (envio()?.precio ?? NaN);

  // ---------- Comprobar un pedido ----------
  // El cliente puede editar el mensaje de WhatsApp. Este enlace lleva solo productos y cantidades, nunca precios:
  // al abrirlo, la página calcula el total con los precios de carta.js.
  const publicada = location.protocol === "https:" && self === top;
  const codigo = () => lineas.map(l => {
    const p = productos.get(l.id), todos = [...(p.ingredientes || []), ...(p.mezcla || [])];
    return [l.id, Object.keys(p.precios).indexOf(l.tam), l.ops.map((v, i) => OPCIONES[p.opciones[i]].valores.indexOf(v)).join("") || "n",
      (l.ing || []).map(x => todos.indexOf(x).toString(36)).join("") || "n", l.cant].join(".");
  }).join("_") + (cliente.ubicacion ? `~${cliente.ubicacion.lat}~${cliente.ubicacion.lng}` : "");
  const enlaceComprobar = () => `${location.origin}${location.pathname}#pedido=${codigo()}`;
  // Devuelve null si el código está incompleto o tiene algo que no existe en la carta.
  function leerCodigo(c) {
    if (c.length > 6000) return null;
    const [items, lat, lng, ...sobra] = c.split("~");
    const leidas = items.split("_").map(x => {
      const [id, t, o, g, n, ...resto] = x.split("."), p = productos.get(id);
      if (!p || resto.length || !/^\d{1,2}$/.test(n)) return null;
      const todos = [...(p.ingredientes || []), ...(p.mezcla || [])], ops = o === "n" ? [] : [...o];
      const l = { id, tam: Object.keys(p.precios)[t], ops: ops.map((v, i) => OPCIONES[p.opciones?.[i]]?.valores[v]), ing: g === "n" ? [] : [...g].map(v => todos[parseInt(v, 36)]), cant: +n };
      return lineaValida(l) ? l : null;
    });
    const u = lat === undefined ? null : { lat: +lat, lng: +lng };
    return sobra.length || leidas.length > 60 || leidas.includes(null) || (u && (!lat || !lng || !ubicacionValida(u))) ? null : { lineas: leidas, u };
  }
  function comprobar() {
    if (!location.hash.startsWith("#pedido=")) return;
    const d = $("comprobar"), r = leerCodigo(location.hash.slice(8));
    let h = `<p class="cerrado">Este enlace no es válido o está incompleto. No aceptes el pedido sin revisar los precios.</p>`;
    if (r) {
      const suma = r.lineas.reduce((s, l) => s + precio(l), 0), e = r.u && Envio.calcular(r.u);
      h = `<ul class="lineas">${r.lineas.map(l => `<li><span class="mini" style="--c:${esc(productos.get(l.id).color || "#ffc72c")}">${figura(productos.get(l.id))}</span>
        <span class="que"><b>${l.cant} x ${esc(titulo(l))}</b><span class="chico">${esc(detalle(l))}</span></span><span></span><strong>${soles(precio(l))}</strong></li>`).join("")}</ul>
        <p class="parcial"><span>Productos</span><span>${soles(suma)}</span></p>
        ${vasos(r.lineas) ? `<p class="parcial"><span>${textoVasos(r.lineas)}</span><span>${soles(vasos(r.lineas))}</span></p>` : ""}
        <p class="parcial"><span>Delivery${e ? ` (${e.km.toFixed(2)} km aprox.)` : ""}</span><span>${soles(e?.precio ?? NaN)}</span></p>
        <p class="total"><span>Total correcto</span><strong>${soles(suma + vasos(r.lineas) + (e?.precio ?? NaN))}</strong></p>
        ${r.u ? `<a class="lugar" target="_blank" rel="noopener" href="https://www.google.com/maps?q=${r.u.lat},${r.u.lng}">Ver dónde se entrega</a>` : ""}
        <p class="cerrado">Compara los productos, la ubicación y el total con el mensaje de WhatsApp. Si no coinciden, vale lo que dice aquí.</p>`;
    }
    $("comprobar-datos").innerHTML = h;
    document.querySelectorAll("dialog[open]").forEach(x => { if (x !== d) x.close(); });
    if (!d.open) d.showModal();
  }
  addEventListener("hashchange", comprobar);
  $("comprobar").addEventListener("close", () => history.replaceState(null, "", location.pathname + location.search));

  function mensaje() {
    const e = envio(), u = cliente.ubicacion;
    const t = k => (cliente[k] || "").trim();
    return [
      "Hola, quiero hacer este pedido:", "",
      ...lineas.flatMap(l => [`*${l.cant} x ${titulo(l)}*${Number.isFinite(precio(l)) ? " " + soles(precio(l)) : ""}`, ...(detalle(l) ? ["   " + detalle(l)] : [])]), "",
      ...(Number.isFinite(total()) ? [`Productos: ${soles(total())}`] : []),
      ...(vasos() ? [`${textoVasos()}: ${soles(vasos())}`] : []),
      `Delivery: ${soles(e?.precio ?? NaN)}${e ? ` (${e.km.toFixed(2)} km aprox.)` : ""}`,
      `*Total: ${soles(totalFinal())}*`, "",
      `Dirección: ${t("direccion")}`,
      ...(u ? [`Ubicación: https://www.google.com/maps?q=${u.lat},${u.lng}`] : []),
      `Pago: ${cliente.pago}`,
      ...(t("nota") ? [`Comentario: ${t("nota")}`] : []),
      ...(publicada ? ["", `Comprobar precios: ${enlaceComprobar()}`] : []),
    ].join("\n");
  }

  const limite = () => innerHeight < 780 ? 3 : 4; // productos que muestra el panel antes de "Ver más"
  const LIMITE_CELULAR = 3; // lo mismo, en el carrito del celular
  let todo = false, pintadas = "";
  const BASURA = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13"/></svg>';
  const filaDe = (l, i) => {
    const p = productos.get(l.id), t = esc(titulo(l));
    return `<li><span class="mini" style="--c:${esc(p.color || "#ffc72c")}">${figura(p).replaceAll('loading="lazy"', "")}</span>
      <span class="que"><b>${t}</b><span class="chico">${esc(detalle(l))}</span></span>
      <span class="cantidad"><button type="button" data-i="${i}" data-d="-1" aria-label="${l.cant > 1 ? "Quitar uno de" : "Eliminar"} ${t}">${l.cant > 1 ? "−" : BASURA}</button><span>${l.cant}</span><button type="button" data-i="${i}" data-d="1" aria-label="Agregar uno de ${t}">+</button></span>
      <strong>${Number.isFinite(precio(l)) ? soles(precio(l)) : ""}</strong></li>`;
  };
  function pintarLineas() {
    const filas = lineas.map(filaDe).reverse(), sobran = filas.length - limite();
    if (filas.length <= (celular.matches ? LIMITE_CELULAR : limite())) todo = false;
    // Escribir el nombre o la dirección no cambia la lista, así que no se vuelve a dibujar.
    const clave = filas.join("") + todo + limite() + celular.matches;
    if (clave === pintadas) return;
    pintadas = clave;
    const corta = celular.matches && !todo && filas.length > LIMITE_CELULAR;
    $("lineas").innerHTML = (corta ? filas.slice(0, LIMITE_CELULAR) : filas).join("");
    $("ver-mas-pedido").hidden = !celular.matches || filas.length <= LIMITE_CELULAR;
    $("ver-mas-pedido").textContent = todo ? "Ver menos" : `Ver más (${filas.length - LIMITE_CELULAR})`;
    $("panel-lineas").innerHTML = (todo ? filas : filas.slice(0, limite())).join("");
    $("ver-mas").hidden = sobran < 1;
    $("ver-mas").textContent = todo ? "Ver menos" : `Ver más (${sobran})`;
    $("ver-mas").setAttribute("aria-expanded", todo);
  }
  const poner = (dato, texto) => document.querySelectorAll(`[data-t="${dato}"]`).forEach(x => { if (x.textContent !== texto) x.textContent = texto; });

  function actualizar() {
    guardar();
    const n = lineas.reduce((s, l) => s + l.cant, 0), e = envio();
    $("ver-pedido").hidden = !n;
    $("panel-vacio").hidden = n > 0;
    $("panel-cuenta").hidden = !n;
    document.body.classList.toggle("con-pedido", n > 0);
    pintarLineas();
    poner("cantidad", n ? String(n) : "");
    poner("productos", soles(total()));
    poner("subtotal", soles(total() + vasos()));
    poner("texto-vasos", textoVasos());
    poner("vasos", soles(vasos()));
    document.querySelectorAll(".fila-vasos").forEach(x => { x.hidden = !vasos(); });
    poner("delivery", e ? soles(e.precio ?? NaN) : "Según tu ubicación");
    poner("rotulo", e || mapaFallo ? "Total" : "Total sin delivery");
    poner("total", soles(e || mapaFallo ? totalFinal() : total() + vasos()));
    $("distancia").textContent = !e ? "" : e.precio === null ? `Estás a ${e.km.toFixed(2)} km aprox. Coordinamos el delivery por WhatsApp.` : `Estás a ${e.km.toFixed(2)} km aprox. Delivery: ${soles(e.precio)}`;
    // Fuera del horario no hay enlace a WhatsApp.
    const enviar = $("enviar"), si = abierto();
    if (si) enviar.href = `https://wa.me/${NEGOCIO.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(mensaje())}`; else enviar.removeAttribute("href");
    enviar.setAttribute("aria-disabled", !si);
    enviar.textContent = si ? "Enviar por WhatsApp" : `Abrimos a las ${hora(abre)}`;
    if (!n && $("pedido").open) cerrar($("pedido"));
  }

  function abrirPedido() {
    $("error").textContent = "";
    $("pedido").showModal();
    $("pedido").querySelector(".cuerpo").scrollTop = 0;
    // En el celular el mapa aparece cuando hace falta, para que el formulario sea corto.
    if (!celular.matches || cliente.ubicacion) abrirMapa();
  }
  $("ver-pedido").addEventListener("click", abrirPedido);
  $("panel-seguir").addEventListener("click", abrirPedido);
  $("en-mapa").addEventListener("click", abrirMapa);
  $("ver-mas-pedido").addEventListener("click", () => { todo = !todo; pintarLineas(); });
  $("ver-mas").addEventListener("click", () => { todo = !todo; pintarLineas(); });

  // La barra se oculta mientras el panel está a la vista.
  const panelVisible = () => document.body.classList.contains("panel-a-la-vista");
  new IntersectionObserver(e => document.body.classList.toggle("panel-a-la-vista", e.at(-1).isIntersecting), { rootMargin: "-120px" }).observe($("panel"));

  for (const lista of [$("lineas"), $("panel-lineas")]) lista.addEventListener("click", e => {
    const b = e.target.closest("[data-d]");
    if (!b) return;
    const { i, d } = b.dataset;
    lineas[i].cant = Math.min(50, lineas[i].cant + +d);
    if (lineas[i].cant < 1) lineas.splice(i, 1);
    actualizar();
    lista.querySelector(`[data-i="${i}"][data-d="${d}"]`)?.focus();
  });
  $("cliente").addEventListener("input", e => {
    cliente[e.target.name || e.target.id.slice(2)] = e.target.value;
    $("error").textContent = "";
    actualizar();
  });
  $("cliente").addEventListener("submit", e => e.preventDefault());
  $("enviar").addEventListener("click", e => {
    // Se revisa la hora al tocar, por si cerró con la página abierta.
    if (!abierto()) { e.preventDefault(); pintarHorario(); actualizar(); return; }
    const falta = !cliente.ubicacion && !mapaFallo ? ["gps", "Marca tu ubicación para calcular el delivery."]
      : !(cliente.direccion || "").trim() ? ["c-direccion", "Escribe la dirección para el delivery."] : null;
    if (!falta) return;
    e.preventDefault();
    $("error").textContent = falta[1];
    $(falta[0]).focus({ preventScroll: true });
    $(falta[0]).scrollIntoView({ block: "center" });
  });
  $("vaciar").addEventListener("click", () => { lineas = []; actualizar(); });

  actualizar();
  comprobar();
}
