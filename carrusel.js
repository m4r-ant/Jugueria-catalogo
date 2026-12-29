// Carrusel flotante de la portada.
// El vaso gira su etiqueta con WebGL; las comidas giran con una tira de cuadros 3D (carpeta giros).
{
  const caja = document.getElementById("carrusel"), pausa = document.getElementById("pausa");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)"), fino = matchMedia("(hover: hover) and (pointer: fine)");
  const limita = (v, a, b) => Math.min(b, Math.max(a, v));
  const SALTOS = [-.053, .043, -.024, .057, -.048, .029, -.038, .053];
  const CUADROS = 36, COLUMNAS = 6;

  // ---------- Etiqueta del vaso ----------
  // Medidas en píxeles de la foto original, recortada en (268, 68) a 460 x 864.
  const VERTICES = `attribute vec2 p;varying vec2 f;void main(){f=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
  const PINTURA = `precision highp float;varying vec2 f;uniform sampler2D t;uniform float o;
    float L(float y){return 301.+(y-260.)*.1255;}float R(float y){return 693.-(y-260.)*.0925;}
    void main(){vec2 q=vec2(268.+f.x*460.,68.+f.y*864.);float y=q.y,s=0.;
      for(int i=0;i<10;i++){float r=(R(y)-L(y))*.5;s=clamp((q.x-(L(y)+R(y))*.5)/r,-1.,1.);y=q.y-(.17*r+(y-240.)*.02903)*sqrt(1.-s*s);}
      float tapa=223.+26.*sqrt(clamp(1.-pow((q.x-496.)/206.,2.),0.,1.));
      vec2 uv=vec2(.5+asin(s)/6.2831853+o,(y-205.)/661.);
      vec3 c=texture2D(t,uv).rgb;float a=step(tapa,q.y);gl_FragColor=vec4(mix(vec3(1.),c,a),1.);}`;

  function crearVaso(img, lienzo) {
    const cv = document.createElement("canvas"), gl = cv.getContext("webgl", { preserveDrawingBuffer: true, antialias: false });
    if (!gl) return null;
    const pr = gl.createProgram();
    for (const [tipo, src] of [[gl.VERTEX_SHADER, VERTICES], [gl.FRAGMENT_SHADER, PINTURA]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s);
    }
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    // El ancho se lleva a potencia de dos para poder repetir la etiqueta.
    const tex = document.createElement("canvas");
    tex.width = 2048; tex.height = 1024;
    tex.getContext("2d").drawImage(img.etiqueta, 0, 0, 2048, 1024);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const giro = gl.getUniformLocation(pr, "o"), c2 = lienzo.getContext("2d");
    let roto = false;
    cv.addEventListener("webglcontextlost", () => { roto = true; });
    return grados => {
      if (roto) return false;
      const w = lienzo.width, h = lienzo.height;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform1f(giro, -grados / 360);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // base blanca x etiqueta, recortado con la silueta del vaso
      c2.globalCompositeOperation = "source-over"; c2.clearRect(0, 0, w, h); c2.drawImage(img.base, 0, 0, w, h);
      c2.globalCompositeOperation = "multiply"; c2.drawImage(cv, 0, 0);
      c2.globalCompositeOperation = "destination-in"; c2.drawImage(img.base, 0, 0, w, h);
      return true;
    };
  }

  const cargar = src => new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = no; i.src = src; });

  // ---------- Piezas ----------
  const productos = CARTA.flatMap(c => c.productos);
  const piezas = PORTADA.map(d => {
    const p = productos.find(x => x.id === d), cat = CARTA.find(c => c.categoria === d);
    if (!p && !cat) return null;
    const foto = p ? p.foto : VASO, b = document.createElement("button");
    b.type = "button"; b.className = "pieza";
    b.setAttribute("aria-label", "Ir a " + (p ? p.nombre : cat.categoria));
    b.innerHTML = `<img alt="" draggable="false"><canvas hidden></canvas>`;
    b.firstChild.src = foto;
    caja.append(b);
    return { destino: d, el: b, img: b.firstChild, lienzo: b.lastChild, vaso: foto === VASO, foto, giro: 0, vGiro: 0, incl: 0, vIncl: 0, alza: 0, vAlza: 0, mx: 0, vMx: 0, vuelta: 0, x: 0, visto: null };
  }).filter(Boolean);
  const n = piezas.length;

  let W, HT, N, jw, jh, movil;
  let A = 0, H = 0, vel = 0, arrastre = null, inicio = 0, antes = 0, cuadro = 0, visible = true, pausado = false, ultimoRapido = 0;
  let encima = null, foco = false, raton = null, px = 0, py = 0;

  function medir() {
    const Wa = W, Na = N;
    W = caja.clientWidth; HT = caja.clientHeight;
    movil = W < 640; const tableta = !movil && W < 1024;
    N = movil ? W / 3 * 1.15 : tableta ? W / 3 * 1.265 : W / 4 * .92;
    jw = W / (movil || tableta ? 3 : 4) * (movil ? .73 : tableta ? .7875 : .5358) * 1.15;
    jh = jw * 1013 / 630;
    const tope = Math.min(innerHeight * .72, HT * .5);
    if (jh > tope) { jw *= tope / jh; jh = tope; }
    const dpr = Math.min(devicePixelRatio || 1, 2);
    for (const p of piezas) {
      p.w = p.vaso ? jh * 460 / 864 : jw * 1.55; p.h = p.vaso ? jh : p.w;
      p.el.style.width = p.w + "px"; p.el.style.height = p.h + "px";
      p.lienzo.width = Math.round(p.w * 1.35 * dpr); p.lienzo.height = Math.round(p.h * 1.35 * dpr);
      p.visto = null;
    }
    // Al empezar, el segundo queda al centro. Al cambiar el tamaño se conserva la posición.
    A = H = Wa ? W / 2 + (H - Wa / 2) * N / Na : W / 2 - N;
  }

  function pintarGiro(p, grados) {
    const g = ((grados % 360) + 360) % 360;
    if (p.vaso) {
      const k = Math.round(g * 4);
      if (!p.dibujar || p.visto === k) return;
      if (p.dibujar(g)) { p.visto = k; p.lienzo.hidden = false; p.img.hidden = true; }
      else { p.dibujar = null; p.lienzo.hidden = true; p.img.hidden = false; }
      return;
    }
    const k = p.tira ? Math.round(g / 360 * CUADROS) % CUADROS : 0;
    if (p.visto === k) return;
    p.visto = k;
    p.lienzo.hidden = !k; p.img.style.visibility = k ? "hidden" : "";
    if (!k) return;
    const lado = p.tira.width / COLUMNAS, c = p.lienzo.getContext("2d");
    c.clearRect(0, 0, p.lienzo.width, p.lienzo.height);
    c.drawImage(p.tira, k % COLUMNAS * lado, Math.floor(k / COLUMNAS) * lado, lado, lado, 0, 0, p.lienzo.width, p.lienzo.height);
  }

  function dibujar(ahora, dt) {
    const fijo = quieto.matches || pausado;
    const total = N * n, margen = 2 * jw, rapidez = Math.abs(vel), prisa = limita(rapidez / (N * 6), 0, 1);
    const ent = quieto.matches ? 1 : 1 - (1 - limita((ahora - inicio) / 1150, 0, 1)) ** 3;
    if (rapidez > N * 1.4) ultimoRapido = ahora;
    if (raton) { px += (raton.x / W - .5 - px) * Math.min(1, dt * 4); py += (raton.y / HT - .5 - py) * Math.min(1, dt * 4); }
    piezas.forEach((p, i) => {
      const x0 = ((i * N + H + margen) % total + total) % total - margen;
      p.x = x0;
      const q = limita(x0 / W, 0, 1);
      let x = x0 + .55 * .16 * Math.tanh((x0 / W - .5) / .16) * W;
      if (x < -p.w || x > W + p.w) { p.el.style.visibility = "hidden"; return; }
      p.el.style.visibility = "";
      const lejos = Math.abs(x0 - W / 2) / N;
      let esc = (.55 + Math.sin(Math.PI * q) * (1.35 - .55)) * (1 - Math.min(.1 * lejos, .3)) * (1 - .05 * prisa);
      let y = HT * (movil ? .5 : .56) + SALTOS[i % 8] * jh - (x - W / 2) * Math.tan(Math.PI / 18);
      let incl = Math.sin((i * N + H) / (3 * N) * 2 * Math.PI) * 18;
      let grados = 0;

      if (!fijo) {
        let tGiro = limita(vel / (N * 4), -1, 1) * 38, tIncl = -limita(vel / (N * 6), -1, 1) * 8, tAlza = 0, tMx = 0;
        if (raton && !arrastre) {
          const dx = raton.x - x, dy = raton.y - y, g = Math.exp(-(dx * dx + dy * dy) / (2 * (jw * 1.6) ** 2));
          tMx = limita(dx / jw, -1, 1) * 16 * g; tIncl += limita(dx / jw, -1, 1) * 5 * g; tAlza = .05 * g;
        }
        const k = 70 + (i % 5 - 2) * 6;
        for (const [v, vv, meta] of [["giro", "vGiro", tGiro], ["incl", "vIncl", tIncl], ["alza", "vAlza", tAlza], ["mx", "vMx", tMx]]) {
          p[vv] += ((meta - p[v]) * k - p[vv] * 9) * dt; p[v] += p[vv] * dt;
        }
        // Vuelta completa al pasar el puntero, solo cuando el carrusel ya va lento.
        if (encima === p && !p.vuelta && !p.girada && fino.matches && !arrastre && rapidez < N * 1.4 && (p.entro > ultimoRapido || ahora - ultimoRapido > 260)) { p.vuelta = ahora; p.girada = true; }
        if (p.vuelta) {
          const t = (ahora - p.vuelta) / 2000;
          if (t >= 1) p.vuelta = 0; else grados = 360 * (t < .5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2);
        }
        grados += p.giro; incl += p.incl; esc *= 1 + p.alza; x += p.mx - px * 14 * esc; y -= p.alza * jh * .5 + py * 10 * esc;
      }
      esc *= .9 + .1 * ent; y += 56 * (1 - ent);
      const d2 = limita((x0 / W - .5) * 2, -1, 1) ** 2, bl = Math.round(limita(d2 * (movil ? 2 : 4) + prisa * 1.5, 0, movil ? 2 : 4) * 2) / 2;
      const br = (.7 + Math.sin(Math.PI * q) * .4).toFixed(2), filtro = `brightness(${Math.min(br, 1.04)})${bl ? ` blur(${bl}px)` : ""}`;
      if (p.filtro !== filtro) p.el.style.filter = p.filtro = filtro;
      p.el.style.opacity = ent;
      p.el.style.zIndex = Math.round(esc * 100);
      p.el.style.transform = `translate3d(${x - p.w / 2}px,${y - p.h / 2}px,0) rotate(${incl}deg) scale(${esc})`;
      pintarGiro(p, quieto.matches ? 0 : grados);
    });
  }

  // ---------- Reloj ----------
  const enMarcha = () => visible && !document.hidden && !pausado && !quieto.matches && !document.querySelector("dialog[open]");
  function paso(ahora) {
    cuadro = 0;
    const dt = Math.min(1 / 30, (ahora - antes) / 1000 || 1 / 60);
    antes = ahora;
    if (!arrastre && !encima && !foco) A -= 16 * dt;
    const previo = H;
    H += (A - H) * (1 - Math.exp(-(arrastre?.activo ? 11 : 2.3) * dt));
    vel += ((H - previo) / dt - vel) * .35;
    dibujar(ahora, dt);
    if (enMarcha()) cuadro = requestAnimationFrame(paso);
  }
  function despertar() {
    if (enMarcha()) { if (!cuadro) { antes = performance.now(); cuadro = requestAnimationFrame(paso); } }
    else if (visible && !document.querySelector("dialog[open]")) { H = A; vel = 0; dibujar(performance.now(), 0); }
  }

  // ---------- Controles ----------
  const local = e => { const r = caja.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  let huboArrastre = false;
  caja.addEventListener("pointerdown", e => {
    if (e.button) return;
    huboArrastre = false;
    arrastre = { id: e.pointerId, x0: e.clientX, x: e.clientX, t: e.timeStamp, v: 0, activo: false };
  });
  caja.addEventListener("pointermove", e => {
    if (e.pointerType === "mouse") raton = local(e);
    if (!arrastre || arrastre.id !== e.pointerId) return;
    if (!arrastre.activo) {
      if (Math.abs(e.clientX - arrastre.x0) < 6) return;
      arrastre.activo = huboArrastre = true;
      caja.setPointerCapture(e.pointerId); caja.classList.add("arrastra");
      arrastre.x = e.clientX; arrastre.t = e.timeStamp;
      return;
    }
    const dx = e.clientX - arrastre.x;
    A += dx * 1.5;
    arrastre.v = .72 * arrastre.v + .28 * dx / Math.max(1, e.timeStamp - arrastre.t);
    arrastre.x = e.clientX; arrastre.t = e.timeStamp;
    despertar();
  });
  const soltar = e => {
    if (!arrastre || arrastre.id !== e.pointerId) return;
    if (arrastre.activo && e.type === "pointerup" && e.timeStamp - arrastre.t < 120) A += limita(arrastre.v, -3.5, 3.5) * 1.5 * 190;
    if (caja.hasPointerCapture(e.pointerId)) caja.releasePointerCapture(e.pointerId);
    caja.classList.remove("arrastra");
    arrastre = null;
    despertar();
  };
  addEventListener("pointerup", soltar); addEventListener("pointercancel", soltar);
  caja.addEventListener("pointerleave", () => { raton = null; });
  caja.addEventListener("click", e => {
    if (huboArrastre) { huboArrastre = false; if (e.detail) return; }
    const p = piezas.find(x => x.el.contains(e.target));
    if (p) irAProducto(p.destino, p.el);
  });
  // La rueda vertical mueve el carrusel sin impedir que la página baje.
  caja.addEventListener("wheel", e => {
    const lateral = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (lateral) e.preventDefault();
    A -= (lateral ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 16 : 1) * 1.15;
    despertar();
  }, { passive: false });
  caja.addEventListener("keydown", e => {
    const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
    if (d) { e.preventDefault(); A += d * N; despertar(); }
  });
  for (const p of piezas) {
    p.el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { encima = p; p.entro = performance.now(); p.girada = false; } });
    p.el.addEventListener("pointerleave", () => { if (encima === p) encima = null; });
    p.el.addEventListener("focus", () => { if (p.el.matches(":focus-visible")) { foco = true; A = H + W / 2 - p.x; despertar(); } });
    p.el.addEventListener("blur", () => { foco = false; });
  }
  pausa.addEventListener("click", () => {
    pausado = !pausado;
    pausa.classList.toggle("parado", pausado);
    pausa.setAttribute("aria-label", pausado ? "Reanudar movimiento" : "Pausar movimiento");
    despertar();
  });
  pausa.hidden = quieto.matches;
  quieto.addEventListener("change", () => { pausa.hidden = quieto.matches; despertar(); });
  document.addEventListener("visibilitychange", despertar);
  document.querySelectorAll("dialog").forEach(d => d.addEventListener("close", despertar));
  const vista = new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; despertar(); });
  vista.observe(caja);
  const tamano = new ResizeObserver(() => { if (caja.clientWidth !== W || caja.clientHeight !== HT) { medir(); despertar(); } });

  // ---------- Inicio ----------
  medir();
  inicio = performance.now();
  tamano.observe(caja);
  despertar();
  Promise.all([cargar(ETIQUETA), cargar("fotos/vaso-base.webp")]).then(([etiqueta, base]) => {
    for (const p of piezas) if (p.vaso) p.dibujar = crearVaso({ etiqueta, base }, p.lienzo);
    despertar();
  }).catch(() => {});
  // Las vueltas de las comidas solo se descargan donde hay puntero.
  if (fino.matches && !quieto.matches) addEventListener("load", () => {
    for (const p of piezas) if (!p.vaso) cargar(p.foto.replace("fotos/", "giros/")).then(i => { p.tira = i; }).catch(() => {});
  });
}
