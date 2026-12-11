// Recortes con fondo transparente a partir de fotos reales:
//  · huevo rojo y huevo azul (máscara con forma de huevo y borde suave)
//  · cubeta de 30 en cada tamaño (B → Jumbo) y en huevo azul, sin fondo blanco
// Uso: node scripts/cutouts.mjs   (también lo llama npm run images)
import sharp from 'sharp'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const src = (f) => path.join(root, 'src/imports', f)
const out = (f) => path.join(root, 'src/assets/img', f)

// Contorno de huevo: más angosto arriba, más ancho abajo.
function eggPolygon(w, h, k = 0.13) {
  const pts = []
  for (let i = 0; i < 180; i++) {
    const t = (i / 180) * Math.PI * 2
    const x = w / 2 + (w / 2) * Math.sin(t) * (1 - k * Math.cos(t))
    const y = h / 2 - (h / 2) * Math.cos(t)
    pts.push(`${x.toFixed(2)},${y.toFixed(2)}`)
  }
  return pts.join(' ')
}

// Silueta exacta: color del huevo (azul o rojizo) ∩ contorno de huevo un poco
// más grande (separa los huevos vecinos del mismo color).
async function egg({ file, box, k = 0.13, grow = 2, tilt = 0, size, name, isEgg, smooth = 6, fit = 0.97, angle: fixedAngle, saturation = 1 }) {
  const { left, top, width: w, height: h } = box
  const { data } = await sharp(src(file)).extract(box).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const poly = await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
        <g transform="rotate(${tilt} ${w / 2} ${h / 2}) translate(${-grow} ${-grow})">
          <polygon points="${eggPolygon(w + 2 * grow, h + 2 * grow, k)}" fill="#fff"/>
        </g></svg>`,
    ),
  )
    .extractChannel(0)
    .raw()
    .toBuffer()
  const m = Buffer.alloc(w * h)
  for (let n = 0; n < w * h; n++) {
    const [r, g, b] = [data[n * 3], data[n * 3 + 1], data[n * 3 + 2]]
    m[n] = isEgg(r, g, b) && poly[n] > 127 ? 255 : 0
  }
  const W = size
  const H = Math.round((h * size) / w)
  const alpha = await sharp(m, { raw: { width: w, height: h, channels: 1 } })
    .median(5)
    .resize(W, H, { kernel: 'cubic' })
    .extractChannel(0)
    .raw()
    .toBuffer()
    // Suaviza el contorno a alta resolución: desenfoque fuerte + umbral (quita
    // picos y restos delgados de la cubeta) y luego un antialias fino.
    .then((buf) => sharp(buf, { raw: { width: W, height: H, channels: 1 } }).blur(smooth).extractChannel(0).raw().toBuffer())
    .then(async (buf) => {
      // Ajusta una elipse por momentos a la silueta detectada y dibuja un huevo
      // liso con ese centro, tamaño e inclinación: borde perfecto, sin restos.
      let s = 0, sx = 0, sy = 0
      for (let n = 0; n < buf.length; n++) if (buf[n] > 140) { s++; sx += n % W; sy += (n / W) | 0 }
      const cx = sx / s, cy = sy / s
      let xx = 0, yy = 0, xy = 0
      for (let n = 0; n < buf.length; n++) if (buf[n] > 140) {
        const dx = (n % W) - cx, dy = ((n / W) | 0) - cy
        xx += dx * dx; yy += dy * dy; xy += dx * dy
      }
      xx /= s; yy /= s; xy /= s
      const tr = xx + yy, det = xx * yy - xy * xy
      const l1 = tr / 2 + Math.sqrt((tr * tr) / 4 - det)
      const l2 = tr / 2 - Math.sqrt((tr * tr) / 4 - det)
      // eje mayor (vertical del huevo) y su ángulo respecto a la vertical
      const angle = fixedAngle ?? (Math.atan2(l1 - xx, xy) * 180) / Math.PI - 90
      const ew = 4 * Math.sqrt(l2) * fit, eh = 4 * Math.sqrt(l1) * fit
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
        <defs><filter id="f"><feGaussianBlur stdDeviation="0.9"/></filter></defs>
        <g transform="translate(${cx} ${cy}) rotate(${angle}) translate(${-ew / 2} ${-eh / 2})">
          <polygon points="${eggPolygon(ew, eh, k)}" fill="#fff" filter="url(#f)"/>
        </g></svg>`
      return sharp(Buffer.from(svg)).extractChannel(0).raw().toBuffer()
    })
  const rgb = await sharp(src(file))
    .extract(box)
    .resize(W, H, { kernel: 'lanczos3' })
    .sharpen({ sigma: 0.7 })
    .removeAlpha()
    .raw()
    .toBuffer()

  // Dentro del contorno, lo que no es cáscara (sombra o cubeta en las orillas)
  // se rellena con el color de la cáscara vecina, capa por capa.
  let ok = new Uint8Array(W * H)
  for (let n = 0; n < W * H; n++) ok[n] = alpha[n] < 8 || isEgg(rgb[n * 3], rgb[n * 3 + 1], rgb[n * 3 + 2]) ? 1 : 0
  for (let n = 0; n < W * H; n++) if (alpha[n] < 8) ok[n] = 2 // fuera: no cuenta como vecino
  for (let pass = 0; pass < 200; pass++) {
    const next = ok.slice()
    let changed = 0
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const n = y * W + x
        if (ok[n] !== 0) continue
        let c = 0, r = 0, g = 0, b = 0
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const q = n + dy * W + dx
            if (ok[q] === 1) { c++; r += rgb[q * 3]; g += rgb[q * 3 + 1]; b += rgb[q * 3 + 2] }
          }
        if (c >= 2) {
          rgb[n * 3] = r / c; rgb[n * 3 + 1] = g / c; rgb[n * 3 + 2] = b / c
          next[n] = 1
          changed++
        }
      }
    ok = next
    if (!changed) break
  }

  const rgba = Buffer.alloc(W * H * 4)
  for (let n = 0; n < W * H; n++) {
    rgba[n * 4] = rgb[n * 3]
    rgba[n * 4 + 1] = rgb[n * 3 + 1]
    rgba[n * 4 + 2] = rgb[n * 3 + 2]
    rgba[n * 4 + 3] = alpha[n]
  }
  await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
    .trim({ threshold: 1 })
    .modulate({ saturation })
    .webp({ quality: 84, alphaQuality: 95, effort: 6 })
    .toFile(out(name))
  const meta = await sharp(out(name)).metadata()
  console.log('✓', name, `${meta.width}×${meta.height}`)
}

// Quita el fondo blanco que toca los bordes (relleno desde las orillas),
// así no se borran zonas claras dentro del producto. data: RGBA.
function removeWhite(data, w, h, threshold = 236) {
  const isBg = (p) => Math.min(data[p], data[p + 1], data[p + 2]) >= threshold
  const seen = new Uint8Array(w * h)
  const stack = []
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x)
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1)
  while (stack.length) {
    const n = stack.pop()
    if (seen[n]) continue
    seen[n] = 1
    if (!isBg(n * 4)) continue
    seen[n] = 2
    const x = n % w
    if (x > 0) stack.push(n - 1)
    if (x < w - 1) stack.push(n + 1)
    if (n >= w) stack.push(n - w)
    if (n < w * (h - 1)) stack.push(n + w)
  }
  // Fondo → transparente; borde del producto → semitransparente según lo blanco que sea.
  for (let n = 0; n < w * h; n++) {
    const p = n * 4
    if (seen[n] === 2) data[p + 3] = 0
    else {
      const m = Math.min(data[p], data[p + 1], data[p + 2])
      const nearBg =
        (n % w > 0 && seen[n - 1] === 2) || (n % w < w - 1 && seen[n + 1] === 2) || seen[n - w] === 2 || seen[n + w] === 2
      if (nearBg && m > 200) data[p + 3] = Math.round(255 * Math.min(1, (255 - m) / 55))
    }
  }
  return data
}

const sat = (r, g, b) => (Math.max(r, g, b) - Math.min(r, g, b)) / Math.max(1, Math.max(r, g, b))
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b

await egg({
  file: 'WhatsApp Image 2026-09-08 at 3.48.35 PM.jpeg',
  box: { left: 402, top: 418, width: 125, height: 142 },
  grow: -4,
  size: 360,
  name: 'huevo-rojo.webp',
  isEgg: (r, g, b) => sat(r, g, b) > 0.38 && r > g * 1.25 && r > 165,
  fit: 0.95,
  angle: 0,
})
await egg({
  file: 'WhatsApp_Image_2026-08-11_at_4.24.05_PM.jpeg',
  box: { left: 146, top: 1082, width: 174, height: 192 },
  grow: -2,
  k: 0.1,
  tilt: 14,
  size: 360,
  name: 'huevo-azul.webp',
  isEgg: (r, g, b) => b - r > 26 && g > 150,
  fit: 0.94,
  saturation: 0.36, // azul campesino suavizado dos veces un 40 % (0,6 × 0,6)
})

// ─── Cubetas de 30 por tamaño ────────────────────────────────────────────────
// Foto real de una cubeta de 30. Cada huevo se agranda desde su base en el
// cartón (B = foto original → Jumbo = 30 % más grande), pintando de la fila de
// atrás hacia la de adelante, para que el tamaño se note en la cubeta completa.
const TRAY_FILE = 'WhatsApp Image 2026-09-08 at 3.48.35 PM.jpeg'
const TRAY_CROP = { top: 170, height: 440 } // mismo encuadre para todos los tamaños
// Medidas reales de cada huevo en la foto (800×800): fila (0 = atrás), centro x,
// semiancho, borde superior y, en la fila de adelante, el inferior.
const EGGS = [
  [0, 187, 41, 202], [0, 272, 41, 202], [0, 359, 41, 203], [0, 445, 40, 204], [0, 532, 42, 200], [0, 620, 41, 202],
  [1, 170, 45, 246], [1, 263, 45, 241], [1, 355, 44, 245], [1, 450, 45, 241], [1, 542, 45, 237], [1, 635, 45, 237],
  [2, 148, 47, 291], [2, 248, 47, 294], [2, 351, 48, 299], [2, 453, 47, 291], [2, 554, 48, 290], [2, 654, 47, 286],
  [3, 124, 54, 350], [3, 231, 52, 351], [3, 344, 54, 355], [3, 458, 52, 350], [3, 570, 54, 346], [3, 680, 54, 345],
  [4, 90, 62, 418, 556], [4, 212, 60, 423, 560], [4, 336, 58, 422, 557], [4, 463, 57, 422, 556], [4, 591, 61, 412, 552], [4, 713, 59, 412, 552],
].map(([row, cx, rx, top, bottom]) => {
  const ry = bottom ? (bottom - top) / 2 : rx * 1.12
  return { row, cx, rx, ry, cy: top + ry, by: bottom ?? top + 2 * ry * 0.94 }
})
const SIZE_SCALE = { 1: 1, 2: 1.075, 3: 1.15, 4: 1.225, 5: 1.3 }

async function sizedTray(scale) {
  const { data: src0, info } = await sharp(src(TRAY_FILE)).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const dist = (e, x, y) => Math.sqrt(((x - e.cx) / e.rx) ** 2 + ((y - e.cy) / e.ry) ** 2)
  // Lo visible de cada huevo: su elipse, menos lo que tapan los huevos de filas de adelante.
  const visible = (i, x, y) => {
    const e = EGGS[i]
    const d = dist(e, x, y)
    if (d > 1) return 0
    for (const f of EGGS) if (f.row > e.row && dist(f, x, y) < 0.98) return 0
    return Math.min(1, (1 - d) / 0.05) // borde suave
  }
  const outBuf = Buffer.from(src0)
  if (scale !== 1) {
    EGGS.forEach((e, i) => {
      const ox = e.cx, oy = e.by // crece desde su base en el cartón
      const x0 = Math.floor(ox - e.rx * scale) - 2, x1 = Math.ceil(ox + e.rx * scale) + 2
      const y0 = Math.floor(oy - (oy - (e.cy - e.ry)) * scale) - 2, y1 = Math.ceil(oy + (e.cy + e.ry - oy) * scale) + 2
      for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++)
        for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) {
          const sx = ox + (x - ox) / scale, sy = oy + (y - oy) / scale
          if (sx < 0 || sy < 0 || sx >= W - 1 || sy >= H - 1) continue
          let a = visible(i, sx, sy)
          if (!a) continue
          const fx = Math.floor(sx), fy = Math.floor(sy), ax = sx - fx, ay = sy - fy
          const px = []
          for (let c = 0; c < 3; c++) {
            const p00 = src0[(fy * W + fx) * 3 + c], p10 = src0[(fy * W + fx + 1) * 3 + c]
            const p01 = src0[((fy + 1) * W + fx) * 3 + c], p11 = src0[((fy + 1) * W + fx + 1) * 3 + c]
            px.push((p00 * (1 - ax) + p10 * ax) * (1 - ay) + (p01 * (1 - ax) + p11 * ax) * ay)
          }
          // no copiar fondo blanco ni cartón que quede en la orilla de la elipse
          a *= Math.max(0, Math.min(1, (px[0] - px[2] - 34) / 24))
          if (!a) continue
          const d = (y * W + x) * 3
          for (let c = 0; c < 3; c++) outBuf[d + c] = outBuf[d + c] * (1 - a) + px[c] * a
        }
    })
  }
  // RGB → RGBA, quitar el fondo blanco y encuadrar igual para todos los tamaños
  const rgba = Buffer.alloc(W * H * 4)
  for (let n = 0; n < W * H; n++) {
    rgba[n * 4] = outBuf[n * 3]; rgba[n * 4 + 1] = outBuf[n * 3 + 1]; rgba[n * 4 + 2] = outBuf[n * 3 + 2]; rgba[n * 4 + 3] = 255
  }
  removeWhite(rgba, W, H)
  return sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
    .extract({ left: 0, top: TRAY_CROP.top, width: W, height: TRAY_CROP.height })
    .raw()
    .toBuffer({ resolveWithObject: true })
}

// Cubeta de huevos campesinos azules: la de tamaño Extra con la cáscara en el
// tono de la foto real del huevo azul, suavizado (luces y sombras se conservan).
function recolorEggs(data, target) {
  let sum = 0, cnt = 0
  for (let p = 0; p < data.length; p += 4) {
    const [r, g, b] = [data[p], data[p + 1], data[p + 2]]
    if (data[p + 3] > 200 && sat(r, g, b) > 0.4) { sum += lum(r, g, b); cnt++ }
  }
  const mean = sum / cnt
  for (let p = 0; p < data.length; p += 4) {
    const [r, g, b] = [data[p], data[p + 1], data[p + 2]]
    // peso suave según qué tan "cáscara naranja" es el píxel (no toca la cubeta beige)
    const w = Math.max(0, Math.min(1, (r - b - 40) / 18)) * (r > g ? 1 : 0)
    if (!w) continue
    const k = lum(r, g, b) / mean
    data[p] = r + (Math.min(255, target[0] * k) - r) * w
    data[p + 1] = g + (Math.min(255, target[1] * k) - g) * w
    data[p + 2] = b + (Math.min(255, target[2] * k) - b) * w
  }
  return data
}

// Azul medido en la foto real [156, 199, 206], suavizado dos veces un 40 % (queda el 36 % del color).
const softBlue = (() => {
  const t = [156, 199, 206], l = lum(...t)
  return t.map((c) => Math.round(c + (l - c) * 0.64))
})()

// Huevo decolorado: se parte del color real de cada píxel (conserva brillo y sombra
// de la foto) y se lleva a un melocotón claro con un toque rosado, como la cáscara real.
const rgb2hsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2
  let h = 0, s = 0
  if (mx !== mn) {
    const d = mx - mn
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
    h /= 6
  }
  return [h * 360, s, l]
}
const hsl2rgb = (h, s, l) => {
  h /= 360
  if (!s) return [l * 255, l * 255, l * 255]
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q
  const f = (t) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]
}
const DECOLORADO = { hue: 16, sat: 0.55, lift: 0.27 }
function decolorar(data, { hue, sat, lift }) {
  for (let p = 0; p < data.length; p += 4) {
    const [r, g, b] = [data[p], data[p + 1], data[p + 2]]
    const w = Math.max(0, Math.min(1, (r - b - 40) / 18)) * (r > g ? 1 : 0) // solo cáscara, no la cubeta
    if (!w) continue
    const [, s, l] = rgb2hsl(r, g, b)
    const [nr, ng, nb] = hsl2rgb(hue, s * sat, l + (1 - l) * lift)
    data[p] = r + (nr - r) * w
    data[p + 1] = g + (ng - g) * w
    data[p + 2] = b + (nb - b) * w
  }
  return data
}

for (const rank of [1, 2, 3, 4, 5]) {
  const { data, info } = await sizedTray(SIZE_SCALE[rank])
  const name = `cubeta-30-t${rank}.webp`
  await sharp(data, { raw: info }).resize({ width: 640 }).webp({ quality: 76, alphaQuality: 85, effort: 6 }).toFile(out(name))
  console.log('✓', name, `${info.width}×${info.height}`)
  if (rank === 3) {
    // Huevo decolorado: cáscara clara con un rosado natural (no gris ni opaco).
    await sharp(decolorar(Buffer.from(data), DECOLORADO), { raw: info })
      .resize({ width: 640 }).webp({ quality: 76, alphaQuality: 85, effort: 6 })
      .toFile(out('cubeta-30-decolorado.webp'))
    console.log('✓ cubeta-30-decolorado.webp')
  }
  if (rank === 4) {
    await sharp(recolorEggs(Buffer.from(data), softBlue), { raw: info })
      .resize({ width: 640 }).webp({ quality: 76, alphaQuality: 85, effort: 6 })
      .toFile(out('cubeta-30-azul.webp'))
    console.log('✓ cubeta-30-azul.webp', softBlue.join(','))
  }
}
