---
title: "Lapisan Bawah: Peta Lengkap Infrastruktur Internet yang Tidak Diajarkan"
date: 2026-12-13 09:00:00 +0700
categories: [catatan, keamanan]
tags: [infrastruktur, abuse, osint, distributed-systems, opsec]
description: "Peta teknis lapisan bawah internet: pengintaian, hosting, pengiriman, persistensi, C2, eksfiltrasi, monetisasi, dan pertahanan."
---

Internet punya lantai bawah yang tidak muncul di dokumentasi resmi dan tidak masuk kurikulum. Isinya bukan trik sulap, tapi **asumsi yang dipatahkan, insentif yang dibalik, dan kepercayaan yang disalahgunakan**.

Alasan lapisan ini penting bagi engineer biasa: hampir semua mekanismenya adalah pola yang sudah kamu kenal — queue, registry, routing, feature flag, retry — dipakai dengan constraint yang dibalik. Uptime tinggi tanpa SLA, observability minim karena harus diam, dan pengguna yang tidak boleh tahu dia sedang memakai sistem.

Artikel ini peta kasarnya, dari pengintaian sampai monetisasi, plus sisi pertahanannya.

## Pengintaian

Sebelum apa pun, target harus ditemukan. Ini lapisan yang paling diremehkan dan paling menentukan.

**Scanning seluruh IPv4 adalah pekerjaan sore.** ZMap (2013) memindai seluruh ruang IPv4 dalam waktu kurang dari 45 menit di satu mesin, dengan hit rate sekitar 1,4% untuk layanan HTTPS. Masscan melakukan hal serupa dengan kecepatan lebih tinggi. Artinya: menyembunyikan layanan di port non-standar bukan strategi, karena seluruh 65.535 port per host bisa disapu dalam hitungan jam.

**Shodan dan Censys mengubah hasil scan jadi produk.** Keduanya mengindeks perangkat terbuka terus-menerus dan menjual pencarian berdasarkan banner, versi, dan negara. Efeknya: kesalahan konfigurasi satu orang menjadi kemudahan bagi semua orang. Query seperti "port:9200 product:Elasticsearch" menghasilkan ribuan kandidat tanpa auth.

**Panel admin telanjang.** Elasticsearch, Redis, MongoDB, Portainer, Jenkins, RabbitMQ management, dan dashboard Kubernetes terbuka tanpa autentikasi adalah pintu masuk termurah di seluruh internet. Yang membuatnya bertahan bukan kelalaian tunggal, tapi tidak adanya pemilik: sering tidak ada yang tahu layanan itu ada, karena dipasang untuk uji coba lalu terlupakan.

**Subdomain takeover.** Sebuah CNAME menggantung ke S3 bucket, GitHub Pages, Heroku, atau Azure yang sudah dilepas pemiliknya. Siapa pun bisa mengklaim nama itu dan menyajikan konten dari domain tepercaya — sangat berguna untuk phishing karena domainnya sah dan sering sudah lolos daftar putih. Daftar penyedia yang rentan dipelihara publik di proyek `can-i-take-over-xyz`.

**Firmware IoT.** Vendor memakai ulang blob biner antar model, sering dengan build root yang sama. Satu kredensial default yang bocor berlaku di jutaan perangkat dari banyak merek. Inilah fondasi Mirai: 61 pasangan kredensial, disapu lewat telnet port 23 dan 2323.

Pelajaran yang bisa dibawa: **permukaan serang itu akumulatif dan tidak dimiliki siapa pun.** Ia tumbuh dari ribuan keputusan kecil yang masing-masing wajar.

## Infrastruktur dan hosting

Begitu target ditemukan, penyerang butuh tempat berpijak yang tidak cepat dicabut.

**Bulletproof hosting bukan istilah hardware.** Itu kontrak sosial: provider yang mengabaikan laporan abuse selama pelanggan membayar lebih, berbasis di yurisdiksi yang lambat merespons permintaan hukum. Ciri infrastrukturnya: ASN sendiri, range IP murah yang sering dijarah dari provider lain, rotasi IP cepat, pembayaran kripto, dan nol dukungan pelanggan. Nama seperti M247 (AS9009) dan Stark Industries Solutions muncul berulang di laporan ancaman.

**Reputasi IP adalah komoditas.** Ada pasar untuk "IP bersih" dan untuk IP yang sudah terbukti sanggup mengirim spam. Untuk kampanye massal, pola **snowshoe** menyebar kiriman ke ratusan IP berbeda supaya reputasi tiap IP tidak pernah cukup buruk untuk diblokir — load balancing dengan tujuan reputasi, bukan throughput.

**Domain berumur dijual.** Domain yang sudah berjalan bertahun-tahun dengan riwayat bersih dilelang di pasar domain kedaluwarsa. Reputasi adalah aset yang bisa dibeli, dan itu mematahkan heuristik "domain baru mencurigakan".

**Sertifikat kode curian.** Menandatangani malware dengan sertifikat sah yang dicuri membuatnya lolos dari daftar hitam berbasis signing. Ini sebabnya dicabutnya sertifikat (revocation) jadi penting, dan sebabnya penyerang menargetkan penerbit sertifikat.

**Abuse layanan legit.** Pola yang paling relevan untuk engineer backend: menumpang di API yang sudah tepercaya. Telegram Bot API, Discord webhook, Notion, Slack, Dropbox, GitHub issue, Cloudflare Workers, AWS Lambda. Gratis atau murah, TLS, dan hampir tidak pernah diblokir firewall kantor. Keuntungannya reputasi IP milik perusahaan besar; kerugiannya rate limit dan pola polling yang khas.

**Domain fronting hampir mati.** Dulu primadona karena Host header bisa berbeda dari SNI sehingga trafik menyamar sebagai Google. Cloudflare dan Amazon mematikannya pada 2018–2019. Penggantinya: CDN tunnel dan Cloudflare Workers sebagai relay.

## Supply chain

Target paling efisien bukan sistem, tapi **proses sosial di balik build**.

**xz-utils (CVE-2024-3094)** adalah studi kasus terbaik yang pernah ada. Penyerang menghabiskan sekitar dua tahun membangun reputasi di proyek kecil yang maintainernya kelelahan, mengambil alih alur rilis secara bertahap, lalu menyisipkan backdoor di file test biner yang tidak dibaca siapa pun. Backdoor mengait ke `liblzma`, yang di-link `libsystemd` ke dalam `sshd`. Jadi sshd yang kena, tanpa satu baris pun di source sshd berubah. Ketahuan nyaris tidak sengaja oleh Andres Freund yang heran ssh-nya lambat 500ms.

```mermaid
graph LR
    A[Maintainer burnout] --> B[Kontributor baru rajin]
    B --> C[Ambil alih rilis]
    C --> D[Backdoor di test file biner]
    D --> E[liblzma]
    E --> F[libsystemd]
    F --> G[sshd ter-link]
    G --> H[Auth bypass]
```

**SolarWinds (2020)** mengompromikan build server dan menyisipkan SUNBURST ke update resmi; sekitar 18.000 organisasi mengunduh, sekitar 100 benar-benar ditindaklanjuti. **event-stream (2018)** memindahkan paket ke pihak baru, yang menambahkan `flatmap-stream` untuk menarget dompet Copay.

Pelajarannya bukan "hati-hati dependency", tapi: **proyek open source dengan satu maintainer yang burnout adalah infrastruktur kritis dunia, dan hampir tidak ada yang membayarnya.**

## Pengiriman

**Loader sebagai layanan.** Loader (dropper) dijual terpisah dari payload akhir. Ada spesialisasi: satu pihak menjual eksekusi, pihak lain menjual payload. Loader yang baik tipis, cepat, dan menghapus dirinya setelah mengunduh tahap berikutnya.

**Initial Access Broker.** Akses RDP, VPN, Citrix, dan ESXi dijual sebagai komoditas, dengan harga menurut industri korban. Akses ke perusahaan asuransi atau manufaktur lebih mahal daripada ke kafe. Ini memisahkan "yang bisa masuk" dari "yang punya ransomware", dan itu efisiensi pasar.

**Reverse-proxy phishing.** Phishing modern bukan clone HTML statis. Evilginx2 dan Modlishka bekerja sebagai reverse proxy: korban bicara ke situs asli lewat proxy penyerang, jadi login benar-benar berhasil, dan proxy mencuri cookie sesi setelah MFA lewat. Clone statis gagal begitu situs punya MFA atau token dinamis; reverse proxy tidak perlu tahu isi kriptografi, dia hanya meneruskan. Backend-nya melibatkan terminasi TLS per domain (sertifikat otomatis), rewrite HTML agar semua request tetap lewat proxy, dan penyimpanan sesi per korban.

**TDS dan cloaking.** Traffic Distribution System (Keitaro, Voluum, Binom, atau custom) memutuskan ke mana pengunjung dikirim berdasarkan geo, device, referer, dan apakah dia manusia atau scanner. Cloaking adalah intinya: IP Google, VirusTotal, atau datacenter mendapat halaman bersih; korban residensial mendapat payload. Secara arsitektur ini **persis feature flagging dan canary routing**, hanya targeting rule-nya "jangan tampakkan diri ke penguji". Dependency intinya adalah basis data reputasi IP.

## Eksekusi dan persistensi

**Living off the land.** Memakai biner bawaan yang sudah bertanda tangan (`certutil`, `bitsadmin`, `mshta`, `rundll32`, `regsvr32`) supaya tidak ada file asing yang perlu diunduh atau dipertanyakan. Katalognya dipelihara publik di proyek LOLBAS (Windows) dan GTFOBins (Unix).

**DLL sideloading.** Menaruh DLL jahat di direktori aplikasi sah yang memuatnya tanpa path absolut. Aplikasi bertanda tangan baik-baik saja; yang dieksekusi DLL penyerang.

**WMI event subscription** dan **COM hijacking** sebagai persistensi yang tidak menyentuh kunci Run. Keduanya memakai mekanisme OS yang sah, jadi tidak memicu alarm heuristik.

**Bootkit UEFI.** LoJax (2018), MoonBounce (2023), BlackLotus (2023). BlackLotus memakai CVE-2022-21894 untuk melewati Secure Boot dan bertahan bahkan setelah instal ulang OS. Dijual sekitar $5.000 — harga yang wajar untuk persistensi tingkat firmware.

Pola umumnya: **semakin dalam lapisannya, semakin mahal pembersihannya dan semakin murah deteksinya.** Bootkit mudah terdeteksi tapi sulit dihapus; sideloading sebaliknya.

## Penghindaran

**Sandbox fingerprinting.** Payload mengecek jumlah core, ukuran RAM, vendor GPU, nama pengguna, dan IP terhadap daftar sandbox. Gagal cek, tidur 10 menit lalu keluar. Ini sebabnya analisis dinamis di VM polos makin tidak berguna.

**AMSI bypass dan unhooking.** Mematch `amsi.dll` di memori atau memulihkan salinan `ntdll.dll` yang bersih supaya hook EDR hilang. Perangnya berulang tiap patch.

**Crypter.** Mengubah bentuk PE tanpa mengubah perilaku; versi berlangganan menjanjikan "FUD" yang diuji ulang tiap minggu. Ini murni perlombaan senjata, bukan solusi permanen.

**Sleep dan jitter.** Beacon dengan interval acak agar pola trafik tidak jadi sidik jari. Malleable C2 profile (Cobalt Strike) membentuk request agar menyerupai trafik jQuery atau API Office365.

**Geofencing.** Menolak pengunjung dari negara tertentu supaya peneliti lokal tidak melihat payload. Cukup satu baris logika, dan efektif.

## C2

Lapisan ini paling mirip pekerjaan backend sungguhan, dan paling sering disalahpahami sebagai soal reverse engineering.

**Topologi** adalah trade-off deteksi lawan resiliensi: star (IRC/HTTP, cepat di-takedown), hierarkis (proxy tier, tahan sebagian), P2P DGA/DHT (Storm, Conficker, sangat tahan, lambat). Setiap tingkat resiliensi menambah biaya operasional dan permukaan kebocoran.

**Panel** adalah dashboard fleet management: daftar bot, filter per negara/ASN/versi/uptime, dispatch perintah, grafik. Constraint-nya yang menarik: registry berbasis "last seen" dengan TTL karena bot di NAT dan IP dinamis; task queue harus idempoten dan ber-timeout; fan-out ke puluhan ribu koneksi diselesaikan dengan sharding per region; backpressure wajib supaya 50.000 beacon bersamaan tidak menumbangkan panel.

**Abuse API** sebagai transport: Telegram, Discord, Notion, GitHub gist. Tidak ada VPS untuk di-takedown, tapi ada rate limit dan pola yang mudah dikenali.

**Blockchain.** Glupteba memakai Bitcoin sebagai jalur C2 cadangan; EtherHiding (2023) menyimpan payload phishing di smart contract Binance Smart Chain sehingga halaman serangan bisa diganti kapan saja tanpa ganti domain. Ledger publik tidak bisa di-takedown — dan itu juga berarti tidak bisa diintervensi.

**DGA.** Conficker membangkitkan 250 domain per hari, lalu naik ke 50.000. Peneliti mendaftarkan lebih dulu sebagian domain yang bisa diprediksi (Conficker Working Group), yang justru mengubah perhitungan penyerang.

Konsekuensi desain yang penting: **menghilangkan titik kontrol terpusat juga menghilangkan titik intervensi.** P2P dan blockchain membuat takedown berubah dari operasi sehari menjadi litigasi berbulan-bulan.

## Eksfiltrasi

**DNS dan ICMP** sebagai jalur keluar karena hampir selalu diizinkan melewati firewall. `iodine` dan `dnscat2` membungkus data di query TXT/NULL.

**Cloud storage** sebagai penampungan, memanfaatkan domain tepercaya untuk menghindari blokir.

**Timestomping** untuk memalsukan timestamp file dan **penghapusan USN journal** untuk mengaburkan urutan kejadian.

**Shadow copy dihapus lebih dulu**, sebelum enkripsi, supaya pemulihan lokal mati dan korban hanya punya pilihan bayar atau restore dari backup offsite.

## Monetisasi

**Ransomware sebagai rantai pasok.**

```mermaid
graph LR
    A[Initial Access Broker] -->|akses RDP/VPN| B[Affiliate]
    B -->|pakai kit| C[RaaS Operator]
    C -->|bagi hasil 70-80%| B
    B --> D[Negosiator]
    D --> E[Korban]
    E --> F[Asuransi siber]
    F -->|bayar| B
```

**Asuransi siber** menutup loop: korban berhenti peduli biaya pemulihan, insentif untuk tidak bayar hilang, harga tebusan naik. **Double extortion** menambahkan ancaman bocor karena backup saja tidak cukup. **Leak site** dulu Tor hidden service, sejak 2023 banyak pindah ke clearnet demi jangkauan dan SEO.

**Mule network** menggerakkan uang lewat rekening perantara berlapis sebelum masuk bursa kripto. **Mixer** dan **chain hopping** memutus jejak. **SIM swap** memindahkan nomor korban ke kartu baru dan mengambil alih 2FA di level operator seluler — murni rekayasa sosial terhadap staf operator.

**Credential stuffing** dengan combo list dan proxy berotasi, diotomasi lewat ekosistem config OpenBullet/SilverBullet. **OTP bot** menelepon korban atau menyadap SMS lalu meneruskan kode 2FA otomatis.

**Penipuan iklan.** SDK spoofing, instal farm, dan fraud CTV; pengiklan membayar untuk trafik yang tidak pernah melihat iklan. **Cryptomining** drive-by (Coinhive, Kinsing, XMRig) memonetisasi CPU langsung.

**Pig butchering.** Penipuan investasi crypto berskala industri, dijalankan dari kompleks di Myawaddy, Sihanoukville, dan Laos, dengan pekerja yang sendiri korban trafficking. Bottleneck-nya human capital, bukan CPU.

## Anonimitas

**Onion service v3** memindahkan beban verifikasi ke kriptografi alamat, bukan direktori terpusat.

**Korelasi trafik** tetap titik lemah Tor: pengamat global yang melihat kedua ujung bisa mencocokkan pola waktu dan volume. Guard relay memperkecil peluang, tidak menghapusnya. Ini alasan Tor tidak pernah mengklaim aman terhadap adversary pasif global.

**Rekayasa sosial terhadap operator** sering lebih murah daripada kriptanalisis.

## Pertahanan dan takedown

**Sinkholing**: mengalihkan trafik C2 ke server peneliti supaya bot tidak menerima perintah dan bisa dihitung populasinya. **Prediksi DGA**: menghitung domain yang akan dibangkitkan bot besok lalu mendaftarkannya lebih dulu — cerdas dan rapuh sekaligus, karena penyerang bisa mengubah seed.

**Registry dan registrar seizure** butuh perintah pengadilan di negara yang tepat. Itulah kenapa jurisdiksi menentukan kecepatan takedown, dan kenapa MLAT (bantuan hukum antarnegara) yang berbulan-bulan sering membuat operasi kehilangan momentum.

**Tarpit** (LaBrea) menahan koneksi penyerang sampai timeout, memperlambat scanning dengan biaya bandwidth.

**GreyNoise** mengklasifikasi trafik internet jadi "noise" (scanner massal yang tidak peduli siapa kamu) versus "targeted". Sebagian besar alarm SIEM hanyalah noise — dan menyadari itu mengubah cara tim bertriage secara drastis.

**Honeypot** dari cowrie sampai sensor DShield dan SANS ISC memberi data tanpa harus menunggu korban nyata.

## Atribusi dan OSINT

Atribusi bukan soal yakin, tapi soal menumpuk indikator: nickname yang dipakai ulang, pola zona waktu, PGP key lama, posting forum yang cocok dengan gaya kode, kesalahan opsec seperti build path yang tertinggal di biner. Hasilnya selalu probabilistik dan hampir selalu diperdebatkan.

Disiplin ini yang membedakan laporan peneliti serius dari vendor yang menempelkan nama negara pada setiap kampanye.

## Hukum, jurisdiksi, fisika

**Fisika.** "Cloud" bukan abstraksi, itu beberapa gedung di Northern Virginia. Pemotongan kabel laut di Laut Merah (2008: FLAG, SEA-ME-WE 4; 2024: AAE-1, Seacom, EIG) mengganggu trafik antar benua. Satu region AWS down bisa menjatuhkan separuh web. Resiliency di dokumen tidak sama dengan resiliency di kabel.

**BGP tanpa autentikasi.** Pakistan Telecom mengumumkan prefix YouTube pada 2008 dan mematikan YouTube global selama dua jam. Rostelecom mengumumkan ~8.800 rute pada 2020 dan menelan prefix AWS, Cloudflare, dan Akamai. Facebook menghapus rute DNS-nya sendiri pada 2021 dan ikut kehilangan akses ke router untuk memperbaikinya. RPKI ada dan bertambah adopsinya, tapi masih parsial dan banyak diabaikan.

**DNS sebagai kanal dan senjata**: tunneling, fast flux, domain shadowing, CNAME cloaking. DNS adalah satu-satunya protokol yang hampir selalu diizinkan keluar, jadi wajar jadi favorit.

## Ekonomi

**Arbitrase 0-day.** Bug yang sama bisa bernilai ratusan ribu dolar di pasar gelap dan puluhan ribu di program bounty. Selisihnya adalah harga kerahasiaan, dan itu menjelaskan kenapa broker seperti Zerodium ada.

**Pay-per-install.** Infeksi dijual per instalasi menurut geo dan profil korban. Ini membuat distribusi malware menjadi pembelian, bukan kampanye.

**Matematika spam.** Studi "Spamalytics" (2008) membajak botnet Storm dan mengukur kampanye farmasi: 347 juta email, 28 penjualan — sekitar 1 banding 12,5 juta. Mustahil, sampai kamu hitung biayanya nyaris nol karena infrastrukturnya hasil curian. Model bisnisnya bukan efisiensi, tapi gratis.

**Pelacakan sebagai industri.** Bidstream RTB mengirim konteks ke ratusan perusahaan per detik; lokasi seseorang bisa dijual ratusan kali sehari. Paper "Click Trajectories" (2011) memetakan rantai redirect iklan dan menemukan bahwa sepertiga jalur berakhir di domain yang tidak dijanjikan siapa pun di rantai. Kamu tidak perlu dimata-matai satu perusahaan; cukup oleh 400 yang masing-masing pegang sepotong.

## Penutup

Polanya berulang: **kepercayaan tanpa verifikasi, reputasi yang bisa dibeli, dan proses manusia yang lebih lemah daripada kriptografinya.**

Untuk dipraktikkan, mulai dari yang paling murah: pasang honeypot, sambungkan ke Shodan, hitung berapa lama sampai ada yang menyapanya. Lalu baca paper ZMap dan Spamalytics, dan jalankan Mythic atau Sliver untuk merasakan sendiri masalah churn, idempotensi, dan backpressure di C2.

Sumber yang layak diikuti: blog CAIDA, RIPE Labs, APNIC, GreyNoise, dan arsip Phrack untuk perspektif lama yang masih relevan.