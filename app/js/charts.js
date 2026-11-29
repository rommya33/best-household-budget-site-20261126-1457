/* charts.js — the site's drawings, on plain canvas. No libraries.
   One job: turn numbers into pictures. */

'use strict';

function setupCanvas(canvas, width, height) {
  var dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  var ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return ctx;
}

/* Donut of spending by category, with the total in the middle.
   On a small canvas (the dashboard widget) the centre text shrinks to
   fit the hole instead of spilling over the ring. */
function drawDonut(canvas, slices, centerLabel, centerValue) {
  var size = Math.min(canvas.clientWidth || 300, 320);
  var compact = size < 160;
  var ctx = setupCanvas(canvas, size, size);
  var cx = size / 2, cy = size / 2, r = size / 2 - 14, hole = r * 0.62;
  var total = slices.reduce(function (a, s) { return a + s.value; }, 0);
  if (total <= 0) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#E7E0CC'; ctx.fill();
  } else {
    var start = -Math.PI / 2;
    slices.forEach(function (s) {
      var sweep = (s.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + sweep);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      start += sweep;
    });
  }
  ctx.beginPath(); ctx.arc(cx, cy, hole, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF6'; ctx.fill();
  ctx.fillStyle = '#1F2A24';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '600 ' + (compact ? 9 : 13) + 'px system-ui, sans-serif';
  ctx.fillText(centerLabel, cx, cy - (compact ? 11 : 16));
  ctx.font = '700 ' + (compact ? 13 : 22) + 'px Georgia, serif';
  ctx.fillText(centerValue, cx, cy + (compact ? 3 : 8));
  if (!compact) {
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#6B7268';
    ctx.fillText('this month', cx, cy + 30);
  }
}

/* Grouped bars: income vs spending across months. Compact when the
   canvas carries .bars-sm (dashboard widget): shorter, smaller type. */
function drawMonthBars(canvas, rows) {
  var width = canvas.clientWidth || 560;
  var compact = canvas.classList && canvas.classList.contains('bars-sm');
  var height = compact ? 96 : 240;
  var ctx = setupCanvas(canvas, width, height);
  var padL = compact ? 40 : 52, padB = compact ? 18 : 28, padT = compact ? 16 : 12, padR = 8;
  var plotW = width - padL - padR, plotH = height - padT - padB;
  var max = 0;
  rows.forEach(function (r) { max = Math.max(max, r.income, r.spent); });
  max = Math.ceil(max / 1000) * 1000;
  /* gridlines */
  ctx.strokeStyle = '#E3DCC6'; ctx.fillStyle = '#6B7268';
  ctx.font = (compact ? 10 : 11) + 'px system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (var g = 0; g <= 4; g++) {
    var y = padT + plotH - (g / 4) * plotH;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(width - padR, y); ctx.stroke();
    ctx.fillText('$' + ((max * g / 4) / 1000).toFixed(0) + 'k', padL - 8, y);
  }
  var slot = plotW / rows.length;
  var barW = Math.min(22, slot * 0.28);
  rows.forEach(function (r, i) {
    var x0 = padL + i * slot + (slot - barW * 2 - 6) / 2;
    var hIn = (r.income / max) * plotH;
    var hSp = (r.spent / max) * plotH;
    ctx.fillStyle = '#2F7D5B';
    ctx.fillRect(x0, padT + plotH - hIn, barW, hIn);
    ctx.fillStyle = '#B3402A';
    ctx.fillRect(x0 + barW + 6, padT + plotH - hSp, barW, hSp);
    ctx.fillStyle = '#1F2A24';
    ctx.font = (compact ? 10 : 12) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(shortMonth(r.month), padL + i * slot + slot / 2, height - padB + 4);
  });
  /* legend */
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = (compact ? 10 : 12) + 'px system-ui, sans-serif';
  ctx.fillStyle = '#2F7D5B'; ctx.fillRect(padL, 2, 12, 12);
  ctx.fillStyle = '#1F2A24'; ctx.fillText('Income', padL + 18, 8);
  ctx.fillStyle = '#B3402A'; ctx.fillRect(padL + 90, 2, 12, 12);
  ctx.fillStyle = '#1F2A24'; ctx.fillText('Spent', padL + 108, 8);
}

/* Thin horizontal bar: how much of a budget is used. */
function drawBudgetBar(canvas, pct, over) {
  var width = canvas.clientWidth || 220;
  var height = 10;
  var ctx = setupCanvas(canvas, width, height);
  ctx.fillStyle = '#E7E0CC';
  ctx.fillRect(0, 0, width, height);
  var w = Math.min(100, pct) / 100 * width;
  ctx.fillStyle = over ? '#B3402A' : (pct >= 85 ? '#C98A1B' : '#2F7D5B');
  ctx.fillRect(0, 0, w, height);
}

/* Pace bar: spent so far against the plan, with a vertical marker
   showing where the month is (day 28 of 30). */
function drawPaceBar(canvas, pctOfPlan, monthPct) {
  var width = canvas.clientWidth || 300;
  var height = 16;
  var ctx = setupCanvas(canvas, width, height);
  ctx.fillStyle = '#E7E0CC';
  ctx.fillRect(0, 4, width, 8);
  var w = Math.min(100, pctOfPlan) / 100 * width;
  ctx.fillStyle = pctOfPlan > 100 ? '#B3402A' : '#2F7D5B';
  ctx.fillRect(0, 4, w, 8);
  /* day marker */
  var mx = monthPct / 100 * width;
  ctx.fillStyle = '#14332B';
  ctx.fillRect(mx - 1, 0, 2, height);
  ctx.beginPath();
  ctx.moveTo(mx, height); ctx.lineTo(mx - 5, height + 1); ctx.lineTo(mx + 5, height + 1);
  ctx.closePath(); ctx.fill();
}

/* 50 / 30 / 20 split bar: needs, wants, saved, in three segments. */
function drawSplitBar(canvas, needsPct, wantsPct, savedPct) {
  var width = canvas.clientWidth || 300;
  var height = 18;
  var ctx = setupCanvas(canvas, width, height);
  var total = needsPct + wantsPct + savedPct;
  if (total <= 0) total = 1;
  var x = 0;
  var segs = [
    { pct: needsPct, color: '#14332B' },
    { pct: wantsPct, color: '#C98A1B' },
    { pct: savedPct, color: '#2F7D5B' }
  ];
  segs.forEach(function (s) {
    var w = (s.pct / total) * width;
    ctx.fillStyle = s.color;
    ctx.fillRect(x, 0, w, height);
    x += w;
  });
}

/* Small sparkline for the net-worth trend: 12 points, no axes.
   Shorter (26px) when the canvas carries .spark (KPI card). */
function drawSparkline(canvas, points) {
  var width = canvas.clientWidth || 200;
  var height = (canvas.classList && canvas.classList.contains('spark')) ? 18 : 44;
  var ctx = setupCanvas(canvas, width, height);
  if (!points || points.length < 2) return;
  var min = Math.min.apply(null, points), max = Math.max.apply(null, points);
  var span = max - min || 1;
  var padX = 3, padY = 4;
  ctx.strokeStyle = '#2F7D5B'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach(function (p, i) {
    var x = padX + (i / (points.length - 1)) * (width - padX * 2);
    var y = padY + (1 - (p - min) / span) * (height - padY * 2);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  /* last point dot */
  var lx = padX + (width - padX * 2);
  var ly = padY + (1 - (points[points.length - 1] - min) / span) * (height - padY * 2);
  ctx.fillStyle = '#14332B';
  ctx.beginPath(); ctx.arc(lx, ly, 3, 0, Math.PI * 2); ctx.fill();
}

/* Saving-rate bars: one bar per month, percent of income saved. */
function drawRateBars(canvas, rows) {
  var width = canvas.clientWidth || 560;
  var height = 160;
  var ctx = setupCanvas(canvas, width, height);
  var padL = 8, padB = 26, padT = 22, padR = 8;
  var plotW = width - padL - padR, plotH = height - padT - padB;
  var max = 40;
  var slot = plotW / rows.length;
  var barW = Math.min(44, slot * 0.55);
  ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center';
  rows.forEach(function (r, i) {
    var h = (r.rate / max) * plotH;
    var x = padL + i * slot + (slot - barW) / 2;
    ctx.fillStyle = r.rate >= 30 ? '#2F7D5B' : '#C98A1B';
    ctx.fillRect(x, padT + plotH - h, barW, h);
    ctx.fillStyle = '#1F2A24'; ctx.textBaseline = 'bottom';
    ctx.fillText(r.rate + '%', x + barW / 2, padT + plotH - h - 4);
    ctx.fillStyle = '#6B7268'; ctx.textBaseline = 'top';
    ctx.fillText(r.label, x + barW / 2, height - padB + 4);
  });
}

/* Waterfall: income at the left, blocks of spending stepping down,
   what is left standing at the right. Each step is { label, value }
   with value negative for spending; the first is income, the last is
   the remainder, drawn as its own bar from zero. */
function drawWaterfall(canvas, steps) {
  var width = canvas.clientWidth || 560;
  var height = 220;
  var ctx = setupCanvas(canvas, width, height);
  var padL = 8, padB = 34, padT = 26, padR = 8;
  var plotW = width - padL - padR, plotH = height - padT - padB;
  var max = 0;
  steps.forEach(function (s) { max = Math.max(max, Math.abs(s.value)); });
  max = Math.ceil(max / 1000) * 1000;
  var slot = plotW / steps.length;
  var barW = Math.min(46, slot * 0.62);
  var running = 0;
  ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
  steps.forEach(function (s, i) {
    var x = padL + i * slot + (slot - barW) / 2;
    var h, y;
    if (i === 0) {
      /* income bar from zero */
      h = (s.value / max) * plotH;
      y = padT + plotH - h;
      running = s.value;
      ctx.fillStyle = '#2F7D5B';
    } else if (i === steps.length - 1) {
      /* remainder bar from zero */
      h = (s.value / max) * plotH;
      y = padT + plotH - h;
      ctx.fillStyle = '#C98A1B';
    } else {
      /* spending step down from the running total */
      h = (Math.abs(s.value) / max) * plotH;
      y = padT + plotH - (running / max) * plotH;
      running = running + s.value;
      ctx.fillStyle = '#B3402A';
    }
    ctx.fillRect(x, y, barW, Math.max(1, h));
    /* value on top */
    ctx.fillStyle = '#1F2A24'; ctx.textBaseline = 'bottom';
    ctx.fillText(money0(Math.abs(s.value)), x + barW / 2, y - 3);
    /* label under */
    ctx.fillStyle = '#6B7268'; ctx.textBaseline = 'top';
    var label = s.label;
    if (label.length > 11) label = label.slice(0, 10) + '…';
    ctx.fillText(label, x + barW / 2, height - padB + 6);
    /* connector to the next bar's top */
    if (i < steps.length - 1 && i > 0) {
      ctx.strokeStyle = '#D9D0B8';
      ctx.beginPath();
      ctx.moveTo(x + barW, y + h);
      ctx.lineTo(x + slot, y + h);
      ctx.stroke();
    }
  });
}
