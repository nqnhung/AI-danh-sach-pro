let examQueues = [
  { id: "P1", name: "Phòng Lý thuyết 01 (Tối đa 20)", max: 20, list: [] },
  { id: "X1", name: "Xe Sa hình 01 - Hạng B2 (Tối đa 10)", max: 10, list: [] },
  { id: "X2", name: "Xe Sa hình 02 - Hạng B1/C (Tối đa 10)", max: 10, list: [] }
];

function switchTab(t) {
  document.querySelector(".workspace").classList.toggle("hide", t !== 1);
  document.getElementById("viewTab2").classList.toggle("hide", t !== 2);
  document.getElementById("tabBtn1").classList.toggle("active", t === 1);
  document.getElementById("tabBtn2").classList.toggle("active", t === 2);

  const titleEl = document.getElementById("pageMainTitle");
  if (titleEl) {
    titleEl.innerHTML = t === 1
      ? 'TRA CỨU HỒ SƠ <span class="brand-badge">Nhungvippro</span>'
      : 'ĐIỀU PHỐI &amp; XẾP LƯỢT THI <span class="brand-badge">Nhungvippro</span>';
  }
  if (t === 2) renderQueueRooms();
}

function autoAssignQueue() {
  let pool = [];
  if (typeof foundRows !== "undefined" && typeof rows !== "undefined" && foundRows.size > 0) {
    const colSel = document.getElementById("col");
    const cIdx = colSel ? parseInt(colSel.value, 10) || 1 : 1;
    pool = [...foundRows].map(rIdx => (rows[rIdx] && rows[rIdx][cIdx]) ? String(rows[rIdx][cIdx]).trim() : "").filter(Boolean);
  }
  if (!pool.length) {
    alert("Chưa có thí sinh nào được 'Đã tô' ở Tab 1! Hệ thống dùng danh sách mẫu để bạn xem thử.");
    pool = ["TRẦN QUANG MINH", "TRẦN VĂN NHẪN", "ĐÀO HẢI QUÂN", "NGUYỄN THỊ KIỀU YẾN"];
  }
  examQueues.forEach(r => r.list = []);
  pool.forEach((name, idx) => {
    const room = examQueues[idx % examQueues.length];
    if (room.list.length < room.max) room.list.push({ name, status: idx < 3 ? "run" : "wait" });
  });
  renderQueueRooms();
}

function cycleStatus(rIdx, cIdx) {
  const order = ["wait", "run", "done"];
  const cur = examQueues[rIdx].list[cIdx].status;
  examQueues[rIdx].list[cIdx].status = order[(order.indexOf(cur) + 1) % 3];
  renderQueueRooms();
}

function resetQueue() { examQueues.forEach(r => r.list = []); renderQueueRooms(); }

function renderQueueRooms() {
  const labels = { wait: "Đang chờ", run: "Đang thi", done: "Hoàn thành" };
  document.getElementById("queueRooms").innerHTML = examQueues.map((r, rIdx) => `
    <div class="room-card">
      <div class="room-head"><strong>${r.name}</strong><span class="tag ok">${r.list.length}/${r.max}</span></div>
      ${r.list.length === 0 ? `<div class="mut">Chưa có thí sinh. Bấm <b>Xếp lượt tự động</b> để lấy danh sách đã tô từ Tab 1.</div>` :
        r.list.map((c, cIdx) => `
          <div class="q-item">
            <span><b>#${cIdx + 1}</b> ${c.name}</span>
            <span class="q-badge q-${c.status}" onclick="cycleStatus(${rIdx},${cIdx})" title="Bấm để đổi trạng thái">${labels[c.status]}</span>
          </div>`).join("")}
    </div>`).join("");
}

function toggleChat() { document.getElementById("aiChatBox").classList.toggle("hide"); }
function askAI(q) { document.getElementById("aiInput").value = q; sendAI(); }
function sendAI() {
  const inp = document.getElementById("aiInput");
  const q = inp.value.trim(); if (!q) return;
  const box = document.getElementById("aiMsgs");
  box.innerHTML += `<div class="msg usr">${q}</div>`;
  inp.value = "";
  const ql = q.toLowerCase();
  let ans = "Cảm ơn bạn đã quan tâm! Vui lòng để lại <b>Họ tên + Số điện thoại</b> tại đây, chuyên viên tư vấn của trung tâm sẽ liên hệ hỗ trợ ngay.";
  if (ql.includes("giá") || ql.includes("học phí") || ql.includes("b1") || ql.includes("b2")) {
    ans = "📌 <b>Bảng học phí trọn gói hiện tại:</b><br>• Hạng A1: 750.000đ<br>• Hạng B1 (Số tự động): 18.500.000đ<br>• Hạng B2 (Số sàn): 17.900.000đ<br>• Hạng C: 21.000.000đ<br><i>(Đã bao gồm lệ phí thi và xe cảm ứng).</i>";
  } else if (ql.includes("hồ sơ") || ql.includes("thủ tục")) {
    ans = "📄 <b>Hồ sơ đăng ký gồm:</b><br>1. Bản sao CCCD (không cần công chứng)<br>2. Giấy khám sức khỏe lái xe theo mẫu quy định<br>3. 06 ảnh thẻ 3x4 nền xanh (hỗ trợ chụp miễn phí tại trung tâm).";
  } else if (ql.includes("lịch")) {
    ans = "📅 <b>Lịch khai giảng & sát hạch:</b> Khai giảng khóa mới vào thứ 2 hàng tuần. Kỳ sát hạch gần nhất dự kiến vào ngày <b>15 hàng tháng</b>.";
  }
  setTimeout(() => { box.innerHTML += `<div class="msg bot">${ans}</div>`; box.scrollTop = box.scrollHeight; }, 250);
}
