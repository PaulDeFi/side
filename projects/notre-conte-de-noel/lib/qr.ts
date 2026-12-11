/**
 * QR Version 4 (33×33), byte mode, ECC L — assez pour une URL de carte cadeau.
 * Implémentation compacte, sans dépendance.
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(function initGf() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a: number, b: number): number {
  if (!a || !b) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(ecCount: number): number[] {
  let poly = [1];
  for (let i = 0; i < ecCount; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data: number[], ecCount: number): number[] {
  const gen = rsGenerator(ecCount);
  const ec = new Array(ecCount).fill(0);
  for (const byte of data) {
    const factor = byte ^ (ec[0] ?? 0);
    ec.shift();
    ec.push(0);
    for (let i = 0; i < ecCount; i++) {
      ec[i] ^= gfMul(gen[i + 1] ?? 0, factor);
    }
  }
  return ec;
}

function setFinder(mod: boolean[][], x: number, y: number) {
  for (let dy = -1; dy <= 7; dy++) {
    for (let dx = -1; dx <= 7; dx++) {
      const xx = x + dx;
      const yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= 33 || yy >= 33) continue;
      const inOuter = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6;
      const inWhite = dx >= 1 && dx <= 5 && dy >= 1 && dy <= 5;
      const inCore = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
      mod[yy][xx] = inOuter && (!inWhite || inCore);
    }
  }
}

function reserved(x: number, y: number): boolean {
  if (x < 9 && y < 9) return true;
  if (x >= 25 && y < 9) return true;
  if (x < 9 && y >= 25) return true;
  if (x === 6 || y === 6) return true;
  if (x >= 24 && x <= 28 && y >= 24 && y <= 28) return true;
  if (y === 8 && (x < 9 || x >= 25)) return true;
  if (x === 8 && (y < 9 || y >= 25)) return true;
  return false;
}

function bitsFrom(text: string): number[] {
  const bytes = Array.from(new TextEncoder().encode(text.slice(0, 80)));
  const bits: number[] = [];
  const push = (value: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((value >> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, 8);
  for (const b of bytes) push(b, 8);
  push(0, 4);
  while (bits.length % 8) bits.push(0);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | (bits[i + j] ?? 0);
    data.push(v);
  }
  const capacity = 80;
  const pads = [0xec, 0x11];
  let p = 0;
  while (data.length < capacity) data.push(pads[p++ % 2]);
  return data.slice(0, capacity);
}

export function qrModules(text: string): boolean[][] {
  const size = 33;
  const mod = Array.from({ length: size }, () => Array(size).fill(false));
  setFinder(mod, 0, 0);
  setFinder(mod, 26, 0);
  setFinder(mod, 0, 26);
  for (let i = 8; i < 25; i++) mod[6][i] = i % 2 === 0;
  for (let i = 8; i < 25; i++) mod[i][6] = i % 2 === 0;
  for (let dy = 0; dy < 5; dy++) {
    for (let dx = 0; dx < 5; dx++) {
      const on = dx === 0 || dx === 4 || dy === 0 || dy === 4 || (dx === 2 && dy === 2);
      mod[24 + dy][24 + dx] = on;
    }
  }
  const data = bitsFrom(text);
  const ec = rsEncode(data, 10);
  const stream = [...data, ...ec];
  const bits: number[] = [];
  for (const b of stream) {
    for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1);
  }
  let bit = 0;
  let dir = -1;
  let col = 32;
  while (col > 0) {
    if (col === 6) col--;
    for (let i = 0; i < size; i++) {
      const y = dir < 0 ? size - 1 - i : i;
      for (let dx = 0; dx < 2; dx++) {
        const x = col - dx;
        if (reserved(x, y)) continue;
        const v = bits[bit++] ?? 0;
        const mask = (x + y) % 2 === 0;
        mod[y][x] = Boolean(v) !== mask;
      }
    }
    col -= 2;
    dir *= -1;
  }
  const format = 0b111011111000100;
  const place = (i: number, x: number, y: number) => {
    mod[y][x] = Boolean((format >> i) & 1);
  };
  for (let i = 0; i < 6; i++) place(i, i, 8);
  place(6, 7, 8);
  place(7, 8, 8);
  place(8, 8, 7);
  for (let i = 0; i < 6; i++) place(14 - i, 8, i);
  for (let i = 0; i < 8; i++) place(i, 32 - i, 8);
  for (let i = 0; i < 7; i++) place(14 - i, 8, 32 - i);
  return mod;
}

export function qrSvg(text: string, sizePx = 240): string {
  const mod = qrModules(text);
  const n = mod.length;
  const quiet = 2;
  const dim = n + quiet * 2;
  const cell = sizePx / dim;
  const rects: string[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!mod[y][x]) continue;
      rects.push(
        `<rect x="${((x + quiet) * cell).toFixed(2)}" y="${((y + quiet) * cell).toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}"/>`,
      );
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sizePx} ${sizePx}" width="${sizePx}" height="${sizePx}" role="img" aria-label="QR code">${rects.join("")}</svg>`;
}
