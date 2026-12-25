// PLUGIN ĐO & LÀM TRÒN ĐIỂM CẮT DÂY LED NEON 2.5CM (KHÓA BẤT BIẾN 100% THEO TỶ LỆ THỰC TẾ)
window.addEventListener('load', function() {
  var oldMeter = document.getElementById('neon-length-meter-box');
  if (oldMeter) oldMeter.remove();
  var oldPanel = document.getElementById('neon-length-adjust-panel');
  if (oldPanel) oldPanel.remove();

  var meterBox = document.createElement('div');
  meterBox.id = 'neon-length-meter-box';
  meterBox.title = 'Nhấp để mở hoặc đóng bảng làm tròn điểm cắt 2.5cm và chỉnh chiều dài dây LED';
  meterBox.style.cssText = 'display:inline-flex; position:fixed; top:96px; right:20px; z-index:2147483646; align-items:center; gap:7px; padding:6px 12px; background:rgba(15, 23, 42, 0.95); border:1.5px solid #10b981; border-radius:8px; color:#ecfdf5; font-size:12.5px; font-weight:700; white-space:nowrap; cursor:pointer; box-shadow:0 4px 14px rgba(0,0,0,0.65); user-select:none;';
  meterBox.innerHTML = '<span id="neon-length-label" style="color:#10b981;">Đo dây LED:</span> <span id="neon-length-val" style="color:#fde047; font-size:13px;">0.0 cm</span><span id="neon-length-count" style="display:none; padding:1px 7px; background:rgba(56, 189, 248, 0.18); border:1px solid #38bdf8; border-radius:99px; color:#7dd3fc; font-size:11.5px;"></span><span id="neon-length-arrow" style="color:#94a3b8; font-size:10px; margin-left:2px;">[Mở]</span>';
  document.body.appendChild(meterBox);

  var panel = document.createElement('div');
  panel.id = 'neon-length-adjust-panel';
  panel.style.cssText = 'display:none; position:fixed; top:136px; right:20px; z-index:2147483647; width:315px; padding:12px; background:#0f172a; border:1.5px solid #38bdf8; border-radius:10px; color:#f8fafc; font-size:12px; box-shadow:0 12px 32px rgba(0,0,0,0.85);';
  panel.innerHTML = '' +
    '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; padding-bottom:6px; border-bottom:1px solid #1e293b;">' +
      '<span id="nl-panel-scope" style="font-weight:700; color:#38bdf8;">Phạm vi: Toàn bản vẽ</span>' +
      '<button type="button" id="nlm-close-btn" title="Đóng bảng" style="background:#1e293b; border:1px solid #475569; border-radius:4px; color:#e2e8f0; font-size:12px; font-weight:700; padding:2px 8px; cursor:pointer; line-height:1.2;">X</button>' +
    '</div>' +
    '<div id="nl-stats-info" style="background:#1e293b; padding:7px 9px; border-radius:6px; margin-bottom:8px; line-height:1.6; color:#e2e8f0;"></div>' +
    '<button type="button" id="nl-snap-each-btn" style="width:100%; padding:8px 10px; margin-bottom:6px; background:linear-gradient(135deg, #d97706, #f59e0b); border:none; border-radius:6px; color:#ffffff; font-size:12.5px; font-weight:700; cursor:pointer; box-shadow:0 2px 8px rgba(245,158,11,0.35);">Làm tròn tất cả (bước 2.5 cm)</button>' +
    '<button type="button" id="nl-snap-25-btn" style="width:100%; padding:7px 10px; margin-bottom:8px; background:linear-gradient(135deg, #059669, #10b981); border:none; border-radius:6px; color:#ffffff; font-size:12px; font-weight:700; cursor:pointer; box-shadow:0 2px 8px rgba(16,185,129,0.3);">Làm tròn tổng (bước 2.5 cm)</button>' +
    '<div style="display:flex; gap:5px; align-items:center; margin-bottom:8px;">' +
      '<input type="number" id="nl-custom-cm" step="0.5" min="1" placeholder="Nhập tổng cm tùy ý..." style="flex:1; padding:6px 8px; background:#1e293b; border:1px solid #475569; border-radius:6px; color:#fde047; font-size:12.5px; font-weight:700; outline:none;" />' +
      '<button type="button" id="nl-apply-custom-btn" style="padding:6px 12px; background:#2563eb; border:none; border-radius:6px; color:#ffffff; font-size:12px; font-weight:700; cursor:pointer; white-space:nowrap;">Áp dụng</button>' +
    '</div>' +
    '<div id="nl-detail-list" style="max-height:150px; overflow-y:auto; font-size:11.5px; color:#cbd5e1; border-top:1px solid #1e293b; padding-top:6px; line-height:1.65;"></div>';
  document.body.appendChild(panel);

  var lblSpan = document.getElementById('neon-length-label');
  var valSpan = document.getElementById('neon-length-val');
  var cntSpan = document.getElementById('neon-length-count');
  var arrowSpan = document.getElementById('neon-length-arrow');
  var scopeSpan = document.getElementById('nl-panel-scope');
  var statsDiv = document.getElementById('nl-stats-info');
  var snapEachBtn = document.getElementById('nl-snap-each-btn');
  var snap25Btn = document.getElementById('nl-snap-25-btn');
  var customInp = document.getElementById('nl-custom-cm');
  var applyCustomBtn = document.getElementById('nl-apply-custom-btn');
  var detailDiv = document.getElementById('nl-detail-list');
  var closeBtn = document.getElementById('nlm-close-btn');

  function getCore() {
    return window.StudioCore || (typeof StudioCore !== 'undefined' ? StudioCore : null);
  }

  function getRealPxPerMm() {
    var core = getCore();
    var ps = core && core.pageSetup;
    if (ps && ps.active && ps.w > 0 && ps.wCm > 0) return ps.w / (ps.wCm * 10);
    var base = (typeof window.getPagePxPerMm === 'function') ? window.getPagePxPerMm() : (96 / 25.4);
    return base * ((core && core.zoomLevel) || 1);
  }

  function calcCubic(x0, y0, x1, y1, x2, y2, x3, y3) {
    var len = 0, px = x0, py = y0;
    for (var i = 1; i <= 40; i++) {
      var t = i / 40, mt = 1 - t, mt2 = mt * mt, t2 = t * t;
      var nx = mt2 * mt * x0 + 3 * mt2 * t * x1 + 3 * mt * t2 * x2 + t2 * t * x3;
      var ny = mt2 * mt * y0 + 3 * mt2 * t * y1 + 3 * mt * t2 * y2 + t2 * t * y3;
      len += Math.hypot(nx - px, ny - py);
      px = nx; py = ny;
    }
    return len;
  }

  function calcEllipse(rx, ry) {
    if (rx <= 0 || ry <= 0) return 0;
    var h = Math.pow(rx - ry, 2) / Math.pow(rx + ry, 2);
    return Math.PI * (rx + ry) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
  }

  function calcNodesListPx(nodes, closed) {
    if (!Array.isArray(nodes) || nodes.length < 2) return 0;
    var sum = 0;
    for (var i = 0; i < nodes.length - 1; i++) {
      var n1 = nodes.slice(i, i + 1).pop(), n2 = nodes.slice(i + 1, i + 2).pop();
      sum += calcCubic(n1.x, n1.y, n1.h2x, n1.h2y, n2.h1x, n2.h1y, n2.x, n2.y);
    }
    if (closed && nodes.length >= 3) {
      var last = nodes.slice(nodes.length - 1).pop(), first = nodes.slice(0, 1).pop();
      sum += calcCubic(last.x, last.y, last.h2x, last.h2y, first.h1x, first.h1y, first.x, first.y);
    }
    return sum;
  }

  function getSubPathsList(p) {
    if (!p || !p.bezier) return new Array();
    if (Array.isArray(p.bezier.subPaths) && p.bezier.subPaths.length > 0) return p.bezier.subPaths;
    if (Array.isArray(p.bezier.nodes) && p.bezier.nodes.length >= 2) {
      return new Array({ nodes: p.bezier.nodes, closed: Boolean(p.bezier.closed) });
    }
    return new Array();
  }

  function getBezierRealBounds(sps) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    sps.forEach(function(sp) {
      var nodes = sp.nodes;
      if (!nodes || nodes.length < 2) return;
      var cnt = sp.closed ? nodes.length : nodes.length - 1;
      for (var i = 0; i < cnt; i++) {
        var n1 = nodes.slice(i, i + 1).pop();
        var n2 = nodes.slice((i + 1) % nodes.length, ((i + 1) % nodes.length) + 1).pop();
        for (var st = 0; st <= 16; st++) {
          var t = st / 16, mt = 1 - t, mt2 = mt * mt, t2 = t * t;
          var bx = mt2 * mt * n1.x + 3 * mt2 * t * n1.h2x + 3 * mt * t2 * n2.h1x + t2 * t * n2.x;
          var by = mt2 * mt * n1.y + 3 * mt2 * t * n1.h2y + 3 * mt * t2 * n2.h1y + t2 * t * n2.y;
          if (bx < minX) minX = bx; if (bx > maxX) maxX = bx;
          if (by < minY) minY = by; if (by > maxY) maxY = by;
        }
      }
    });
    if (minX === Infinity) return null;
    return { x: minX, y: minY, w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY) };
  }

  // CHỈ đồng bộ tọa độ khi người dùng cầm chuột kéo đổi kích thước thật của khung hộp (so sánh theo kích thước mm thực tế)
  var boxSnapshotBeforeDrag = new Map();

  window.addEventListener('mousedown', function(e) {
    var core = getCore();
    if (!core || core.activeTool !== 'select' || e.button !== 0) return;
    boxSnapshotBeforeDrag.clear();
    var pxMm = getRealPxPerMm();
    core.parts.forEach(function(p) {
      if (p && p.selected && p.bezier) {
        boxSnapshotBeforeDrag.set(p, { wMm: p.w / pxMm, hMm: p.h / pxMm });
      }
    });
  }, true);

  window.addEventListener('mouseup', function() {
    var core = getCore();
    if (!core || window._isZoomingViewport) return;
    var pxMm = getRealPxPerMm();
    boxSnapshotBeforeDrag.forEach(function(oldSnap, p) {
      if (!p || !p.bezier) return;
      var newWMm = p.w / pxMm;
      var newHMm = p.h / pxMm;
      // Chỉ kéo giãn subPaths nếu kích thước thực (tính bằng mm) thực sự thay đổi > 0.3mm
      if (Math.abs(newWMm - oldSnap.wMm) > 0.3 || Math.abs(newHMm - oldSnap.hMm) > 0.3) {
        var sps = getSubPathsList(p);
        var b = getBezierRealBounds(sps);
        if (b && b.w > 1 && b.h > 1) {
          var sx = p.w / b.w;
          var sy = p.h / b.h;
          var oldCx = b.x + b.w / 2, oldCy = b.y + b.h / 2;
          var newCx = p.x + p.w / 2, newCy = p.y + p.h / 2;
          var visited = new Set();
          sps.forEach(function(sp) {
            sp.nodes.forEach(function(n) {
              if (visited.has(n)) return;
              visited.add(n);
              n.x = newCx + (n.x - oldCx) * sx;
              n.y = newCy + (n.y - oldCy) * sy;
              n.h1x = newCx + (n.h1x - oldCx) * sx;
              n.h1y = newCy + (n.h1y - oldCy) * sy;
              n.h2x = newCx + (n.h2x - oldCx) * sx;
              n.h2y = newCy + (n.h2y - oldCy) * sy;
            });
          });
        }
      }
    });
    boxSnapshotBeforeDrag.clear();
    updateLengthMeter();
    if (panel.style.display !== 'none') refreshPanelContent();
  }, true);

function calcTextPerimeterPx(p) {
    var td = p.textData;
    if (!td || !td.text) return 0;
    var w = Math.max(4, p.w || 10);
    var h = Math.max(4, p.h || 10);
    var cacheKey = [td.text, td.fontFamily, td.letterSpacing || 0, Math.round(w * 10), Math.round(h * 10)].join('|');
    if (p._textPerimCache && p._textPerimCache.key === cacheKey) {
      return p._textPerimCache.val;
    }

    var scale = Math.min(2.5, Math.max(0.8, 120 / h));
    var pad = 8;
    var cw = Math.max(24, Math.ceil(w * scale) + pad * 2);
    var ch = Math.max(24, Math.ceil(h * scale) + pad * 2);
    if (cw > 1200) {
      scale = 1200 / w;
      cw = 1200 + pad * 2;
      ch = Math.ceil(h * scale) + pad * 2;
    }

    var offCv = document.createElement('canvas');
    offCv.width = cw; offCv.height = ch;
    var ctx = offCv.getContext('2d');
    ctx.fillStyle = '#ffffff';

    var vfs = Math.max(10, h * (td.fontRatio || 0.72));
    ctx.save();
    ctx.scale(scale, scale);
    ctx.font = 'normal ' + vfs + 'px ' + td.fontFamily;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var spPx = (td.letterSpacing || 0) * (vfs / 100);
    var baseW = Math.max(1, ctx.measureText(td.text).width + spPx * Math.max(0, td.text.length - 1));
    var sx = (w / (td.widthRatio || 1.05)) / baseW;
    ctx.translate((pad / scale) + w / 2 + (td.shiftXRatio || 0) * w, (pad / scale) + h / 2 + (td.shiftYRatio || 0) * h);
    ctx.scale(sx, 1);

    if (!spPx || Math.abs(spPx) < 0.2 || td.text.length <= 1) {
      ctx.fillText(td.text, 0, 0);
    } else {
      var curX = -baseW / 2;
      ctx.textAlign = 'left';
      td.text.split('').forEach(function(ch) {
        ctx.fillText(ch, curX, 0);
        curX += ctx.measureText(ch).width + spPx;
      });
    }
    ctx.restore();

    var data = ctx.getImageData(0, 0, cw, ch).data;
    var edgeCount = 0;
    for (var y = 1; y < ch - 1; y++) {
      for (var x = 1; x < cw - 1; x++) {
        var a = data[(y * cw + x) * 4 + 3];
        if (a > 128) {
          var top = data[((y - 1) * cw + x) * 4 + 3] <= 128;
          var bot = data[((y + 1) * cw + x) * 4 + 3] <= 128;
          var lft = data[(y * cw + (x - 1)) * 4 + 3] <= 128;
          var rgt = data[(y * cw + (x + 1)) * 4 + 3] <= 128;
          if (top || bot || lft || rgt) {
            edgeCount += ((top || bot) && (lft || rgt)) ? 0.85 : 0.95;
          }
        }
      }
    }

    var realPerimPx = edgeCount / scale;
    p._textPerimCache = { key: cacheKey, val: realPerimPx };
    return realPerimPx;
  }

  function getPartLengthPx(p) {
    if (!p || p._isNeonGuide) return 0;
    if (p.textData) {
      return calcTextPerimeterPx(p);
    }
    if (p.bezier) {
      var list = getSubPathsList(p);
      var sum = 0;
      list.forEach(function(sp) { sum += calcNodesListPx(sp.nodes, sp.closed); });
      return sum;
    }
    if (p.shapeData) {
      var kind = p.shapeData.kind, w = p.w || 0, h = p.h || 0;
      if (kind === 'rect' || kind === 'round-rect') {
        var maxR = Math.min(w, h) / 2;
        var r = (typeof p.shapeData.cornerRadius === 'number') ? Math.max(0, Math.min(maxR, p.shapeData.cornerRadius)) : (kind === 'round-rect' ? Math.min(24, maxR * 0.45) : 0);
        return 2 * (w + h) - 8 * r + 2 * Math.PI * r;
      }
      if (kind === 'circle') return calcEllipse(w / 2, h / 2);
      if (kind === 'triangle') return w + 2 * Math.hypot(w / 2, h);
    }
    if (p.presetShape) return 2 * ((p.w || 0) + (p.h || 0)) * 0.92;
    return 0;
  }
function formatCmStr(cm) {
var m = cm / 100;
return (cm >= 100) ? (cm.toFixed(1) + ' cm (' + m.toFixed(2) + ' m)') : (cm.toFixed(1) + ' cm');
}
function getActiveScopeTargets() {
var core = getCore();
if (!core || !Array.isArray(core.parts)) return { mode: 'all', targets: new Array() };
if (core.activeTool === 'node-edit' && window.StudioF10ActivePart && core.parts.indexOf(window.StudioF10ActivePart) !== -1) {
return { mode: 'f10', targets: new Array(window.StudioF10ActivePart) };
}
var sel = core.parts.filter(function(p) { return p && p.selected && !p._isNeonGuide && getPartLengthPx(p) > 0; });
if (sel.length > 0) {
return { mode: 'selected', targets: sel };
}
var all = core.parts.filter(function(p) { return p && !p._isNeonGuide && getPartLengthPx(p) > 0; });
return { mode: 'all', targets: all };
}
  function scaleSinglePartAround(p, cx, cy, ratio) {
    if (!p || p.locked || Math.abs(ratio - 1) < 0.0005) return;
    if (p.bezier) {
      var visited = new Set();
      function scaleArr(arr) {
        if (!Array.isArray(arr)) return;
        arr.forEach(function(n) {
          if (!n || visited.has(n)) return;
          visited.add(n);
          n.x = cx + (n.x - cx) * ratio;
          n.y = cy + (n.y - cy) * ratio;
          n.h1x = cx + (n.h1x - cx) * ratio;
          n.h1y = cy + (n.h1y - cy) * ratio;
          n.h2x = cx + (n.h2x - cx) * ratio;
          n.h2y = cy + (n.h2y - cy) * ratio;
        });
      }
      scaleArr(p.bezier.nodes);
      var sps = getSubPathsList(p);
      sps.forEach(function(sp) { scaleArr(sp.nodes); });

      // Tính lại khung bao thực tế khớp 100% với đường cong mới
      var realB = getBezierRealBounds(sps);
      if (realB) {
        p.x = realB.x;
        p.y = realB.y;
        p.w = realB.w;
        p.h = realB.h;
      } else {
        p.x = cx + (p.x - cx) * ratio;
        p.y = cy + (p.y - cy) * ratio;
        p.w = Math.max(4, p.w * ratio);
        p.h = Math.max(4, p.h * ratio);
      }

      // Xóa sạch canvas ảnh đệm cũ để render thuần Vector nét căng, không còn bóng mờ
      var emptyC = document.createElement('canvas');
      emptyC.width = 1;
      emptyC.height = 1;
      p.canvas = emptyC;
      p.bleed = 0;
    } else {
      p.x = cx + (p.x - cx) * ratio;
      p.y = cy + (p.y - cy) * ratio;
      p.w = Math.max(4, p.w * ratio);
      p.h = Math.max(4, p.h * ratio);
      if (p.shapeData && typeof p.shapeData.cornerRadius === 'number') {
        p.shapeData.cornerRadius = p.shapeData.cornerRadius * ratio;
      }
    }
  }
function snapEachDetailTo25() {
var scope = getActiveScopeTargets();
var targets = scope.targets.filter(function(p) { return !p.locked; });
if (targets.length === 0) {
alert('Không có đối tượng mở khóa nào để làm tròn!');
return;
}
var pxPerMm = getRealPxPerMm();
var changed = false;
targets.forEach(function(p) {
var curPx = getPartLengthPx(p);
var curCm = (curPx / Math.max(0.0001, pxPerMm)) / 10;
if (curCm <= 0.01) return;
var nearest25 = Math.max(2.5, Math.round(curCm / 2.5) * 2.5);
var ratio = nearest25 / curCm;
if (Math.abs(ratio - 1) >= 0.0005) {
var cx = p.x + p.w / 2;
var cy = p.y + p.h / 2;
scaleSinglePartAround(p, cx, cy, ratio);
changed = true;
}
});
if (changed) {
if (typeof window.saveHistoryState === 'function') window.saveHistoryState();
if (typeof window.renderNeonCanvas === 'function') window.renderNeonCanvas();
updateLengthMeter();
refreshPanelContent();
}
}
function scaleTargetsToTargetCm(targetCm) {
if (!targetCm || targetCm <= 0.1) return;
var scope = getActiveScopeTargets();
var targets = scope.targets.filter(function(p) { return !p.locked; });
if (targets.length === 0) {
alert('Không có đối tượng mở khóa nào để điều chỉnh kích thước!');
return;
}
var pxPerMm = getRealPxPerMm();
var curTotalPx = 0;
targets.forEach(function(p) { curTotalPx += getPartLengthPx(p); });
var curCm = (curTotalPx / Math.max(0.0001, pxPerMm)) / 10;
if (curCm <= 0.01) return;
var ratio = targetCm / curCm;
if (Math.abs(ratio - 1) < 0.0005) return;
var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
targets.forEach(function(p) {
if (p.x < minX) minX = p.x;
if (p.y < minY) minY = p.y;
if (p.x + p.w > maxX) maxX = p.x + p.w;
if (p.y + p.h > maxY) maxY = p.y + p.h;
});
var cx = (minX + maxX) / 2;
var cy = (minY + maxY) / 2;
targets.forEach(function(p) {
scaleSinglePartAround(p, cx, cy, ratio);
});
if (typeof window.saveHistoryState === 'function') window.saveHistoryState();
if (typeof window.renderNeonCanvas === 'function') window.renderNeonCanvas();
updateLengthMeter();
refreshPanelContent();
}
function refreshPanelContent() {
if (panel.style.display === 'none') return;
var scope = getActiveScopeTargets();
var targets = scope.targets;
if (scope.mode === 'f10') scopeSpan.textContent = 'Phạm vi: Đang chỉnh F10 (1 nét)';
else if (scope.mode === 'selected') scopeSpan.textContent = 'Phạm vi: Đang chọn (' + targets.length + ' chi tiết)';
else scopeSpan.textContent = 'Phạm vi: Toàn bộ bản vẽ (' + targets.length + ' chi tiết)';
if (targets.length === 0) {
statsDiv.innerHTML = 'Chưa có đường nét nào trên bảng vẽ.';
snapEachBtn.disabled = true; snapEachBtn.style.opacity = '0.5';
snap25Btn.disabled = true; snap25Btn.style.opacity = '0.5';
detailDiv.innerHTML = '';
return;
}
snapEachBtn.disabled = false; snapEachBtn.style.opacity = '1';
snap25Btn.disabled = false; snap25Btn.style.opacity = '1';
var pxPerMm = getRealPxPerMm();
var sumCm = 0;
var sumEachRoundedCm = 0;
var lines = new Array();
targets.forEach(function(p, idx) {
var cm = (getPartLengthPx(p) / Math.max(0.0001, pxPerMm)) / 10;
var near = Math.max(2.5, Math.round(cm / 2.5) * 2.5);
sumCm += cm;
sumEachRoundedCm += near;
var isEven = Math.abs(cm - near) < 0.08;
var badge = isEven
? '✓ chẵn'
: '→ ' + near.toFixed(1) + ' cm';
var name = p.bezier ? 'Đường cong / Chữ' : (p.shapeData ? 'Hình cơ bản' : 'Hình mẫu');
lines.push('' + (idx + 1) + '. ' + name + ': ' + cm.toFixed(1) + ' cm ' + badge + '');
});
var nearestTotal25 = Math.max(2.5, Math.round(sumCm / 2.5) * 2.5);
var powerW = Math.ceil((sumCm / 100) * 10);
statsDiv.innerHTML =
'• Tổng chiều dài hiện tại: ' + formatCmStr(sumCm) + '' +
'• Tổng nếu làm tròn từng nét: ' + formatCmStr(sumEachRoundedCm) + '' +
'• Công suất nguồn (~10W/m): ~' + powerW + ' W';
snapEachBtn.innerHTML = '✨ Làm tròn tất cả (÷ 2.5 cm)';
snap25Btn.innerHTML = '✂️ Làm tròn ' + nearestTotal25.toFixed(1) + ' cm';
snap25Btn.setAttribute('data-target-cm', nearestTotal25);
if (document.activeElement !== customInp) {
customInp.placeholder = 'VD: ' + nearestTotal25.toFixed(1) + ' cm';
}
detailDiv.innerHTML = lines.join('');
}
function updateLengthMeter() {
var core = getCore();
if (!core || !Array.isArray(core.parts)) return;
var draftNodes = core.activeTempNodes;
if (core.activeTool === 'bezier' && Array.isArray(draftNodes) && draftNodes.length >= 1) {
var draftPx = calcNodesListPx(draftNodes, false);
var draftCm = (draftPx / Math.max(0.0001, getRealPxPerMm())) / 10;
meterBox.style.borderColor = '#38bdf8';
lblSpan.style.color = '#38bdf8';
lblSpan.innerHTML = '✒️ Đang vẽ:';
valSpan.textContent = formatCmStr(draftCm);
cntSpan.textContent = draftNodes.length + ' đốt';
cntSpan.style.display = 'inline-block';
return;
}
var scope = getActiveScopeTargets();
var targets = scope.targets;
if (scope.mode === 'f10') {
meterBox.style.borderColor = '#facc15';
lblSpan.style.color = '#facc15';
lblSpan.innerHTML = '⬚ Đang chỉnh F10:';
} else {
meterBox.style.borderColor = '#10b981';
lblSpan.style.color = '#10b981';
lblSpan.innerHTML = (scope.mode === 'selected') ? '📏 Đang chọn:' : '📏 Tổng bản vẽ:';
}
var totalPx = 0;
targets.forEach(function(p) { totalPx += getPartLengthPx(p); });
var cm = (totalPx / Math.max(0.0001, getRealPxPerMm())) / 10;
valSpan.textContent = formatCmStr(cm);
if (targets.length > 1) {
cntSpan.textContent = targets.length + ' chi tiết';
cntSpan.style.display = 'inline-block';
} else {
cntSpan.style.display = 'none';
}
}
meterBox.onclick = function(e) {
    e.stopPropagation();
    var willOpen = (panel.style.display === 'none');
    panel.style.display = willOpen ? 'block' : 'none';
    arrowSpan.textContent = willOpen ? '\u25B2' : '\u25BC';
    if (willOpen) {
      customInp.value = '';
      refreshPanelContent();
    }
  };
  if (closeBtn) {
    closeBtn.onclick = function(e) {
      e.stopPropagation();
      panel.style.display = 'none';
      arrowSpan.textContent = '\u25BC';
    };
  }
panel.onclick = function(e) { e.stopPropagation(); };
snapEachBtn.onclick = function() {
snapEachDetailTo25();
};
snap25Btn.onclick = function() {
var targetCm = parseFloat(this.getAttribute('data-target-cm'));
if (!isNaN(targetCm) && targetCm > 0) {
scaleTargetsToTargetCm(targetCm);
}
};
applyCustomBtn.onclick = function() {
var val = parseFloat(customInp.value);
if (isNaN(val) || val <= 0) {
alert('Vui lòng nhập số cm hợp lệ (ví dụ: 70 hoặc 125.5)!');
customInp.focus();
return;
}
scaleTargetsToTargetCm(val);
};
customInp.onkeydown = function(e) {
e.stopPropagation();
if (e.key === 'Enter' || e.keyCode === 13) {
applyCustomBtn.click();
}
};
  // Tự động đồng bộ luôn ô kích thước Dài x Rộng (#studio-dim-box) trên thanh trên cùng
  function syncTopDimBoxFromMeter() {
    return;
    var dimBox = document.getElementById('studio-dim-box');
    if (!dimBox) return;
    var inputs = dimBox.querySelectorAll('input[type="number"]');
    var selUnit = dimBox.querySelector('select');
    if (inputs.length < 2) return;
    var inpW = inputs[0], inpH = inputs[1];
    var unit = selUnit ? selUnit.value : 'cm';

    var core = getCore();
    if (!core || !Array.isArray(core.parts)) return;
    var sel = core.parts.filter(function(p) { return p && p.selected && !p._isNeonGuide; });

    if (sel.length === 0) {
      dimBox.style.opacity = '0.55';
      dimBox.style.color = '#64748b';
      dimBox.style.borderColor = '#3f3f46';
      inpW.disabled = true; inpH.disabled = true;
      if (document.activeElement !== inpW) inpW.value = '';
      if (document.activeElement !== inpH) inpH.value = '';
      return;
    }

    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    sel.forEach(function(p) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x + p.w > maxX) maxX = p.x + p.w;
      if (p.y + p.h > maxY) maxY = p.y + p.h;
    });

    var bw = Math.max(1, maxX - minX);
    var bh = Math.max(1, maxY - minY);
    var pxCm = getRealPxPerMm() * 10;
    var z = core.zoomLevel || 1;

    dimBox.style.opacity = '1';
    dimBox.style.color = '#e2e8f0';
    dimBox.style.borderColor = '#0284c7';
    inpW.disabled = false;
    inpH.disabled = false;

    var wCm = bw / pxCm;
    var hCm = bh / pxCm;

    if (document.activeElement !== inpW) {
      if (unit === 'cm') inpW.value = Math.round(wCm * 10) / 10;
      else if (unit === 'mm') inpW.value = Math.round(wCm * 100) / 10;
      else inpW.value = Math.round(bw / z);
    }
    if (document.activeElement !== inpH) {
      if (unit === 'cm') inpH.value = Math.round(hCm * 10) / 10;
      else if (unit === 'mm') inpH.value = Math.round(hCm * 100) / 10;
      else inpH.value = Math.round(bh / z);
    }
  }
if (window.StudioCore && StudioCore.utils && typeof StudioCore.utils.on === 'function') {
  var syncAllMeterUI = function() {
    updateLengthMeter();
    syncTopDimBoxFromMeter();
    if (panel.style.display !== 'none') refreshPanelContent();
  };
  StudioCore.utils.on('partsChanged', syncAllMeterUI);
  StudioCore.utils.on('partsMoving', syncAllMeterUI);
  StudioCore.utils.on('selectChanged', syncAllMeterUI);
  StudioCore.utils.on('canvasRendered', syncAllMeterUI);
}
updateLengthMeter();
syncTopDimBoxFromMeter();
updateLengthMeter();
});
// PLUGIN 2: TẠO LINE LÕI GIỮA CHỮ (CHẠY TỨC THÌ 0.05S + GIỮ CHẤM TRÒN CHỮ i + BẢNG THÔNG SỐ GÓC TRÁI) -->
(function() {
  if (!window.StudioCore) return;
  var topSlot = document.getElementById('top-plugin-slot');
  if (!topSlot) return;

  var oldWrap = document.getElementById('corel-neon-centerline-wrap');
  if (oldWrap) oldWrap.remove();
  var oldPanel = document.getElementById('corel-neon-line-settings-panel');
  if (oldPanel) oldPanel.remove();

   var defaultCfg = {
    stitchGap: 20,
    tipExtend: 6.5,
    spurTrim: 12,
    smoothPass: 9,
    activePreset: 'thin'
  };
  var cfg = Object.assign({}, defaultCfg);
  try {
    var saved = JSON.parse(localStorage.getItem('leddecor_neonline_cfg'));
    if (saved && typeof saved === 'object') Object.assign(cfg, saved);
  } catch (e) {}

  function saveCfg() {
    try { localStorage.setItem('leddecor_neonline_cfg', JSON.stringify(cfg)); } catch (e) {}
  }

  function itemAt(arr, idx) {
    if (!arr || idx < 0 || idx >= arr.length) return null;
    return arr.slice(idx, idx + 1).pop();
  }

  var nlWrap = document.createElement('div');
  nlWrap.id = 'corel-neon-centerline-wrap';
  nlWrap.style.cssText = 'display:none; align-items:center; margin-left:4px; flex-shrink:0;';

  var btnNeonLine = document.createElement('button');
  btnNeonLine.type = 'button';
  btnNeonLine.className = 'btn-studio';
  btnNeonLine.title = 'Tạo đường line lõi chạy chính giữa lòng chữ';
  btnNeonLine.innerHTML = '<span style="color:#fbbf24; font-weight:bold;">⚡</span> <span style="margin-left:3px;">Line Neon</span>';
  btnNeonLine.style.cssText = 'display:inline-flex; align-items:center; padding:3px 7px; background:#1e293b; color:#e2e8f0; border:1px solid #fbbf24; border-right:none; border-radius:4px 0 0 4px; font-size:12px; font-weight:600; cursor:pointer; white-space:nowrap;';
  btnNeonLine.onmouseover = function() { this.style.background = '#1e3a8a'; };
  btnNeonLine.onmouseout = function() { this.style.background = '#1e293b'; };

  var btnRedoLine = document.createElement('button');
  btnRedoLine.type = 'button';
  btnRedoLine.className = 'btn-studio';
  btnRedoLine.title = 'Xóa đường line vừa tạo chưa đạt & mở bảng chỉnh thông số';
  btnRedoLine.innerHTML = '<span style="color:#38bdf8; font-weight:bold;">↺</span> <span style="margin-left:2px;">Làm lại</span>';
  btnRedoLine.style.cssText = 'display:none; align-items:center; padding:3px 7px; background:#0f172a; color:#38bdf8; border:1px solid #fbbf24; border-right:none; font-size:12px; font-weight:600; cursor:pointer; white-space:nowrap;';
  btnRedoLine.onmouseover = function() { this.style.background = '#1e3a8a'; };
  btnRedoLine.onmouseout = function() { this.style.background = '#0f172a'; };

  var btnSettings = document.createElement('button');
  btnSettings.type = 'button';
  btnSettings.className = 'btn-studio';
  btnSettings.title = 'Mở bảng thông số tùy chỉnh theo Font';
  btnSettings.innerHTML = '⚙';
  btnSettings.style.cssText = 'display:inline-flex; align-items:center; justify-content:center; padding:3px 7px; background:#0f172a; color:#fbbf24; border:1px solid #fbbf24; border-radius:0 4px 4px 0; font-size:12px; font-weight:bold; cursor:pointer;';
  btnSettings.onmouseover = function() { this.style.background = '#1e3a8a'; };
  btnSettings.onmouseout = function() { this.style.background = '#0f172a'; };

  nlWrap.appendChild(btnNeonLine);
  nlWrap.appendChild(btnRedoLine);
  nlWrap.appendChild(btnSettings);
  topSlot.appendChild(nlWrap);

  // Bảng thông số nằm gọn góc trên bên trái (không đè lên thanh đo dây LED bên phải)
  var panel = document.createElement('div');
  panel.id = 'corel-neon-line-settings-panel';
 panel.style.cssText = 'display:none; position:fixed; bottom:56px; right:14px; width:280px; background:#0f172a; color:#f1f5f9; border:1px solid #fbbf24; border-radius:8px; padding:12px; box-shadow:0 12px 30px rgba(0,0,0,0.85); z-index:999999; font-family:sans-serif; font-size:12px;';

  panel.innerHTML = ''
    + '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #1e293b; padding-bottom:6px; margin-bottom:8px;">'
    + '  <span style="font-weight:700; color:#fbbf24;">⚡ Thông số Line Neon theo Font</span>'
    + '  <button type="button" id="nl-close-btn" style="background:none; border:none; color:#94a3b8; font-size:15px; cursor:pointer; padding:0 4px;">✕</button>'
    + '</div>'
    + '<div style="display:flex; gap:4px; margin-bottom:10px;">'
    + '  <button type="button" class="nl-preset-btn" data-preset="script" style="flex:1; padding:4px 2px; background:#1e293b; color:#38bdf8; border:1px solid #334155; border-radius:4px; font-size:11px; font-weight:600; cursor:pointer;">Viết tay</button>'
    + '  <button type="button" class="nl-preset-btn" data-preset="bold" style="flex:1; padding:4px 2px; background:#1e293b; color:#4ade80; border:1px solid #334155; border-radius:4px; font-size:11px; font-weight:600; cursor:pointer;">Chữ dày</button>'
    + '  <button type="button" class="nl-preset-btn" data-preset="thin" style="flex:1; padding:4px 2px; background:#1e293b; color:#f472b6; border:1px solid #334155; border-radius:4px; font-size:11px; font-weight:600; cursor:pointer;">Nét mảnh</button>'
    + '</div>'
    + '<div style="margin-bottom:8px;">'
    + '  <div style="display:flex; justify-content:space-between; margin-bottom:2px;"><span>Bán kính hàn nối đứt nét:</span><b id="nl-val-stitch" style="color:#fbbf24;">16</b></div>'
    + '  <input type="range" id="nl-rng-stitch" min="4" max="32" step="1" style="width:100%; accent-color:#fbbf24; cursor:pointer;">'
    + '</div>'
    + '<div style="margin-bottom:8px;">'
    + '  <div style="display:flex; justify-content:space-between; margin-bottom:2px;"><span>Vươn đầu mút ra mí góc:</span><b id="nl-val-extend" style="color:#fbbf24;">5.5</b></div>'
    + '  <input type="range" id="nl-rng-extend" min="0" max="14" step="0.5" style="width:100%; accent-color:#fbbf24; cursor:pointer;">'
    + '</div>'
    + '<div style="margin-bottom:8px;">'
    + '  <div style="display:flex; justify-content:space-between; margin-bottom:2px;"><span>Rút & cắt mẩu dư ngã ba:</span><b id="nl-val-spur" style="color:#fbbf24;">18</b></div>'
    + '  <input type="range" id="nl-rng-spur" min="4" max="36" step="1" style="width:100%; accent-color:#fbbf24; cursor:pointer;">'
    + '</div>'
    + '<div style="margin-bottom:10px;">'
    + '  <div style="display:flex; justify-content:space-between; margin-bottom:2px;"><span>Làm mượt nhuyễn đường cong:</span><b id="nl-val-smooth" style="color:#fbbf24;">8</b></div>'
    + '  <input type="range" id="nl-rng-smooth" min="1" max="20" step="1" style="width:100%; accent-color:#fbbf24; cursor:pointer;">'
    + '</div>'
    + '<div style="display:flex; gap:6px;">'
    + '  <button type="button" id="nl-reset-btn" style="flex:1; padding:6px; background:#1e293b; color:#cbd5e1; border:1px solid #475569; border-radius:4px; font-size:11px; cursor:pointer;">Mặc định</button>'
    + '  <button type="button" id="nl-apply-btn" style="flex:1.6; padding:6px; background:#2563eb; color:#ffffff; border:none; border-radius:4px; font-size:12px; font-weight:700; cursor:pointer;">⚡ Áp dụng tạo line</button>'
    + '</div>';

  document.body.appendChild(panel);

  var rngStitch = document.getElementById('nl-rng-stitch');
  var rngExtend = document.getElementById('nl-rng-extend');
  var rngSpur = document.getElementById('nl-rng-spur');
  var rngSmooth = document.getElementById('nl-rng-smooth');

  var valStitch = document.getElementById('nl-val-stitch');
  var valExtend = document.getElementById('nl-val-extend');
  var valSpur = document.getElementById('nl-val-spur');
  var valSmooth = document.getElementById('nl-val-smooth');

  function highlightActivePreset() {
    var presetColors = {
      script: { bg: '#0284c7', border: '#38bdf8', text: '#ffffff' },
      bold:   { bg: '#15803d', border: '#4ade80', text: '#ffffff' },
      thin:   { bg: '#be185d', border: '#f472b6', text: '#ffffff' }
    };
    var defaultTextColors = { script: '#38bdf8', bold: '#4ade80', thin: '#f472b6' };

    panel.querySelectorAll('.nl-preset-btn').forEach(function(btn) {
      var p = btn.getAttribute('data-preset');
      if (cfg.activePreset === p && presetColors[p]) {
        btn.style.background = presetColors[p].bg;
        btn.style.borderColor = presetColors[p].border;
        btn.style.color = presetColors[p].text;
        btn.style.boxShadow = '0 0 8px ' + presetColors[p].border + '66';
      } else {
        btn.style.background = '#1e293b';
        btn.style.borderColor = '#334155';
        btn.style.color = defaultTextColors[p] || '#cbd5e1';
        btn.style.boxShadow = 'none';
      }
    });
  }

  function syncPanelUI() {
    rngStitch.value = cfg.stitchGap; valStitch.textContent = cfg.stitchGap;
    rngExtend.value = cfg.tipExtend; valExtend.textContent = cfg.tipExtend;
    rngSpur.value = cfg.spurTrim;    valSpur.textContent = cfg.spurTrim;
    rngSmooth.value = cfg.smoothPass; valSmooth.textContent = cfg.smoothPass;
    highlightActivePreset();
  }
  syncPanelUI();

  var lastRunCache = null;

  function findUnderlyingSourceForLine(linePart) {
    if (!linePart || !StudioCore.parts) return null;
    if (linePart._sourcePartRef && StudioCore.parts.indexOf(linePart._sourcePartRef) !== -1) {
      return linePart._sourcePartRef;
    }
    var lcx = linePart.x + linePart.w / 2;
    var lcy = linePart.y + linePart.h / 2;
    var best = null, bestDist = Infinity;
    StudioCore.parts.forEach(function(cand) {
      if (cand === linePart || cand._isCenterlineNeon) return;
      if (!(cand.textData || cand.shapeData || cand.presetShape || cand.bezier)) return;
      var ccx = cand.x + cand.w / 2;
      var ccy = cand.y + cand.h / 2;
      var d = Math.hypot(lcx - ccx, lcy - ccy);
      if (d < Math.max(cand.w, cand.h) * 0.45 && d < bestDist) {
        bestDist = d;
        best = cand;
      }
    });
    return best;
  }

  new Array(
    { el: rngStitch, key: 'stitchGap', lbl: valStitch, isFloat: false },
    { el: rngExtend, key: 'tipExtend', lbl: valExtend, isFloat: true },
    { el: rngSpur,   key: 'spurTrim',  lbl: valSpur,   isFloat: false },
    { el: rngSmooth, key: 'smoothPass',lbl: valSmooth, isFloat: false }
  ).forEach(function(item) {
    item.el.oninput = function() {
      cfg[item.key] = item.isFloat ? parseFloat(this.value) : parseInt(this.value, 10);
      item.lbl.textContent = cfg[item.key];
      cfg.activePreset = 'custom';
      highlightActivePreset();
      saveCfg();
    };
  });

  panel.querySelectorAll('.nl-preset-btn').forEach(function(btn) {
    btn.onclick = function(e) {
      e.stopPropagation();
      var p = this.getAttribute('data-preset');
      if (p === 'script') {
        Object.assign(cfg, { stitchGap: 18, tipExtend: 6.0, spurTrim: 20, smoothPass: 10, activePreset: 'script' });
      } else if (p === 'bold') {
        Object.assign(cfg, { stitchGap: 12, tipExtend: 4.5, spurTrim: 24, smoothPass: 7, activePreset: 'bold' });
      } else if (p === 'thin') {
        Object.assign(cfg, { stitchGap: 20, tipExtend: 6.5, spurTrim: 12, smoothPass: 9, activePreset: 'thin' });
      }
      saveCfg();
      syncPanelUI();
    };
  });

  document.getElementById('nl-reset-btn').onclick = function(e) {
    e.stopPropagation();
    Object.assign(cfg, defaultCfg);
    saveCfg();
    syncPanelUI();
  };
   var btnCloseNlPanel = panel.querySelector('#nl-close-btn');
  if (btnCloseNlPanel) {
    btnCloseNlPanel.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      panel.style.display = 'none';
    };
  }
btnRedoLine.onclick = function(e) {
e.stopPropagation();
this.blur();
var linesToRemove = new Array();
var sourcesToRestore = new Array();
var selLines = StudioCore.parts.filter(function(p) { return p.selected && p._isCenterlineNeon; });
if (selLines.length > 0) {
selLines.forEach(function(lp) {
linesToRemove.push(lp);
var src = findUnderlyingSourceForLine(lp);
if (src && sourcesToRestore.indexOf(src) === -1) sourcesToRestore.push(src);
});
} else if (lastRunCache && Array.isArray(lastRunCache.generated)) {
lastRunCache.generated.forEach(function(lp) {
if (StudioCore.parts.indexOf(lp) !== -1) linesToRemove.push(lp);
});
if (Array.isArray(lastRunCache.sources)) {
lastRunCache.sources.forEach(function(src) {
if (StudioCore.parts.indexOf(src) !== -1 && sourcesToRestore.indexOf(src) === -1) sourcesToRestore.push(src);
});
}
}
linesToRemove.forEach(function(lp) {
var idx = StudioCore.parts.indexOf(lp);
if (idx !== -1) StudioCore.parts.splice(idx, 1);
});
if (sourcesToRestore.length > 0) {
StudioCore.parts.forEach(function(p) { p.selected = false; });
sourcesToRestore.forEach(function(src) { src.selected = true; });
}
lastRunCache = null;
if (typeof updateSelectStatus === 'function') updateSelectStatus();
if (typeof saveHistoryState === 'function') saveHistoryState();
if (typeof renderNeonCanvas === 'function') renderNeonCanvas();
syncNeonLineBar();
panel.style.display = 'block';
};
btnSettings.onclick = function(e) {
e.stopPropagation();
panel.style.display = (panel.style.display === 'none') ? 'block' : 'none';
};
 var btnCloseMeter = document.getElementById('nlm-close-btn');
  if (btnCloseMeter) {
    btnCloseMeter.onclick = function(e) {
      e.stopPropagation();
      panel.style.display = 'none';
      var arrow = document.getElementById('neon-length-arrow');
      if (arrow) arrow.textContent = '[Mở]';
    };
  }
function syncNeonLineBar() {
var hasSel = StudioCore.parts.some(function(p) {
return p.selected && !p.locked && (p.textData || p.shapeData || p.presetShape || p.bezier);
});
nlWrap.style.display = hasSel ? 'inline-flex' : 'none';
var hasSelectedLine = StudioCore.parts.some(function(p) { return p.selected && p._isCenterlineNeon; });
var hasCachedLine = lastRunCache && Array.isArray(lastRunCache.generated) && lastRunCache.generated.some(function(g) { return StudioCore.parts.indexOf(g) !== -1; });
btnRedoLine.style.display = (hasSelectedLine || hasCachedLine) ? 'inline-flex' : 'none';
}
window.addEventListener('mouseup', function() { setTimeout(syncNeonLineBar, 20); }, true);
if (StudioCore.hooks && Array.isArray(StudioCore.hooks.onSelectChange)) {
StudioCore.hooks.onSelectChange.push(syncNeonLineBar);
}
function lockMultiSubPathsToBox(p) {
if (!p || !p.bezier || !Array.isArray(p.bezier.subPaths) || p.bezier.subPaths.length <= 1) return;
var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
var visited = new Set();
p.bezier.subPaths.forEach(function(sp) {
if (!sp || !Array.isArray(sp.nodes)) return;
sp.nodes.forEach(function(n) {
if (!n) return;
if (n.x < minX) minX = n.x; if (n.x > maxX) maxX = n.x;
if (n.y < minY) minY = n.y; if (n.y > maxY) maxY = n.y;
});
});
if (minX === Infinity) return;
var curW = Math.max(1, maxX - minX);
var curH = Math.max(1, maxY - minY);
var targetW = Math.max(1, p.w || curW);
var targetH = Math.max(1, p.h || curH);
if (StudioCore.activeTool === 'node-edit' && window.StudioF10ActivePart === p) {
var ratioDiff = Math.max(Math.abs(targetW / curW - 1), Math.abs(targetH / curH - 1));
if (ratioDiff < 0.03) {
p.x = minX; p.y = minY; p.w = curW; p.h = curH;
return;
}
}
var sx = targetW / curW;
var sy = targetH / curH;
var dx = p.x - minX;
var dy = p.y - minY;
if (Math.abs(sx - 1) > 0.002 || Math.abs(sy - 1) > 0.002 || Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
p.bezier.subPaths.forEach(function(sp) {
if (!sp || !Array.isArray(sp.nodes)) return;
sp.nodes.forEach(function(n) {
if (!n || visited.has(n)) return;
visited.add(n);
n.x = p.x + (n.x - minX) * sx;
n.y = p.y + (n.y - minY) * sy;
n.h1x = p.x + (n.h1x - minX) * sx;
n.h1y = p.y + (n.h1y - minY) * sy;
n.h2x = p.x + (n.h2x - minX) * sx;
n.h2y = p.y + (n.h2y - minY) * sy;
});
});
}
}
StudioCore.hooks.beforeRender.unshift(function(c, canvasEl, forExport) {
StudioCore.parts.forEach(function(p) {
if (p && p.bezier && Array.isArray(p.bezier.subPaths) && p.bezier.subPaths.length > 1) {
lockMultiSubPathsToBox(p);
}
});
});
function lightSmooth(pts, closed, passes) {
var cur = pts.map(function(pt) { return { x: pt.x, y: pt.y }; });
var len = cur.length;
if (len < 3) return cur;
for (var pass = 0; pass < passes; pass++) {
var next = new Array();
for (var i = 0; i < len; i++) {
if (!closed && (i === 0 || i === len - 1)) {
next.push(itemAt(cur, i));
continue;
}
if (!closed && (i === 1 || i === len - 2)) {
var pPrev = itemAt(cur, i - 1), pMid = itemAt(cur, i), pNxt = itemAt(cur, i + 1);
next.push({ x: pPrev.x * 0.25 + pMid.x * 0.5 + pNxt.x * 0.25, y: pPrev.y * 0.25 + pMid.y * 0.5 + pNxt.y * 0.25 });
continue;
}
var p_2 = itemAt(cur, (i - 2 + len) % len);
var p_1 = itemAt(cur, (i - 1 + len) % len);
var p0  = itemAt(cur, i);
var p1  = itemAt(cur, (i + 1) % len);
var p2  = itemAt(cur, (i + 2) % len);
next.push({
x: p_2.x * 0.1 + p_1.x * 0.24 + p0.x * 0.32 + p1.x * 0.24 + p2.x * 0.1,
y: p_2.y * 0.1 + p_1.y * 0.24 + p0.y * 0.32 + p1.y * 0.24 + p2.y * 0.1
});
}
cur = next;
}
return cur;
}
function simpPts(pts, eps) {
if (pts.length <= 2) return pts;
var maxD = 0, idx = 0, f = itemAt(pts, 0), l = itemAt(pts, pts.length - 1);
var dx = l.x - f.x, dy = l.y - f.y, lSq = dx * dx + dy * dy;
for (var i = 1; i < pts.length - 1; i++) {
var pt = itemAt(pts, i);
var t = (lSq === 0) ? 0 : Math.max(0, Math.min(1, ((pt.x - f.x) * dx + (pt.y - f.y) * dy) / lSq));
var dist = Math.hypot(pt.x - (f.x + t * dx), pt.y - (f.y + t * dy));
if (dist > maxD) { maxD = dist; idx = i; }
}
return (maxD > eps) ? simpPts(pts.slice(0, idx + 1), eps).slice(0, -1).concat(simpPts(pts.slice(idx), eps)) : new Array(f, l);
}
function getEndTangent(poly, atEnd) {
var n = poly.length;
if (n < 2) return { x: 0, y: 0 };
var look = Math.min(6, n - 1);
var pTip = atEnd ? itemAt(poly, n - 1) : itemAt(poly, 0);
var pBack = atEnd ? itemAt(poly, n - 1 - look) : itemAt(poly, look);
var vx = pTip.x - pBack.x, vy = pTip.y - pBack.y;
var len = Math.hypot(vx, vy) || 1;
return { x: vx / len, y: vy / len };
}
function polyLength(poly) {
var sum = 0;
for (var i = 1; i < poly.length; i++) {
var p1 = itemAt(poly, i), p0 = itemAt(poly, i - 1);
sum += Math.hypot(p1.x - p0.x, p1.y - p0.y);
}
return sum;
}
function distToSeg(px, py, ax, ay, bx, by) {
var dx = bx - ax, dy = by - ay;
var l2 = dx * dx + dy * dy;
if (l2 === 0) return Math.hypot(px - ax, py - ay);
var t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function minDistToPoly(pt, poly) {
var best = Infinity;
for (var i = 1; i < poly.length; i++) {
var p0 = itemAt(poly, i - 1), p1 = itemAt(poly, i);
var d = distToSeg(pt.x, pt.y, p0.x, p0.y, p1.x, p1.y);
if (d < best) best = d;
}
return best;
}
function getSegIntersection(ax, ay, bx, by, cx, cy, dx, dy) {
var denom = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
if (Math.abs(denom) < 0.0001) return null;
var ua = ((dx - cx) * (ay - cy) - (dy - cy) * (ax - cx)) / denom;
var ub = ((bx - ax) * (ay - cy) - (by - ay) * (ax - cx)) / denom;
if (ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1) {
return { x: ax + ua * (bx - ax), y: ay + ua * (by - ay) };
}
return null;
}
function trimCrossingOvershoots(polys, maxOvershootPx) {
for (var i = 0; i < polys.length; i++) {
var poly = itemAt(polys, i);
if (!poly || poly.length < 4) continue;
var f0 = itemAt(poly, 0), l0 = itemAt(poly, poly.length - 1);
if (poly.length >= 14 && Math.hypot(f0.x - l0.x, f0.y - l0.y) <= 5.5) continue;
var accDistEnd = 0;
for (var k = poly.length - 1; k >= 1; k--) {
var pCur = itemAt(poly, k), pPrev = itemAt(poly, k - 1);
var segLen = Math.hypot(pCur.x - pPrev.x, pCur.y - pPrev.y);
if (accDistEnd + segLen > maxOvershootPx) break;
var hitPt = null;
for (var j = 0; j < polys.length; j++) {
if (i === j) continue;
var other = itemAt(polys, j);
for (var m = 1; m < other.length; m++) {
var o0 = itemAt(other, m - 1), o1 = itemAt(other, m);
var inter = getSegIntersection(pPrev.x, pPrev.y, pCur.x, pCur.y, o0.x, o0.y, o1.x, o1.y);
if (inter) { hitPt = inter; break; }
}
if (hitPt) break;
}
if (hitPt) {
poly.splice(k, poly.length - k, hitPt);
break;
}
accDistEnd += segLen;
}
var accDistStart = 0;
for (var k2 = 0; k2 < poly.length - 1; k2++) {
var pCur2 = itemAt(poly, k2), pNext2 = itemAt(poly, k2 + 1);
var segLen2 = Math.hypot(pNext2.x - pCur2.x, pNext2.y - pCur2.y);
if (accDistStart + segLen2 > maxOvershootPx) break;
var hitPt2 = null;
for (var j2 = 0; j2 < polys.length; j2++) {
if (i === j2) continue;
var other2 = itemAt(polys, j2);
for (var m2 = 1; m2 < other2.length; m2++) {
var o02 = itemAt(other2, m2 - 1), o12 = itemAt(other2, m2);
var inter2 = getSegIntersection(pCur2.x, pCur2.y, pNext2.x, pNext2.y, o02.x, o02.y, o12.x, o12.y);
if (inter2) { hitPt2 = inter2; break; }
}
if (hitPt2) break;
}
if (hitPt2) {
poly.splice(0, k2 + 1, hitPt2);
break;
}
accDistStart += segLen2;
}
}
}
function stitchPolys(polys, maxGap, maskGrid, cw, ch) {
function isMidInside(p1, p2) {
if (!maskGrid) return true;
var steps = Math.max(2, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 2));
for (var s = 1; s < steps; s++) {
var t = s / steps;
var ix = Math.round(p1.x + (p2.x - p1.x) * t);
var iy = Math.round(p1.y + (p2.y - p1.y) * t);
if (ix < 1 || ix >= cw - 1 || iy < 1 || iy >= ch - 1 || maskGrid[iy * cw + ix] === 0) return false;
}
return true;
}
var list = polys.map(function(p) { return p.slice(); });
var merged = true, guard = 0;
while (merged && guard < 250) {
merged = false;
guard++;
for (var i = 0; i < list.length; i++) {
var a = itemAt(list, i);
if (!a || a.length < 2) continue;
var aStart = itemAt(a, 0), aEnd = itemAt(a, a.length - 1);
if (a.length >= 14 && Math.hypot(aStart.x - aEnd.x, aStart.y - aEnd.y) <= 5.5) continue;
var tanAStart = getEndTangent(a, false);
var tanAEnd = getEndTangent(a, true);
var bestJ = -1, bestMode = '', bestScore = Infinity;
for (var j = 0; j < list.length; j++) {
if (i === j) continue;
var b = itemAt(list, j);
if (!b || b.length < 2) continue;
var bStart = itemAt(b, 0), bEnd = itemAt(b, b.length - 1);
if (b.length >= 14 && Math.hypot(bStart.x - bEnd.x, bStart.y - bEnd.y) <= 5.5) continue;
var tanBStart = getEndTangent(b, false);
var tanBEnd = getEndTangent(b, true);
var candidates = new Array(
{ mode: 'ES', p1: aEnd, p2: bStart, t1: tanAEnd, t2: tanBStart },
{ mode: 'EE', p1: aEnd, p2: bEnd, t1: tanAEnd, t2: tanBEnd },
{ mode: 'SE', p1: aStart, p2: bEnd, t1: tanAStart, t2: tanBEnd },
{ mode: 'SS', p1: aStart, p2: bStart, t1: tanAStart, t2: tanBStart }
);
candidates.forEach(function(cand) {
var d = Math.hypot(cand.p1.x - cand.p2.x, cand.p1.y - cand.p2.y);
if (d > maxGap) return;
if (!isMidInside(cand.p1, cand.p2)) return;
var gx = (cand.p2.x - cand.p1.x) / Math.max(0.1, d);
var gy = (cand.p2.y - cand.p1.y) / Math.max(0.1, d);
var align1 = cand.t1.x * gx + cand.t1.y * gy;
var align2 = (-cand.t2.x) * gx + (-cand.t2.y) * gy;
if (d <= 16 || (align1 > -0.1 && align2 > -0.1 && (align1 + align2) > 0.25)) {
var score = d * (2.2 - (align1 + align2) * 0.5);
if (score < bestScore) {
bestScore = score;
bestJ = j;
bestMode = cand.mode;
}
}
});
}
if (bestJ !== -1) {
var targetB = itemAt(list, bestJ);
var joined;
if (bestMode === 'ES') joined = a.concat(targetB);
else if (bestMode === 'EE') joined = a.concat(targetB.slice().reverse());
else if (bestMode === 'SE') joined = targetB.concat(a);
else joined = targetB.slice().reverse().concat(a);
list[i] = joined;
list.splice(bestJ, 1);
merged = true;
break;
}
}
}
return list;
}
function cleanAndDeduplicatePolys(polys, scale) {
    var sorted = polys.slice().sort(function(a, b) { return polyLength(b) - polyLength(a); });
    var kept = new Array();
    var overlapTol = Math.max(2.6, scale * 0.95);

    sorted.forEach(function(poly) {
      if (!poly || poly.length < 2) return;
      var len = polyLength(poly);

      // Nếu nằm sát một nét chính dài hơn (trong bán kính 18px) mà độ dài ngắn -> xóa sạch để không sinh cục rối trên thân chữ
      var nearMainStroke = kept.some(function(kp) {
        return polyLength(kp) > len * 2.0 && poly.some(function(pt) { return minDistToPoly(pt, kp) < 18; });
      });
      if (nearMainStroke && len < Math.max(26, scale * 8.5)) return;

      var trimStart = 0;
      while (trimStart < poly.length - 2) {
        var pt = itemAt(poly, trimStart);
        var hitOther = kept.some(function(kp) { return minDistToPoly(pt, kp) < overlapTol; });
        if (hitOther) trimStart++;
        else break;
      }
      if (trimStart > 0) trimStart = Math.max(0, trimStart - 1);

      var trimEnd = poly.length - 1;
      while (trimEnd > trimStart + 1) {
        var pt2 = itemAt(poly, trimEnd);
        var hitOther2 = kept.some(function(kp) { return minDistToPoly(pt2, kp) < overlapTol; });
        if (hitOther2) trimEnd--;
        else break;
      }
      if (trimEnd < poly.length - 1) trimEnd = Math.min(poly.length - 1, trimEnd + 1);

      var trimmed = poly.slice(trimStart, trimEnd + 1);
      if (trimmed.length < 2) return;

      var overlapCount = 0;
      for (var i = 0; i < trimmed.length; i++) {
        var curP = itemAt(trimmed, i);
        if (kept.some(function(kp) { return minDistToPoly(curP, kp) < overlapTol; })) {
          overlapCount++;
        }
      }
      if (overlapCount / trimmed.length >= 0.7) return;

      kept.push(trimmed);
    });

    return kept;
  }
function extendTipsSafely(polys, maskGrid, cw, ch, maxExtendPx, snapRadiusPx) {
function isInsideMask(x, y) {
var ix = Math.round(x), iy = Math.round(y);
if (ix < 1 || ix >= cw - 1 || iy < 1 || iy >= ch - 1) return false;
return maskGrid[iy * cw + ix] === 1;
}
for (var i = 0; i < polys.length; i++) {
var poly = itemAt(polys, i);
if (!poly || poly.length < 4) continue;
var f0 = itemAt(poly, 0), l0 = itemAt(poly, poly.length - 1);
if (poly.length >= 14 && Math.hypot(f0.x - l0.x, f0.y - l0.y) <= 5.5) continue;
new Array(false, true).forEach(function(atEnd) {
var tip = atEnd ? itemAt(poly, poly.length - 1) : itemAt(poly, 0);
var tan = getEndTangent(poly, atEnd);
if (Math.hypot(tan.x, tan.y) < 0.1) return;
var alreadyAtJunction = false;
for (var j = 0; j < polys.length; j++) {
if (i === j) continue;
if (minDistToPoly(tip, itemAt(polys, j)) <= 3.5) {
alreadyAtJunction = true;
break;
}
}
if (alreadyAtJunction) return;
var snapPt = null, bestSnap = snapRadiusPx;
for (var j2 = 0; j2 < polys.length; j2++) {
if (i === j2) continue;
var other = itemAt(polys, j2);
for (var k = 0; k < other.length; k++) {
var op = itemAt(other, k);
var d = Math.hypot(op.x - tip.x, op.y - tip.y);
if (d < bestSnap && d > 0.5) {
var gx = (op.x - tip.x) / d, gy = (op.y - tip.y) / d;
if ((tan.x * gx + tan.y * gy) > 0.3 && isInsideMask((tip.x + op.x) / 2, (tip.y + op.y) / 2)) {
bestSnap = d;
snapPt = { x: op.x, y: op.y };
}
}
}
}
if (snapPt) {
if (atEnd) poly.push(snapPt);
else poly.unshift(snapPt);
return;
}
var lastValid = null;
for (var step = 1; step <= maxExtendPx; step++) {
var nx = tip.x + tan.x * step;
var ny = tip.y + tan.y * step;
if (isInsideMask(nx + tan.x * 2.0, ny + tan.y * 2.0)) {
lastValid = { x: nx, y: ny };
} else {
break;
}
}
if (lastValid) {
if (atEnd) poly.push(lastValid);
else poly.unshift(lastValid);
}
});
}
}
 function extractCenterlineBezier(part) {
    // Chuẩn hóa độ phân giải xử lý theo chiều cao chữ (~220px) để kết quả luôn đồng nhất 100% ở mọi kích thước
    var normH = 220;
    var scale = Math.min(6.0, Math.max(1.2, normH / Math.max(part.h, 1)));
    if (part.w * scale > 1400) scale = 1400 / Math.max(part.w, 1);
    var pad = 20;
    var cw = Math.max(36, Math.ceil(part.w * scale) + pad * 2);
    var ch = Math.max(36, Math.ceil(part.h * scale) + pad * 2);
var offCv = document.createElement('canvas'); offCv.width = cw; offCv.height = ch;
var ctx = offCv.getContext('2d');
ctx.fillStyle = '#ffffff';
ctx.strokeStyle = '#ffffff';
ctx.lineWidth = 2.0;
ctx.lineJoin = 'round';
ctx.lineCap = 'round';
if (part.textData) {
var td = part.textData, vfs = Math.max(12, part.h * (td.fontRatio || 0.72));
ctx.save(); ctx.scale(scale, scale);
ctx.font = 'normal ' + vfs + 'px ' + td.fontFamily;
ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
var spPx = (td.letterSpacing || 0) * (vfs / 100);
var baseW = Math.max(1, ctx.measureText(td.text).width + spPx * Math.max(0, td.text.length - 1));
var sx = (part.w / (td.widthRatio || 1.05)) / baseW;
ctx.translate((pad / scale) + part.w / 2 + (td.shiftXRatio || 0) * part.w, (pad / scale) + part.h / 2 + (td.shiftYRatio || 0) * part.h);
ctx.scale(sx, 1);
if (!spPx || Math.abs(spPx) < 0.2 || td.text.length <= 1) {
ctx.fillText(td.text, 0, 0);
ctx.strokeText(td.text, 0, 0);
} else {
var curX = -baseW / 2; ctx.textAlign = 'left';
td.text.split('').forEach(function(ch) {
ctx.fillText(ch, curX, 0);
ctx.strokeText(ch, curX, 0);
curX += ctx.measureText(ch).width + spPx;
});
}
ctx.restore();
} else if (part.bezier) {
var list = (part.bezier.subPaths && part.bezier.subPaths.length > 0) ? part.bezier.subPaths : new Array({ nodes: part.bezier.nodes, closed: part.bezier.closed });
ctx.save(); ctx.beginPath();
list.forEach(function(sp) {
if (!sp.nodes || sp.nodes.length < 2) return;
var f = itemAt(sp.nodes, 0);
ctx.moveTo((f.x - part.x) * scale + pad, (f.y - part.y) * scale + pad);
for (var i = 0; i < sp.nodes.length - 1; i++) {
var n1 = itemAt(sp.nodes, i), n2 = itemAt(sp.nodes, i + 1);
ctx.bezierCurveTo((n1.h2x - part.x) * scale + pad, (n1.h2y - part.y) * scale + pad, (n2.h1x - part.x) * scale + pad, (n2.h1y - part.y) * scale + pad, (n2.x - part.x) * scale + pad, (n2.y - part.y) * scale + pad);
}
if (sp.closed) ctx.closePath();
});
ctx.fill('evenodd'); ctx.restore();
} else if (part.shapeData) {
ctx.beginPath();
if (part.shapeData.kind === 'circle' || part.shapeData.kind === 'ellipse') {
ctx.ellipse(cw / 2, ch / 2, (part.w * scale) / 2, (part.h * scale) / 2, 0, 0, Math.PI * 2);
} else {
ctx.rect(pad, pad, part.w * scale, part.h * scale);
}
ctx.fill();
} else return null;
var blurCv = document.createElement('canvas'); blurCv.width = cw; blurCv.height = ch;
var bCtx = blurCv.getContext('2d');
bCtx.filter = 'blur(0.55px)';
bCtx.drawImage(offCv, 0, 0);
var img = bCtx.getImageData(0, 0, cw, ch).data, grid = new Uint8Array(cw * ch), origMask = new Uint8Array(cw * ch);
for (var idx = 0; idx < cw * ch; idx++) {
var val = (img[idx * 4 + 3] > 85) ? 1 : 0;
grid[idx] = val;
origMask[idx] = val;
}
var changed = true, iter = 0;
while (changed && iter < 160) {
changed = false; iter++;
for (var step = 0; step < 2; step++) {
var toClear = new Array();
for (var y = 1; y < ch - 1; y++) {
for (var x = 1; x < cw - 1; x++) {
var p = y * cw + x; if (grid[p] === 0) continue;
var p2 = grid[(y - 1) * cw + x], p3 = grid[(y - 1) * cw + (x + 1)], p4 = grid[y * cw + (x + 1)];
var p5 = grid[(y + 1) * cw + (x + 1)], p6 = grid[(y + 1) * cw + x], p7 = grid[(y + 1) * cw + (x - 1)];
var p8 = grid[y * cw + (x - 1)], p9 = grid[(y - 1) * cw + (x - 1)];
var B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9; if (B < 2 || B > 6) continue;
var A = (p2 === 0 && p3 === 1 ? 1 : 0) + (p3 === 0 && p4 === 1 ? 1 : 0) + (p4 === 0 && p5 === 1 ? 1 : 0) + (p5 === 0 && p6 === 1 ? 1 : 0) +
(p6 === 0 && p7 === 1 ? 1 : 0) + (p7 === 0 && p8 === 1 ? 1 : 0) + (p8 === 0 && p9 === 1 ? 1 : 0) + (p9 === 0 && p2 === 1 ? 1 : 0);
if (A !== 1) continue;
if (step === 0 ? (p2 * p4 * p6 !== 0 || p4 * p6 * p8 !== 0) : (p2 * p4 * p8 !== 0 || p2 * p6 * p8 !== 0)) continue;
toClear.push(p);
}
}
if (toClear.length > 0) { changed = true; toClear.forEach(function(i) { grid[i] = 0; }); }
}
}
var dirs = new Array({ dx: 1, dy: 0 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 }, { dx: 0, dy: -1 }, { dx: 1, dy: 1 }, { dx: -1, dy: 1 }, { dx: -1, dy: -1 }, { dx: 1, dy: -1 });
function countNb(x, y) {
var c = 0;
for (var d = 0; d < 8; d++) {
var dir = itemAt(dirs, d), nx = x + dir.dx, ny = y + dir.dy;
if (nx >= 0 && nx < cw && ny >= 0 && ny < ch && grid[ny * cw + nx] === 1) c++;
}
return c;
}
var maxSpurLen = Math.max(6, Math.round(cfg.spurTrim * (scale / 2.8)));
for (var passSpur = 0; passSpur < 3; passSpur++) {
for (var py = 1; py < ch - 1; py++) {
for (var px = 1; px < cw - 1; px++) {
if (grid[py * cw + px] === 1 && countNb(px, py) === 1) {
var branch = new Array({ x: px, y: py }), curX = px, curY = py, prevX = -1, prevY = -1, hitJunction = false;
var spurGuard = 0;
while (branch.length <= maxSpurLen && spurGuard < 50) {
spurGuard++;
var nextPts = new Array();
for (var d = 0; d < 8; d++) {
var dir = itemAt(dirs, d), nx = curX + dir.dx, ny = curY + dir.dy;
if (nx >= 0 && nx < cw && ny >= 0 && ny < ch && grid[ny * cw + nx] === 1 && (nx !== prevX || ny !== prevY)) nextPts.push({ x: nx, y: ny });
}
if (nextPts.length === 0) break;
if (nextPts.length >= 2) { hitJunction = true; break; }
prevX = curX; prevY = curY;
var nxt = itemAt(nextPts, 0); curX = nxt.x; curY = nxt.y; branch.push({ x: curX, y: curY });
}
if (hitJunction && branch.length >= 2 && branch.length <= maxSpurLen) {
for (var bi = 0; bi < branch.length - 1; bi++) { var bp = itemAt(branch, bi); grid[bp.y * cw + bp.x] = 0; }
}
}
}
}
}
var visited = new Uint8Array(cw * ch), rawPolys = new Array();
function trace(sx, sy) {
var line = new Array(), cx = sx, cy = sy, pdx = 0, pdy = 0, traceGuard = 0;
while (traceGuard < cw * ch) {
traceGuard++;
visited[cy * cw + cx] = 1; line.push({ x: cx, y: cy });
var best = null, bScore = -999;
for (var d = 0; d < 8; d++) {
var dir = itemAt(dirs, d), nx = cx + dir.dx, ny = cy + dir.dy;
if (nx >= 0 && nx < cw && ny >= 0 && ny < ch && grid[ny * cw + nx] === 1 && visited[ny * cw + nx] === 0) {
var sc = (pdx === 0 && pdy === 0) ? 1 : (dir.dx * pdx + dir.dy * pdy);
if (sc > bScore) { bScore = sc; best = { x: nx, y: ny, dx: dir.dx, dy: dir.dy }; }
}
}
if (!best) break;
pdx = best.dx; pdy = best.dy; cx = best.x; cy = best.y;
}
if (line.length >= 1) rawPolys.push(line);
}
for (var y1 = 1; y1 < ch - 1; y1++) for (var x1 = 1; x1 < cw - 1; x1++) if (grid[y1 * cw + x1] === 1 && visited[y1 * cw + x1] === 0 && countNb(x1, y1) === 1) trace(x1, y1);
for (var y2 = 1; y2 < ch - 1; y2++) for (var x2 = 1; x2 < cw - 1; x2++) if (grid[y2 * cw + x2] === 1 && visited[y2 * cw + x2] === 0) trace(x2, y2);
if (rawPolys.length === 0) return null;
// Nếu là chấm tròn chữ i quá nhỏ (chỉ còn 1-3 pixel), mở rộng nhẹ thành vòng tròn tim nhỏ
rawPolys = rawPolys.map(function(poly) {
  if (poly.length <= 5) {
    var sumX = 0, sumY = 0;
    poly.forEach(function(pt) { sumX += pt.x; sumY += pt.y; });
    var cx = sumX / poly.length, cy = sumY / poly.length;

    var isRealDot = !rawPolys.some(function(other) {
      if (other === poly || other.length <= 5) return false;
      return other.some(function(op) { return Math.hypot(op.x - cx, op.y - cy) < 22; });
    });
    if (!isRealDot) return poly;

    var maxR = 1;
    while (maxR < 40) {
      var ix = Math.round(cx + maxR), iy = Math.round(cy);
      if (ix >= cw - 1 || origMask[iy * cw + ix] === 0) break;
      maxR++;
    }
    var rDot = Math.max(5.5, maxR * 0.72);
    var dotCircle = new Array();
    for (var a = 0; a <= 16; a++) {
      var rad = (a / 16) * Math.PI * 2;
      dotCircle.push({ x: cx + Math.cos(rad) * rDot, y: cy + Math.sin(rad) * rDot });
    }
    dotCircle._isRealDot = true;
    return dotCircle;
  }
  return poly;
});
var maxGap = Math.max(12, Math.round(scale * cfg.stitchGap));
var stitchedPolys = stitchPolys(rawPolys, maxGap, origMask, cw, ch);
var cleanPolys = cleanAndDeduplicatePolys(stitchedPolys, scale);
cleanPolys = stitchPolys(cleanPolys, maxGap, origMask, cw, ch);
var maxExt = Math.round(scale * cfg.tipExtend);
var snapRad = Math.max(12, Math.round(scale * (cfg.tipExtend + 0.5)));
extendTipsSafely(cleanPolys, origMask, cw, ch, maxExt, snapRad);
trimCrossingOvershoots(cleanPolys, Math.max(8, Math.round(cfg.spurTrim * 0.9)));
var simplifyEps = 2.4 + (cfg.smoothPass * 0.25);
var subPaths = new Array(), minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
cleanPolys.forEach(function(poly) {
if (!poly || poly.length < 3) return;
var f0 = itemAt(poly, 0), l0 = itemAt(poly, poly.length - 1);
var closed = (poly.length >= 10 && Math.hypot(f0.x - l0.x, f0.y - l0.y) <= Math.max(6.5, scale * 2.5));
if (closed) {
f0.x = (f0.x + l0.x) / 2;
f0.y = (f0.y + l0.y) / 2;
poly.pop();
}
var isDot = Boolean(poly._isRealDot);
      var smoothed = isDot ? poly : lightSmooth(poly, closed, Math.max(1, cfg.smoothPass));
      var sp = isDot ? poly.filter(function(_, idx) { return idx % 2 === 0; }) : simpPts(smoothed, simplifyEps);
if (sp.length < 2) return;
var wPts = sp.map(function(pt) {
return { x: part.x + (pt.x - pad) / scale, y: part.y + (pt.y - pad) / scale };
});
var nodes = wPts.map(function(cur, idx) {
if (cur.x < minX) minX = cur.x; if (cur.x > maxX) maxX = cur.x;
if (cur.y < minY) minY = cur.y; if (cur.y > maxY) maxY = cur.y;
var prev = (idx > 0) ? itemAt(wPts, idx - 1) : (closed ? itemAt(wPts, wPts.length - 1) : cur);
var next = (idx < wPts.length - 1) ? itemAt(wPts, idx + 1) : (closed ? itemAt(wPts, 0) : cur);
if (!closed && idx === 0) {
return { x: cur.x, y: cur.y, h1x: cur.x, h1y: cur.y, h2x: cur.x + (next.x - cur.x) * 0.25, h2y: cur.y + (next.y - cur.y) * 0.25, nodeMode: 'cusp' };
}
if (!closed && idx === wPts.length - 1) {
return { x: cur.x, y: cur.y, h1x: cur.x + (prev.x - cur.x) * 0.25, h1y: cur.y + (prev.y - cur.y) * 0.25, h2x: cur.x, h2y: cur.y, nodeMode: 'cusp' };
}
var v1x = prev.x - cur.x, v1y = prev.y - cur.y;
var v2x = next.x - cur.x, v2y = next.y - cur.y;
var d1 = Math.hypot(v1x, v1y) || 1;
var d2 = Math.hypot(v2x, v2y) || 1;
var cosAng = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (d1 * d2)));
var angleDeg = Math.acos(cosAng) * (180 / Math.PI);
if (angleDeg < 125) {
return {
x: cur.x, y: cur.y,
h1x: cur.x + (v1x / d1) * Math.min(7, d1 * 0.25),
h1y: cur.y + (v1y / d1) * Math.min(7, d1 * 0.25),
h2x: cur.x + (v2x / d2) * Math.min(7, d2 * 0.25),
h2y: cur.y + (v2y / d2) * Math.min(7, d2 * 0.25),
nodeMode: 'cusp'
};
}
var vx = next.x - prev.x, vy = next.y - prev.y;
var vLen = Math.hypot(vx, vy) || 1;
var ux = vx / vLen, uy = vy / vLen;
var h1Len = Math.min(d1 * 0.42, vLen * 0.28);
var h2Len = Math.min(d2 * 0.42, vLen * 0.28);
return {
x: cur.x, y: cur.y,
h1x: cur.x - ux * h1Len, h1y: cur.y - uy * h1Len,
h2x: cur.x + ux * h2Len, h2y: cur.y + uy * h2Len,
nodeMode: 'smooth'
};
});
subPaths.push({ nodes: nodes, closed: closed });
});
if (subPaths.length === 0) return null;
var emptyC = document.createElement('canvas'); emptyC.width = 1; emptyC.height = 1;
var firstSub = itemAt(subPaths, 0);
return {
x: Math.round(minX * 10) / 10, y: Math.round(minY * 10) / 10,
w: Math.max(4, Math.round((maxX - minX) * 10) / 10), h: Math.max(4, Math.round((maxY - minY) * 10) / 10),
canvas: emptyC, color: '#ff1e42', strokeColor: '#ff1e42', fillColor: 'transparent',
strokeMm: Math.max(0.8, window.StudioDefaultStrokeMm || 0.8), selected: true, type: 'neon',
bezier: {
nodes: (subPaths.length > 1) ? new Array() : (firstSub ? firstSub.nodes : new Array()),
subPaths: subPaths,
closed: firstSub ? Boolean(firstSub.closed) : false,
width: 4
}
};
}
function runCreateNeonLine() {
var targets = StudioCore.parts.filter(function(p) { return p.selected && !p.locked && !p._isCenterlineNeon; });
if (targets.length === 0) return;
var origHtml = btnNeonLine.innerHTML;
btnNeonLine.innerHTML = '⏳ Đang tạo...';
setTimeout(function() {
try {
var created = new Array();
targets.forEach(function(p) {
var lp = extractCenterlineBezier(p);
if (lp) {
p.selected = false;
lp._sourcePartRef = p;
lp._isCenterlineNeon = true;
StudioCore.parts.push(lp);
created.push(lp);
}
});
if (created.length > 0) {
lastRunCache = { sources: targets, generated: created };
panel.style.display = 'none';
if (typeof updateSelectStatus === 'function') updateSelectStatus();
if (typeof saveHistoryState === 'function') saveHistoryState();
if (typeof renderNeonCanvas === 'function') renderNeonCanvas();
syncNeonLineBar();
}
} finally {
btnNeonLine.innerHTML = origHtml;
}
}, 15);
}
btnNeonLine.onclick = function(e) {
e.stopPropagation();
this.blur();
runCreateNeonLine();
};
document.getElementById('nl-apply-btn').onclick = function(e) {
e.stopPropagation();
this.blur();
runCreateNeonLine();
};
})();
 // PLUGIN 3: LÀM MƯỢT & TỐI ƯU NODE LINE ĐỘC LẬP (GIỮ SÁNG CHẾ ĐỘ + LƯU CẤU HÌNH TỪNG CHẾ ĐỘ) 
(function() {
  if (!window.StudioCore) return;
  var topSlot = document.getElementById('top-plugin-slot');
  if (!topSlot) return;

  var oldWrap = document.getElementById('corel-smooth-line-wrap');
  if (oldWrap) oldWrap.remove();
  var oldPanel = document.getElementById('corel-smooth-line-panel');
  if (oldPanel) oldPanel.remove();

  // Cấu hình chuẩn mặc định cho 3 chế độ (có thể tự chỉnh và bấm Lưu để ghi nhớ lâu dài)
  var defaultPresets = {
    light: { simplify: 1.4, smoothPass: 3, tension: 0.36, cornerDeg: 115 },
    silky: { simplify: 2.2, smoothPass: 6, tension: 0.42, cornerDeg: 95 },
    sharp: { simplify: 1.6, smoothPass: 4, tension: 0.35, cornerDeg: 135 }
  };

  var savedPresets = JSON.parse(JSON.stringify(defaultPresets));
  var activeMode = 'silky';

  try {
    var rawSaved = JSON.parse(localStorage.getItem('leddecor_smoothline_presets_v1'));
    if (rawSaved && typeof rawSaved === 'object') {
      if (rawSaved.presets) Object.assign(savedPresets, rawSaved.presets);
      if (rawSaved.activeMode && savedPresets[rawSaved.activeMode]) activeMode = rawSaved.activeMode;
    }
  } catch (e) {}

  var smCfg = Object.assign({ activeMode: activeMode }, savedPresets[activeMode]);

  function persistSmoothPresets() {
    try {
      localStorage.setItem('leddecor_smoothline_presets_v1', JSON.stringify({
        activeMode: smCfg.activeMode,
        presets: savedPresets
      }));
    } catch (e) {}
  }

  function itemAt(arr, idx) {
    if (!arr || idx < 0 || idx >= arr.length) return null;
    return arr.slice(idx, idx + 1).pop();
  }

  var smWrap = document.createElement('div');
  smWrap.id = 'corel-smooth-line-wrap';
  smWrap.style.cssText = 'display:none; align-items:center; margin-left:4px; flex-shrink:0;';

  var btnOpenSmooth = document.createElement('button');
  btnOpenSmooth.type = 'button';
  btnOpenSmooth.className = 'btn-studio';
  btnOpenSmooth.title = 'Làm mượt nhuyễn đường cong & giữ góc nhọn sắc nét';
  btnOpenSmooth.innerHTML = '<span style="color:#38bdf8; font-weight:bold;">✨</span> <span style="margin-left:3px;">Làm mượt Line</span>';
  btnOpenSmooth.style.cssText = 'display:inline-flex; align-items:center; padding:3px 8px; background:#0f172a; color:#38bdf8; border:1px solid #38bdf8; border-radius:4px; font-size:12px; font-weight:600; cursor:pointer; white-space:nowrap;';
  btnOpenSmooth.onmouseover = function() { this.style.background = '#1e3a8a'; };
  btnOpenSmooth.onmouseout = function() { this.style.background = '#0f172a'; };

  smWrap.appendChild(btnOpenSmooth);
  topSlot.appendChild(smWrap);

  var smPanel = document.createElement('div');
  smPanel.id = 'corel-smooth-line-panel';
  smPanel.style.cssText = 'display:none; position:fixed; bottom:56px; right:14px; width:290px; background:#0f172a; color:#f1f5f9; border:1px solid #38bdf8; border-radius:8px; padding:12px; box-shadow:0 12px 30px rgba(0,0,0,0.85); z-index:999999; font-family:sans-serif; font-size:12px;';

  smPanel.innerHTML = ''
    + '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #1e293b; padding-bottom:6px; margin-bottom:8px;">'
    + '  <span style="font-weight:700; color:#38bdf8;">✨ Làm mượt & Tối ưu Line</span>'
    + '  <button type="button" id="sm-close-btn" style="background:none; border:none; color:#94a3b8; font-size:15px; cursor:pointer; padding:0 4px;">✕</button>'
    + '</div>'
    + '<div style="display:flex; gap:4px; margin-bottom:10px;">'
    + '  <button type="button" class="sm-preset-btn" data-mode="light" style="flex:1; padding:4px 2px; background:#1e293b; color:#38bdf8; border:1px solid #334155; border-radius:4px; font-size:11px; font-weight:600; cursor:pointer;">Mượt nhẹ</button>'
    + '  <button type="button" class="sm-preset-btn" data-mode="silky" style="flex:1; padding:4px 2px; background:#1e293b; color:#4ade80; border:1px solid #334155; border-radius:4px; font-size:11px; font-weight:600; cursor:pointer;">Nhuyễn CNC</button>'
    + '  <button type="button" class="sm-preset-btn" data-mode="sharp" style="flex:1; padding:4px 2px; background:#1e293b; color:#fbbf24; border:1px solid #334155; border-radius:4px; font-size:11px; font-weight:600; cursor:pointer;">Giữ góc sắc</button>'
    + '</div>'
    + '<div style="margin-bottom:8px;">'
    + '  <div style="display:flex; justify-content:space-between; margin-bottom:2px;"><span>Lọc bớt điểm thừa (Simplify):</span><b id="sm-val-simp" style="color:#38bdf8;">2.2</b></div>'
    + '  <input type="range" id="sm-rng-simp" min="0.4" max="8.0" step="0.2" style="width:100%; accent-color:#38bdf8; cursor:pointer;">'
    + '</div>'
    + '<div style="margin-bottom:8px;">'
    + '  <div style="display:flex; justify-content:space-between; margin-bottom:2px;"><span>Nắn trơn sóng gợn (Smooth):</span><b id="sm-val-pass" style="color:#38bdf8;">6</b></div>'
    + '  <input type="range" id="sm-rng-pass" min="0" max="15" step="1" style="width:100%; accent-color:#38bdf8; cursor:pointer;">'
    + '</div>'
    + '<div style="margin-bottom:8px;">'
    + '  <div style="display:flex; justify-content:space-between; margin-bottom:2px;"><span>Độ căng cung tròn (Tension):</span><b id="sm-val-tens" style="color:#38bdf8;">0.42</b></div>'
    + '  <input type="range" id="sm-rng-tens" min="0.10" max="0.55" step="0.02" style="width:100%; accent-color:#38bdf8; cursor:pointer;">'
    + '</div>'
    + '<div style="margin-bottom:10px;">'
    + '  <div style="display:flex; justify-content:space-between; margin-bottom:2px;"><span>Ngưỡng giữ góc nhọn:</span><b id="sm-val-corn" style="color:#38bdf8;">95 độ</b></div>'
    + '  <input type="range" id="sm-rng-corn" min="60" max="155" step="5" style="width:100%; accent-color:#38bdf8; cursor:pointer;">'
    + '</div>'
    + '<div style="display:flex; gap:5px;">'
    + '  <button type="button" id="sm-undo-btn" style="flex:0.95; padding:6px 4px; background:#1e293b; color:#f87171; border:1px solid #475569; border-radius:4px; font-size:11px; font-weight:600; cursor:pointer;" title="Khôi phục lại đường nét trước khi làm mượt">↺ Hoàn tác</button>'
    + '  <button type="button" id="sm-save-btn" style="flex:1.05; padding:6px 4px; background:#1e293b; color:#fbbf24; border:1px solid #fbbf24; border-radius:4px; font-size:11px; font-weight:600; cursor:pointer;" title="Lưu thông số hiện tại vào chế độ đang chọn">💾 Lưu cấu hình</button>'
    + '  <button type="button" id="sm-apply-btn" style="flex:1.4; padding:6px 6px; background:#0284c7; color:#ffffff; border:none; border-radius:4px; font-size:11px; font-weight:700; cursor:pointer;">✨ Áp dụng</button>'
    + '</div>';

  document.body.appendChild(smPanel);

  var rngSimp = document.getElementById('sm-rng-simp');
  var rngPass = document.getElementById('sm-rng-pass');
  var rngTens = document.getElementById('sm-rng-tens');
  var rngCorn = document.getElementById('sm-rng-corn');

  var valSimp = document.getElementById('sm-val-simp');
  var valPass = document.getElementById('sm-val-pass');
  var valTens = document.getElementById('sm-val-tens');
  var valCorn = document.getElementById('sm-val-corn');

  function highlightSmMode() {
    var modeColors = {
      light: { bg: '#0284c7', border: '#38bdf8', text: '#ffffff' },
      silky: { bg: '#15803d', border: '#4ade80', text: '#ffffff' },
      sharp: { bg: '#b45309', border: '#fbbf24', text: '#ffffff' }
    };
    var baseTxt = { light: '#38bdf8', silky: '#4ade80', sharp: '#fbbf24' };
    smPanel.querySelectorAll('.sm-preset-btn').forEach(function(btn) {
      var m = btn.getAttribute('data-mode');
      if (smCfg.activeMode === m && modeColors[m]) {
        btn.style.background = modeColors[m].bg;
        btn.style.borderColor = modeColors[m].border;
        btn.style.color = modeColors[m].text;
        btn.style.boxShadow = '0 0 8px ' + modeColors[m].border + '66';
      } else {
        btn.style.background = '#1e293b';
        btn.style.borderColor = '#334155';
        btn.style.color = baseTxt[m] || '#cbd5e1';
        btn.style.boxShadow = 'none';
      }
    });
  }

  function syncSmUI() {
    rngSimp.value = smCfg.simplify;   valSimp.textContent = smCfg.simplify;
    rngPass.value = smCfg.smoothPass; valPass.textContent = smCfg.smoothPass;
    rngTens.value = smCfg.tension;    valTens.textContent = smCfg.tension;
    rngCorn.value = smCfg.cornerDeg;  valCorn.textContent = smCfg.cornerDeg + ' độ';
    highlightSmMode();
  }
  syncSmUI();

  // Kéo thanh trượt vẫn GIỮ NGUYÊN màu sáng của chế độ đang chọn để bạn biết đang chỉnh trên nền nào
  new Array(
    { el: rngSimp, key: 'simplify',   lbl: valSimp, suffix: '',     isFloat: true },
    { el: rngPass, key: 'smoothPass', lbl: valPass, suffix: '',     isFloat: false },
    { el: rngTens, key: 'tension',    lbl: valTens, suffix: '',     isFloat: true },
    { el: rngCorn, key: 'cornerDeg',  lbl: valCorn, suffix: ' độ',  isFloat: false }
  ).forEach(function(item) {
    item.el.oninput = function() {
      smCfg[item.key] = item.isFloat ? parseFloat(this.value) : parseInt(this.value, 10);
      item.lbl.textContent = smCfg[item.key] + item.suffix;
    };
  });

  smPanel.querySelectorAll('.sm-preset-btn').forEach(function(btn) {
    btn.onclick = function(e) {
      e.stopPropagation();
      var m = this.getAttribute('data-mode');
      if (savedPresets[m]) {
        smCfg.activeMode = m;
        Object.assign(smCfg, savedPresets[m]);
        persistSmoothPresets();
        syncSmUI();
      }
    };
  });

  // Nút [💾 Lưu cấu hình]: Ghi đè thông số hiện tại vào đúng chế độ đang sáng màu & lưu vĩnh viễn
  var btnSaveSm = document.getElementById('sm-save-btn');
  btnSaveSm.onclick = function(e) {
    e.stopPropagation();
    var m = smCfg.activeMode || 'silky';
    savedPresets[m] = {
      simplify: smCfg.simplify,
      smoothPass: smCfg.smoothPass,
      tension: smCfg.tension,
      cornerDeg: smCfg.cornerDeg
    };
    persistSmoothPresets();
var origTxt = btnSaveSm.innerHTML;
btnSaveSm.innerHTML = '✔ Đã lưu!';
btnSaveSm.style.background = '#15803d';
btnSaveSm.style.color = '#ffffff';
setTimeout(function() {
btnSaveSm.innerHTML = origTxt;
btnSaveSm.style.background = '#1e293b';
btnSaveSm.style.color = '#fbbf24';
}, 1100);
};
function sampleBezierWithCorners(nodes, closed, cornerDeg) {
var pts = new Array();
if (!nodes || nodes.length < 2) return pts;
var nLen = nodes.length;
var segCount = closed ? nLen : (nLen - 1);
var isCornerNode = nodes.map(function(cur, idx) {
if (!closed && (idx === 0 || idx === nLen - 1)) return true;
var prev = itemAt(nodes, (idx - 1 + nLen) % nLen);
var next = itemAt(nodes, (idx + 1) % nLen);
var v1x = prev.x - cur.x, v1y = prev.y - cur.y;
var v2x = next.x - cur.x, v2y = next.y - cur.y;
var d1 = Math.hypot(v1x, v1y) || 1;
var d2 = Math.hypot(v2x, v2y) || 1;
var cosA = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (d1 * d2)));
var deg = Math.acos(cosA) * (180 / Math.PI);
return (cur.nodeMode === 'cusp' && deg < cornerDeg) || (deg < cornerDeg - 8);
});
for (var i = 0; i < segCount; i++) {
var n1 = itemAt(nodes, i);
var n2 = itemAt(nodes, (i + 1) % nLen);
var dist = Math.hypot(n2.x - n1.x, n2.y - n1.y);
var steps = Math.max(4, Math.min(28, Math.ceil(dist / 2.5)));
for (var s = 0; s < steps; s++) {
var t = s / steps;
var mt = 1 - t;
var x = mt * mt * mt * n1.x + 3 * mt * mt * t * n1.h2x + 3 * mt * t * t * n2.h1x + t * t * t * n2.x;
var y = mt * mt * mt * n1.y + 3 * mt * mt * t * n1.h2y + 3 * mt * t * t * n2.h1y + t * t * t * n2.y;
pts.push({ x: x, y: y, lockedCorner: (s === 0 && isCornerNode[i]) });
}
}
if (!closed) {
var lastN = itemAt(nodes, nLen - 1);
pts.push({ x: lastN.x, y: lastN.y, lockedCorner: true });
}
return pts;
}
function gaussianSmoothLocked(pts, closed, passes) {
var cur = pts.map(function(p) { return { x: p.x, y: p.y, lockedCorner: Boolean(p.lockedCorner) }; });
var len = cur.length;
if (len < 4 || passes <= 0) return cur;
for (var pass = 0; pass < passes; pass++) {
var next = new Array();
for (var i = 0; i < len; i++) {
var p0 = itemAt(cur, i);
if (p0.lockedCorner || (!closed && (i === 0 || i === len - 1))) {
next.push({ x: p0.x, y: p0.y, lockedCorner: p0.lockedCorner });
continue;
}
var p_1 = itemAt(cur, (i - 1 + len) % len);
var p1  = itemAt(cur, (i + 1) % len);
if (p_1.lockedCorner || p1.lockedCorner || (!closed && (i === 1 || i === len - 2))) {
next.push({
x: p_1.x * 0.22 + p0.x * 0.56 + p1.x * 0.22,
y: p_1.y * 0.22 + p0.y * 0.56 + p1.y * 0.22,
lockedCorner: false
});
continue;
}
var p_2 = itemAt(cur, (i - 2 + len) % len);
var p2  = itemAt(cur, (i + 2) % len);
next.push({
x: p_2.x * 0.1 + p_1.x * 0.24 + p0.x * 0.32 + p1.x * 0.24 + p2.x * 0.1,
y: p_2.y * 0.1 + p_1.y * 0.24 + p0.y * 0.32 + p1.y * 0.24 + p2.y * 0.1,
lockedCorner: false
});
}
cur = next;
}
return cur;
}
function rdpSimplifyLocked(pts, eps) {
if (pts.length <= 2) return pts;
var maxD = 0, idx = 0, f = itemAt(pts, 0), l = itemAt(pts, pts.length - 1);
var dx = l.x - f.x, dy = l.y - f.y, lSq = dx * dx + dy * dy;
var forcedSplit = -1;
for (var i = 1; i < pts.length - 1; i++) {
var pt = itemAt(pts, i);
if (pt.lockedCorner) {
forcedSplit = i;
break;
}
var t = (lSq === 0) ? 0 : Math.max(0, Math.min(1, ((pt.x - f.x) * dx + (pt.y - f.y) * dy) / lSq));
var dist = Math.hypot(pt.x - (f.x + t * dx), pt.y - (f.y + t * dy));
if (dist > maxD) { maxD = dist; idx = i; }
}
if (forcedSplit !== -1) {
return rdpSimplifyLocked(pts.slice(0, forcedSplit + 1), eps).slice(0, -1).concat(rdpSimplifyLocked(pts.slice(forcedSplit), eps));
}
return (maxD > eps) ? rdpSimplifyLocked(pts.slice(0, idx + 1), eps).slice(0, -1).concat(rdpSimplifyLocked(pts.slice(idx), eps)) : new Array(f, l);
}
function rebuildSmoothNodes(wPts, closed, tension, cornerDeg) {
var len = wPts.length;
return wPts.map(function(cur, idx) {
var prev = (idx > 0) ? itemAt(wPts, idx - 1) : (closed ? itemAt(wPts, len - 1) : cur);
var next = (idx < len - 1) ? itemAt(wPts, idx + 1) : (closed ? itemAt(wPts, 0) : cur);
if (!closed && idx === 0) {
return { x: cur.x, y: cur.y, h1x: cur.x, h1y: cur.y, h2x: cur.x + (next.x - cur.x) * 0.25, h2y: cur.y + (next.y - cur.y) * 0.25, nodeMode: 'cusp' };
}
if (!closed && idx === len - 1) {
return { x: cur.x, y: cur.y, h1x: cur.x + (prev.x - cur.x) * 0.25, h1y: cur.y + (prev.y - cur.y) * 0.25, h2x: cur.x, h2y: cur.y, nodeMode: 'cusp' };
}
var v1x = prev.x - cur.x, v1y = prev.y - cur.y;
var v2x = next.x - cur.x, v2y = next.y - cur.y;
var d1 = Math.hypot(v1x, v1y) || 1;
var d2 = Math.hypot(v2x, v2y) || 1;
var cosAng = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (d1 * d2)));
var angleDeg = Math.acos(cosAng) * (180 / Math.PI);
if (cur.lockedCorner || angleDeg < cornerDeg) {
return {
x: cur.x, y: cur.y,
h1x: cur.x + (v1x / d1) * Math.min(4, d1 * 0.15),
h1y: cur.y + (v1y / d1) * Math.min(4, d1 * 0.15),
h2x: cur.x + (v2x / d2) * Math.min(4, d2 * 0.15),
h2y: cur.y + (v2y / d2) * Math.min(4, d2 * 0.15),
nodeMode: 'cusp'
};
}
var vx = next.x - prev.x, vy = next.y - prev.y;
var vLen = Math.hypot(vx, vy) || 1;
var ux = vx / vLen, uy = vy / vLen;
var h1Len = Math.min(d1 * tension, vLen * (tension * 0.75));
var h2Len = Math.min(d2 * tension, vLen * (tension * 0.75));
return {
x: cur.x, y: cur.y,
h1x: cur.x - ux * h1Len, h1y: cur.y - uy * h1Len,
h2x: cur.x + ux * h2Len, h2y: cur.y + uy * h2Len,
nodeMode: 'smooth'
};
});
}
var backupMap = new WeakMap();
function cloneBezierData(bz) {
return JSON.parse(JSON.stringify(bz));
}
document.getElementById('sm-apply-btn').onclick = function(e) {
e.stopPropagation();
this.blur();
var targets = StudioCore.parts.filter(function(p) { return p.selected && !p.locked && p.bezier; });
if (targets.length === 0) return;
targets.forEach(function(p) {
if (!backupMap.has(p)) {
backupMap.set(p, cloneBezierData(p.bezier));
}
var baseBz = backupMap.get(p);
var subList = (baseBz.subPaths && baseBz.subPaths.length > 0)
? baseBz.subPaths
: new Array({ nodes: baseBz.nodes, closed: baseBz.closed });
var newSubPaths = new Array();
subList.forEach(function(sp) {
if (!sp.nodes || sp.nodes.length < 2) return;
if (sp.closed && sp.nodes.length <= 8) {
newSubPaths.push(JSON.parse(JSON.stringify(sp)));
return;
}
var densePts = sampleBezierWithCorners(sp.nodes, sp.closed, smCfg.cornerDeg);
var smoothed = gaussianSmoothLocked(densePts, sp.closed, smCfg.smoothPass);
var simplified = rdpSimplifyLocked(smoothed, smCfg.simplify);
if (simplified.length < 2) simplified = densePts;
var finalNodes = rebuildSmoothNodes(simplified, sp.closed, smCfg.tension, smCfg.cornerDeg);
newSubPaths.push({ nodes: finalNodes, closed: Boolean(sp.closed) });
});
if (newSubPaths.length > 0) {
var firstSp = itemAt(newSubPaths, 0);
p.bezier.subPaths = newSubPaths;
p.bezier.nodes = (newSubPaths.length > 1) ? new Array() : firstSp.nodes;
p.bezier.closed = Boolean(firstSp.closed);
if (typeof rebuildBezierCanvas === 'function') rebuildBezierCanvas(p);
}
});
if (typeof updateSelectStatus === 'function') updateSelectStatus();
if (typeof saveHistoryState === 'function') saveHistoryState();
if (typeof renderNeonCanvas === 'function') renderNeonCanvas();
};
document.getElementById('sm-undo-btn').onclick = function(e) {
e.stopPropagation();
this.blur();
var targets = StudioCore.parts.filter(function(p) { return p.selected && !p.locked && p.bezier; });
var restored = false;
targets.forEach(function(p) {
if (backupMap.has(p)) {
var orig = cloneBezierData(backupMap.get(p));
p.bezier.subPaths = orig.subPaths;
p.bezier.nodes = orig.nodes;
p.bezier.closed = orig.closed;
if (typeof rebuildBezierCanvas === 'function') rebuildBezierCanvas(p);
restored = true;
}
});
if (restored) {
if (typeof updateSelectStatus === 'function') updateSelectStatus();
if (typeof saveHistoryState === 'function') saveHistoryState();
if (typeof renderNeonCanvas === 'function') renderNeonCanvas();
}
};
btnOpenSmooth.onclick = function(e) {
e.stopPropagation();
var nlPanel = document.getElementById('corel-neon-line-settings-panel');
if (nlPanel) nlPanel.style.display = 'none';
smPanel.style.display = (smPanel.style.display === 'none') ? 'block' : 'none';
};
document.getElementById('sm-close-btn').onclick = function(e) {
e.stopPropagation();
smPanel.style.display = 'none';
};
function syncSmoothLineBar() {
var hasBezierSel = StudioCore.parts.some(function(p) {
return p.selected && !p.locked && p.bezier;
});
smWrap.style.display = hasBezierSel ? 'inline-flex' : 'none';
if (!hasBezierSel) smPanel.style.display = 'none';
}
window.addEventListener('mouseup', function() { setTimeout(syncSmoothLineBar, 25); }, true);
if (StudioCore.hooks && Array.isArray(StudioCore.hooks.onSelectChange)) {
StudioCore.hooks.onSelectChange.push(syncSmoothLineBar);
}
})();
