// SakuKeluarga — the site itself: hash routing, seven sections, and every
// control wired to the data. All state lives in memory for this visit:
// the chosen month, transactions you add, budget limits you edit, savings
// contributions and bills you mark paid all update the totals live.

const state = {
  month: '2026-11',
  added: { '2026-09': [], '2026-10': [], '2026-11': [] }, // extra expense rows
  extraGoals: {},        // goalId -> added rupiah
  limits: {},            // categoryId -> edited monthly limit
  paidBills: {},         // bill index -> true once marked paid
  filterCat: 'semua',
  filterKind: 'semua',
  sortBy: 'tanggal',
  reportTab: 'kategori',
};

function rp(n) {
  return 'Rp ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
function rpShort(n) {
  if (Math.abs(n) >= 1000000) return 'Rp ' + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1).replace('.', ',') + ' jt';
  if (Math.abs(n) >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return rp(n);
}
function catById(id) { return CATEGORIES.find((c) => c.id === id); }
function limitOf(cat) { return state.limits[cat.id] != null ? state.limits[cat.id] : cat.limit; }

function monthRows(key) {
  const m = MONTHS[key];
  return {
    label: m.label,
    income: m.income.slice(),
    expenses: m.expenses.concat(state.added[key] || []),
  };
}
function monthTotals(key) {
  const rows = monthRows(key);
  const income = rows.income.reduce((s, r) => s + r[3], 0);
  const expense = rows.expenses.reduce((s, r) => s + r[3], 0);
  const byCat = {};
  CATEGORIES.forEach((c) => { byCat[c.id] = 0; });
  rows.expenses.forEach((r) => { byCat[r[2]] = (byCat[r[2]] || 0) + r[3]; });
  const byIncome = {};
  rows.income.forEach((r) => { byIncome[r[2]] = (byIncome[r[2]] || 0) + r[3]; });
  return { income, expense, surplus: income - expense, byCat, byIncome, rows };
}
function monthKeyOf(dateStr) { return dateStr.slice(0, 7); }
function dayLabel(key, day) {
  const parts = key.split('-');
  return day + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][+parts[1] - 1] + ' ' + parts[0];
}
function dueLabel(due) {
  const p = due.split('-');
  return +p[2] + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][+p[1] - 1] + ' ' + p[0];
}
function pct(a, b) { return b > 0 ? (a / b) * 100 : 0; }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

// ---------- shared bits ----------

function kpiCards(t) {
  const rate = t.income > 0 ? Math.round((t.surplus / t.income) * 100) : 0;
  return '<section class="kpis">'
    + '<article class="kpi"><span class="kpi-label">Pemasukan</span><strong>' + rp(t.income) + '</strong><span class="kpi-sub">Gaji, usaha &amp; lainnya</span></article>'
    + '<article class="kpi"><span class="kpi-label">Pengeluaran</span><strong>' + rp(t.expense) + '</strong><span class="kpi-sub">' + t.rows.expenses.length + ' transaksi tercatat</span></article>'
    + '<article class="kpi good"><span class="kpi-label">Sisa / Ditabung</span><strong>' + rp(t.surplus) + '</strong><span class="kpi-sub">' + rate + '% dari pemasukan bulan ini</span></article>'
    + '<article class="kpi"><span class="kpi-label">Anggaran terpakai</span><strong>' + Math.round(pct(t.expense, CATEGORIES.reduce((s, c) => s + limitOf(c), 0))) + '%</strong><span class="kpi-sub">dari total amplop ' + rp(CATEGORIES.reduce((s, c) => s + limitOf(c), 0)) + '</span></article>'
    + '</section>';
}

function envelopeRows(t, withEdit) {
  return CATEGORIES.map((c) => {
    const spent = t.byCat[c.id] || 0;
    const lim = limitOf(c);
    const left = lim - spent;
    const p = pct(spent, lim);
    const over = spent > lim;
    const edit = withEdit
      ? '<label class="limit-edit">Batas <input type="number" min="0" step="50000" value="' + lim + '" data-limit="' + c.id + '" aria-label="Batas anggaran ' + esc(c.name) + '"> </label>'
      : '<span class="env-limit">' + rpShort(lim) + '</span>';
    return '<div class="env">'
      + '<div class="env-head"><span class="dot" style="background:' + c.color + '"></span><strong>' + esc(c.name) + '</strong>' + edit + '</div>'
      + progressBar(p)
      + '<div class="env-nums"><span>Terpakai <b>' + rp(spent) + '</b> (' + Math.round(p) + '%)</span><span class="' + (over ? 'over-text' : 'left-text') + '">' + (over ? 'Lebih ' + rp(-left) : 'Sisa ' + rp(left)) + '</span></div>'
      + '</div>';
  }).join('');
}

// ---------- views ----------

function viewDashboard() {
  const t = monthTotals(state.month);
  const over = CATEGORIES.filter((c) => (t.byCat[c.id] || 0) > limitOf(c));
  const topCats = CATEGORIES.map((c) => ({ c, v: t.byCat[c.id] || 0 })).sort((a, b) => b.v - a.v).slice(0, 3);
  const donutRows = CATEGORIES.map((c) => ({ label: c.name, value: t.byCat[c.id] || 0, color: c.color })).filter((r) => r.value > 0);
  const unpaid = BILLS.filter((b, i) => !b.paid && !state.paidBills[i]);
  const nextBill = unpaid.slice().sort((a, b) => a.due.localeCompare(b.due))[0];
  const goalRows = GOALS.map((g) => {
    const saved = g.saved + (state.extraGoals[g.id] || 0);
    return '<li><div class="goal-mini"><strong>' + esc(g.name) + '</strong><span>' + rp(saved) + ' / ' + rp(g.target) + '</span></div>' + progressBar(pct(saved, g.target)) + '</li>';
  }).join('');
  return '<h1>Ringkasan ' + esc(t.rows.label) + '</h1>'
    + '<p class="lede">Keluarga Wijaya — ' + esc(HOUSEHOLD.members) + ', ' + esc(HOUSEHOLD.city) + '. Semua angka dihitung dari transaksi yang tercatat bulan ini.</p>'
    + kpiCards(t)
    + '<div class="grid-2">'
    + '<section class="card"><h2>Ke mana uang pergi</h2>' + svgDonut(donutRows, t.expense, { fmt: rpShort }) + '</section>'
    + '<section class="card"><h2>Amplop terbesar</h2>' + topCats.map((x) => '<div class="env"><div class="env-head"><span class="dot" style="background:' + x.c.color + '"></span><strong>' + esc(x.c.name) + '</strong><span class="env-limit">' + rp(x.v) + '</span></div>' + progressBar(pct(x.v, limitOf(x.c))) + '<div class="env-nums"><span>' + Math.round(pct(x.v, limitOf(x.c))) + '% dari batas ' + rp(limitOf(x.c)) + '</span><a href="#/anggaran">Lihat anggaran &rarr;</a></div></div>').join('')
    + (over.length ? '<p class="warn">Melewati batas: ' + over.map((c) => esc(c.name)).join(', ') + '. <a href="#/anggaran">Sesuaikan amplopnya</a>.</p>' : '<p class="ok">Semua amplop masih dalam batas bulan ini.</p>')
    + '</section></div>'
    + '<section class="card"><h2>Tren 12 bulan — pemasukan vs pengeluaran</h2>'
    + svgLine(
      [{ name: 'Pemasukan', color: '#2e6b3e', values: TREND.map((r) => r.income) }, { name: 'Pengeluaran', color: '#a83226', values: TREND.map((r) => r.expense) }],
      TREND.map((r) => r.m), { fmt: rpShort })
    + '<p class="note">Juni 2026 paling boros (liburan sekolah, ' + rp(12750000) + '). Oktober paling hemat: sisa ' + rp(3910000) + '.</p></section>'
    + '<div class="grid-2">'
    + '<section class="card"><h2>Tagihan terdekat</h2>' + (nextBill
      ? '<p class="bill-next"><strong>' + esc(nextBill.name) + '</strong> — jatuh tempo <b>' + dueLabel(nextBill.due) + '</b>, sebesar <b>' + rp(nextBill.amount) + '</b>.</p><p>Total tagihan Desember yang belum dibayar: <b>' + rp(unpaid.reduce((s, b) => s + b.amount, 0)) + '</b> dari ' + unpaid.length + ' tagihan.</p><p><a class="btn" href="#/tagihan">Lihat semua tagihan</a></p>'
      : '<p class="ok">Semua tagihan sudah lunas.</p>') + '</section>'
    + '<section class="card"><h2>Tabungan berjalan</h2><ul class="goals-mini">' + goalRows + '</ul><p><a class="btn" href="#/tabungan">Kelola tabungan</a></p></section>'
    + '</div>';
}

function viewTransactions() {
  const t = monthTotals(state.month);
  let rows = t.rows.expenses.map((r) => ({ day: r[0], desc: r[1], cat: r[2], amount: r[3], kind: 'Keluar' }))
    .concat(t.rows.income.map((r) => ({ day: r[0], desc: r[1], cat: r[2], amount: r[3], kind: 'Masuk' })));
  if (state.filterCat !== 'semua') rows = rows.filter((r) => r.cat === state.filterCat || (state.filterCat === 'masuk' && r.kind === 'Masuk'));
  if (state.filterKind !== 'semua') rows = rows.filter((r) => r.kind === state.filterKind);
  if (state.sortBy === 'tanggal') rows.sort((a, b) => b.day - a.day || b.amount - a.amount);
  if (state.sortBy === 'terbesar') rows.sort((a, b) => b.amount - a.amount);
  if (state.sortBy === 'terkecil') rows.sort((a, b) => a.amount - b.amount);
  if (state.sortBy === 'nama') rows.sort((a, b) => a.desc.localeCompare(b.desc));
  const chips = ['semua'].concat(CATEGORIES.map((c) => c.id)).map((id) => {
    const label = id === 'semua' ? 'Semua kategori' : catById(id).name;
    return '<button class="chip' + (state.filterCat === id ? ' on' : '') + '" data-filter-cat="' + id + '">' + esc(label) + '</button>';
  }).join('');
  const body = rows.map((r) => {
    const catName = r.kind === 'Masuk' ? r.cat : catById(r.cat).name;
    return '<tr><td>' + dayLabel(state.month, r.day) + '</td><td>' + esc(r.desc) + '</td><td>' + esc(catName) + '</td><td class="' + (r.kind === 'Masuk' ? 'in' : 'out') + '">' + (r.kind === 'Masuk' ? '+' : '−') + ' ' + rp(r.amount) + '</td></tr>';
  }).join('');
  return '<h1>Transaksi — ' + esc(t.rows.label) + '</h1>'
    + '<p class="lede">' + rows.length + ' baris ditampilkan. Pemasukan ' + rp(t.income) + ' · Pengeluaran ' + rp(t.expense) + ' · Sisa ' + rp(t.surplus) + '.</p>'
    + '<div class="filters"><div class="chips">' + chips + '</div>'
    + '<label>Jenis <select data-sort-kind><option value="semua"' + (state.filterKind === 'semua' ? ' selected' : '') + '>Masuk + Keluar</option><option value="Masuk"' + (state.filterKind === 'Masuk' ? ' selected' : '') + '>Pemasukan saja</option><option value="Keluar"' + (state.filterKind === 'Keluar' ? ' selected' : '') + '>Pengeluaran saja</option></select></label>'
    + '<label>Urutkan <select data-sort-by><option value="tanggal"' + (state.sortBy === 'tanggal' ? ' selected' : '') + '>Tanggal terbaru</option><option value="terbesar"' + (state.sortBy === 'terbesar' ? ' selected' : '') + '>Nominal terbesar</option><option value="terkecil"' + (state.sortBy === 'terkecil' ? ' selected' : '') + '>Nominal terkecil</option><option value="nama"' + (state.sortBy === 'nama' ? ' selected' : '') + '>Nama A–Z</option></select></label></div>'
    + '<section class="card"><h2>Tambah transaksi</h2><form id="add-form" class="form-grid">'
    + '<label>Tanggal <input type="number" name="day" min="1" max="31" value="27" required></label>'
    + '<label>Nama <input type="text" name="desc" maxlength="60" placeholder="cth. Belanja sayur" required></label>'
    + '<label>Kategori <select name="cat">' + CATEGORIES.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') + '</select></label>'
    + '<label>Nominal (Rp) <input type="number" name="amount" min="1000" step="1000" value="50000" required></label>'
    + '<button class="btn" type="submit">Tambah pengeluaran</button></form>'
    + '<p class="note">Transaksi baru langsung masuk tabel dan mengurangi sisa anggaran kategori itu.</p></section>'
    + '<div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Uraian</th><th>Kategori</th><th class="num">Nominal</th></tr></thead><tbody>' + (body || '<tr><td colspan="4">Tidak ada transaksi untuk filter ini.</td></tr>') + '</tbody></table></div>';
}

function viewBudget() {
  const t = monthTotals(state.month);
  const totalLimit = CATEGORIES.reduce((s, c) => s + limitOf(c), 0);
  return '<h1>Anggaran ' + esc(t.rows.label) + '</h1>'
    + '<p class="lede">Metode amplop: setiap kategori punya batas bulanan. Ubah batasnya di bawah — sisa dan persentase terpakai langsung berubah. Total amplop <b>' + rp(totalLimit) + '</b>, terpakai <b>' + rp(t.expense) + '</b>.</p>'
    + '<section class="card env-list">' + envelopeRows(t, true) + '</section>'
    + '<section class="card"><h2>Perbandingan batas vs terpakai</h2>'
    + svgHBars(CATEGORIES.map((c) => ({ label: c.name, value: t.byCat[c.id] || 0, color: c.color })), { fmt: rpShort })
    + '<p class="note">Batang menunjukkan yang sudah terpakai; batas tiap kategori tertulis di daftar amplop di atas.</p></section>';
}

function viewSavings() {
  const totalSaved = GOALS.reduce((s, g) => s + g.saved + (state.extraGoals[g.id] || 0), 0);
  const totalTarget = GOALS.reduce((s, g) => s + g.target, 0);
  const cards = GOALS.map((g) => {
    const saved = g.saved + (state.extraGoals[g.id] || 0);
    const p = pct(saved, g.target);
    return '<article class="card goal-card"><h2>' + esc(g.name) + '</h2><p class="goal-nums"><strong>' + rp(saved) + '</strong> dari ' + rp(g.target) + ' (' + Math.round(p) + '%)</p>'
      + progressBar(p)
      + '<p class="note">' + esc(g.note) + '</p>'
      + '<div class="goal-btns"><span>Tambah dana:</span>'
      + '<button class="btn small" data-goal="' + g.id + '" data-add="100000">+ Rp 100 rb</button>'
      + '<button class="btn small" data-goal="' + g.id + '" data-add="250000">+ Rp 250 rb</button>'
      + '<button class="btn small" data-goal="' + g.id + '" data-add="500000">+ Rp 500 rb</button></div>'
      + '<p class="goal-left">' + (saved >= g.target ? 'Target tercapai.' : 'Kurang ' + rp(g.target - saved) + ' lagi.') + '</p></article>';
  }).join('');
  return '<h1>Tabungan &amp; Tujuan</h1>'
    + '<p class="lede">Total terkumpul <b>' + rp(totalSaved) + '</b> dari target <b>' + rp(totalTarget) + '</b> (' + Math.round(pct(totalSaved, totalTarget)) + '%). Tekan tombol tambah dana — progres dan total langsung berubah.</p>'
    + '<div class="grid-2">' + cards + '</div>';
}

function viewBills() {
  const upcoming = BILLS.map((b, i) => ({ b, i })).filter((x) => !x.b.paid && !state.paidBills[x.i]).sort((a, b2) => a.b.due.localeCompare(b2.b.due));
  const paid = BILLS.map((b, i) => ({ b, i })).filter((x) => x.b.paid || state.paidBills[x.i]).sort((a, b2) => b2.b.due.localeCompare(a.b.due));
  const totalUp = upcoming.reduce((s, x) => s + x.b.amount, 0);
  const row = (x, isPaid) => '<tr><td>' + esc(x.b.name) + '</td><td>' + esc(catById(x.b.category).name) + '</td><td>' + dueLabel(x.b.due) + '</td><td class="num">' + rp(x.b.amount) + '</td><td>'
    + (isPaid ? '<span class="tag paid">Lunas</span>' : '<button class="btn small" data-pay-bill="' + x.i + '">Tandai lunas</button>') + '</td></tr>';
  return '<h1>Tagihan &amp; Pengingat</h1>'
    + '<p class="lede">Tagihan Desember 2026 yang belum dibayar: <b>' + rp(totalUp) + '</b> (' + upcoming.length + ' tagihan). Tandai lunas saat sudah dibayar — tagihan pindah ke riwayat di bawah.</p>'
    + '<section class="card"><h2>Belum dibayar</h2><div class="table-wrap"><table><thead><tr><th>Tagihan</th><th>Kategori</th><th>Jatuh tempo</th><th class="num">Nominal</th><th>Status</th></tr></thead><tbody>'
    + (upcoming.map((x) => row(x, false)).join('') || '<tr><td colspan="5">Semua tagihan sudah lunas.</td></tr>') + '</tbody></table></div></section>'
    + '<section class="card"><h2>Sudah dibayar</h2><div class="table-wrap"><table><thead><tr><th>Tagihan</th><th>Kategori</th><th>Jatuh tempo</th><th class="num">Nominal</th><th>Status</th></tr></thead><tbody>'
    + (paid.map((x) => row(x, true)).join('') || '<tr><td colspan="5">Belum ada tagihan lunas.</td></tr>') + '</tbody></table></div></section>';
}

function viewReports() {
  const t = monthTotals(state.month);
  const tabs = [['kategori', 'Per Kategori'], ['tren', 'Tren Bulanan'], ['terbesar', 'Pengeluaran Terbesar']].map(([id, label]) =>
    '<button class="tab' + (state.reportTab === id ? ' on' : '') + '" data-report-tab="' + id + '">' + label + '</button>').join('');
  let body = '';
  if (state.reportTab === 'kategori') {
    const rows = CATEGORIES.map((c) => ({ label: c.name, value: t.byCat[c.id] || 0, color: c.color })).sort((a, b) => b.value - a.value);
    body = '<h2>Pengeluaran per kategori — ' + esc(t.rows.label) + '</h2>' + svgHBars(rows, { fmt: rpShort })
      + '<p class="note">Kategori terbesar bulan ini: <b>' + esc(rows[0].label) + '</b> (' + rp(rows[0].value) + ', ' + Math.round(pct(rows[0].value, t.expense)) + '% dari semua pengeluaran).</p>';
  } else if (state.reportTab === 'tren') {
    body = '<h2>Tren 12 bulan — pemasukan vs pengeluaran</h2>'
      + svgLine(
        [{ name: 'Pemasukan', color: '#2e6b3e', values: TREND.map((r) => r.income) }, { name: 'Pengeluaran', color: '#a83226', values: TREND.map((r) => r.expense) }],
        TREND.map((r) => r.m), { fmt: rpShort })
      + '<div class="table-wrap"><table><thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Sisa</th></tr></thead><tbody>'
      + TREND.map((r) => '<tr><td>' + esc(r.m) + '</td><td class="num">' + rp(r.income) + '</td><td class="num">' + rp(r.expense) + '</td><td class="num">' + rp(r.income - r.expense) + '</td></tr>').join('')
      + '</tbody></table></div>';
  } else {
    const top = t.rows.expenses.slice().sort((a, b) => b[3] - a[3]).slice(0, 5);
    body = '<h2>5 pengeluaran terbesar — ' + esc(t.rows.label) + '</h2>'
      + svgVBars(top.map((r) => ({ label: dayLabel(state.month, r[0]).split(' ')[0] + ' ' + r[1].slice(0, 12), value: r[3], color: catById(r[2]).color })), { fmt: rpShort })
      + '<div class="table-wrap"><table><thead><tr><th>#</th><th>Tanggal</th><th>Uraian</th><th>Kategori</th><th class="num">Nominal</th></tr></thead><tbody>'
      + top.map((r, i) => '<tr><td>' + (i + 1) + '</td><td>' + dayLabel(state.month, r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(catById(r[2]).name) + '</td><td class="num">' + rp(r[3]) + '</td></tr>').join('')
      + '</tbody></table></div>';
  }
  const over = CATEGORIES.filter((c) => (t.byCat[c.id] || 0) > limitOf(c));
  const insight = '<section class="card"><h2>Yang bisa dilakukan bulan depan</h2><ul class="tips">'
    + '<li>Tingkat tabungan bulan ini <b>' + Math.round(pct(t.surplus, t.income)) + '%</b> dari pemasukan (' + rp(t.surplus) + '). Target sehat: 20%.</li>'
    + (over.length ? '<li><b>' + over.map((c) => esc(c.name)).join(', ') + '</b> melewati batas. Pangkas Rp 100–200 ribu dari kategori ini, atau naikkan batasnya bila memang kebutuhan.</li>' : '<li>Tidak ada kategori yang melewati batas bulan ini — pertahankan.</li>')
    + '<li>Tagihan tetap (SPP dua anak, listrik, cicilan motor) memakai ' + rp(3935000) + ' per bulan; sisihkan di awal gajian supaya tidak terpakai belanja.</li>'
    + '</ul></section>';
  return '<h1>Laporan &amp; Wawasan</h1><p class="lede">Ringkasan yang bisa dipakai untuk memutuskan bulan depan — semua dihitung dari data ' + esc(t.rows.label) + '.</p>'
    + '<div class="tabs">' + tabs + '</div><section class="card">' + body + '</section>' + insight;
}

function viewGuide() {
  return '<h1>Panduan &amp; Metode</h1><p class="lede">Cara keluarga ini mengatur uang — dan cara memakai situs ini.</p>'
    + '<section class="card"><h2>Metode amplop</h2><p>Setiap awal bulan, pemasukan dibagi ke dalam amplop per kategori (lihat <a href="#/anggaran">Anggaran</a>). Uang di satu amplop hanya dipakai untuk kategorinya. Bila satu amplop habis, keluarga memilih: berhenti belanja di kategori itu, atau memindahkan sisa dari amplop lain — dengan sadar, bukan diam-diam.</p>'
    + '<h2>Aturan 50 / 30 / 20</h2><p>Patokan yang dipakai: sekitar 50% pemasukan untuk kebutuhan (rumah, belanja harian, transport, pendidikan, kesehatan), 30% untuk keinginan (hiburan, makan di luar), 20% untuk tabungan dan cicilan. Bulan November 2026: kebutuhan ' + rp(8585000) + ' (57%), keinginan ' + rp(1685000) + ' (11%), tabungan + cicilan ' + rp(4905000) + ' (32% — di atas target karena cicilan motor).</p>'
    + '<h2>Gajian dulu, belanja kemudian</h2><p>Di tanggal 1, begitu gaji masuk, keluarga langsung memindahkan dana darurat dan cicilan ke rekening terpisah. Tagihan yang jatuh tempo di awal bulan dibayar di minggu pertama (lihat <a href="#/tagihan">Tagihan</a>), supaya sisa uang yang terlihat memang uang yang boleh dibelanjakan.</p></section>'
    + '<section class="card"><h2>Cara memakai situs ini</h2><ol class="howto">'
    + '<li><b>Pilih bulan</b> di bilah atas untuk melihat September, Oktober, atau November 2026.</li>'
    + '<li><b>Beranda</b> memberi ringkasan: pemasukan, pengeluaran, sisa, dan tagihan terdekat.</li>'
    + '<li><b>Transaksi</b> mencatat setiap pemasukan dan pengeluaran; saring per kategori, urutkan, atau tambah baris baru — total langsung berubah.</li>'
    + '<li><b>Anggaran</b> menunjukkan amplop tiap kategori; ubah batasnya bila kebutuhan berubah.</li>'
    + '<li><b>Tabungan</b> melacak tujuan jangka pendek dan panjang; tambah dana kapan saja.</li>'
    + '<li><b>Tagihan</b> mengingatkan jatuh tempo; tandai lunas setelah dibayar.</li>'
    + '<li><b>Laporan</b> membandingkan bulan dan kategori, lalu memberi saran konkret.</li>'
    + '</ol></section>'
    + '<section class="card"><h2>Tentang data di situs ini</h2><p>' + esc(HOUSEHOLD.name) + ' adalah keluarga fiktif (' + esc(HOUSEHOLD.members) + ') di ' + esc(HOUSEHOLD.city) + '. Angka-angka di situs ini adalah contoh yang dibuat agar konsisten: setiap total dihitung dari baris transaksi yang sama, sehingga tabel, grafik, dan amplop selalu cocok. Situs ini berjalan sepenuhnya offline dari file statis — tidak ada data yang dikirim ke mana pun.</p></section>';
}

// ---------- router ----------

const ROUTES = [
  ['/', 'Beranda', viewDashboard],
  ['/transaksi', 'Transaksi', viewTransactions],
  ['/anggaran', 'Anggaran', viewBudget],
  ['/tabungan', 'Tabungan', viewSavings],
  ['/tagihan', 'Tagihan', viewBills],
  ['/laporan', 'Laporan', viewReports],
  ['/panduan', 'Panduan', viewGuide],
];

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  const found = ROUTES.find(([p]) => p === hash) || ROUTES[0];
  return found;
}

function render() {
  const [, , fn] = route();
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('on', a.getAttribute('href') === '#' + route()[0]);
  });
  document.getElementById('month').value = state.month;
  document.getElementById('view').innerHTML = fn();
  window.scrollTo(0, 0);
}

document.addEventListener('click', (e) => {
  const chip = e.target.closest('[data-filter-cat]');
  if (chip) { state.filterCat = chip.getAttribute('data-filter-cat'); render(); return; }
  const tab = e.target.closest('[data-report-tab]');
  if (tab) { state.reportTab = tab.getAttribute('data-report-tab'); render(); return; }
  const goalBtn = e.target.closest('[data-goal]');
  if (goalBtn) {
    const id = goalBtn.getAttribute('data-goal');
    state.extraGoals[id] = (state.extraGoals[id] || 0) + parseInt(goalBtn.getAttribute('data-add'), 10);
    render(); return;
  }
  const payBtn = e.target.closest('[data-pay-bill]');
  if (payBtn) {
    state.paidBills[payBtn.getAttribute('data-pay-bill')] = true;
    render();
  }
});

document.addEventListener('change', (e) => {
  if (e.target.matches('[data-limit]')) {
    const v = parseInt(e.target.value, 10);
    if (!isNaN(v) && v >= 0) state.limits[e.target.getAttribute('data-limit')] = v;
    render(); return;
  }
  if (e.target.matches('[data-sort-by]')) { state.sortBy = e.target.value; render(); return; }
  if (e.target.matches('[data-sort-kind]')) { state.filterKind = e.target.value; render(); return; }
  if (e.target.id === 'month') { state.month = e.target.value; render(); }
});

document.addEventListener('submit', (e) => {
  if (e.target.id !== 'add-form') return;
  e.preventDefault();
  const f = new FormData(e.target);
  const day = Math.max(1, Math.min(31, parseInt(f.get('day'), 10) || 1));
  const desc = String(f.get('desc') || '').trim().slice(0, 60) || 'Pengeluaran';
  const cat = String(f.get('cat'));
  const amount = Math.max(1000, parseInt(f.get('amount'), 10) || 1000);
  state.added[state.month].push([day, desc, cat, amount]);
  render();
});

window.addEventListener('hashchange', render);
render();
