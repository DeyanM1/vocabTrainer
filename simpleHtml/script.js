
let fd = null, lm = 'u', sess = null, flp = false;
const DC = {};

document.getElementById('fi').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = ev => {
        try {
            const d = JSON.parse(ev.target.result);
            if (!Array.isArray(d.cards)) throw 0;
            fd = { name: f.name, cards: d.cards };
            onLoad();
        } catch { toast('Ungültige Datei!'); }
    };
    r.readAsText(f);
    e.target.value = '';
});

function onLoad() {
    updStats();
    document.getElementById('b-learn').disabled = false;
    document.getElementById('b-edit').disabled = false;
    document.getElementById('fz').classList.add('has');
    document.getElementById('fname').textContent = fd.name;
    document.getElementById('hstats').style.display = 'grid';
    document.getElementById('fsub').textContent = fd.cards.length + ' Karten geladen';
    toast('Datei geladen ✓');
}

function updStats() {
    if (!fd) return;
    const k = fd.cards.filter(c => c.known).length;
    document.getElementById('st-t').textContent = fd.cards.length;
    document.getElementById('st-k').textContent = k;
    document.getElementById('st-u').textContent = fd.cards.length - k;
    if (fd) document.getElementById('fsub').textContent = fd.cards.length + ' Karten';
}

function newFile() {
    fd = { name: 'vokabeln.vkd', cards: [] };
    onLoad(); goEdit();
}

function go(id) {
    document.querySelectorAll('.scr').forEach(s => s.classList.remove('on'));
    document.getElementById('s-' + id).classList.add('on');
}

function goEdit() { go('edit'); renderList(); requestAnimationFrame(() => { initC('de'); initC('fr'); }); }
function goLearnSetup() { go('lsetup'); updLCnt(); }

function renderList() {
    const cl = document.getElementById('clist');
    document.getElementById('ecnt').textContent = (fd ? fd.cards.length : 0) + ' Karten';
    if (!fd || !fd.cards.length) { cl.innerHTML = '<div class="empty">Noch keine Karten — füge unten neue hinzu!</div>'; return; }
    cl.innerHTML = '';
    fd.cards.forEach(card => {
        const row = document.createElement('div'); row.className = 'cr';
        row.appendChild(mkThumb(card.de)); row.appendChild(mkThumb(card.fr));
        const badge = document.createElement('span'); badge.className = 'kb ' + (card.known ? 'y' : 'n');
        badge.textContent = card.known ? '✓' : '?'; row.appendChild(badge);
        const del = document.createElement('div'); del.className = 'db'; del.textContent = '✕';
        del.onclick = () => { fd.cards = fd.cards.filter(c => c.id !== card.id); renderList(); updStats(); toast('Gelöscht'); };
        row.appendChild(del); cl.appendChild(row);
    });
}

function mkThumb(src) {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 30;
    cv.style.cssText = 'width:64px;height:30px;flex-shrink:0;background:#0f0f13;border-radius:4px';
    const img = new Image();
    img.onload = () => {
        const ctx = cv.getContext('2d');
        const s = Math.min(60 / img.width, 26 / img.height);
        ctx.drawImage(img, (64 - img.width * s) / 2, (30 - img.height * s) / 2, img.width * s, img.height * s);
    };
    img.src = src; return cv;
}

function initC(id) {
    const wrap = document.getElementById(id === 'de' ? 'wd' : 'wf');
    const canvas = document.getElementById('c' + id);
    const dpr = window.devicePixelRatio || 1;
    const W = wrap.clientWidth || 380, H = 110;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.scale(dpr, dpr);
    ctx.strokeStyle = '#f0f0f5'; ctx.fillStyle = '#f0f0f5';
    ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    DC[id] = { ctx, W, H, on: false, lx: 0, ly: 0 };
    function pt(e) {
        const rect = canvas.getBoundingClientRect();
        return { x: (e.clientX - rect.left) * (W / rect.width), y: (e.clientY - rect.top) * (H / rect.height) };
    }
    canvas.onpointerdown = e => {
        e.preventDefault(); const p = pt(e); DC[id].on = true; DC[id].lx = p.x; DC[id].ly = p.y;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.2, 0, Math.PI * 2); ctx.fill();
    };
    canvas.onpointermove = e => {
        e.preventDefault(); if (!DC[id].on) return;
        const p = pt(e), pr = e.pressure > 0 ? e.pressure : 0.5;
        ctx.lineWidth = 1.5 + pr * 2.5; ctx.strokeStyle = '#f0f0f5'; ctx.fillStyle = '#f0f0f5';
        ctx.beginPath(); ctx.moveTo(DC[id].lx, DC[id].ly); ctx.lineTo(p.x, p.y); ctx.stroke();
        DC[id].lx = p.x; DC[id].ly = p.y;
    };
    canvas.onpointerup = canvas.onpointerleave = () => { if (DC[id]) DC[id].on = false; };
}

function clr(id) { const d = DC[id]; if (d) d.ctx.clearRect(0, 0, d.W, d.H); }

function isEmpty(id) {
    const c = document.getElementById('c' + id);
    return !c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(v => v > 0);
}

function addCard() {
    if (isEmpty('de') || isEmpty('fr')) { toast('Bitte beide Felder ausfüllen!'); return; }
    fd.cards.push({ id: Date.now(), de: document.getElementById('cde').toDataURL('image/png'), fr: document.getElementById('cfr').toDataURL('image/png'), known: false });
    clr('de'); clr('fr'); renderList(); updStats();
    document.getElementById('clist').scrollTop = 9999;
    toast('Karte hinzugefügt ✓');
}

function saveDown(goHome) {
    if (!fd) return;
    const blob = new Blob([JSON.stringify({ version: 1, cards: fd.cards })], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = fd.name; a.click();
    URL.revokeObjectURL(url);
    updStats(); toast('Gespeichert ✓');
    if (goHome) setTimeout(() => go('home'), 500);
}

function setLM(m) {
    lm = m;
    document.getElementById('tg-u').className = 'to' + (m === 'u' ? ' on' : '');
    document.getElementById('tg-a').className = 'to' + (m === 'a' ? ' on' : '');
    updLCnt();
}

function updLCnt() {
    if (!fd) return;
    const n = lm === 'a' ? fd.cards.length : fd.cards.filter(c => !c.known).length;
    document.getElementById('lcnt').textContent = n;
    document.getElementById('b-start').disabled = n === 0;
}

function startLearn() {
    if (!fd) return;
    const pool = (lm === 'a' ? [...fd.cards] : fd.cards.filter(c => !c.known)).sort(() => Math.random() - .5);
    if (!pool.length) { toast('Keine Karten!'); return; }
    sess = { cards: pool, i: 0, c: 0, w: 0 }; flp = false;
    go('learn'); showCard();
}

function showCard() {
    const card = sess.cards[sess.i]; flp = false;
    document.getElementById('lci').classList.remove('fl');
    document.getElementById('vrow').style.visibility = 'hidden';
    function drawOn(cid, src) {
        const cv = document.getElementById(cid); const dpr = window.devicePixelRatio || 1;
        cv.width = 260 * dpr; cv.height = 140 * dpr; cv.style.width = '260px'; cv.style.height = '140px';
        const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height);
        const img = new Image();
        img.onload = () => {
            const s = Math.min(cv.width / img.width, cv.height / img.height) * .8;
            ctx.drawImage(img, (cv.width - img.width * s) / 2, (cv.height - img.height * s) / 2, img.width * s, img.height * s);
        };
        img.src = src;
    }
    drawOn('lcf', card.de); drawOn('lcb', card.fr);
    document.getElementById('pfill').style.width = (sess.i / sess.cards.length * 100) + '%';
    document.getElementById('lprg').textContent = (sess.i + 1) + ' / ' + sess.cards.length;
    document.getElementById('lsc').innerHTML = '<span style="color:#22c55e">✓ ' + sess.c + '</span>  <span style="color:#EC4899">✗ ' + sess.w + '</span>';
}

function flipCard() {
    flp = !flp;
    document.getElementById('lci').classList.toggle('fl', flp);
    if (flp) document.getElementById('vrow').style.visibility = 'visible';
}

function vote(correct) {
    const card = sess.cards[sess.i];
    const orig = fd.cards.find(c => c.id === card.id);
    if (orig) orig.known = correct;
    if (correct) sess.c++; else sess.w++;
    sess.i++;
    if (sess.i >= sess.cards.length) {
        updStats();
        document.getElementById('r-rig').textContent = sess.c;
        document.getElementById('r-wro').textContent = sess.w;
        const tot = sess.c + sess.w;
        document.getElementById('res-sub').textContent = tot > 0 ? Math.round(sess.c / tot * 100) + '% richtig in dieser Runde' : '';
        go('res');
    } else { showCard(); }
}

function toast(msg) {
    const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2200);
}
