{
  const $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  // Un precio en null (o una suma que lo incluye) se muestra como pendiente.
  const soles = n => Number.isFinite(n) ? "S/ " + n.toFixed(2) : "Por confirmar";
  const productos = new Map(CARTA.flatMap(c => c.productos).map(p => [p.id, p]));
  const sinTildes = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const CLAVE = "jugueria-pedido";

  const opcionesValidas = l => {
    const ops = productos.get(l.id).opciones || [];
    return l.ops.length === ops.length && ops.every((o, i) => OPCIONES[o].valores.includes(l.ops[i]));
  };

  // ---------- Datos guardados en el celular del cliente ----------
  let lineas = [];   // { id, tam, ops: [..], cant }
  let cliente = {};
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE)) || {};
    // Se descarta lo que ya no está en la carta o se agotó.
    lineas = (g.lineas || []).filter(l => productos.has(l.id) && !productos.get(l.id).agotado && l.tam in productos.get(l.id).precios
      && opcionesValidas(l));
    cliente = g.cliente || {};
  } catch {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ lineas, cliente })); } catch {} };
  const precio = l => (productos.get(l.id).precios[l.tam] ?? NaN) * l.cant;

  // ---------- Portada y pie ----------
  $("nombre").textContent = $("pie").textContent = NEGOCIO.nombre;
  $("frase").textContent = NEGOCIO.frase;
  $("datos").textContent = [NEGOCIO.direccion, NEGOCIO.horario].filter(Boolean).join(" · ");
  $("ejemplo").hidden = !NEGOCIO.ejemplo;
  if (NEGOCIO.logo) { $("logo").src = NEGOCIO.logo; $("logo").hidden = false; }
  $("ilustracion").innerHTML = portada();

  // ---------- Carta ----------
  $("categorias").innerHTML = CARTA.map((c, i) => `<a href="#cat-${i}">${esc(c.categoria)}</a>`).join("");
  const figura = p => p.foto ? `<img src="${esc(p.foto)}" alt="" loading="lazy">` : dibujo(p.dibujo || ["vaso", "#ffa51f", "rodaja"]);
  const desde = p => { const v = Object.values(p.precios); if (v.includes(null)) return "Precio por confirmar"; return (v.length > 1 ? "Desde " : "") + soles(Math.min(...v)); };
  $("lista").innerHTML = CARTA.map((c, i) => `<section id="cat-${i}"><h2>${esc(c.categoria)}</h2><ul>${c.productos.map(p => `
    <li data-buscar="${esc(sinTildes(p.nombre + " " + p.detalle + " " + c.categoria))}"><button type="button" class="item" data-id="${esc(p.id)}" ${p.agotado ? "disabled" : ""}>
      <span class="figura" style="--c:${esc((p.dibujo || [])[1] || "#ffc72c")}">${figura(p)}</span>
      <span class="info"><b>${esc(p.nombre)}</b><span class="chico">${esc(p.detalle)}</span>
      <span class="precio">${p.agotado ? "Agotado" : desde(p) + '<span class="mas" aria-hidden="true">+</span>'}</span></span>
    </button></li>`).join("")}</ul></section>`).join("");

  $("buscar").addEventListener("input", e => {
    const q = sinTildes(e.target.value.trim());
    let hay = false;
    for (const s of document.querySelectorAll("#lista section")) {
      let visibles = 0;
      for (const li of s.querySelectorAll("li")) { li.hidden = !li.dataset.buscar.includes(q); visibles += !li.hidden; }
      s.hidden = !visibles;
      hay = hay || visibles > 0;
    }
    $("vacio").hidden = hay;
  });

  const enlaces = [...document.querySelectorAll("nav a")];
  const vigia = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) {
      enlaces.forEach(a => a.removeAttribute("aria-current"));
      const a = enlaces[+e.target.id.slice(4)];
      a.setAttribute("aria-current", "true");
      a.parentElement.scrollTo({ left: a.offsetLeft - 16 });
    }
  }, { rootMargin: "-25% 0px -65% 0px" });
  document.querySelectorAll("#lista section").forEach(s => vigia.observe(s));

  // ---------- Elegir un producto ----------
  const fichas = (nombre, titulo, valores, elegido) => `<legend>${esc(titulo)}</legend><div class="fichas">${valores.map(([v, t]) =>
    `<label><input type="radio" name="${nombre}" value="${esc(v)}" ${v === elegido ? "checked" : ""}><span>${esc(t)}</span></label>`).join("")}</div>`;

  $("lista").addEventListener("click", e => {
    const b = e.target.closest(".item");
    if (!b) return;
    const p = productos.get(b.dataset.id), tams = Object.keys(p.precios), ops = p.opciones || [];
    let cant = 1;
    $("p-form").innerHTML = `<div class="cabeza"><h2 id="p-nombre">${esc(p.nombre)}</h2><button type="button" class="cerrar" data-cerrar aria-label="Cerrar">×</button></div>
      <p class="chico">${esc(p.detalle)}</p>
      <fieldset ${tams.length < 2 ? "hidden" : ""}>${fichas("tam", "Tamaño", tams.map(t => [t, p.precios[t] === null ? t : `${t} ${soles(p.precios[t])}`]), tams[0])}</fieldset>
      ${ops.map(o => `<fieldset>${fichas(o, OPCIONES[o].nombre, OPCIONES[o].valores.map(v => [v, v]), OPCIONES[o].valores[0])}</fieldset>`).join("")}
      <div class="agregar"><div class="cantidad"><button type="button" data-d="-1" aria-label="Quitar uno">−</button><output>1</output><button type="button" data-d="1" aria-label="Agregar uno">+</button></div>
      <button class="boton" value="agregar"></button></div>`;
    const f = $("p-form");
    const pintar = () => {
      f.querySelector("output").textContent = cant;
      f.querySelector(".boton").textContent = "Agregar" + (p.precios[f.elements.tam.value] === null ? "" : " " + soles(p.precios[f.elements.tam.value] * cant));
    };
    f.onchange = pintar;
    f.onclick = ev => {
      const d = ev.target.dataset.d;
      if (d) { cant = Math.min(50, Math.max(1, cant + +d)); pintar(); }
    };
    f.onsubmit = () => {
      const nueva = { id: p.id, tam: f.elements.tam.value, ops: ops.map(o => f.elements[o].value), cant };
      const igual = lineas.find(l => l.id === nueva.id && l.tam === nueva.tam && l.ops.join() === nueva.ops.join());
      if (igual) igual.cant = Math.min(50, igual.cant + cant); else lineas.push(nueva);
      actualizar();
    };
    pintar();
    $("producto").showModal();
  });

  document.addEventListener("click", e => {
    if (e.target.closest("[data-cerrar]") || e.target.nodeName === "DIALOG") {
      const d = e.target.closest("dialog"), r = d.getBoundingClientRect();
      const fuera = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (e.target.closest("[data-cerrar]") || fuera) d.close();
    }
  });

  // ---------- Pedido ----------
  const entregas = ["Recojo en el local", "Consumo en el local", ...(NEGOCIO.delivery ? ["Delivery"] : [])];
  if (!entregas.includes(cliente.entrega)) cliente.entrega = entregas[0];
  if (!NEGOCIO.pagos.includes(cliente.pago)) cliente.pago = NEGOCIO.pagos[0];
  $("c-entrega").innerHTML = fichas("entrega", "¿Cómo lo quieres?", entregas.map(v => [v, v]), cliente.entrega);
  $("c-pago").innerHTML = fichas("pago", "¿Cómo vas a pagar?", NEGOCIO.pagos.map(v => [v, v]), cliente.pago);
  for (const k of ["nombre", "direccion", "nota"]) $("c-" + k).value = cliente[k] || "";

  const detalle = l => l.ops.join(", ");
  const titulo = l => productos.get(l.id).nombre + (Object.keys(productos.get(l.id).precios).length > 1 ? ` (${l.tam.toLowerCase()})` : "");
  const total = () => lineas.reduce((s, l) => s + precio(l), 0);
  const esDelivery = () => cliente.entrega === "Delivery";

  function mensaje() {
    const t = k => (cliente[k] || "").trim();
    return [
      `Hola, soy ${t("nombre")}. Quiero hacer este pedido:`, "",
      ...lineas.flatMap(l => [`*${l.cant} x ${titulo(l)}*${Number.isFinite(precio(l)) ? " " + soles(precio(l)) : ""}`, ...(detalle(l) ? ["   " + detalle(l)] : [])]), "",
      `*Total: ${soles(total())}*${esDelivery() && Number.isFinite(total()) ? " (sin delivery)" : ""}`,
      `Entrega: ${cliente.entrega}`,
      ...(esDelivery() ? [`Dirección: ${t("direccion")}`] : []),
      `Pago: ${cliente.pago}`,
      ...(t("nota") ? [`Comentario: ${t("nota")}`] : []),
    ].join("\n");
  }

  function actualizar() {
    guardar();
    const n = lineas.reduce((s, l) => s + l.cant, 0);
    $("ver-pedido").hidden = !n;
    document.body.classList.toggle("con-pedido", n > 0);
    $("ver-pedido").innerHTML = `<span>Ver pedido (${n})</span><span>${Number.isFinite(total()) ? soles(total()) : ""}</span>`;
    $("lineas").innerHTML = lineas.map((l, i) => `<li><span><b>${esc(titulo(l))}</b><br><span class="chico">${esc(detalle(l))}</span></span><strong>${Number.isFinite(precio(l)) ? soles(precio(l)) : ""}</strong>
      <span class="cantidad"><button type="button" data-i="${i}" data-d="-1" aria-label="Quitar uno de ${esc(titulo(l))}">−</button><span>${l.cant}</span><button type="button" data-i="${i}" data-d="1" aria-label="Agregar uno de ${esc(titulo(l))}">+</button></span></li>`).join("");
    $("total").textContent = soles(total());
    $("l-direccion").hidden = $("aviso-delivery").hidden = !esDelivery();
    $("enviar").href = `https://wa.me/${NEGOCIO.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(mensaje())}`;
    if (!n && $("pedido").open) $("pedido").close();
  }

  $("ver-pedido").addEventListener("click", () => { $("error").textContent = ""; $("pedido").showModal(); });
  $("lineas").addEventListener("click", e => {
    const { i, d } = e.target.dataset;
    if (!d) return;
    lineas[i].cant = Math.min(50, lineas[i].cant + +d);
    if (lineas[i].cant < 1) lineas.splice(i, 1);
    actualizar();
    document.querySelector(`#lineas [data-i="${i}"][data-d="${d}"]`)?.focus();
  });
  $("cliente").addEventListener("input", e => {
    cliente[e.target.name || e.target.id.slice(2)] = e.target.value;
    $("error").textContent = "";
    actualizar();
  });
  $("cliente").addEventListener("submit", e => e.preventDefault());
  $("enviar").addEventListener("click", e => {
    const falta = !(cliente.nombre || "").trim() ? ["c-nombre", "Escribe tu nombre para enviar el pedido."]
      : esDelivery() && !(cliente.direccion || "").trim() ? ["c-direccion", "Escribe la dirección para el delivery."] : null;
    if (!falta) return;
    e.preventDefault();
    $("error").textContent = falta[1];
    $(falta[0]).focus();
  });
  $("vaciar").addEventListener("click", () => { lineas = []; actualizar(); });

  actualizar();
}
