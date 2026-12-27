// ============================================================
//  CARTA DE LA JUGUERÍA: este es el único archivo que se edita
//  para cambiar productos, precios y datos del negocio.
// ============================================================

const NEGOCIO = {
  nombre: "Juguería",
  logo: "",               // ejemplo: "fotos/logo.png"
  frase: "Jugos al momento, pídelos por WhatsApp",
  whatsapp: "",           // con código de país y sin espacios, ejemplo: "51999888777"
  horario: "",            // ejemplo: "Lunes a sábado, de 7 a. m. a 9 p. m."
  direccion: "",          // ejemplo: "Jr. Los Olivos 123"
  delivery: true,         // false si no hay reparto
  pagos: ["Efectivo", "Yape"],
  ejemplo: true,          // cambiar a false cuando la carta sea la real
};

// Opciones que el cliente puede elegir. La primera es la que sale marcada.
const OPCIONES = {
  azucar: { nombre: "Azúcar", valores: ["Con azúcar", "Sin azúcar"] },
  leche: { nombre: "Leche", valores: ["Sin leche", "Con leche"] },
};

// Para cada producto:
//   id        nombre corto, único y sin espacios (no cambiarlo después)
//   precios   en soles; null mientras no se sepa el precio.
//             Con un precio: { Vaso: 7 }   Con varios tamaños: { Vaso: 7, Jarra: 13 }
//   opciones  cuáles de las de arriba se preguntan
//   foto      opcional, ejemplo: "fotos/papaya.jpg" (si no hay, sale un dibujo)
//   agotado   true para que se vea pero no se pueda pedir
const CARTA = [
  { categoria: "Jugos", productos: [
    { id: "papaya", nombre: "Papaya", detalle: "Papaya madura licuada", precios: { Vaso: null }, opciones: ["azucar", "leche"], dibujo: ["vaso", "#ff8a4c", "hoja"] },
    { id: "pina", nombre: "Piña", detalle: "Piña licuada", precios: { Vaso: null }, opciones: ["azucar", "leche"], dibujo: ["vaso", "#ffdf5e", "pina"] },
    { id: "naranja", nombre: "Naranja", detalle: "Naranja exprimida", precios: { Vaso: null }, opciones: ["azucar", "leche"], dibujo: ["vaso", "#ffa51f", "rodaja"] },
    { id: "fresa", nombre: "Fresa", detalle: "Fresas licuadas", precios: { Vaso: null }, opciones: ["azucar", "leche"], dibujo: ["vaso", "#f4647f", "fresa"] },
    { id: "platano", nombre: "Plátano", detalle: "Plátano licuado", precios: { Vaso: null }, opciones: ["azucar", "leche"], dibujo: ["vaso", "#f8e3a6", "platano"] },
    { id: "surtido", nombre: "Surtido", detalle: "Mezcla de frutas", precios: { Vaso: null }, opciones: ["azucar", "leche"], dibujo: ["vaso", "#f0564a", "rodaja"] },
  ]},
  { categoria: "Acompañamientos", productos: [
    { id: "empanada-carne", nombre: "Empanada de carne", detalle: "Rellena de carne", precios: { Unidad: null }, opciones: [], dibujo: ["empanada", "#f0b45c"] },
    { id: "empanada-pollo", nombre: "Empanada de pollo", detalle: "Rellena de pollo", precios: { Unidad: null }, opciones: [], dibujo: ["empanada", "#f5cf7a"] },
    { id: "triple", nombre: "Triple", detalle: "Palta, tomate y huevo", precios: { Unidad: null }, opciones: [], dibujo: ["triple", "#9cc25a"] },
    { id: "pan-pollo", nombre: "Pan con pollo", detalle: "Relleno de pollo", precios: { Unidad: null }, opciones: [], dibujo: ["pan", "#f6e6c8"] },
    { id: "pan-jamon-queso", nombre: "Pan con jamón y queso", detalle: "Relleno de jamón y queso", precios: { Unidad: null }, opciones: [], dibujo: ["pan", "#f29a9a"] },
  ]},
];
