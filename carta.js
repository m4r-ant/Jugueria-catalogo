// ============================================================
//  CARTA DE LA JUGUERÍA: este es el único archivo que se edita
//  para cambiar productos, precios y datos del negocio.
// ============================================================

const NEGOCIO = {
  nombre: "Juguería Irma",
  logo: "fotos/logo.svg",
  lema: "Exactamente lo que esperabas.",
  frase: "Delivery por WhatsApp",
  whatsapp: "51947851232", // con código de país (51) y sin espacios
  // Horario de atención, en hora de Lima. Días: 0 domingo, 1 lunes, 2 martes... 6 sábado.
  horario: { abre: "06:30", cierra: "13:30", dias: [0, 1, 2, 3, 4, 5, 6] },
  direccion: "",          // ejemplo: "Jr. Los Olivos 123"
  pagos: ["Efectivo", "Yape"],
};

// Dónde está la juguería.
const LOCAL = {
  lat: -12.0510638,
  lng: -76.9514885,
  maps: "https://www.google.com/maps/place/Jugueria+Irma/@-12.0510638,-76.9514885,18z/data=!4m6!3m5!1s0x9105c731d503957f:0x680621ed32a152ab!8m2!3d-12.0510638!4d-76.9514885",
  // Abre directo la ventana de Google para poner estrellas.
  calificar: "https://search.google.com/local/writereview?placeid=ChIJf5UD1THHBZERq1KhMu0hBmg",
};

// Precio del delivery según la distancia, en soles.
// Siempre en soles enteros, hacia arriba: hasta 0.70 km S/ 2, hasta 1.40 km S/ 3, hasta 2.10 km S/ 4...
const DELIVERY = {
  minimo: 2,          // lo menos que se cobra
  kmIncluidos: 0.7,   // kilómetros que cubre el mínimo
  cadaKm: 0.7,        // cada cuántos kilómetros más sube el precio
  suma: 1,            // cuánto sube cada vez
  maximoKm: 8,        // más lejos, el precio se coordina por WhatsApp
  factorCalles: 1.3,  // las calles no van en línea recta: 1.3 suma 30 %
};

// Lo que se suma por cada vaso descartable, en soles. Con 0 no se cobra ni se muestra.
const DESCARTABLE = 1;

// Opciones que el cliente puede elegir. La primera sale marcada,
// salvo que diga obligatoria: true (ahí el cliente tiene que elegir).
const OPCIONES = {
  leche: { nombre: "Leche", valores: ["Sin leche", "Con leche"] }, // se pregunta sola, ver "leche" abajo
  azucar: { nombre: "Azúcar", valores: ["Con azúcar", "Sin azúcar"] },
  temperatura: { nombre: "¿Cómo lo quieres?", valores: ["Helado", "Sin helar"] },
  relleno: { nombre: "Relleno", valores: ["Carne", "Pollo"], obligatoria: true },
  papas: { nombre: "Papas al hilo", valores: ["Con papas al hilo", "Sin papas al hilo"] },
  mayonesa: { nombre: "Mayonesa", valores: ["Con mayonesa", "Sin mayonesa"] },
};

// Para cada producto:
//   id            nombre corto, único y sin espacios (no cambiarlo después)
//   precios       en soles. Con un tamaño: { Vaso: 7 }   Con varios: { Chico: 5, Grande: 8 }
//                 null si todavía no se sabe el precio.
//   leche         solo en jugos: "sin", "con" o "ambas".
//                 Con "ambas" sale en las dos listas y el cliente puede elegir.
//   preciosLeche  lo que cuesta con leche, en los jugos "ambas"
//   ingredientes  solo en extractos: lo que el cliente combina a su gusto (elige al menos uno)
//   mezcla        otros ingredientes que también puede agregar
//   opciones      cuáles de las de arriba se preguntan
//   foto          imagen del producto, de preferencia con fondo transparente
//   color         color de fondo de su tarjeta
//   agotado       true para que se vea pero no se pueda pedir
// En cada categoría, vaso: true suma el vaso descartable a cada producto.
const VASO = "fotos/vaso.webp";
// frutas: dibujos que salen junto al vaso. Cada nombre usa su imagen de fotos/frutas, sin tildes ni mayúsculas.
const CARTA = [
  { categoria: "Jugos", vaso: true, productos: [
    { id: "papaya", nombre: "Papaya", detalle: "Papaya licuada", leche: "ambas", precios: { Vaso: 7 }, preciosLeche: { Vaso: 9 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Papaya"], color: "#ff8a4c" },
    { id: "pina", nombre: "Piña", detalle: "Piña licuada", leche: "sin", precios: { Vaso: 7 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Piña"], color: "#ffd83d" },
    { id: "surtido", nombre: "Surtido", detalle: "Mezcla de frutas", leche: "sin", precios: { Vaso: 7 }, opciones: ["azucar", "temperatura"], foto: VASO, color: "#e2493f" },
    { id: "melon", nombre: "Melón", detalle: "Melón licuado", leche: "sin", precios: { Vaso: 7 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Melón"], color: "#b9dc7a" },
    { id: "mango", nombre: "Mango", detalle: "Mango licuado", leche: "ambas", precios: { Vaso: 7 }, preciosLeche: { Vaso: 9 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Mango"], color: "#ffb02e" },
    { id: "fresa", nombre: "Fresa", detalle: "Fresas licuadas", leche: "ambas", precios: { Vaso: 7 }, preciosLeche: { Vaso: 9 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Fresa"], color: "#f4647f" },
    { id: "naranja", nombre: "Naranja", detalle: "Naranja exprimida", leche: "sin", precios: { Vaso: 8 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Naranja"], color: "#ffa51f" },
    { id: "melon-y-papaya", nombre: "Melón y papaya", detalle: "Melón y papaya", leche: "sin", precios: { Vaso: 8 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Melón", "Papaya"], color: "#ffab6b" },
    { id: "fresa-y-mango", nombre: "Fresa y mango", detalle: "Fresa y mango", leche: "ambas", precios: { Vaso: 8 }, preciosLeche: { Vaso: 9 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Fresa", "Mango"], color: "#ff8056" },
    { id: "fresa-y-pina", nombre: "Fresa y piña", detalle: "Fresa y piña", leche: "sin", precios: { Vaso: 8 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Fresa", "Piña"], color: "#ff8f7d" },
    { id: "pina-y-naranja", nombre: "Piña y naranja", detalle: "Piña y naranja", leche: "sin", precios: { Vaso: 8 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Piña", "Naranja"], color: "#ffc02e" },
    { id: "papaya-y-naranja", nombre: "Papaya y naranja", detalle: "Papaya y naranja", leche: "sin", precios: { Vaso: 8 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Papaya", "Naranja"], color: "#ff983a" },
    { id: "mango-y-maracuya", nombre: "Mango y maracuyá", detalle: "Mango y maracuyá", leche: "sin", precios: { Vaso: 8 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Mango", "Maracuyá"], color: "#ffbe1a" },
    { id: "pina-y-maracuya", nombre: "Piña y maracuyá", detalle: "Piña y maracuyá", leche: "sin", precios: { Vaso: 8 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Piña", "Maracuyá"], color: "#f7d12b" },
    { id: "papaya-y-limon", nombre: "Papaya y limón", detalle: "Papaya y limón", leche: "sin", precios: { Vaso: 8 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Papaya", "Limón"], color: "#f59a50" },
    { id: "tuna-y-pina", nombre: "Tuna y piña", detalle: "Tuna y piña", leche: "sin", precios: { Vaso: 8 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Tuna", "Piña"], color: "#cfd95a" },
    { id: "arandano-con-leche", nombre: "Arándano con leche", detalle: "Arándanos y leche", leche: "con", precios: { Vaso: 9 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Arándano"], color: "#8d7bd0" },
    { id: "guanabana-con-leche", nombre: "Guanábana con leche", detalle: "Guanábana y leche", leche: "con", precios: { Vaso: 9 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Guanábana"], color: "#dfe6cf" },
    { id: "platano-con-leche", nombre: "Plátano con leche", detalle: "Plátano y leche", leche: "con", precios: { Vaso: 9 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Plátano"], color: "#f3d27a" },
    { id: "especial", nombre: "Especial", detalle: "El especial de la casa", leche: "con", precios: { Vaso: 9 }, opciones: ["azucar", "temperatura"], foto: VASO, color: "#c98a5e" },
    { id: "lucuma-con-leche", nombre: "Lúcuma con leche", detalle: "Lúcuma y leche", leche: "con", precios: { Vaso: 9 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Lúcuma"], color: "#eda743" },
    { id: "platano-y-lucuma", nombre: "Plátano y lúcuma", detalle: "Plátano, lúcuma y leche", leche: "con", precios: { Vaso: 9 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Plátano", "Lúcuma"], color: "#efbf62" },
    { id: "fresa-y-platano", nombre: "Fresa y plátano", detalle: "Fresa, plátano y leche", leche: "con", precios: { Vaso: 9 }, opciones: ["azucar", "temperatura"], foto: VASO, frutas: ["Fresa", "Plátano"], color: "#f7a3a0" },
  ]},
  { categoria: "Extractos", vaso: true, productos: [
    { id: "extracto", nombre: "Extracto", detalle: "Zanahoria, manzana, piña o betarraga, en la combinación que quieras", precios: { Chico: 5, Grande: 8 }, opciones: ["temperatura"], foto: VASO, frutas: ["Zanahoria", "Manzana", "Betarraga"], color: "#ffd0a0",
      ingredientes: ["Zanahoria", "Manzana", "Piña", "Betarraga"], mezcla: ["Apio", "Pepinillo", "Perejil", "Espinaca", "Kion", "Cúrcuma", "Limón"] },
    { id: "extracto-verde", nombre: "Extracto verde", detalle: "Apio, pepinillo, espinaca, perejil y más, en la combinación que quieras", precios: { Chico: 5, Grande: 8 }, opciones: ["temperatura"], foto: VASO, frutas: ["Apio", "Pepinillo", "Espinaca"], color: "#d6eaa6",
      ingredientes: ["Apio", "Pepinillo", "Perejil", "Espinaca", "Kion", "Cúrcuma", "Limón", "Manzana", "Piña"], mezcla: ["Zanahoria", "Betarraga"] },
  ]},
  { categoria: "Sándwiches", productos: [
    { id: "pan-pollo", nombre: "Pan con pollo", detalle: "Pollo deshilachado", precios: { Unidad: 2 }, opciones: ["papas", "mayonesa"], foto: "fotos/pollo.webp", color: "#ffe9b8" },
    { id: "pan-huevo-hotdog", nombre: "Pan con hotdog", detalle: "Huevo frito y rodajas de hotdog", precios: { Unidad: 2 }, opciones: [], foto: "fotos/huevo-hotdog.webp", color: "#ffd0c2" },
    { id: "pan-torreja", nombre: "Pan con torreja", detalle: "Torreja de verduras", precios: { Unidad: 1.5 }, opciones: [], foto: "fotos/torreja.webp", color: "#d6ebb0" },
    { id: "pan-huevo-papa", nombre: "Pan con arrebozado", detalle: "Huevo y papa rebozada", precios: { Unidad: 1.5 }, opciones: [], foto: "fotos/huevo-papa.webp", color: "#ffe3a3" },
    { id: "pan-palta", nombre: "Pan con palta", detalle: "Palta en tajadas", precios: { Unidad: 2 }, opciones: [], foto: "fotos/palta.webp", color: "#d6ebb0" },
    { id: "pan-huevo", nombre: "Pan con huevo", detalle: "Huevo frito", precios: { Unidad: 2 }, opciones: [], foto: "fotos/huevo.webp", color: "#ffdf8f" },
    { id: "pan-hamburguesa", nombre: "Pan con hamburguesa", detalle: "Hamburguesa en pan", precios: { Unidad: 2 }, opciones: [], foto: "fotos/hamburguesa.webp", color: "#ffcf8a" },
  ]},
  { categoria: "Acompañamientos", productos: [
    { id: "triple", nombre: "Triple", detalle: "Pollo, jamón y queso", precios: { Unidad: 5 }, opciones: [], foto: "fotos/triple.webp", color: "#ffc9d4" },
    { id: "empanada", nombre: "Empanada", detalle: "De carne o de pollo", precios: { Unidad: 4 }, opciones: ["relleno"], foto: "fotos/empanada.webp", color: "#ffe3a3" },
    { id: "queque", nombre: "Queque de naranja", detalle: "Una tajada", precios: { Tajada: 3 }, opciones: [], foto: "fotos/queque.webp", color: "#ffd3b0" },
  ]},
];

// Lo que gira en la portada, en orden: id de un producto o nombre de una categoría.
const PORTADA = ["empanada", "Jugos", "pan-huevo-hotdog", "pan-torreja", "pan-pollo", "triple", "pan-hamburguesa", "pan-huevo-papa", "queque"];
