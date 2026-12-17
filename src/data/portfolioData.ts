export type ProjectCategory =
  | 'Engineering Lab'
  | 'Web App'
  | 'Interactive 3D'
  | 'Game';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: ProjectCategory;
  stack: string[];
  description: string;
  highlights: string[];
  image: string;
  liveUrl: string;
  repoUrl: string;
  sourceLabel: string;
}

export const PROJECT_CATEGORIES: readonly ('All' | ProjectCategory)[] = [
  'All',
  'Engineering Lab',
  'Web App',
  'Interactive 3D',
  'Game',
] as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'golab-backend',
    index: '01',
    title: 'GoLab Backend',
    category: 'Engineering Lab',
    stack: ['TypeScript', 'React', 'Go Systems'],
    description:
      'Lab eksperimen interaktif Bahasa Indonesia untuk belajar Go Concurrency, Asynchronous Processing, Redis, Asynq, dan RabbitMQ.',
    highlights: [
      '6 modul kurikulum terstruktur dari Goroutine hingga RabbitMQ DLQ',
      'Simulasi worker pool, channel buffer, dan backpressure secara langsung',
      'Studi kasus sistem production disertai contoh kode Go siap pakai',
    ],
    image: './images/projects/golab-backend.png',
    liveUrl: 'https://ranggawaridat.github.io/golab-backend/',
    repoUrl: 'https://github.com/ranggawaridat/golab-backend',
    sourceLabel: 'GitHub Pages',
  },
  {
    id: 'gostack-flow',
    index: '02',
    title: 'GoStack Flow',
    category: 'Engineering Lab',
    stack: ['TypeScript', 'React', 'Chi & Docker'],
    description:
      'Visualisasi workflow dan coding lab interaktif untuk alur backend Go, Chi Router, MySQL, Redis, Auth RBAC, Asynq, Caddy, dan Docker Compose.',
    highlights: [
      'Pelacakan eksekusi request step-by-step dari Caddy hingga HTTP response',
      'Coding lab langsung dengan trace middleware recoverer dan rate limiter',
      'Peta arsitektur stack dan sequence diagram untuk deployment production',
    ],
    image: './images/projects/gostack-flow.png',
    liveUrl: 'https://ranggawaridat.github.io/gostack-flow/',
    repoUrl: 'https://github.com/ranggawaridat/gostack-flow',
    sourceLabel: 'GitHub Pages',
  },
  {
    id: 'tumbuhsehat',
    index: '03',
    title: 'TumbuhSehat',
    category: 'Web App',
    stack: ['TypeScript', 'React', 'Fuzzy Tsukamoto'],
    description:
      'Aplikasi skrining mandiri status gizi dan risiko stunting balita usia 12–60 bulan dengan kurva penilaian metode Fuzzy Tsukamoto.',
    highlights: [
      'Input interaktif usia, berat badan, dan tinggi badan balita 12–60 bulan',
      'Perhitungan skor status gizi (1–100) berbasis logika Fuzzy Tsukamoto',
      'Visualisasi kurva pertumbuhan dan panduan perawatan untuk orang tua',
    ],
    image: './images/projects/tumbuhsehat.png',
    liveUrl: 'https://ranggawaridat.github.io/tumbuhsehat/',
    repoUrl: 'https://github.com/ranggawaridat/tumbuhsehat',
    sourceLabel: 'GitHub Pages',
  },
  {
    id: 'rangga-waridat-virtual',
    index: '04',
    title: 'Rangga Waridat Virtual',
    category: 'Interactive 3D',
    stack: ['Three.js', 'React', 'TypeScript'],
    description:
      'Ruang takhta virtual 3D multiplayer berbasis Three.js lengkap dengan pemilihan karakter, obrolan publik real-time, dan pesan langsung.',
    highlights: [
      'Lingkungan aula takhta 3D interaktif dengan pencahayaan WebGL Three.js',
      'Lima pilihan avatar bertema Nusantara beserta gestur hormat dan sapa',
      'Obrolan publik real-time dan integrasi pesan langsung ke Telegram',
    ],
    image: './images/projects/rangga-waridat-virtual.png',
    liveUrl: 'https://ranggawaridat.github.io/rangga-waridat-virtual/',
    repoUrl: 'https://github.com/ranggawaridat/rangga-waridat-virtual',
    sourceLabel: 'GitHub Pages',
  },
  {
    id: 'kas-bintang-nusantara',
    index: '05',
    title: 'KAS Bintang Nusantara',
    category: 'Web App',
    stack: ['Flutter', 'SQLite', 'Android & Web'],
    description:
      'Aplikasi pengelolaan kas kelas offline untuk mencatat pembayaran iuran, pengeluaran, saldo, dan rekap keuangan secara rapi dan transparan.',
    highlights: [
      'Ringkasan saldo kas, pemasukan, dan pengeluaran dalam satu layar',
      'Pencatatan transaksi harian offline menggunakan penyimpanan SQLite',
      'Tersedia untuk aplikasi Android dan pratinjau web interaktif',
    ],
    image: './images/projects/kas-bintang-nusantara.png',
    liveUrl: 'https://ranggawaridat.github.io/projects/kas-bintang-nusantara/',
    repoUrl: 'https://github.com/ranggawaridat/kasKelas',
    sourceLabel: 'Portfolio & Android',
  },
  {
    id: 'sistem-pakar-pernapasan',
    index: '06',
    title: 'Sistem Pakar Pernapasan',
    category: 'Web App',
    stack: ['Flutter Web', 'Forward Chaining'],
    description:
      'Aplikasi web sistem pakar untuk skrining dan diagnosis awal penyakit pernapasan kronis menggunakan metode inferensi Forward Chaining.',
    highlights: [
      'Basis pengetahuan mencakup 5 penyakit pernapasan kronis dan 19 gejala',
      'Penalaran majemuk metode Forward Chaining berbasis aturan klinis',
      'Tersedia versi web langsung serta paket aplikasi Android',
    ],
    image: './images/projects/sistem-pakar-pernapasan.png',
    liveUrl: 'https://ranggawaridat.github.io/projects/sistem-pakar-pernapasan/',
    repoUrl: 'https://github.com/ranggawaridat/sistem-pakar-pernapasan',
    sourceLabel: 'Portfolio & Android',
  },
  {
    id: 'petcoin-fun',
    index: '07',
    title: 'PetCoin',
    category: 'Game',
    stack: ['TypeScript', 'React', 'Virtual Pet'],
    description:
      'Web game hewan virtual untuk merawat dan mengadopsi 5 pet lucu, mengumpulkan Treat, memainkan 3 mini-game arcade, dan mengoleksi aksesori.',
    highlights: [
      'Sistem ekonomi dua mata uang (Treat & Coin) dengan siklus bermain cepat',
      'Perawatan interaktif status Senang, Kenyang, Bersih, dan Energi',
      'Tiga mini-game arcade untuk mengumpulkan Coin dan membuka item toko',
    ],
    image: './images/projects/petcoin-fun.png',
    liveUrl: 'https://ranggawaridat.github.io/PetCoin_fun/',
    repoUrl: 'https://github.com/ranggawaridat/PetCoin_fun',
    sourceLabel: 'GitHub Pages',
  },
  {
    id: 'blade-runner-arena',
    index: '08',
    title: 'Blade Runner Arena',
    category: 'Game',
    stack: ['Flutter Web', 'Survival Arcade'],
    description:
      'Prototype game survival slasher: kaitkan diri ke tiang, orbit untuk mengisi momentum, lalu lepaskan bilah untuk menebas gerombolan musuh.',
    highlights: [
      'Mekanik kait-orbit berbasis fisika untuk membangun kecepatan serangan',
      'Sistem combo beruntun dan gelombang musuh bertahap di arena gelap',
      'Dapat dimainkan langsung melalui Flutter Web di browser',
    ],
    image: './images/projects/blade-runner-arena.png',
    liveUrl: 'https://ranggawaridat.github.io/projects/blade-runner-arena/',
    repoUrl:
      'https://github.com/ranggawaridat/ranggawaridat.github.io/tree/main/projects/blade-runner-arena',
    sourceLabel: 'Flutter Web',
  },
  {
    id: 'blink-slash',
    index: '09',
    title: 'Blink Slash',
    category: 'Game',
    stack: ['Flutter Web', 'Arcade Action'],
    description:
      'Prototype game arcade drag-and-dash dengan efek slow-motion 0.12x, tebasan neon berpresisi, rintangan bom, dan mekanik combo.',
    highlights: [
      'Kontrol seret-dan-lesat dengan bullet time slow-motion saat membidik',
      'Deteksi rintangan bom dan pemantulan untuk menyusun rantai combo',
      'Dibangun sebagai prototype arcade responsif di Flutter Web',
    ],
    image: './images/projects/blink-slash.png',
    liveUrl: 'https://ranggawaridat.github.io/projects/blink-slash/',
    repoUrl:
      'https://github.com/ranggawaridat/ranggawaridat.github.io/tree/main/projects/blink-slash',
    sourceLabel: 'Flutter Web',
  },
  {
    id: 'puff-and-crush',
    index: '10',
    title: 'Puff & Crush',
    category: 'Game',
    stack: ['Flutter Web', 'Action Strategy'],
    description:
      'Game arcade aksi dan strategi penuh ledakan dengan peningkatan senjata, pertarungan bos, dan tantangan gelombang musuh bertingkat.',
    highlights: [
      'Pertarungan bertahap dengan variasi musuh, bos, dan peningkatan senjata',
      'Sistem skor tertinggi dan ritme aksi cepat bergaya arcade mobile',
      'Dapat dimainkan langsung lewat halaman project di Flutter Web',
    ],
    image: './images/projects/puff-and-crush.png',
    liveUrl: 'https://ranggawaridat.github.io/projects/puff-and-crush/',
    repoUrl:
      'https://github.com/ranggawaridat/ranggawaridat.github.io/tree/main/projects/puff-and-crush',
    sourceLabel: 'Flutter Web',
  },
];
