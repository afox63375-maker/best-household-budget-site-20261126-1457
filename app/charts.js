// SakuKeluarga — hand-written SVG charts. No libraries: every chart below
// is built from plain numbers into an <svg> string. All four helpers take
// plain arrays and return markup the views drop into the page.

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Multi-series line chart with labelled axes and a legend row.
// series: [{name, color, values:[...]}], labels: x-axis labels.
function svgLine(series, labels, opts) {
  const o = Object.assign({ w: 720, h: 260, padL: 64, padR: 14, padT: 16, padB: 30, fmt: (v) => v }, opts || {});
  const all = series.flatMap((s) => s.values);
  const max = Math.max.apply(null, all) * 1.08;
  const min = 0;
  const iw = o.w - o.padL - o.padR;
  const ih = o.h - o.padT - o.padB;
  const x = (i) => o.padL + (iw * i) / (labels.length - 1);
  const y = (v) => o.padT + ih - ((v - min) / (max - min)) * ih;
  let g = '';
  // Gridlines + y labels at 0, 25, 50, 75, 100% of max.
  for (let f = 0; f <= 4; f++) {
    const v = (max * f) / 4;
    g += '<line x1="' + o.padL + '" y1="' + y(v) + '" x2="' + (o.w - o.padR) + '" y2="' + y(v) + '" stroke="#e3ddcc" stroke-width="1"/>';
    g += '<text x="' + (o.padL - 8) + '" y="' + (y(v) + 4) + '" font-size="11" fill="#6b6a5e" text-anchor="end">' + esc(o.fmt(Math.round(v))) + '</text>';
  }
  labels.forEach((lb, i) => {
    g += '<text x="' + x(i) + '" y="' + (o.h - 8) + '" font-size="11" fill="#6b6a5e" text-anchor="middle">' + esc(lb) + '</text>';
  });
  series.forEach((s) => {
    const pts = s.values.map((v, i) => x(i).toFixed(1) + ',' + y(v).toFixed(1)).join(' ');
    g += '<polyline points="' + pts + '" fill="none" stroke="' + s.color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
    s.values.forEach((v, i) => {
      g += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3.5" fill="#fffdf7" stroke="' + s.color + '" stroke-width="2"/>';
    });
  });
  const legend = series.map((s) => '<span class="lg"><i style="background:' + s.color + '"></i>' + esc(s.name) + '</span>').join('');
  return '<div class="chart"><svg viewBox="0 0 ' + o.w + ' ' + o.h + '" role="img" aria-label="Grafik garis">' + g + '</svg><div class="legend">' + legend + '</div></div>';
}

// Horizontal bars: [{label, value, color, note}]. Value labels at the bar end.
function svgHBars(rows, opts) {
  const o = Object.assign({ w: 720, barH: 26, gap: 12, labelW: 150, fmt: (v) => v }, opts || {});
  const max = Math.max.apply(null, rows.map((r) => r.value)) * 1.05;
  const h = rows.length * (o.barH + o.gap) + 6;
  const bw = o.w - o.labelW - 130;
  let g = '';
  rows.forEach((r, i) => {
    const y = 6 + i * (o.barH + o.gap);
    const w = Math.max(2, (r.value / max) * bw);
    g += '<text x="0" y="' + (y + 17) + '" font-size="12.5" fill="#263021">' + esc(r.label) + '</text>';
    g += '<rect x="' + o.labelW + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + o.barH + '" rx="5" fill="' + r.color + '"/>';
    g += '<text x="' + (o.labelW + w + 8) + '" y="' + (y + 17) + '" font-size="12.5" font-weight="700" fill="#263021">' + esc(o.fmt(r.value)) + '</text>';
    if (r.note) g += '<text x="' + (o.labelW + w + 8) + '" y="' + (y + 17) + '" font-size="11" fill="#6b6a5e" dx="0"></text>';
  });
  return '<div class="chart"><svg viewBox="0 0 ' + o.w + ' ' + h + '" role="img" aria-label="Grafik batang">' + g + '</svg></div>';
}

// Donut: [{label, value, color}]. Centre shows the total.
function svgDonut(rows, total, opts) {
  const o = Object.assign({ size: 260, thick: 34, fmt: (v) => v }, opts || {});
  const cx = o.size / 2, cy = o.size / 2, r = (o.size - o.thick) / 2 - 6;
  const circ = 2 * Math.PI * r;
  let off = 0;
  let g = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#eee8d6" stroke-width="' + o.thick + '"/>';
  rows.forEach((row) => {
    const frac = total > 0 ? row.value / total : 0;
    const len = frac * circ;
    g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + row.color + '" stroke-width="' + o.thick + '" stroke-dasharray="' + len.toFixed(1) + ' ' + (circ - len).toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
    off += len;
  });
  g += '<text x="' + cx + '" y="' + (cy - 4) + '" font-size="12" fill="#6b6a5e" text-anchor="middle">Total belanja</text>';
  g += '<text x="' + cx + '" y="' + (cy + 18) + '" font-size="17" font-weight="700" fill="#263021" text-anchor="middle">' + esc(o.fmt(total)) + '</text>';
  const legend = rows.map((row) => '<span class="lg"><i style="background:' + row.color + '"></i>' + esc(row.label) + ' — ' + esc(o.fmt(row.value)) + '</span>').join('');
  return '<div class="chart donut-wrap"><svg viewBox="0 0 ' + o.size + ' ' + o.size + '" role="img" aria-label="Grafik donat">' + g + '</svg><div class="legend donut-legend">' + legend + '</div></div>';
}

// Vertical bars: [{label, value, color}].
function svgVBars(rows, opts) {
  const o = Object.assign({ w: 720, h: 240, padB: 28, padT: 14, fmt: (v) => v }, opts || {});
  const max = Math.max.apply(null, rows.map((r) => r.value)) * 1.1;
  const slot = o.w / rows.length;
  const bw = Math.min(46, slot * 0.6);
  const base = o.h - o.padB;
  let g = '';
  for (let f = 0; f <= 2; f++) {
    const v = (max * f) / 2;
    const y = o.padT + (base - o.padT) * (1 - f / 2);
    g += '<line x1="0" y1="' + y + '" x2="' + o.w + '" y2="' + y + '" stroke="#e3ddcc"/>';
    g += '<text x="0" y="' + (y - 4) + '" font-size="10.5" fill="#6b6a5e">' + esc(o.fmt(Math.round(v))) + '</text>';
  }
  rows.forEach((r, i) => {
    const h = ((r.value / max) * (base - o.padT)).toFixed(1);
    const x = (slot * i + (slot - bw) / 2).toFixed(1);
    g += '<rect x="' + x + '" y="' + (base - h) + '" width="' + bw + '" height="' + h + '" rx="4" fill="' + r.color + '"/>';
    g += '<text x="' + (slot * i + slot / 2) + '" y="' + (o.h - 8) + '" font-size="11" fill="#6b6a5e" text-anchor="middle">' + esc(r.label) + '</text>';
  });
  return '<div class="chart"><svg viewBox="0 0 ' + o.w + ' ' + o.h + '" role="img" aria-label="Grafik batang tegak">' + g + '</svg></div>';
}

// Thin progress bar (0–100+%). Turns red past 100%.
function progressBar(pct) {
  const p = Math.max(0, pct);
  const cls = p > 100 ? ' over' : '';
  return '<div class="pbar' + cls + '"><span style="width:' + Math.min(100, p).toFixed(1) + '%"></span></div>';
}
