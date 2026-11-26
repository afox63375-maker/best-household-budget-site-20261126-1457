// SakuKeluarga — data for the Wijaya household (fictional), Bandung.
// All figures are in Indonesian rupiah. Every total the site shows is
// computed from these rows, so the tables, the envelopes and the charts
// always agree with each other. Months are keyed YYYY-MM; the site ships
// three months of line-by-line transactions plus a 12-month aggregate
// trend that matches those three months exactly.

const CATEGORIES = [
  { id: 'belanja',    name: 'Belanja Harian',  color: '#2e6b3e', limit: 3500000 },
  { id: 'makan',      name: 'Makan di Luar',   color: '#c08a1e', limit: 800000 },
  { id: 'transport',  name: 'Transport',       color: '#3e6b8e', limit: 1200000 },
  { id: 'rumah',      name: 'Rumah & Utilitas', color: '#7a5c3e', limit: 1500000 },
  { id: 'pendidikan', name: 'Pendidikan',      color: '#5b4a8a', limit: 2200000 },
  { id: 'kesehatan',  name: 'Kesehatan',       color: '#a83226', limit: 700000 },
  { id: 'hiburan',    name: 'Hiburan',         color: '#b85c8a', limit: 900000 },
  { id: 'cicilan',    name: 'Cicilan',         color: '#5c665e', limit: 1250000 },
];

const INCOME_SOURCES = ['Gaji', 'Usaha', 'Lainnya'];

// Expense row: [day, description, categoryId, amount]
// Income row:  [day, description, source, amount]
const MONTHS = {
  '2026-11': {
    label: 'November 2026',
    income: [
      [1, 'Gaji Ayah — PT Nusantara', 'Gaji', 9500000],
      [1, 'Gaji Ibu — Guru SD', 'Gaji', 3500000],
      [7, 'Usaha Kue — Pesanan 1', 'Usaha', 1200000],
      [15, 'Usaha Kue — Pesanan 2', 'Usaha', 800000],
      [21, 'Bunga Tabungan & Cashback', 'Lainnya', 175000],
    ],
    expenses: [
      [2, 'Pasar Tradisional', 'belanja', 385000],
      [5, 'Supermarket Mingguan', 'belanja', 642000],
      [9, 'Pasar Tradisional', 'belanja', 298000],
      [12, 'Supermarket Mingguan', 'belanja', 571000],
      [16, 'Pasar Tradisional', 'belanja', 344000],
      [19, 'Supermarket Mingguan', 'belanja', 598000],
      [23, 'Pasar Tradisional', 'belanja', 372000],
      [3, 'Warung Makan Keluarga', 'makan', 145000],
      [10, 'Restoran Akhir Pekan', 'makan', 320000],
      [17, 'Jajan Anak Sekolah', 'makan', 85000],
      [24, 'Restoran Akhir Pekan', 'makan', 215000],
      [1, 'Bensin Motor', 'transport', 120000],
      [7, 'Bensin Mobil', 'transport', 350000],
      [8, 'Parkir & Tol', 'transport', 95000],
      [14, 'Bensin Motor', 'transport', 120000],
      [15, 'Ojek Online', 'transport', 105000],
      [21, 'Bensin Mobil', 'transport', 350000],
      [5, 'Listrik PLN', 'rumah', 685000],
      [6, 'Air PDAM', 'rumah', 210000],
      [10, 'Internet Rumah', 'rumah', 350000],
      [18, 'Iuran Keamanan & Kebersihan', 'rumah', 200000],
      [3, 'SPP Anak Pertama', 'pendidikan', 1250000],
      [3, 'SPP Anak Kedua', 'pendidikan', 750000],
      [12, 'Buku & Alat Tulis', 'pendidikan', 150000],
      [8, 'BPJS Kesehatan', 'kesehatan', 280000],
      [15, 'Apotek & Vitamin', 'kesehatan', 210000],
      [22, 'Periksa Gigi Anak', 'kesehatan', 150000],
      [7, 'Bioskop Keluarga', 'hiburan', 380000],
      [14, 'Langganan Streaming', 'hiburan', 149000],
      [21, 'Mainan Anak', 'hiburan', 241000],
      [28, 'Bioskop Akhir Pekan', 'hiburan', 150000],
      [20, 'Cicilan Motor', 'cicilan', 1250000],
    ],
  },
  '2026-10': {
    label: 'Oktober 2026',
    income: [
      [1, 'Gaji Ayah — PT Nusantara', 'Gaji', 9500000],
      [1, 'Gaji Ibu — Guru SD', 'Gaji', 3500000],
      [8, 'Usaha Kue — Pesanan 1', 'Usaha', 950000],
      [18, 'Usaha Kue — Pesanan 2', 'Usaha', 700000],
      [25, 'Cashback Belanja', 'Lainnya', 120000],
    ],
    expenses: [
      [2, 'Pasar Tradisional', 'belanja', 412000],
      [6, 'Supermarket Mingguan', 'belanja', 588000],
      [10, 'Pasar Tradisional', 'belanja', 341000],
      [15, 'Supermarket Mingguan', 'belanja', 602000],
      [20, 'Pasar Tradisional', 'belanja', 377000],
      [26, 'Supermarket Mingguan', 'belanja', 730000],
      [4, 'Warung Makan Keluarga', 'makan', 130000],
      [11, 'Restoran Akhir Pekan', 'makan', 310000],
      [18, 'Jajan Anak Sekolah', 'makan', 95000],
      [25, 'Restoran Akhir Pekan', 'makan', 155000],
      [3, 'Bensin Motor', 'transport', 120000],
      [8, 'Bensin Mobil', 'transport', 330000],
      [12, 'Parkir & Tol', 'transport', 90000],
      [17, 'Bensin Motor', 'transport', 110000],
      [22, 'Ojek Online', 'transport', 80000],
      [27, 'Bensin Mobil', 'transport', 350000],
      [5, 'Listrik PLN', 'rumah', 640000],
      [6, 'Air PDAM', 'rumah', 195000],
      [10, 'Internet Rumah', 'rumah', 355000],
      [18, 'Iuran Keamanan & Kebersihan', 'rumah', 200000],
      [3, 'SPP Anak Pertama', 'pendidikan', 1250000],
      [3, 'SPP Anak Kedua', 'pendidikan', 750000],
      [14, 'Buku & Alat Tulis', 'pendidikan', 100000],
      [8, 'BPJS Kesehatan', 'kesehatan', 280000],
      [19, 'Apotek & Vitamin', 'kesehatan', 240000],
      [9, 'Bioskop Keluarga', 'hiburan', 340000],
      [14, 'Langganan Streaming', 'hiburan', 149000],
      [23, 'Mainan Anak', 'hiburan', 291000],
      [20, 'Cicilan Motor', 'cicilan', 1250000],
    ],
  },
  '2026-09': {
    label: 'September 2026',
    income: [
      [1, 'Gaji Ayah — PT Nusantara', 'Gaji', 9500000],
      [1, 'Gaji Ibu — Guru SD', 'Gaji', 3500000],
      [10, 'Usaha Kue — Pesanan', 'Usaha', 1400000],
      [24, 'Cashback Belanja', 'Lainnya', 95000],
    ],
    expenses: [
      [2, 'Pasar Tradisional', 'belanja', 395000],
      [6, 'Supermarket Mingguan', 'belanja', 615000],
      [10, 'Pasar Tradisional', 'belanja', 352000],
      [15, 'Supermarket Mingguan', 'belanja', 588000],
      [20, 'Pasar Tradisional', 'belanja', 402000],
      [26, 'Supermarket Mingguan', 'belanja', 968000],
      [4, 'Warung Makan Keluarga', 'makan', 165000],
      [11, 'Restoran Akhir Pekan', 'makan', 340000],
      [18, 'Jajan Anak Sekolah', 'makan', 120000],
      [25, 'Restoran Akhir Pekan', 'makan', 220000],
      [3, 'Bensin Motor', 'transport', 125000],
      [8, 'Bensin Mobil', 'transport', 360000],
      [12, 'Parkir & Tol', 'transport', 105000],
      [17, 'Bensin Motor', 'transport', 130000],
      [22, 'Ojek Online', 'transport', 90000],
      [27, 'Bensin Mobil', 'transport', 400000],
      [5, 'Listrik PLN', 'rumah', 710000],
      [6, 'Air PDAM', 'rumah', 225000],
      [10, 'Internet Rumah', 'rumah', 385000],
      [18, 'Iuran Keamanan & Kebersihan', 'rumah', 200000],
      [3, 'SPP Anak Pertama', 'pendidikan', 1250000],
      [3, 'SPP Anak Kedua', 'pendidikan', 750000],
      [14, 'Buku & Alat Tulis', 'pendidikan', 300000],
      [8, 'BPJS Kesehatan', 'kesehatan', 280000],
      [19, 'Apotek & Vitamin', 'kesehatan', 205000],
      [9, 'Bioskop Keluarga', 'hiburan', 420000],
      [14, 'Langganan Streaming', 'hiburan', 149000],
      [23, 'Mainan Anak', 'hiburan', 441000],
      [20, 'Cicilan Motor', 'cicilan', 1250000],
    ],
  },
};

// 12-month aggregate trend, Dec 2025 – Nov 2026. The last three rows are
// the exact totals of the months above: Sep 14.495.000 / 11.940.000,
// Oct 14.770.000 / 10.860.000, Nov 15.175.000 / 11.520.000.
const TREND = [
  { m: 'Des 25', income: 14200000, expense: 11800000 },
  { m: 'Jan 26', income: 14350000, expense: 11650000 },
  { m: 'Feb 26', income: 14100000, expense: 11420000 },
  { m: 'Mar 26', income: 14600000, expense: 12050000 },
  { m: 'Apr 26', income: 14450000, expense: 11900000 },
  { m: 'Mei 26', income: 14800000, expense: 12200000 },
  { m: 'Jun 26', income: 15050000, expense: 12750000 },
  { m: 'Jul 26', income: 14900000, expense: 12100000 },
  { m: 'Agu 26', income: 14650000, expense: 11750000 },
  { m: 'Sep 26', income: 14495000, expense: 11940000 },
  { m: 'Okt 26', income: 14770000, expense: 10860000 },
  { m: 'Nov 26', income: 15175000, expense: 11520000 },
];

const GOALS = [
  { id: 'darurat', name: 'Dana Darurat', target: 25000000, saved: 18750000, note: 'Cukup untuk 3 bulan biaya hidup keluarga.' },
  { id: 'liburan', name: 'Liburan Keluarga', target: 8000000, saved: 3200000, note: 'Liburan ke pantai akhir tahun, berangkat Desember.' },
  { id: 'rumah', name: 'DP Rumah', target: 150000000, saved: 42000000, note: 'Tabungan jangka panjang, target lunas DP 2029.' },
  { id: 'laptop', name: 'Laptop Anak', target: 12000000, saved: 9600000, note: 'Untuk tugas sekolah anak pertama, hampir tercapai.' },
];

// Bills due in December 2026 (unpaid) and the November ones already paid.
const BILLS = [
  { name: 'SPP Anak Pertama', due: '2026-12-05', amount: 1250000, category: 'pendidikan', paid: false },
  { name: 'SPP Anak Kedua', due: '2026-12-05', amount: 750000, category: 'pendidikan', paid: false },
  { name: 'Listrik PLN', due: '2026-12-10', amount: 685000, category: 'rumah', paid: false },
  { name: 'Air PDAM', due: '2026-12-12', amount: 210000, category: 'rumah', paid: false },
  { name: 'Internet Rumah', due: '2026-12-15', amount: 350000, category: 'rumah', paid: false },
  { name: 'Cicilan Motor', due: '2026-12-20', amount: 1250000, category: 'cicilan', paid: false },
  { name: 'BPJS Kesehatan', due: '2026-12-25', amount: 280000, category: 'kesehatan', paid: false },
  { name: 'Listrik PLN', due: '2026-11-05', amount: 685000, category: 'rumah', paid: true },
  { name: 'Air PDAM', due: '2026-11-06', amount: 210000, category: 'rumah', paid: true },
  { name: 'BPJS Kesehatan', due: '2026-11-08', amount: 280000, category: 'kesehatan', paid: true },
  { name: 'Internet Rumah', due: '2026-11-10', amount: 350000, category: 'rumah', paid: true },
  { name: 'Cicilan Motor', due: '2026-11-20', amount: 1250000, category: 'cicilan', paid: true },
];

const HOUSEHOLD = {
  name: 'Keluarga Wijaya',
  members: 'Ayah, Ibu, dan 2 anak',
  city: 'Bandung, Jawa Barat',
  monthNote: 'Semua angka di situs ini adalah contoh keluarga fiktif untuk bulan yang dipilih.',
};
