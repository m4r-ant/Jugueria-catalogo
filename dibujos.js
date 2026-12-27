// Dibujos que se muestran cuando un producto no tiene foto.
let _n = 0;
const ADORNOS = {
  rodaja: `<g transform="translate(88 34)"><circle r="19" fill="#ff8f1f"/><circle r="16" fill="#fff0c9"/>${[0,60,120,180,240,300].map(a => `<path transform="rotate(${a})" d="M0-2 L6-12 Q0-16-6-12Z" fill="#ffa93d"/>`).join("")}</g>`,
  fresa: `<g transform="translate(88 36) rotate(18)"><path d="M0 20C-20 8-19-12-7-13Q0-10 7-13C19-12 20 8 0 20Z" fill="#e3263f"/><path d="M0 20C20 8 19-12 7-13Q12 4 0 20Z" fill="#bd1533"/><path d="M-13-13Q-5-19 0-14 5-19 13-13 5-8 0-10-5-8-13-13Z" fill="#3f8f3a"/><g fill="#ffd9a0"><circle cx="-7" cy="-3" r="1.3"/><circle cx="0" cy="3" r="1.3"/><circle cx="6" cy="-3" r="1.3"/><circle cx="-3" cy="10" r="1.3"/></g></g>`,
  pina: `<g transform="translate(88 38) rotate(14)"><path d="M-4-14Q-14-28-9-36-3-30 0-38 3-30 10-35 12-26 4-14Z" fill="#3f8f3a"/><path d="M-17 8Q0-34 17 8 0 20-17 8Z" fill="#f2a51c"/><path d="M-13 5Q0-26 13 5 0 14-13 5Z" fill="#ffd84a"/><path d="M-6 4 0-8 6 4" fill="none" stroke="#f2a51c" stroke-width="2"/></g>`,
  hoja: `<g transform="translate(84 30)"><path d="M-10 12Q-8-16 20-16 20 10-10 12Z" fill="#4c9a3f"/><path d="M-10 12Q20 10 20-16Z" fill="#357a31"/><path d="M-14 16-2 4Q-14 6-24-6-6-10-2 4" fill="#6ab552"/></g>`,
  platano: `<g transform="translate(88 36)"><ellipse rx="17" ry="15" fill="#f2c230"/><ellipse rx="14" ry="12" fill="#fff3c4"/><g fill="#a8783a"><circle cx="-3" cy="-2" r="1.6"/><circle cx="3" cy="-2" r="1.6"/><circle cy="4" r="1.6"/></g></g>`,
};

function vaso(color, adorno) {
  const c = "c" + (++_n);
  return `<clipPath id="${c}"><path d="M30 42H90L82 138Q81 142 77 142H43Q39 142 38 138Z"/></clipPath>
  <ellipse cx="66" cy="142" rx="42" ry="5" fill="#000" opacity=".13"/>
  <path d="M56 60 70 6 84 2" fill="none" stroke="#7a1244" stroke-width="5" stroke-linejoin="round"/>
  <path d="M27 34H93L84 139Q83 145 77 145H43Q37 145 36 139Z" fill="#fff" opacity=".55"/>
  <g clip-path="url(#${c})"><path d="M20 50H100V150H20Z" fill="${color}"/><path d="M70 50H100V150H62Z" fill="#000" opacity=".1"/>
  <path d="M20 46Q35 40 50 46T80 46 110 46V56Q95 61 80 56T50 56 20 56Z" fill="#fff" opacity=".6"/><path d="M39 62 45 130" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/></g>
  ${ADORNOS[adorno] || ""}`;
}
function bol(color) {
  return `<ellipse cx="62" cy="140" rx="46" ry="5" fill="#000" opacity=".13"/>
  <circle cx="36" cy="74" r="16" fill="#ff8a4c"/><circle cx="60" cy="64" r="18" fill="#ffd84a"/><circle cx="84" cy="73" r="16" fill="#e3263f"/><circle cx="50" cy="78" r="12" fill="#8cc152"/><circle cx="72" cy="80" r="12" fill="#a81850"/>
  <path d="M34 80Q46 62 60 74T90 82L84 96H38Z" fill="${color}"/>
  <path d="M10 84H110Q106 138 72 138H48Q14 138 10 84Z" fill="#fff"/><path d="M110 84Q106 138 72 138H58Q92 130 94 84Z" fill="#000" opacity=".09"/><path d="M20 94Q24 116 36 125" fill="none" stroke="#ffc72c" stroke-width="5" stroke-linecap="round"/>`;
}
function pan(color) {
  return `<ellipse cx="60" cy="130" rx="50" ry="5" fill="#000" opacity=".13"/>
  <path d="M12 106H108Q108 128 90 128H30Q12 128 12 106Z" fill="#d98a3d"/><path d="M8 98Q20 90 32 99T58 99 84 99 112 98L106 110H14Z" fill="#7cb83f"/>
  <path d="M12 88H108V100Q96 106 84 100T60 101 36 101 12 100Z" fill="${color}"/>
  <path d="M10 90Q8 50 60 50T110 90Z" fill="#e9a04e"/><path d="M110 90Q112 58 78 52 98 66 92 90Z" fill="#c97a30"/><path d="M38 66Q50 60 56 72M64 62Q76 58 82 70" fill="none" stroke="#fbd9a0" stroke-width="5" stroke-linecap="round"/>`;
}
function triple(color) {
  return `<ellipse cx="60" cy="132" rx="52" ry="5" fill="#000" opacity=".13"/>
  <path d="M10 60 104 40 112 118 18 130Z" fill="#fff3da"/>${[["#e3263f",74],[color,92],["#ffd84a",110]].map(([f,y]) => `<path d="M${11+(y-60)/9} ${y} ${105+(y-60)/9} ${y-17} ${106+(y-60)/9} ${y-9} ${12+(y-60)/9} ${y+8}Z" fill="${f}"/>`).join("")}
  <path d="M10 60 104 40 100 32 14 50Z" fill="#d98a3d"/>`;
}
function empanada(color) {
  return `<ellipse cx="60" cy="126" rx="54" ry="5" fill="#000" opacity=".13"/>
  <path d="M6 112Q8 48 60 48T114 112Q114 122 104 122H16Q6 122 6 112Z" fill="#c97a30"/>
  <path d="M15 106Q18 58 60 58T105 106Z" fill="${color}"/><path d="M105 106Q102 66 74 60 90 80 86 106Z" fill="#c97a30" opacity=".35"/>
  <path d="M16 112V121M28 112V122M40 112V122M52 112V122M64 112V122M76 112V122M88 112V122M100 112V121" stroke="#9c5719" stroke-width="3" stroke-linecap="round"/>
  <path d="M34 84Q40 72 52 69" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>`;
}
const FORMAS = { vaso, bol, pan, triple, empanada };
function dibujo([forma, ...datos]) {
  return `<svg viewBox="0 0 120 150" aria-hidden="true">${FORMAS[forma](...datos)}</svg>`;
}

// Ilustración de la portada
function portada() {
  const g = (x, y, s, c, a) => `<g transform="translate(${x} ${y}) scale(${s})">${vaso(c, a)}</g>`;
  const media = (x, y, r) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#ff8f1f"/><circle r="${r*.86}" fill="#fff0c9"/>${[...Array(8)].map((_, i) => `<path transform="rotate(${i*45})" d="M0 ${-r*.08} L${r*.26} ${-r*.66} Q0 ${-r*.86} ${-r*.26} ${-r*.66}Z" fill="#ffa93d"/>`).join("")}</g>`;
  return `<svg viewBox="0 0 640 400" role="img" aria-label="Vasos de jugo de fresa, naranja, papaya y betarraga con fruta fresca">
  <circle cx="330" cy="205" r="190" fill="#ffda6b"/>
  <path d="M0 330H2600V420H0Z" fill="#7a1244"/><path d="M0 330H2600V342H0Z" fill="#9c2360"/>
  ${g(62, 98, 1.65, "#a81850", "hoja")}${g(400, 88, 1.72, "#ffdf5e", "pina")}
  ${g(160, 38, 2.1, "#ff8fa6", "fresa")}${g(290, 66, 1.95, "#ffa51f", "rodaja")}
  <ellipse cx="560" cy="368" rx="78" ry="8" opacity=".25"/>${media(556, 312, 56)}
  <g transform="translate(52 344) scale(1.5)"><path d="M-30 10C-34-16 0-30 30-14 44-6 40 14 26 18 4 26-28 26-30 10Z" fill="#f28a2e"/><path d="M-24 8C-26-12 2-22 28-10 36-4 32 10 22 13 4 19-22 20-24 8Z" fill="#ff7043"/><path d="M-12 5C-10-6 8-9 20-3 22 4 14 7 6 8-2 9-12 10-12 5Z" fill="#8f2a1c"/><g fill="#2b1720"><circle cx="-5" cy="3" r="2.4"/><circle cx="2" cy="-1" r="2.4"/><circle cx="6" cy="4" r="2.4"/><circle cx="13" cy="0" r="2.4"/></g></g>
  <g transform="translate(452 350) scale(1.5) translate(-88 -36)">${ADORNOS.fresa}</g>
  </svg>`;
}
