(function () {
    const LS_KEY = 'dohsAI';
    const THRESH = 0.8;       // dưới mức này sẽ hỏi lại thay vì tự tô
    const MAX_ROSTER = 400;   // số tên tối đa gửi lên AI mỗi lần
    const cfg = { on: false, key: '', model: 'gemini-2.5-flash' };
    try { Object.assign(cfg, JSON.parse(localStorage.getItem(LS_KEY) || '{}')); } catch (e) { }
    const saveCfg = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(cfg)); } catch (e) { } };
    let busy = false;

    window.aiEnabled = () => cfg.on && cfg.key.trim().length > 10;
    window.aiShouldBatch = t => aiEnabled() &&
        /[,;]|(^|\s)và(\s|$)|điểm danh|(^|\s)cho\s+(thầy|cô|anh|chị|ông|bà|chú|bác)(\s|$)/i.test(t);

    // === CÀI ĐẶT ===
    function syncUI() {
        $('aiOn').checked = cfg.on;
        $('aiKey').value = cfg.key;
        $('aiModel').value = cfg.model;
        $('aiCfg').classList.toggle('hide', !cfg.on);
    }
    $('aiOn').onchange = () => {
        cfg.on = $('aiOn').checked;
        saveCfg(); syncUI();
        if (cfg.on && !cfg.key) $('msg').textContent = 'Dán Gemini API key vào ô bên dưới để bật AI.';
    };
    $('aiKey').onchange = () => { cfg.key = $('aiKey').value.trim(); saveCfg(); };
    $('aiModel').onchange = () => { cfg.model = $('aiModel').value.trim() || 'gemini-2.5-flash'; saveCfg(); };
    syncUI();

    // === GỌI GEMINI ===
    const SYSTEM = `Bạn là trợ lý đối chiếu tên thí sinh cho kỳ sát hạch lái xe ở Việt Nam.
Đầu vào: (1) danh sách thí sinh dạng "rowIdx|HỌ TÊN"; (2) một câu do nhận dạng giọng nói hoặc gõ tay, có thể chứa NHIỀU tên và có thể có tên người quản lý.
Nhiệm vụ:
- Tách câu thành từng thí sinh. Với mỗi người, tìm đúng rowIdx trong danh sách.
- Nhận dạng giọng nói hay nghe nhầm: dấu thanh, ch/tr, s/x, d/gi/r, l/n, ng/ngh, âm cuối. Hãy đối chiếu theo ngữ âm tiếng Việt.
- TUYỆT ĐỐI không bịa rowIdx. Chỉ dùng rowIdx có trong danh sách. Không chắc thì rowIdx=null.
- Nếu có nhiều người giống nhau, để rowIdx=null và liệt kê tối đa 4 rowIdx trong "candidates".
- Cụm như "cho thầy Hùng", "của cô Lan", "quản lý anh Tuấn" là người quản lý. Giữ nguyên danh xưng, viết hoa chữ cái đầu (ví dụ "Thầy Hùng"). Nếu không có thì để "".
- confidence từ 0 đến 1: mức chắc chắn rằng rowIdx đúng.
Chỉ trả về JSON đúng dạng:
{"students":[{"heard":"tên nghe được","rowIdx":12,"candidates":[],"confidence":0.95,"manager":""}],"manager":""}
"manager" ở ngoài áp dụng cho mọi thí sinh chưa có manager riêng.`;

    async function callGemini(userText) {
        const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(cfg.model) + ':generateContent';
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 12000);
        try {
            const res = await fetch(url, {
                method: 'POST',
                signal: ctl.signal,
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.key.trim() },
                body: JSON.stringify({
                    systemInstruction: { parts: [{ text: SYSTEM }] },
                    contents: [{ role: 'user', parts: [{ text: userText }] }],
                    generationConfig: { temperature: 0, responseMimeType: 'application/json' }
                })
            });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const data = await res.json();
            const txt = data && data.candidates && data.candidates[0] && data.candidates[0].content &&
                data.candidates[0].content.parts && data.candidates[0].content.parts[0].text;
            if (!txt) throw new Error('AI không trả kết quả');
            return JSON.parse(txt.replace(/```json|```/g, '').trim());
        } finally { clearTimeout(timer); }
    }

    // Danh sách gửi lên AI: chỉ tên + số dòng (không gửi ngày sinh / CCCD)
    function buildRoster(text) {
        let list = nameEntries;
        if (list.length > MAX_ROSTER) {
            const words = N(text).split(' ').filter(w => w.length > 1);
            list = nameEntries
                .map(e => {
                    const toks = e.norm.split(' ');
                    let s = 0;
                    words.forEach(w => {
                        let b = 0;
                        toks.forEach(t => { b = Math.max(b, 1 - lev(w, t) / Math.max(w.length, t.length)); });
                        s += b;
                    });
                    return [s, e];
                })
                .sort((a, b) => b[0] - a[0])
                .slice(0, MAX_ROSTER)
                .map(x => x[1]);
        }
        return list.map(e => e.rowIdx + '|' + e.name).join('\n');
    }

    // Dùng lại tên đã có trong danh sách nhanh nếu giống (tránh tạo trùng "Thầy Hùng"/"thầy hùng")
    function resolveMgr(name) {
        if (!mgrOn) return '';
        const c = str(name);
        if (!c) return '';
        return quickManagers.find(m => sim(N(m), N(c)) >= 0.85) || c;
    }

    // === LUỒNG CHÍNH ===
    window.aiMatch = async function (text, viaMic, fallback) {
        if (busy) { $('msg').textContent = 'AI đang xử lý câu trước, đợi một chút...'; return; }
        busy = true;
        $('msg').textContent = 'AI đang phân tích...';
        let data;
        try {
            data = await callGemini('Danh sách (rowIdx|HỌ TÊN):\n' + buildRoster(text) + '\n\nCâu nghe được: "' + text + '"');
        } catch (err) {
            busy = false;
            $('msg').textContent = 'AI lỗi (' + (err && err.name === 'AbortError' ? 'quá thời gian' : err.message) + ') — chuyển sang dò thường.';
            if (fallback) fallback();
            return;
        }
        busy = false;
        $('msg').textContent = '';

        const list = Array.isArray(data && data.students) ? data.students : [];
        if (!list.length) { if (fallback) fallback(); return; }

        const globalMgr = resolveMgr(data.manager);
        const ok = [], ask = [], none = [];
        const seen = new Set();

        list.forEach(s => {
            const mgr = resolveMgr(s.manager) || globalMgr;
            const conf = Number(s.confidence) || 0;
            const main = s.rowIdx != null ? getEntry(Number(s.rowIdx)) : null;
            if (main && conf >= THRESH) {
                if (!seen.has(main.rowIdx)) { seen.add(main.rowIdx); ok.push({ e: main, mgr }); }
                return;
            }
            const cands = [];
            if (main) cands.push(main);
            (Array.isArray(s.candidates) ? s.candidates : []).forEach(i => {
                const e = getEntry(Number(i));
                if (e && !cands.includes(e)) cands.push(e);
            });
            if (cands.length) ask.push({ heard: str(s.heard), cands: cands.slice(0, 4), mgr });
            else none.push(str(s.heard) || text);
        });

        // Chỉ 1 người, chắc chắn, chưa có quản lý -> đi luồng thường (có Bước 2)
        if (ok.length === 1 && !ok[0].mgr && !ask.length && !none.length) {
            completeStudentMatch(ok[0].e.rowIdx, '', viaMic);
            return;
        }

        if (ok.length || none.length) pushUndo('AI: tô ' + ok.length + ' thí sinh');
        const pin = (mgrOn && autoPin && pinnedManager.trim()) ? pinnedManager.trim() : '';
        ok.forEach(({ e, mgr }) => {
            foundRows.add(e.rowIdx);
            addLog(e.name, true);
            missing = missing.filter(m => N(m) !== e.norm);
            const m2 = mgr || pin;
            if (m2) { rowManagers[e.rowIdx] = m2; addQuickManager(m2, true); }
        });
        none.forEach(h => { addMissing(h); addLog(h, false); });

        $('q').value = '';
        save(); render(); renderQuickManagers();

        if (ok.length) {
            const last = ok[ok.length - 1].e.rowIdx;
            updateSpotlight(last);
            animatePaintForRow(last);
            setLiveBanner('done', 'AI đã tô ' + ok.length + ' thí sinh' + (globalMgr ? ' · QL: ' + globalMgr : '') + '.');
        }

        const lines = ok.map(({ e, mgr }) => e.name + ((mgr || pin) ? '  →  ' + (mgr || pin) : ''));
        if (none.length) lines.push('Không thấy trong danh sách: ' + none.join(', '));
        const btns = [];
        ask.forEach(a => a.cands.forEach(c => {
            const meta = buildRowMetaSummary(c.rowIdx);
            btns.push([
                'Có phải bạn muốn tìm: ' + c.name + (meta ? ' (' + meta + ')' : '') + '?' + (a.heard ? '  [nghe: “' + a.heard + '”]' : ''),
                () => completeStudentMatch(c.rowIdx, a.mgr || '', viaMic)
            ]);
        }));

        const title = 'AI: tô ' + ok.length + (ask.length ? ' · cần xác nhận ' + ask.length : '') + (none.length ? ' · thiếu ' + none.length : '');
        showResult(ask.length || none.length ? 'wa' : 'ok', title, lines.join('\n'), btns);
        document.querySelector('#result small') && (document.querySelector('#result small').style.whiteSpace = 'pre-line');

        notifyFeedback(ask.length || none.length ? 'warn' : 'mgr', 'Đã tô ' + ok.length + ' thí sinh' + (ask.length ? ', cần xác nhận ' + ask.length : ''), resumeMic(250));
    };
})();