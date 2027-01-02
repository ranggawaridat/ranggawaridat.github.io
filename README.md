# WRDT — Personal Notes & Project Experiments

Website arsip pribadi dan portofolio karya **Rangga Waridat** ([ranggawaridat.github.io](https://ranggawaridat.github.io)), dirancang dengan gaya editorial minimalis terang sebagai static bundle **Vite + React + TypeScript + Tailwind CSS** yang siap di-host langsung di **GitHub Pages**.

---

![Homepage ranggawaridat.github.io](public/images/homepage.png)

---
## Ringkasan Website

- **`00 / ARCHIVE` (Hero)**: Tampilan pengantar minimalis 2D lengkap dengan potret pixel-art berlatar transparan dan navigasi cepat.
- **`01 / NOTES` (Catatan Belajar)**: Kumpulan catatan teknis dalam format Markdown murni (`src/content/notes/*.md`) yang otomatis diurutkan dari terbaru ke terlama, disertai modal pembaca artikel lengkap beserta navigasi antar tulisan.
- **`02 / PROJECTS` (Etalase Eksperimen)**: Menampilkan daftar project yang terbagi dalam 4 kategori seragam (`Engineering Lab`, `Web App`, `Interactive 3D`, dan `Game`), dilengkapi tab filter, pratinjau screenshot `16:10`, tautan demo live, repository GitHub, serta modal detail highlight.
- **SEO & Static Ready**: Sudah dilengkapi metadata OpenGraph, Twitter Card, Schema.org JSON-LD, `public/robots.txt` (memblokir indeksasi `/admin/`), `public/sitemap.xml`, dan build base relatif (`./`) agar aman di-deploy ke GitHub Pages.

---

## Struktur Direktori Penting

```text
.
├── .github/workflows/deploy.yml   # GitHub Actions untuk auto-deploy ke GitHub Pages
├── public/
│   ├── favicon.png                # Icon web latar transparan
│   ├── images/projects/           # Thumbnail screenshot project (rasio 16:10)
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/
│   │   ├── AdminPage.tsx          # Halaman tersembunyi /admin (Article Studio)
│   │   ├── ArticleReaderPage.tsx # Halaman pembaca artikel Markdown
│   │   ├── ProjectCard.tsx        # Kartu project di grid utama
│   │   └── ProjectModal.tsx       # Modal detail project
│   ├── content/notes/             # Kumpulan file artikel Markdown (*.md)
│   ├── data/portfolioData.ts      # Daftar data seluruh project
│   ├── utils/notesLoader.ts       # Parser frontmatter Markdown & sorter artikel
│   └── App.tsx
├── index.html
└── vite.config.ts
```

---

## Menjalankan di Lokal & Build Statis

```bash
# 1. Install dependencies
npm install

# 2. Jalankan server pengembangan (port 3000)
npm run dev

# 3. Build bundle statis ke folder dist/
npm run build
```

Saat menjalankan `npm run build`, konfigurasi di `vite.config.ts` otomatis membuat halaman statis `dist/admin/index.html` untuk endpoint `/admin` dan menyalin folder `projects/` di root repository (jika ada) ke `dist/projects/` agar seluruh demo sub-project lama tetap dapat diakses di GitHub Pages.

---

## Cara Menggunakan `/admin` (Article Studio)

Endpoint **`/admin`** adalah panel tersembunyi untuk membuat dan mengelola artikel catatan tanpa mengotori halaman utama. Tidak ada tombol atau tautan menuju panel ini di navbar maupun footer publik.

### Akses Halaman Admin
- **Di GitHub Pages**: `https://ranggawaridat.github.io/admin` (atau `https://ranggawaridat.github.io/#/admin`)
- **Di Lokal**: `http://localhost:3000/admin`

### Alur Menambah Artikel Baru
1. Buka tab **Editor** di `/admin`.
2. Isi metadata artikel:
   - **Judul Artikel**
   - **Tanggal** (`YYYY-MM-DD`, menentukan urutan tampil di daftar Notes)
   - **Deskripsi Singkat** (tampil sebagai ringkasan di daftar Notes dan modal)
   - **Kategori & Tags** (pisahkan dengan koma)
3. Tulis isi artikel menggunakan format **Markdown** di panel kiri dan pantau hasilnya secara langsung di panel **Live Preview** sebelah kanan.
4. Pilih metode penyimpanan:
   - **Simpan ke Draft Lokal**: Menyimpan catatan ke `localStorage` browser (`rw_custom_notes_v1`). Catatan langsung muncul di daftar Notes pada browser tersebut untuk keperluan preview/pengecekan, tetapi **belum tersimpan di repository GitHub** dan tidak terlihat oleh pengunjung lain.
   - **Download `.md`** (untuk publikasi permanen): Mengunduh file berformat `YYYY-MM-DD-judul-artikel.md` lengkap dengan frontmatter YAML yang siap pakai.
5. Letakkan file `.md` hasil unduhan ke folder **`src/content/notes/`**, lalu commit dan push ke branch `main`:
   ```bash
   git add src/content/notes/
   git commit -m "docs: tambah catatan baru"
   git push origin main
   ```
   Semua file `.md` di `src/content/notes/` otomatis dimuat oleh `src/utils/notesLoader.ts` pada saat build.

---

## Cara Menambahkan Project ke Web

Karena website ini bersifat statis tanpa backend database, daftar project dikelola langsung melalui file TypeScript agar cepat, aman, dan tervalidasi tipe datanya.

### 1. Siapkan Gambar Thumbnail Project
- Ambil screenshot halaman utama atau preview project dengan rasio **`16:10`** (ukuran yang disarankan: **`1280 × 800 px`**) agar seragam dengan kartu lainnya.
- Simpan file gambar ke folder:
  ```text
  public/images/projects/nama-project.png
  ```

### 2. Tambahkan Data Project di `src/data/portfolioData.ts`
Buka file `src/data/portfolioData.ts`, lalu tambahkan item baru ke dalam array `PROJECTS`:

```ts
  {
    id: 'nama-project',
    index: '11', // Sesuaikan nomor urut kartu (01, 02, ..., 11)
    title: 'Nama Project Baru',
    category: 'Web App', // Pilihan: 'Engineering Lab' | 'Web App' | 'Interactive 3D' | 'Game'
    stack: ['TypeScript', 'React', 'Tailwind CSS'], // Maksimal 3 teknologi utama
    description:
      'Deskripsi singkat 1–2 kalimat yang menjelaskan fungsi utama project.',
    highlights: [
      'Poin fitur atau arsitektur unggulan pertama',
      'Poin fitur atau mekanik unggulan kedua',
      'Poin keunggulan ketiga',
    ],
    image: './images/projects/nama-project.png', // Wajib diawali ./ agar aman di GitHub Pages
    liveUrl: 'https://ranggawaridat.github.io/nama-project/',
    repoUrl: 'https://github.com/ranggawaridat/nama-project',
    sourceLabel: 'GitHub Pages',
  },
```

> **Catatan Kategori**: Gunakan salah satu dari 4 kategori resmi agar tab filter di halaman utama tetap seragam:
> - `'Engineering Lab'`
> - `'Web App'`
> - `'Interactive 3D'`
> - `'Game'`

### 3. Verifikasi & Deploy ke GitHub Pages
Pastikan tidak ada error TypeScript maupun build sebelum push:

```bash
npm run lint
npm run build
git add .
git commit -m "feat: tambah project baru"
git push origin main
```

---

## Deploy Otomatis (GitHub Actions)

Repository ini sudah menyediakan workflow `.github/workflows/deploy.yml` yang akan otomatis mem-build folder `dist/` dan menayangkan website setiap kali ada `git push` ke branch `main`.

> **Penting (Agar Tidak Blank / Whitescreen)**:
> GitHub Pages **tidak boleh** diset ke *Deploy from a branch (`main / root`)* karena `index.html` mentah memanggil `/src/main.tsx` yang belum ter-compile. Pastikan sumber deploy diarahkan ke **GitHub Actions**.

Langkah mengaktifkan di repository GitHub:
1. Buka **Settings → Pages** di repository GitHub.
2. Pada bagian **Build and deployment → Source**, ubah dari *Deploy from a branch* menjadi **GitHub Actions**.
3. Lakukan `git push` ke branch `main` (atau buka tab **Actions** → pilih **Deploy Static Site to GitHub Pages** → klik **Run workflow**).

