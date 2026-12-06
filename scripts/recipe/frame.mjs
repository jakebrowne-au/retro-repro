// Where the PAL frame sits on a recipe output, so the proof sheet can show it on the scan before anything is rendered.
// Mirrors the ps1-pal renderers (platforms/ps1-pal/front.js, back.js, disc.js) and reads every number from
// platforms/ps1-pal/spec.js and the game's settings, so the proof agrees with `npm run build:game`.
//
// frameFor(piece, S, P) returns, in millimetres of the piece:
//   place    the rectangle the output image is cover-fitted into ({ x, y, w, h, z, ox, oy }, as src/render/images.js)
//   visible  what survives the trim: { rect: [x, y, w, h] } or { circle: [cx, cy, r] }
//   shapes   what the frame draws over the art: { label, rect: [x, y, w, h] } or { label, circle: [cx, cy, r] }
// pieceOf(name, settings) says which piece an output feeds, from the settings' image paths.
export function pieceOf(name, settings, override) {
  if (override) return override;
  const im = settings?.images || {}, is = v => typeof v === 'string' && v.endsWith('/' + name);
  return is(im.art) ? 'front' : is(im.panel) ? 'back' : is(im.discArt) ? 'disc' : null;
}

export function frameFor(piece, S, P) {
  const b = S.bleed ? 3 : 0, safe = P.safe?.trim ?? 3.5;
  if (piece === 'front') {
    const W = +S.fw || P.case.fw, H = +S.fh || P.case.fh, band = S.frontBand === false ? H + b : H * P.front.band, L = P.front.logo, pb = P.front.palBar;
    return {
      place: { x: -b, y: -b, w: W + 2 * b, h: band + b, z: +S.zoom || 1, ox: +S.ax || 0, oy: +S.ay || 0 },
      visible: { rect: [0, 0, W, band] },
      shapes: [
        { label: 'PAL logo box', rect: [W * L.x, H * L.y, W * L.w, H * L.h] },
        { label: 'PAL bar', rect: [W * L.x, H * pb.y, W * L.w, H * pb.h] },
        { label: 'safe area', line: [safe, safe, W - 2 * safe, band - 2 * safe] },
      ],
    };
  }
  if (piece === 'back') {
    const W = +S.bw || P.case.bw, H = +S.bh || P.case.bh, sp = +S.sp || P.case.sp, P0 = sp, P1 = W - sp, PW = P1 - P0;
    const RC = Math.min(P.back.rightColumn.max, PW * P.back.rightColumn.maxShare), MX = P1 - RC, AE = S.rcBlack !== false ? MX : P1, m = 2.6, F = P.back.feature;
    const shapes = [
      { label: 'feature boxes', rect: [P0 + m, H - F.top, MX - m - (P0 + m) - (S.pubLogo ? 19 : 0), F.h] },
      { label: 'foot line and PAL box', rect: [P0 + m, H - P.back.palBox.top - .4, MX - m - (P0 + m), P.back.palBox.top - P.back.footBaseline + 2.2] },
      { label: 'safe area', line: [P0 + safe, safe, AE - P0 - 2 * safe, H - 2 * safe] },
    ];
    if (S.pubLogo) shapes.push({ label: 'publisher logo', rect: [MX - m - 17, H - F.top - 1, 17, F.h + 2] });
    // the panel's own origin is the left edge of the panel area, so every shape is shifted by P0
    const sh = s => s.rect ? { ...s, rect: [s.rect[0] - P0, ...s.rect.slice(1)] } : s.line ? { ...s, line: [s.line[0] - P0, ...s.line.slice(1)] } : s;
    return { place: { x: 0, y: -b, w: AE - P0, h: H + 2 * b, z: 1, ox: 0, oy: 0 }, visible: { rect: [0, 0, AE - P0, H] }, shapes: shapes.map(sh) };
  }
  if (piece === 'disc') {
    const R = P.disc.d / 2, L = P.disc.logo, hub = (+S.hub || P.disc.hub) / 2, shapes = [
      { label: 'PAL logo box', rect: [L.x, L.y, L.size, L.size] },
      { label: 'serial', rect: [L.x - 1, 39.4, L.size + 2, 2.2] },
      { label: 'PAL bar', rect: [L.x, 63.5, L.size, 2.2] },
      { label: 'Compact Disc logo', rect: [17.6, 71.5, 13, 6.2] },
      { label: 'publisher · repro line', rect: [R - 22, (S.discFootY != null ? +S.discFootY : 97.4) - 1.6, 44, 2.2] },
      { label: 'hub', circle: [R, R, S.discRing === false ? hub : P.disc.hubRing] },
    ];
    if (S.ring !== false) shapes.push({ label: 'small-print ring', ring: [R, R, P.disc.ringTextR - .9, P.disc.ringTextR + .9] });
    if (S.discPubLogo) shapes.push({ label: 'developer', rect: [78.5, 44.2, 17, 4.8] });
    if (S.discFpubLogo) { const [x, y, w, h] = String(S.discFpubBox || '76,78.5,12.5,16.5').split(',').map(Number); shapes.push({ label: 'publisher logo', rect: [x, y, w, h] }); }
    return { place: { x: -1, y: -1, w: P.disc.d + 2, h: P.disc.d + 2, z: 1, ox: 0, oy: 0 }, visible: { circle: [R, R, R] }, shapes };
  }
  return null;
}
