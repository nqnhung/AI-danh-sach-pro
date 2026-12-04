(function () {
    const LS_KEY = 'dohsAI';
    const THRESH = 0.8;        // dưới mức này sẽ hỏi lại thay vì tự tô
    const MAX_ROSTER = 400;    // số tên tối đa gửi lên AI mỗi lần
    const TIMEOUT_MS = 25000;  // model mới có "suy nghĩ" nên cần lâu hơn 12 giây

    // gemini-2.5-flash đã hết hạn trên Gemini API (lịch tắt: 16/10/2026).
    // Thử lần lượt các model dưới đây, model nào còn sống thì dùng và nhớ lại.
    const DEFAULT_MODEL = 'gemini-3.5-flash';
    const FALLBACK_MODELS = ['gemini-3.5-flash', 'gemini-3.6-flash', 'gemini-3.1-flash-lite'];
    const RETIRED = /^gemini-(1\.|2\.0|2\.5)/i;

    const cfg = { on: false, key: '', model: DEFAULT_MODEL };
    try { Object.assign(cfg, JSON.parse(localStorage.getItem(LS_KEY) || '{}')); } catch (e) { }
    // Trình duyệt đã lưu "gemini-2.5-flash" từ trước -> tự đổi sang model còn hoạt động
    if (!cfg.model || RETIRED.test(cfg.model)) cfg.model = DEFAULT_MODEL;
    const saveCfg = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(cfg)); } catch (e) { } };
    saveCfg();
    let busy = false;

    window.aiEnabled = () => cfg.on && cfg.key.trim().length > 10;
    window.aiShouldBatch = t => aiEnabled() &&
        /[,;]|(^|\s)và(\s|$)|điểm danh|(^|\s)cho\s+(thầy|cô|anh|chị|ông|bà|chú|bác)(\s|$)/i.test(t);

    // === Ô TRẠNG THÁI + NÚT KIỂM TRA (tạo bằng JS, không cần sửa index.html) ===
    const testBtn = document.createElement('button');
    testBtn.type = 'button';
    testBtn.className = 'sec';
    testBtn.textContent = 'Kiểm tra key';
    testBtn.style.cssText = 'padding:6px 10px;font-size:12.5px;margin-top:6px';
    const statusEl = document.createElement('div');
    statusEl.className = 'mut';
    statusEl.style.cssText = 'margin-top:6px;font-size:12.5px';
    $('aiCfg').append(testBtn, statusEl);

    function setStatus(kind, text) {
        statusEl.textContent = text;
        statusEl.style.color = kind === 'ok' ? '#188038' : (kind === 'err' ? '#d93025' : '');
        statusEl.style.fontWeight = kind ? '600' : '';
    }

    function refreshStatus() {
        if (!cfg.on) { setStatus('', ''); return; }
        if (cfg.key.trim().length <= 10) setStatus('err', 'Chưa có API key — AI chưa hoạt động.');
        else setStatus('', 'Đã lưu key · model ' + cfg.model + '. Bấm "Kiểm tra key" để thử kết nối.');
    }

    // Xóa câu nhắc "Dán Gemini API key..." khi đã có key (trước đây câu này bị kẹt lại)
    function clearKeyHint() {
        if (/Dán Gemini API key/.test($('msg').textContent)) $('msg').textContent = '';
    }

    // === CÀI ĐẶT ===
    function syncUI() {
        $('aiOn').checked = cfg.on;
        $('aiKey').value = cfg.key;
        $('aiModel').value = cfg.model;
        $('aiCfg').classList.toggle('hide', !cfg.on);
        refreshStatus();
    }
    $('aiOn').onchange = () => {
        cfg.on = $('aiOn').checked;
        saveCfg(); syncUI();
        if (cfg.on && !cfg.key) $('msg').textContent = 'Dán Gemini API key vào ô bên dưới để bật AI.';
        else clearKeyHint();
    };
    // Lưu ngay khi dán/gõ (trước đây chỉ lưu khi rời khỏi ô)
    const onKey = () => {
        cfg.key = $('aiKey').value.trim();
        saveCfg(); refreshStatus();
        if (cfg.key.length > 10) clearKeyHint();
    };
    $('aiKey').addEventListener('input', onKey);
    $('aiKey').addEventListener('change', onKey);
    const onModel = () => { cfg.model = $('aiModel').value.trim() || DEFAULT_MODEL; saveCfg(); refreshStatus(); };
    $('aiModel').addEventListener('change', onModel);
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

    async function postOnce(model, body, timeoutMs) {
        const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent';
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), timeoutMs);
        try {
            return await fetch(url, {
                method: 'POST',
                signal: ctl.signal,
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.key.trim() },
                body
            });
        } finally { clearTimeout(timer); }
    }

    // Dịch lỗi của Google sang tiếng Việt dễ hiểu
    async function explainHttp(res) {
        let detail = '';
        try { const j = await res.json(); detail = (j && j.error && j.error.message) || ''; } catch (e) { }
        const s = res.status;
        if (s === 400 && /api key/i.test(detail)) return 'API key không hợp lệ — kiểm tra lại key đã dán.';
        if (s === 403) return 'Key bị từ chối (403). Nếu key có giới hạn "HTTP referrer", hãy thêm nqnhung.github.io/* vào danh sách cho phép.';
        if (s === 429) return 'Hết hạn mức miễn phí (429). Đợi một lúc hoặc dùng key khác.';
        return 'HTTP ' + s + (detail ? ': ' + detail.slice(0, 140) : '');
    }

    function parseReply(data) {
        const c = data && data.candidates && data.candidates[0];
        const parts = (c && c.content && c.content.parts) || [];
        const txt = parts.filter(p => !p.thought && typeof p.text === 'string').map(p => p.text).join('');
        if (!txt) {
            const why = (data && data.promptFeedback && data.promptFeedback.blockReason) || (c && c.finishReason) || '';
            throw new Error('AI không trả kết quả' + (why ? ' (' + why + ')' : ''));
        }
        return JSON.parse(txt.replace(/```json|```/g, '').trim());
    }

    async function callGemini(userText, timeoutMs = TIMEOUT_MS) {
        const body = JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM }] },
            contents: [{ role: 'user', parts: [{ text: userText }] }],
            generationConfig: { temperature: 0, responseMimeType: 'application/json' }
        });
        const models = [cfg.model, ...FALLBACK_MODELS.filter(m => m !== cfg.model)];
        let lastErr = null;
        for (const model of models) {
            const res = await postOnce(model, body, timeoutMs);
            if (res.status === 404) { lastErr = new Error('Model "' + model + '" không còn tồn tại (404)'); continue; }
            if (!res.ok) throw new Error(await explainHttp(res));
            if (model !== cfg.model) {          // tìm được model còn sống -> nhớ lại
                cfg.model = model; saveCfg();
                $('aiModel').value = model;
            }
            return parseReply(await res.json());
        }
        throw lastErr || new Error('Không gọi được model nào');
    }

    const errText = err => err && err.name === 'AbortError' ? 'quá thời gian chờ' : ((err && err.message) || 'lỗi không rõ');

    testBtn.onclick = async () => {
        onKey();
        if (cfg.key.length <= 10) { setStatus('err', 'Chưa nhập API key.'); return; }
        testBtn.disabled = true;
        setStatus('', 'Đang kiểm tra kết nối Gemini...');
        try {
            await callGemini('Danh sách (rowIdx|HỌ TÊN):\n0|NGUYỄN VĂN AN\n\nCâu nghe được: "Nguyễn Văn An"', 20000);
            setStatus('ok', '✓ AI hoạt động bình thường (model ' + cfg.model + ').');
        } catch (err) {
            setStatus('err', '✗ ' + errText(err));
        } finally { testBtn.disabled = false; }
    };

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

    // Cột đang chọn chứa ngày/số thay vì họ tên -> AI không thể dò được
    function nameColLooksWrong() {
        const sample = nameEntries.slice(0, 50);
        if (!sample.length) return false;
        return sample.filter(e => /\d/.test(e.name)).length / sample.length > 0.5;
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
        if (nameColLooksWrong()) {
            $('msg').textContent = 'Cột tên đang chọn chứa ngày/số, không phải Họ tên. Hãy chọn lại cột "Họ và tên" ở ô chọn cột phía trên.';
            if (fallback) fallback();
            return;
        }
        busy = true;
        $('msg').textContent = 'AI đang phân tích...';
        let data;
        try {
            data = await callGemini('Danh sách (rowIdx|HỌ TÊN):\n' + buildRoster(text) + '\n\nCâu nghe được: "' + text + '"');
        } catch (err) {
            $('msg').textContent = 'AI lỗi (' + errText(err) + ') — chuyển sang dò thường.';
            setStatus('err', '✗ ' + errText(err));
            if (fallback) fallback();
            return;
        } finally { busy = false; }
        $('msg').textContent = '';
        setStatus('ok', '✓ AI hoạt động (model ' + cfg.model + ').');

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
        const small = document.querySelector('#result small');
        if (small) small.style.whiteSpace = 'pre-line';

        notifyFeedback(ask.length || none.length ? 'warn' : 'mgr', 'Đã tô ' + ok.length + ' thí sinh' + (ask.length ? ', cần xác nhận ' + ask.length : ''), resumeMic(250));
    };
})();