// ================== XẾP LƯỢT THI + QUÉT CCCD ==================
// Luồng của mỗi thí sinh (đã tô ở Tab 1):
//   Đang chờ  --quét lần 1-->  Đang thi lý thuyết (ở Phòng Lý thuyết)
//             --quét lần 2-->  Đang thi sa hình   (tự chuyển sang xe đúng HẠNG: A -> xe A, A1 -> xe A1)
//             --quét lần 3-->  Hoàn thành

const QUEUE_KEY = 'dohsQueue2';
// Muốn thêm xe / đổi hạng thì sửa ở đây. "hang" là danh sách hạng được thi trên xe đó.
const QUEUE_ROOMS = [
  { id: "P1", kind: "theory", name: "Phòng Lý thuyết 01 (Tối đa 25)", max: 25 },
  { id: "X1", kind: "prac", hang: ["A1"], name: "Xe Sa hình 01 - Hạng A1 (Tối đa 10)", max: 10 },
  { id: "X2", kind: "prac", hang: ["A"], name: "Xe Sa hình 02 - Hạng A (Tối đa 10)", max: 10 }
];
const Q_LABELS = { wait: "Đang chờ", theory: "Đang thi lý thuyết", prac: "Đang thi sa hình", done: "Hoàn thành" };
const Q_ORDER = ["wait", "theory", "prac", "done"];

let examQueues = QUEUE_ROOMS.map(r => ({ ...r, list: [] }));
try {
  const saved = JSON.parse(localStorage.getItem(QUEUE_KEY) || 'null');
  if (Array.isArray(saved)) examQueues.forEach(r => {
    const s = saved.find(x => x.id === r.id);
    if (s && Array.isArray(s.list)) r.list = s.list.filter(c => Q_ORDER.includes(c.status));
  });
} catch (e) { }
const saveQueue = () => { try { localStorage.setItem(QUEUE_KEY, JSON.stringify(examQueues)); } catch (e) { } };

// [SỬA] Hàng chờ thi nhận diện thí sinh bằng SỐ DÒNG của file Excel. Khi nạp file mới,
// số dòng cũ không còn đúng nữa nên phải dọn hàng chờ (app.js gọi 2 hàm dưới đây).
function hasQueueData() { return examQueues.some(r => r.list.length > 0); }
function clearQueueSilently() {
  examQueues.forEach(r => r.list = []);
  saveQueue();
  if (typeof renderQueueRooms === 'function') renderQueueRooms();
  if (typeof queueMsg === 'function') queueMsg('', '');
}

const qEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const onlyDigits = s => String(s ?? '').replace(/\D/g, '');
const hhmm = t => t ? new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';
const normHang = h => String(h ?? '').replace(/\s+/g, '').toUpperCase();

function cccdColIdx() { try { return detectMetaCols().cccd; } catch (e) { return -1; } }
function hangColIdx() { try { return detectMetaCols().lic; } catch (e) { return -1; } }

const theoryIdx = () => examQueues.findIndex(r => r.kind === 'theory');
const carIdx = hang => examQueues.findIndex(r => r.kind === 'prac' && r.hang.map(normHang).includes(normHang(hang)));
const roomOf = c => examQueues.findIndex(r => r.list.includes(c));

function switchTab(t) {
  const ws = document.querySelector(".workspace");
  const tab2 = document.getElementById("viewTab2");
  const tab3 = document.getElementById("viewTab3");
  const headingWrap = document.getElementById("tab2HeadingWrap");
  if (ws) ws.classList.toggle("hide", t !== 1);
  if (tab2) tab2.classList.toggle("hide", t !== 2);
  if (tab3) tab3.classList.toggle("hide", t !== 3);
  if (headingWrap) headingWrap.classList.toggle("hide", t === 1);
  [1, 2, 3].forEach(i => {
    const b = document.getElementById("tabBtn" + i);
    if (b) b.classList.toggle("active", t === i);
  });
  const titleEl = document.getElementById("pageMainTitle");
  if (titleEl) {
    titleEl.textContent = t === 2
      ? "Điều phối & Xếp lượt thi"
      : (t === 3 ? "Tool Kết File" : "Dò danh sách hồ sơ");
  }
  if (t === 2) {
    renderQueueRooms();
    setTimeout(() => { const i = document.getElementById("cccdScan"); if (i) i.focus(); }, 50);
  }
}

// Tạo thí sinh từ một dòng Excel
function makeCandidate(rIdx) {
  const colSel = document.getElementById("col");
  const parsed = colSel ? parseInt(colSel.value, 10) : NaN;
  const cIdx = Number.isNaN(parsed) ? 0 : parsed;
  const cc = cccdColIdx(), hc = hangColIdx();
  const row = rows[rIdx] || [];
  const name = String(row[cIdx] ?? '').trim();
  if (!name) return null;
  return {
    row: rIdx, name,
    cccd: cc >= 0 ? onlyDigits(row[cc]) : "",
    hang: hc >= 0 ? normHang(row[hc]) : "",
    status: "wait", tTheory: 0, tPrac: 0, tDone: 0
  };
}

const inQueue = c => examQueues.some(r => r.list.some(x => (c.row >= 0 && x.row === c.row) || (c.row < 0 && x.cccd === c.cccd)));

// Thêm các thí sinh "Đã tô" chưa có trong hàng chờ vào Phòng Lý thuyết (không xóa ai đang thi)
function autoAssignQueue() {
  let pool = [];
  if (typeof foundRows !== "undefined" && typeof rows !== "undefined" && foundRows.size > 0) {
    pool = [...foundRows].sort((a, b) => a - b).map(makeCandidate).filter(Boolean);
  }
  if (!pool.length) {
    alert("Chưa có thí sinh nào được 'Đã tô' ở Tab 1! Hệ thống dùng danh sách mẫu để bạn xem thử.");
    pool = ["TRẦN QUANG MINH", "TRẦN VĂN NHẪN", "ĐÀO HẢI QUÂN", "NGUYỄN THỊ KIỀU YẾN"].map((name, i) =>
      ({ row: -1, name, cccd: "00109900000" + i, hang: i % 2 ? "A1" : "A", status: "wait", tTheory: 0, tPrac: 0, tDone: 0 }));
  }
  const tIdx = theoryIdx();
  const room = examQueues[tIdx];
  let added = 0, left = 0, already = 0;
  pool.forEach(p => {
    if (inQueue(p)) { already++; return; }
    if (room.list.length < room.max) { room.list.push(p); added++; } else left++;
  });
  saveQueue();
  renderQueueRooms();
  const noCccd = pool.filter(p => !p.cccd).length;
  const noHang = pool.filter(p => !p.hang).length;
  queueMsg(left || noCccd || noHang ? 'warn' : 'ok',
    'Đã thêm ' + added + ' thí sinh vào ' + room.name.replace(/\s*\(.*\)/, '') + '.' +
    (already ? ' ' + already + ' người đã có sẵn.' : '') +
    (left ? ' ' + left + ' người chưa có chỗ (phòng đầy) — khi quét CCCD họ sẽ tự vào phòng.' : '') +
    (noCccd ? ' ' + noCccd + ' người không có số CCCD trong file.' : '') +
    (noHang ? ' ' + noHang + ' người không có Hạng trong file (không biết sang xe nào).' : ''));
}

// Đổi trạng thái + tự chuyển phòng. Trả về lỗi (chuỗi) nếu không làm được.
function applyStage(c, stage) {
  const from = roomOf(c);
  let to = from;
  if (stage === "wait" || stage === "theory") to = theoryIdx();
  else {
    if (!c.hang) return 'Thí sinh ' + c.name + ' chưa có Hạng trong file Excel nên không biết sang xe nào.';
    to = carIdx(c.hang);
    if (to < 0) return 'Chưa có xe sa hình cho hạng ' + c.hang + '. Thêm xe trong QUEUE_ROOMS (đầu file v2-modules.js).';
  }
  if (to !== from) {
    if (from >= 0) examQueues[from].list.splice(examQueues[from].list.indexOf(c), 1);
    examQueues[to].list.push(c);
  }
  const now = Date.now();
  c.status = stage;
  if (stage === "wait") { c.tTheory = c.tPrac = c.tDone = 0; }
  else if (stage === "theory") { c.tTheory = now; c.tPrac = c.tDone = 0; }
  else if (stage === "prac") { if (!c.tTheory) c.tTheory = now; c.tPrac = now; c.tDone = 0; }
  else { if (!c.tTheory) c.tTheory = now; if (!c.tPrac) c.tPrac = now; c.tDone = now; }
  saveQueue();
  renderQueueRooms();
  return '';
}

function cycleStatus(rIdx, cIdx) {
  const c = examQueues[rIdx].list[cIdx];
  const err = applyStage(c, Q_ORDER[(Q_ORDER.indexOf(c.status) + 1) % Q_ORDER.length]);
  if (err) queueMsg('err', err);
}

function resetQueue() {
  if (examQueues.some(r => r.list.length) && !confirm("Xóa toàn bộ danh sách xếp lượt?")) return;
  examQueues.forEach(r => r.list = []);
  saveQueue();
  renderQueueRooms();
  queueMsg('', '');
}

// Máy quét QR thẻ CCCD gửi "số CCCD|số CMND|Họ tên|..." -> lấy phần đầu
const parseCccdInput = raw => onlyDigits(String(raw || '').split('|')[0]);

function findInQueue(digits) {
  const hits = [];
  examQueues.forEach(r => r.list.forEach(c => {
    if (c.cccd && (c.cccd === digits || (digits.length >= 4 && digits.length < 12 && c.cccd.endsWith(digits)))) hits.push(c);
  }));
  return hits;
}

// Quét người đã tô ở Tab 1 nhưng chưa được xếp (vd. phòng đầy) -> tự vào Phòng Lý thuyết
function pullFromSheet(digits) {
  const cc = cccdColIdx();
  if (cc < 0 || typeof rows === 'undefined' || typeof foundRows === 'undefined') return null;
  const m = [];
  rows.forEach((row, r) => {
    if (!row || !foundRows.has(r)) return;
    const d = onlyDigits(row[cc]);
    if (d && (d === digits || (digits.length >= 4 && digits.length < 12 && d.endsWith(digits)))) m.push(r);
  });
  if (m.length !== 1) return m.length ? 'dup' : null;
  const c = makeCandidate(m[0]);
  if (!c || inQueue(c)) return null;
  examQueues[theoryIdx()].list.push(c);
  return c;
}

function handleCccdScan() {
  const inp = document.getElementById("cccdScan");
  if (!inp) return;
  const digits = parseCccdInput(inp.value);
  inp.value = "";
  inp.focus();
  if (!digits) return;
  if (digits.length < 4) { queueMsg('warn', 'Nhập ít nhất 4 số cuối hoặc đủ 12 số CCCD.'); return; }

  let hits = findInQueue(digits);
  if (hits.length > 1) {
    queueMsg('warn', 'Có ' + hits.length + ' thí sinh cùng đuôi "' + digits + '": ' + hits.map(h => h.name).join(', ') + '. Hãy nhập đủ 12 số.');
    beep('warn'); return;
  }
  if (!hits.length) {
    const pulled = pullFromSheet(digits);
    if (pulled === 'dup') { queueMsg('warn', 'Có nhiều thí sinh cùng đuôi "' + digits + '". Hãy nhập đủ 12 số.'); beep('warn'); return; }
    if (pulled) hits = [pulled];
  }
  if (!hits.length) {
    let note = '';
    try {
      const cc = cccdColIdx();
      if (cc < 0 && rows.length) note = ' File Excel chưa có cột CCCD / Số định danh.';
      else if (cc >= 0 && rows.some(row => row && onlyDigits(row[cc]) === digits)) note = ' Người này có trong file nhưng chưa được tô ở Tab 1.';
    } catch (e) { }
    queueMsg('err', 'Không tìm thấy CCCD ' + digits + '.' + note);
    beep('miss'); return;
  }

  const c = hits[0];
  if (c.status === "done") {
    queueMsg('warn', c.name + ' đã Hoàn thành lúc ' + hhmm(c.tDone) + '. Bấm vào nhãn trạng thái nếu cần sửa.');
    beep('warn'); return;
  }
  const next = Q_ORDER[Q_ORDER.indexOf(c.status) + 1];
  const err = applyStage(c, next);
  if (err) { queueMsg('err', err); beep('miss'); return; }
  const t = next === 'theory' ? c.tTheory : next === 'prac' ? c.tPrac : c.tDone;
  queueMsg('ok', c.name + ' → ' + Q_LABELS[next] + ' (' + hhmm(t) + ') · ' + examQueues[roomOf(c)].name.replace(/\s*\(.*\)/, ''));
  beep(next === 'done' ? 'mgr' : 'ok');
  const el = document.querySelector('[data-cccd="' + c.cccd + '"]');
  if (el) { el.scrollIntoView({ block: 'nearest' }); el.classList.add('q-flash'); }
}

function beep(kind) { try { if (typeof playBeep === 'function') playBeep(kind); } catch (e) { } }

function queueMsg(kind, text) {
  const el = document.getElementById("cccdMsg");
  if (!el) return;
  el.textContent = text;
  el.className = 'res ' + (kind === 'ok' ? 'ok' : kind === 'err' ? 'no' : kind === 'warn' ? 'wa' : 'hide');
}

(function mountCccdBox() {
  const tab2 = document.getElementById("viewTab2");
  const card = tab2 && tab2.querySelector(".card");
  if (!card || document.getElementById("cccdScan")) return;
  const box = document.createElement("div");
  box.style.cssText = "margin-top:12px;padding-top:12px;border-top:1px solid var(--bd-soft)";
  box.innerHTML =
    '<div class="row" style="flex-wrap:wrap">' +
    '<input type="text" id="cccdScan" inputmode="numeric" autocomplete="off" ' +
    'placeholder="Quét QR thẻ CCCD hoặc nhập số CCCD (đủ 12 số hoặc 4–6 số cuối) rồi Enter" style="flex:1;min-width:220px">' +
    '<button type="button" id="cccdGo">Cập nhật</button></div>' +
    '<div class="mut" style="margin-top:6px">Lần 1: <b>Đang thi lý thuyết</b> · Lần 2: <b>Đang thi sa hình</b> (tự sang xe đúng hạng) · Lần 3: <b>Hoàn thành</b></div>' +
    '<div id="cccdMsg" class="hide"></div>';
  card.appendChild(box);
  document.getElementById("cccdGo").onclick = handleCccdScan;
  document.getElementById("cccdScan").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); handleCccdScan(); } });

  const st = document.createElement("style");
  st.textContent = '.q-item .q-meta{display:block;font-size:11.5px;color:var(--mut);margin-top:2px}' +
    '.q-item.q-flash{animation:qFlash 1.2s ease}' +
    '@keyframes qFlash{0%{box-shadow:0 0 0 3px var(--hl-ring)}100%{box-shadow:0 0 0 0 transparent}}' +
    '.q-badge{white-space:nowrap}' +
    '.q-theory{background:var(--col-accent);color:var(--ac)}' +
    '.q-prac{background:var(--mgrb);color:var(--mgr)}' +
    '.tag.over{background:var(--nob);color:var(--no)}';
  document.head.appendChild(st);
})();

function renderQueueRooms() {
  const el = document.getElementById("queueRooms");
  if (!el) return;
  el.innerHTML = examQueues.map((r, rIdx) => {
    const cnt = s => r.list.filter(c => c.status === s).length;
    const parts = r.kind === 'theory'
      ? ['Chờ ' + cnt('wait'), 'Đang thi LT ' + cnt('theory')]
      : ['Đang thi ' + cnt('prac'), 'Hoàn thành ' + cnt('done')];
    return `
    <div class="room-card">
      <div class="room-head"><strong>${qEsc(r.name)}</strong><span class="tag ${r.list.length > r.max ? 'over' : 'ok'}">${r.list.length}/${r.max}</span></div>
      ${r.list.length ? `<div class="mut" style="margin:-2px 0 8px">${parts.join(' · ')}</div>` : ''}
      ${r.list.length === 0
        ? `<div class="mut">${r.kind === 'theory' ? 'Chưa có thí sinh. Bấm <b>Xếp lượt tự động</b> để lấy danh sách đã tô từ Tab 1.' : 'Thí sinh hạng ' + qEsc(r.hang.join('/')) + ' sẽ tự chuyển sang đây sau khi thi xong lý thuyết.'}</div>`
        : r.list.map((c, cIdx) => `
          <div class="q-item" data-cccd="${qEsc(c.cccd)}">
            <span><b>#${cIdx + 1}</b> ${qEsc(c.name)}${c.hang ? ' <span class="mut">· ' + qEsc(c.hang) + '</span>' : ''}
              <span class="q-meta">${c.cccd ? 'CCCD …' + qEsc(c.cccd.slice(-5)) : 'Không có CCCD'}${c.tTheory ? ' · LT ' + hhmm(c.tTheory) : ''}${c.tPrac ? ' · SH ' + hhmm(c.tPrac) : ''}${c.tDone ? ' · Xong ' + hhmm(c.tDone) : ''}</span>
            </span>
            <span class="q-badge q-${c.status}" onclick="cycleStatus(${rIdx},${cIdx})" title="Bấm để đổi trạng thái">${Q_LABELS[c.status]}</span>
          </div>`).join("")}
    </div>`;
  }).join("");
}

function toggleChat() {
  const box = document.getElementById("aiChatBox");
  if (box) box.classList.toggle("hide");
}
function askAI(q) {
  const inp = document.getElementById("aiInput");
  if (!inp) return;
  inp.value = q;
  sendAI();
}

// [SỬA] Chuẩn hóa chữ (bỏ dấu, thường hóa) để so khớp NGUYÊN TỪ.
// Trước đây dùng ql.includes("a") nên chữ "a" nằm trong "ai", "hạng"... đều khớp => luôn trả lời học phí.
const chatNorm = s => String(s == null ? '' : s)
  .replace(/[đĐ]/g, 'd')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9\s]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

// Thứ tự rất quan trọng: luật cụ thể (hướng dẫn) đặt trước luật chung (học phí).
const CHAT_RULES = [
  {
    keys: ["sử dụng", "hướng dẫn"],
    ans: `<b>Hướng dẫn dùng AI Website:</b><br>
1. <b>Tra cứu:</b> <b style="color:#0056b3">Nhập Excel</b> ➔ Bấm <b style="color:#0056b3">Micro</b> đọc tên hoặc <b style="color:#0056b3">Nhập</b> để tra hồ sơ ➔ Chọn <b style="color:#0056b3">Xuất Excel</b><br>
2. <b>Xếp lượt thi</b> cho danh sách đã tô<br>
3. <b>Tool Kết file</b> ➔ Nạp danh sách điểm sát hạch ➔ <b style="color:#0056b3">Xuất file XML/Excel</b><br>
4. <b>Dò hồ sơ đơn vị/đầu mối:</b> Nhập Excel ➔ Thêm tên đơn vị/đầu mối ➔ Chọn tên ➔ Tích Chế Độ Nhanh ➔ Bấm <b style="color:#0056b3">Micro</b> đọc tên hoặc <b style="color:#0056b3">Nhập</b> để tra hồ sơ ➔ Chọn <b style="color:#0056b3">Xuất Excel</b><br>
5. <b>Zalo hỗ trợ:</b> <a href="https://zalo.me" target="_blank" rel="noopener" style="color:#d93025; font-weight:bold; text-decoration:none">058.34.888.79</a>`
  },
  {
    keys: ["giá", "học phí", "a1", "a"],
    ans: `<b>Học phí trọn gói:</b><br>
• Hạng A1: <b style="color:#d93025">750.000đ</b><br>
• Hạng B1 (Tự động): <b style="color:#d93025">18.500.000đ</b><br>
• Hạng B2 (Số sàn): <b style="color:#d93025">17.900.000đ</b><br>
• Hạng C: <b style="color:#d93025">21.000.000đ</b><br>
<i>(Gồm lệ phí thi & xe cảm ứng)</i>`
  },
  {
    keys: ["hồ sơ", "thủ tục"],
    ans: `<b>Hồ sơ gồm:</b><br>
1. <b style="color:#0056b3">Bản sao CCCD</b> (không cần công chứng)<br>
2. <b style="color:#0056b3">Giấy khám sức khỏe</b> lái xe<br>
3. <b style="color:#0056b3">06 ảnh 3x4</b> nền xanh <i style="color:#188038">(chụp miễn phí tại trung tâm)</i>`
  },
  {
    keys: ["lịch"],
    ans: `<b>Lịch học & thi:</b><br>
• Khai giảng: <b style="color:#0056b3">Thứ 2 hàng tuần</b><br>
• Sát hạch: Dự kiến ngày <b style="color:#d93025">15 hàng tháng</b>`
  }
];

function sendAI() {
  const inp = document.getElementById("aiInput");
  const box = document.getElementById("aiMsgs");
  if (!inp || !box) return;
  const q = inp.value.trim();
  if (!q) return;

  const userDiv = document.createElement("div");
  userDiv.className = "msg usr";
  userDiv.textContent = q;
  box.appendChild(userDiv);
  inp.value = "";
  box.scrollTop = box.scrollHeight;

  // So khớp theo NGUYÊN TỪ/CỤM TỪ: bọc dấu cách hai đầu rồi mới tìm
  const hay = ' ' + chatNorm(q) + ' ';
  const matched = CHAT_RULES.find(r => r.keys.some(k => {
    const nk = chatNorm(k);
    return nk && hay.includes(' ' + nk + ' ');
  }));
  const ans = matched
    ? matched.ans
    : "Vui lòng để lại <b>Họ tên + SĐT</b>, chuyên viên sẽ liên hệ tư vấn ngay ạ!";

  setTimeout(() => {
    const botDiv = document.createElement("div");
    botDiv.className = "msg bot";
    botDiv.innerHTML = ans;
    box.appendChild(botDiv);
    box.scrollTop = box.scrollHeight;
  }, 250);
}