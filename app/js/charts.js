/* charts.js — the site's two drawings, on plain canvas. No libraries.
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

/* Donut of spending by category, with the total in the middle. */
function drawDonut(canvas, slices, centerLabel, centerValue) {
  var size = Math.min(canvas.clientWidth || 300, 320);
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
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText(centerLabel, cx, cy - 16);
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText(centerValue, cx, cy + 8);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#6B7268';
  ctx.fillText('this month', cx, cy + 30);
}

/* Grouped bars: income vs spending across months. */
function drawMonthBars(canvas, rows) {
  var width = canvas.clientWidth || 560;
  var height = 240;
  var ctx = setupCanvas(canvas, width, height);
  var padL = 52, padB = 28, padT = 12, padR = 8;
  var plotW = width - padL - padR, plotH = height - padT - padB;
  var max = 0;
  rows.forEach(function (r) { max = Math.max(max, r.income, r.spent); });
  max = Math.ceil(max / 1000) * 1000;
  /* gridlines */
  ctx.strokeStyle = '#E3DCC6'; ctx.fillStyle = '#6B7268';
  ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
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
    ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(shortMonth(r.month), padL + i * slot + slot / 2, height - 20);
  });
  /* legend */
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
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
