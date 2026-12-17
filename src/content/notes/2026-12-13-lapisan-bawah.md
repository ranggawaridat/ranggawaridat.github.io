---
title: "Membedah Lapisan Bawah Infrastruktur Internet"
date: 2026-12-13 09:00:00 +0700
categories: [catatan, keamanan]
tags: [infrastruktur, abuse, osint, distributed-systems, opsec]
description: "Peta teknis lapisan bawah internet: pengintaian, hosting, pengiriman, persistensi, C2, eksfiltrasi, monetisasi, dan pertahanan."
---

## Sebuah Dunia di Balik Internet

Ketika kita membicarakan internet, biasanya yang terlintas adalah website, API, database, cloud computing, dan berbagai layanan yang kita gunakan setiap hari.

Sebagai backend engineer, kita mengenal bagaimana sebuah request melewati reverse proxy, masuk ke application server, mengambil data dari database, lalu mengembalikan response kepada pengguna.

Semuanya terlihat normal. Ada dokumentasi, standar keamanan, autentikasi, monitoring, dan prosedur operasional.

Namun, ada sisi lain dari internet yang jarang dibicarakan.

Di sana, server yang terlupakan menjadi pintu masuk. Reputasi domain menjadi komoditas. Layanan cloud yang sah bisa disalahgunakan. Bahkan mekanisme distribusi pekerjaan seperti queue dan worker dapat berubah menjadi bagian dari infrastruktur kejahatan siber.

Yang menarik, dunia ini tidak dibangun menggunakan teknologi ajaib.

Sebagian besar komponennya justru sangat familiar bagi engineer:

- Queue dan message broker.
- Registry dan service discovery.
- Routing dan load balancing.
- Retry dan fault tolerance.
- Distributed systems.
- Observability dan monitoring.
- Infrastructure automation.

Perbedaannya terletak pada tujuan dan constraint yang digunakan.

Sistem normal berusaha memberikan layanan yang andal, transparan, dan dapat dipantau. Sementara infrastruktur berbahaya berusaha mempertahankan akses, menghindari pengamatan, dan menyembunyikan aktivitasnya.

Untuk memahami dunia tersebut, kita perlu melihatnya sebagai sebuah rantai infrastruktur. Mulai dari bagaimana target ditemukan, bagaimana akses diperoleh, bagaimana sistem dipertahankan, hingga bagaimana aktivitasnya menghasilkan keuntungan.

Mari kita telusuri lapis demi lapis.

---

## 1. Pengintaian: Internet Tidak Pernah Benar-Benar Sepi

Bayangkan kamu memiliki sebuah gedung dengan 20 pintu masuk.

Kamu hanya menggunakan pintu utama, sementara pintu lainnya jarang diperiksa. Beberapa bahkan sudah lama tidak diketahui keberadaannya.

Masalahnya, seseorang yang mencari celah tidak harus mengetahui pintu utama. Ia hanya perlu menemukan satu pintu yang terbuka.

Internet bekerja dengan prinsip yang serupa.

Setiap server memiliki permukaan serang (*attack surface*), yaitu seluruh komponen yang dapat menjadi titik interaksi dengan pihak luar.

Ini bisa berupa port terbuka, API, panel administrasi, subdomain, layanan database, hingga perangkat IoT.

### Internet sebagai peta yang terus dipindai

Pada 2013, proyek ZMap menunjukkan bahwa pemindaian seluruh ruang alamat IPv4 dapat dilakukan dalam waktu kurang dari 45 menit menggunakan satu mesin dalam kondisi pengujian mereka.

Masscan juga dikenal sebagai pemindai jaringan berkecepatan tinggi.

Dampaknya cukup mengejutkan: menyembunyikan layanan menggunakan port yang tidak umum bukanlah strategi keamanan yang memadai.

Di sinilah Shodan dan Censys menjadi menarik.

<escape> </escape>

Keduanya mengumpulkan dan mengindeks informasi perangkat yang dapat diakses dari internet. Informasi tersebut dapat mencakup banner layanan, versi perangkat lunak, dan karakteristik sistem.

Dengan kata lain, internet memiliki semacam mesin pencari untuk infrastruktur.

Kesalahan konfigurasi yang awalnya hanya diketahui pemilik server bisa menjadi informasi yang dapat ditemukan oleh siapa saja.

### Server yang terlupakan

Salah satu masalah paling umum bukanlah kerentanan yang sangat canggih, melainkan layanan yang terlupakan.

Contohnya:

- Elasticsearch tanpa autentikasi.
- Redis yang dapat diakses dari jaringan publik.
- MongoDB dengan konfigurasi yang keliru.
- Jenkins yang tidak terlindungi.
- RabbitMQ Management yang terbuka.
- Dashboard Kubernetes yang tidak semestinya dapat diakses publik.

Sering kali layanan tersebut awalnya hanya dibuat untuk pengujian.

Namun, proyek selesai, developer berpindah pekerjaan, dan server tetap berjalan.

Tidak ada yang merasa bertanggung jawab karena tidak ada yang menyadari bahwa layanan tersebut masih ada.

### Ketika domain tepercaya menjadi masalah

Ada juga fenomena bernama *subdomain takeover*.

Bayangkan sebuah perusahaan memiliki `dashboard.example.com` yang diarahkan ke layanan hosting eksternal.

Suatu hari, layanan hosting tersebut dihapus, tetapi konfigurasi DNS masih tertinggal.

Domain perusahaan tetap menunjuk ke tujuan yang sudah tidak dimiliki siapa pun.

Jika kondisi tersebut dapat diklaim oleh pihak lain, subdomain perusahaan bisa digunakan untuk menyajikan konten yang tidak semestinya.

Inilah mengapa pengelolaan DNS bukan sekadar urusan konfigurasi jaringan.

### Perangkat kecil, dampak besar

Perangkat IoT juga memiliki persoalan tersendiri.

Firmware yang digunakan ulang, kredensial bawaan, dan proses pembaruan yang buruk dapat membuat jutaan perangkat memiliki kelemahan serupa.

Botnet Mirai menjadi salah satu contoh paling terkenal bagaimana kelemahan perangkat IoT dapat berkembang menjadi masalah berskala internet.

**Pelajaran untuk engineer:**

Attack surface bukan sekadar daftar endpoint yang kita buat. Ia adalah akumulasi dari semua keputusan teknis, layanan lama, dependensi, dan konfigurasi yang mungkin sudah tidak memiliki pemilik.

---

## 2. Infrastruktur dan Hosting: Penyerang Juga Membutuhkan Infrastruktur

Menemukan target saja tidak cukup.

Sebuah operasi digital membutuhkan tempat untuk menjalankan layanan, menyimpan data, mengelola komunikasi, dan mempertahankan ketersediaan sistem.

Dengan kata lain, aktivitas berbahaya pun memiliki kebutuhan infrastruktur.

### Bulletproof hosting

Istilah *bulletproof hosting* mengacu pada penyedia infrastruktur yang sengaja mengabaikan atau sangat lambat menanggapi laporan penyalahgunaan.

Mereka dapat beroperasi melalui berbagai yurisdiksi dengan penegakan hukum yang berbeda.

Beberapa karakteristik yang sering ditemukan dalam laporan keamanan antara lain:

- Infrastruktur yang berpindah-pindah.
- Reputasi jaringan yang buruk.
- Pergantian alamat IP.
- Struktur kepemilikan yang tidak transparan.
- Respons yang minim terhadap laporan abuse.

Hal menariknya adalah bahwa hosting di sini bukan lagi sekadar persoalan kapasitas CPU dan RAM.

Ia menjadi persoalan kepercayaan, hukum, dan ekonomi.

### Reputasi IP sebagai komoditas

Dalam dunia email dan jaringan, reputasi IP memiliki nilai ekonomi.

IP yang dikenal bersih memiliki peluang lebih baik untuk mengirimkan email tanpa masuk ke folder spam.

Sebaliknya, IP yang memiliki riwayat penyalahgunaan dapat diblokir oleh banyak layanan.

Fenomena *snowshoe spam* menunjukkan bagaimana reputasi dapat dimanipulasi melalui penyebaran trafik ke banyak alamat IP.

Analogi sederhananya seperti sebuah perusahaan yang membagi pengiriman ke banyak cabang agar reputasi setiap cabang tidak menanggung seluruh aktivitas perusahaan.

### Domain juga memiliki sejarah

Tidak semua domain memiliki reputasi yang sama.

Domain yang telah aktif selama bertahun-tahun mungkin memiliki sejarah penggunaan, backlink, dan kepercayaan yang berbeda dibandingkan domain yang baru dibuat.

Karena itulah reputasi domain menjadi salah satu aset yang diperhatikan dalam ekosistem keamanan siber.

### Menumpang pada layanan yang sah

Ini salah satu bagian paling menarik.

Tidak semua infrastruktur berbahaya membutuhkan server khusus.

Layanan seperti Telegram, Discord, Slack, GitHub, Dropbox, dan platform cloud dapat disalahgunakan sebagai bagian dari aktivitas komunikasi atau penyimpanan data.

Mengapa?

Karena layanan tersebut sudah memiliki reputasi, sertifikat TLS, dan infrastruktur global.

Bagi sistem pertahanan, membedakan penggunaan normal dan penyalahgunaan tidak selalu mudah hanya berdasarkan nama domain.

**Pelajaran untuk engineer:**

Ketika membangun sistem, jangan hanya bertanya apakah layanan dapat diakses. Tanyakan juga bagaimana layanan tersebut dapat disalahgunakan oleh pihak yang memiliki akses atau memanfaatkan kepercayaan yang sudah tersedia.

---

## 3. Supply Chain: Ketika Kepercayaan Menjadi Titik Lemah

Selama ini, banyak developer menganggap bahwa menggunakan library populer berarti menggunakan komponen yang relatif aman.

Namun, ada satu pertanyaan yang sering terlupakan:

Bagaimana jika pihak yang memelihara library tersebut justru menjadi titik kompromi?

Inilah persoalan *software supply chain*.

### Kasus xz-utils: Serangan yang hampir tidak terlihat

Pada 2024, dunia keamanan siber dikejutkan oleh kerentanan CVE-2024-3094 pada xz-utils.

Kasus ini sangat menarik karena tidak dimulai dengan eksploitasi server biasa.

Masalahnya berkembang melalui proses sosial dalam proyek open source.

Seorang kontributor membangun reputasi selama periode yang panjang. Ia perlahan memperoleh kepercayaan dan tanggung jawab lebih besar dalam proyek.

Kemudian, kode berbahaya disisipkan melalui proses distribusi proyek.

Komponen yang terpengaruh adalah liblzma, yang dalam kondisi tertentu dapat memengaruhi proses autentikasi SSH melalui rantai dependensi sistem.

Hal yang membuat kasus ini luar biasa adalah bagaimana perubahan pada satu komponen dapat memengaruhi layanan yang tampaknya tidak berhubungan langsung dengannya.

Kasus tersebut terungkap setelah Andres Freund menemukan anomali performa SSH yang sangat kecil, sekitar ratusan milidetik.

Ia menyelidiki sesuatu yang mungkin dianggap sebagai masalah performa biasa oleh orang lain.

Dan dari sana, sebuah kompromi besar berhasil ditemukan.

### Bukan hanya xz-utils

Ada dua kasus lain yang juga penting:

**SolarWinds (2020)**

Kompromi pada proses build menyebabkan pembaruan perangkat lunak resmi membawa komponen berbahaya bernama SUNBURST. Ribuan organisasi menerima pembaruan tersebut.

**event-stream (2018)**

Perubahan kepemilikan paket npm membuka jalan bagi masuknya dependensi berbahaya yang menargetkan aplikasi tertentu.

Ketiga kasus tersebut menunjukkan satu hal:

Keamanan sebuah sistem tidak hanya ditentukan oleh kode yang kita tulis, tetapi juga oleh seluruh rantai komponen yang kita percayai.

### Apa yang harus dipahami engineer?

Dependensi bukan sekadar baris dalam `go.mod`, `package.json`, atau `requirements.txt`.

Ia adalah hubungan kepercayaan.

Karena itu, pengelolaan supply chain membutuhkan:

- Dependency auditing.
- Software Bill of Materials (SBOM).
- Reproducible builds.
- Verifikasi integritas artefak.
- Review perubahan dependensi.
- Pengelolaan hak akses maintainer.
- Pemantauan kerentanan komponen pihak ketiga.

Satu maintainer yang kelelahan bisa menjadi bagian dari risiko infrastruktur global.

Itulah sisi manusia yang sering tidak terlihat dalam diskusi keamanan perangkat lunak.

---

## 4. Pengiriman: Bagaimana Ancaman Masuk ke Sistem?

Setelah menemukan target dan memahami infrastruktur yang tersedia, tahap berikutnya adalah memperoleh akses atau mengirimkan komponen berbahaya.

Dalam ekosistem kejahatan siber, aktivitas ini bahkan sudah mengalami spesialisasi.

### Malware sebagai rantai pasok

Tidak semua kelompok membuat malware dari awal.

Ada pihak yang berfokus pada akses awal, pihak yang menyediakan loader, dan pihak lain yang mengoperasikan payload akhir.

Model ini membuat aktivitas kejahatan siber menyerupai industri perangkat lunak dengan spesialisasi pekerjaan.

Salah satu istilah penting adalah *Initial Access Broker*.

Mereka menjual akses yang sudah diperoleh ke jaringan organisasi lain.

Akses tersebut dapat berkaitan dengan layanan remote access, VPN, Citrix, atau infrastruktur virtualisasi.

Dengan demikian, pihak yang memperoleh akses belum tentu merupakan pihak yang menjalankan ransomware.

### Phishing modern bukan sekadar halaman palsu

Dahulu, phishing sering digambarkan sebagai halaman login palsu yang meniru tampilan website asli.

Namun, teknik modern jauh lebih kompleks.

Salah satu pendekatannya dikenal sebagai *reverse-proxy phishing*.

Dalam pendekatan ini, komunikasi antara korban dan layanan asli melewati perantara.

Dampaknya, proses autentikasi dapat berlangsung melalui layanan sebenarnya, sementara informasi sesi menjadi sasaran pencurian.

Ini penting karena autentikasi modern tidak hanya melibatkan username dan password.

Ada cookie, session token, MFA, dan berbagai mekanisme lain yang mempertahankan identitas pengguna.

Kasus ini memperlihatkan bahwa MFA bukan berarti seluruh risiko autentikasi otomatis hilang.

### Traffic Distribution System

Ada pula sistem yang dikenal sebagai Traffic Distribution System (TDS).

Secara umum, sistem distribusi trafik dapat menentukan tujuan pengunjung berdasarkan karakteristik tertentu, seperti lokasi, perangkat, dan sumber trafik.

Konsepnya sebenarnya sangat dekat dengan sistem yang biasa digunakan dalam backend:

- Routing.
- Feature flag.
- Traffic segmentation.
- Canary deployment.
- Rule-based decision making.

Namun, dalam penyalahgunaan keamanan siber, kemampuan tersebut dapat digunakan untuk membedakan pengunjung biasa dari sistem pemantauan keamanan.

**Pelajaran untuk engineer:**

Satu teknologi tidak memiliki tujuan moral bawaan. Routing, proxy, dan sistem distribusi trafik dapat menjadi komponen layanan yang bermanfaat atau justru bagian dari penyalahgunaan.

---

## 5. Eksekusi dan Persistensi: Bertahan Lebih Lama daripada Satu Sesi

Mendapatkan akses ke sebuah sistem tidak menjamin akses tersebut akan bertahan.

Sistem dapat direstart. Akun dapat dinonaktifkan. Proses dapat dihentikan. Bahkan seluruh sistem operasi dapat dipasang ulang.

Karena itu, persistensi menjadi salah satu konsep penting dalam keamanan siber.

### Living off the land

Istilah *Living off the Land* menggambarkan penggunaan perangkat dan utilitas yang memang sudah tersedia di sistem.

Pada Windows, misalnya, terdapat berbagai utilitas bawaan yang memiliki fungsi administrasi dan pengelolaan sistem.

Di Linux dan Unix, utilitas standar juga menyediakan banyak kemampuan operasional.

Masalahnya, aktivitas berbahaya yang menggunakan komponen sah bisa lebih sulit dibedakan dari aktivitas administrasi normal.

### DLL sideloading

Windows memiliki mekanisme pemuatan Dynamic Link Library (DLL).

Aplikasi dapat memuat pustaka eksternal sebagai bagian dari operasinya.

DLL sideloading memanfaatkan situasi ketika aplikasi sah memuat pustaka yang tidak semestinya.

Artinya, nama aplikasi dan reputasinya belum tentu menggambarkan seluruh komponen yang benar-benar dijalankan.

### Persistensi di level sistem operasi

Ada pula mekanisme seperti Windows Management Instrumentation (WMI) dan Component Object Model (COM).

Keduanya memiliki fungsi sah dalam sistem operasi Windows.

Namun, mekanisme yang dirancang untuk otomatisasi dan integrasi sistem dapat menjadi perhatian dalam investigasi keamanan ketika digunakan tanpa otorisasi.

### Ketika ancaman mencapai firmware

Lapisan yang lebih dalam lagi adalah UEFI.

UEFI bekerja sebelum sistem operasi dimulai dan memiliki peran penting dalam proses booting.

Ancaman seperti LoJax dan BlackLotus memperlihatkan bahwa kompromi pada tingkat firmware memiliki konsekuensi yang jauh lebih serius dibandingkan kompromi aplikasi biasa.

Mengapa?

Karena menghapus aplikasi atau memasang ulang sistem operasi tidak selalu cukup untuk membersihkan ancaman yang berada di lapisan lebih bawah.

**Pelajaran untuk engineer:**

Semakin dalam sebuah komponen berada dalam rantai kepercayaan sistem, semakin besar dampaknya ketika komponen tersebut dikompromikan.

---

## 6. Penghindaran: Mengapa Ancaman Tidak Selalu Terlihat?

Sistem keamanan modern memiliki banyak mekanisme pemantauan.

Ada antivirus, EDR, sandbox, network monitoring, dan sistem deteksi anomali.

Namun, sistem pertahanan tidak pernah memiliki visibilitas sempurna.

Di sinilah konsep *evasion* menjadi penting.

### Sandbox bukan lingkungan yang sempurna

Sandbox merupakan lingkungan terisolasi untuk mengamati perilaku program.

Masalahnya, lingkungan analisis bisa berbeda dari lingkungan pengguna sebenarnya.

Perbedaan sistem operasi, perangkat keras, konfigurasi, dan aktivitas pengguna dapat memengaruhi perilaku program.

Karena itu, hasil analisis sandbox harus dipahami berdasarkan keterbatasan lingkungannya.

### Perlombaan antara deteksi dan penghindaran

Ada berbagai teknik yang dikenal dalam kategori penghindaran, seperti:

- Sandbox fingerprinting.
- AMSI dan EDR tampering.
- Code obfuscation.
- Crypter.
- Sleep dan jitter.
- Geofencing.

Teknik-teknik tersebut memperlihatkan bahwa keamanan siber merupakan perlombaan berkelanjutan.

Ketika sistem pertahanan meningkatkan kemampuan deteksi, pihak penyerang juga berusaha mengubah karakteristik aktivitasnya.

Namun, tidak ada teknik penghindaran yang menjamin sebuah ancaman tidak dapat dideteksi.

**Pelajaran untuk engineer:**

Jangan menyamakan tidak adanya alarm dengan tidak adanya ancaman.

Observability yang baik harus dibangun dari banyak sumber data, bukan hanya satu indikator.

---

## 7. Command and Control: Distributed Systems dengan Tujuan yang Berbeda

Inilah salah satu bagian paling menarik dari keseluruhan ekosistem.

Command and Control (C2) adalah mekanisme komunikasi antara sistem yang dikompromikan dan infrastruktur pengendali.

Jika dilihat dari perspektif backend engineering, terdapat banyak konsep yang sangat familiar.

Bayangkan sebuah sistem yang harus mengelola ribuan hingga puluhan ribu koneksi jarak jauh.

Sistem tersebut membutuhkan:

- Registry perangkat.
- Status koneksi.
- Task management.
- Message delivery.
- Timeout.
- Retry.
- Data synchronization.
- Monitoring.
- Load distribution.

Bukankah ini terdengar seperti sistem distributed yang biasa kita bangun?

### Topologi komunikasi

Secara konseptual, terdapat beberapa pola komunikasi:

**Star topology**

Seluruh node berkomunikasi melalui pusat kendali. Model ini sederhana, tetapi memiliki ketergantungan besar terhadap satu titik.

**Hierarchical topology**

Komunikasi dibagi melalui beberapa lapisan. Struktur ini memiliki karakteristik berbeda dalam hal skalabilitas dan ketergantungan.

**Peer-to-peer topology**

Node dapat berkomunikasi tanpa selalu bergantung pada satu server pusat.

Pendekatan ini dapat meningkatkan ketahanan terhadap kegagalan satu titik, tetapi menambah kompleksitas koordinasi.

### Masalah distributed systems yang nyata

Ada beberapa persoalan engineering yang muncul ketika mengelola banyak koneksi:

**1. Registry dan TTL**

Node dapat terputus, berganti alamat IP, atau berada di belakang NAT.

Karena itu, status koneksi tidak bisa dianggap selalu valid.

**2. Idempotency**

Pesan yang dikirim ulang tidak boleh menyebabkan efek samping berulang yang tidak terkendali.

**3. Timeout**

Sistem tidak bisa menunggu tanpa batas ketika sebuah koneksi tidak merespons.

**4. Backpressure**

Ketika terlalu banyak pesan datang bersamaan, sistem membutuhkan mekanisme untuk mengendalikan beban.

**5. Sharding**

Data dan beban komunikasi perlu dibagi agar satu bagian sistem tidak menjadi bottleneck.

Semua ini adalah persoalan distributed systems yang juga ditemukan dalam layanan backend berskala besar.

### Komunikasi melalui layanan pihak ketiga

Sebagian aktivitas berbahaya juga pernah memanfaatkan layanan komunikasi atau platform cloud sebagai perantara.

Selain itu, penelitian keamanan menemukan penggunaan blockchain sebagai bagian dari mekanisme komunikasi atau penyimpanan informasi.

Kasus Glupteba dan EtherHiding memperlihatkan bagaimana infrastruktur publik dapat menimbulkan tantangan baru bagi proses mitigasi.

**Pelajaran untuk engineer:**

Memahami distributed systems bukan hanya memahami bagaimana membuat sistem tetap tersedia.

Kita juga perlu memahami bagaimana sistem terdistribusi dapat digunakan secara tidak semestinya dan bagaimana mendeteksinya.

---

## 8. Eksfiltrasi: Data yang Keluar Tidak Selalu Terlihat seperti Pencurian

Mendapatkan akses ke data bukanlah akhir dari sebuah insiden.

Dalam banyak kasus, data justru menjadi aset yang paling berharga.

*Data exfiltration* adalah proses pengeluaran informasi dari lingkungan yang seharusnya melindunginya.

### Jalur komunikasi yang tidak terduga

DNS merupakan bagian fundamental dari internet.

Setiap hari, sistem menggunakannya untuk menerjemahkan nama domain menjadi informasi jaringan.

Karena DNS merupakan protokol yang sangat umum, aktivitas yang melibatkannya membutuhkan perhatian khusus dalam pemantauan keamanan.

Selain DNS, terdapat pula penyalahgunaan protokol jaringan dan layanan cloud untuk perpindahan data.

### Cloud storage dan kepercayaan

Layanan penyimpanan cloud merupakan bagian normal dari operasional perusahaan.

Namun, domain yang sah tidak otomatis berarti seluruh aktivitas yang melewatinya juga sah.

Sistem keamanan perlu memahami konteks penggunaan layanan, bukan hanya memeriksa reputasi domain.

### Mengaburkan jejak

Investigasi digital juga menghadapi persoalan manipulasi artefak.

Timestamp file, log, dan informasi historis dapat dimanipulasi atau dihapus.

Itulah sebabnya tim keamanan membutuhkan sistem pencatatan yang kuat, penyimpanan log terpisah, dan mekanisme retensi yang memadai.

Dalam insiden ransomware, penghapusan mekanisme pemulihan lokal juga menjadi salah satu risiko besar.

**Pelajaran untuk engineer:**

Backup bukan satu-satunya komponen pemulihan. Integritas log, pemantauan transfer data, dan kemampuan melakukan investigasi juga merupakan bagian dari ketahanan sistem.

---

## 9. Monetisasi: Kejahatan Siber Sudah Menjadi Ekosistem Ekonomi

Salah satu hal paling mengkhawatirkan dari kejahatan siber modern adalah tingkat spesialisasinya.

Aktivitas yang dahulu dilakukan oleh satu kelompok kini dapat melibatkan banyak pihak dengan peran berbeda.

### Ransomware as a Service

Ransomware as a Service (RaaS) merupakan model bisnis ketika operator menyediakan infrastruktur atau perangkat ransomware kepada affiliate.

Affiliate kemudian menjalankan aktivitasnya dan berbagi hasil sesuai kesepakatan.

Jika digambarkan secara sederhana:

Initial Access Broker menyediakan akses.

Affiliate menjalankan operasi.

Operator menyediakan platform dan layanan.

Negosiator menangani komunikasi terkait tebusan.

Korban menjadi sasaran akhir.

Model ini membuat kejahatan siber memiliki struktur bisnis yang menyerupai layanan teknologi berlangganan.

### Double extortion

Ransomware tidak lagi hanya berfokus pada enkripsi data.

Dalam model *double extortion*, ancaman kebocoran informasi juga digunakan sebagai tekanan terhadap korban.

Artinya, meskipun organisasi memiliki backup, risiko kebocoran data tetap ada.

### Pencucian uang dan jaringan perantara

Keuntungan dari aktivitas kriminal membutuhkan proses pemindahan dan penyamaran asal dana.

Dalam konteks ini, terdapat berbagai fenomena seperti mule network, SIM swap, dan penyalahgunaan aset digital.

Semua menunjukkan bahwa serangan siber tidak berhenti pada komputer.

Ada dimensi manusia, finansial, dan institusional yang sama pentingnya.

### Penipuan yang dijalankan seperti industri

Pig butchering merupakan salah satu contoh penipuan investasi yang berkembang menjadi operasi berskala besar.

Kasus-kasus di kawasan Asia Tenggara juga memperlihatkan sisi gelap industri ini: sebagian pekerja di pusat penipuan justru merupakan korban perdagangan manusia.

Di sini, bottleneck bukan lagi kapasitas CPU atau bandwidth.

Bottleneck-nya adalah manusia.

**Pelajaran untuk engineer:**

Ancaman digital tidak bisa dipahami hanya dari sisi teknis. Ekonomi, organisasi, dan perilaku manusia merupakan bagian dari arsitektur ancaman itu sendiri.

---

## 10. Anonimitas: Tidak Terlihat Bukan Berarti Tidak Bisa Dilacak

Privasi dan anonimitas merupakan bagian penting dari kebebasan di internet.

Namun, keduanya memiliki batas teknis.

Tor, misalnya, menggunakan mekanisme onion routing untuk memisahkan informasi jalur komunikasi melalui beberapa relay.

Onion service juga memungkinkan layanan diakses tanpa mengandalkan direktori publik biasa.

Tetapi, Tor tidak menjanjikan perlindungan sempurna terhadap seluruh jenis pengamatan.

Salah satu persoalan yang dikenal adalah korelasi trafik.

Jika pengamat memiliki kemampuan mengamati kedua ujung komunikasi, pola waktu dan volume trafik dapat menjadi informasi yang berguna dalam analisis.

Selain itu, rekayasa sosial terhadap operator sering kali menjadi ancaman yang jauh lebih realistis daripada memecahkan kriptografi.

**Pelajaran untuk engineer:**

Keamanan tidak hanya ditentukan oleh algoritma kriptografi.

Manusia, konfigurasi, metadata, dan pola komunikasi juga menentukan tingkat perlindungan sebuah sistem.

---

## 11. Pertahanan dan Takedown: Bagaimana Infrastruktur Ancaman Dihentikan?

Setelah memahami bagaimana ekosistem ancaman bekerja, kita perlu melihat sisi sebaliknya.

Bagaimana peneliti dan tim keamanan mengganggu infrastruktur tersebut?

### Sinkholing

Sinkholing adalah teknik yang mengalihkan komunikasi dari infrastruktur berbahaya menuju server yang dikendalikan peneliti atau pihak pertahanan.

Tujuannya dapat berupa pengamatan, pengukuran populasi perangkat terinfeksi, atau pengurangan kemampuan komunikasi botnet.

### Takedown domain dan infrastruktur

Penghentian infrastruktur juga dapat melibatkan registrar, registry, penyedia hosting, dan lembaga penegak hukum.

Namun, internet bersifat lintas negara.

Sebuah domain, server, operator, dan korban bisa berada di yurisdiksi berbeda.

Karena itu, proses hukum internasional dapat menjadi hambatan tersendiri.

### Tarpit

Tarpit merupakan pendekatan untuk memperlambat koneksi yang dianggap berbahaya.

Konsepnya sederhana: membuat pihak yang mencoba berkomunikasi menghabiskan lebih banyak waktu dan sumber daya.

### GreyNoise dan masalah noise

Tidak semua aktivitas mencurigakan di internet berarti sebuah organisasi sedang menjadi target.

Banyak trafik berasal dari pemindaian otomatis berskala besar.

GreyNoise membantu mengklasifikasikan aktivitas tersebut sehingga tim keamanan dapat membedakan noise internet umum dari aktivitas yang lebih relevan.

Ini penting karena terlalu banyak alarm dapat membuat tim kehilangan fokus.

### Honeypot

Honeypot adalah sistem umpan yang dirancang untuk menarik interaksi dari pihak yang melakukan aktivitas mencurigakan.

Contohnya adalah Cowrie untuk mengamati aktivitas terhadap layanan SSH dan Telnet.

Ada juga proyek dan sensor seperti DShield dan SANS Internet Storm Center.

Dengan honeypot, peneliti dapat mengamati perilaku ancaman tanpa harus menunggu sistem produksi benar-benar menjadi korban.

---

## 12. Atribusi dan OSINT: Siapa Sebenarnya di Balik Serangan?

Menentukan siapa yang berada di balik sebuah serangan bukan pekerjaan sederhana.

Sebuah alamat IP tidak otomatis mengidentifikasi pelaku.

Sebuah malware tidak otomatis membuktikan identitas pembuatnya.

Bahkan kesamaan kode belum tentu berarti dua kampanye berasal dari kelompok yang sama.

Peneliti menggunakan berbagai indikator:

- Infrastruktur yang digunakan.
- Pola komunikasi.
- Identitas digital yang digunakan berulang.
- Artefak teknis.
- Aktivitas publik.
- Kesalahan operasional.
- Hubungan antara kampanye yang berbeda.

Semua informasi tersebut kemudian dikorelasikan.

Hasilnya biasanya berupa penilaian probabilistik, bukan kepastian mutlak.

Inilah yang membedakan analisis intelijen ancaman yang serius dari laporan yang terlalu cepat memberikan atribusi kepada negara atau kelompok tertentu.

---

## 13. Hukum, Jurisdiksi, dan Fisika: Internet Tetap Memiliki Batas Dunia Nyata

Kita sering membayangkan cloud sebagai sesuatu yang abstrak.

Padahal, cloud tetap bergantung pada gedung, listrik, pendingin, router, kabel, dan manusia.

### Internet memiliki batas geografis

Kabel bawah laut merupakan bagian penting dari komunikasi antarnegara.

Gangguan pada beberapa kabel dapat memengaruhi konektivitas antarwilayah.

Begitu pula ketika sebuah region cloud mengalami gangguan, banyak layanan yang bergantung padanya dapat ikut terdampak.

Sistem yang terlihat global ternyata masih bergantung pada infrastruktur fisik yang sangat nyata.

### BGP dan kepercayaan antarjaringan

Border Gateway Protocol (BGP) digunakan untuk bertukar informasi routing antar autonomous system.

Namun, sejarah menunjukkan bahwa kesalahan pengumuman rute dapat menyebabkan gangguan besar.

Beberapa kasus terkenal:

- Pakistan Telecom dan gangguan akses YouTube pada 2008.
- Insiden routing Rostelecom pada 2020.
- Gangguan global Facebook pada 2021 yang berkaitan dengan perubahan rute jaringan.

RPKI hadir sebagai salah satu mekanisme untuk meningkatkan validasi informasi routing.

Namun, penerapannya masih membutuhkan adopsi yang lebih luas.

### DNS sebagai komponen kritis

DNS bukan sekadar penerjemah nama domain.

Ia merupakan salah satu fondasi komunikasi internet.

Karena perannya sangat luas, DNS juga menjadi area penting dalam keamanan, pemantauan, dan mitigasi ancaman.

**Pelajaran untuk engineer:**

High availability dalam diagram arsitektur tidak otomatis berarti ketahanan di dunia nyata.

Kita tetap harus memperhitungkan lokasi data center, ketergantungan jaringan, penyedia layanan, dan batas fisik infrastruktur.

---

## 14. Ekonomi di Balik Kejahatan Siber

Ada satu pertanyaan menarik:

Mengapa kejahatan siber tetap berkembang meskipun banyak tekniknya sudah diketahui publik?

Jawabannya tidak hanya berkaitan dengan kemampuan teknis.

Ada model ekonomi yang membuat aktivitas tersebut tetap menguntungkan.

### Zero-day sebagai komoditas

Kerentanan yang belum diketahui atau belum memiliki patch dapat memiliki nilai ekonomi yang sangat tinggi.

Nilainya dipengaruhi oleh tingkat dampak, kelangkaan, dan siapa yang bersedia membelinya.

Perbedaan harga antara pasar resmi dan pasar tertutup juga menunjukkan bahwa informasi keamanan memiliki nilai ekonomi.

### Pay-per-install

Dalam model tertentu, distribusi malware diperdagangkan berdasarkan jumlah instalasi.

Distribusi dan pengembangan payload menjadi dua aktivitas bisnis yang terpisah.

Ini kembali menunjukkan bagaimana kejahatan siber berkembang melalui spesialisasi.

### Matematika spam

Studi Spamalytics pada 2008 memberikan gambaran menarik tentang ekonomi spam.

Peneliti memanfaatkan botnet Storm untuk mengamati kampanye spam farmasi.

Dari sekitar 347 juta email yang diamati, hanya 28 transaksi penjualan yang berhasil dicatat.

Jika dilihat sekilas, angka tersebut tampak sangat tidak efisien.

Namun, ada satu faktor yang mengubah perhitungannya: biaya infrastrukturnya sangat rendah bagi operator karena sumber dayanya berasal dari perangkat yang telah dikompromikan.

Dengan demikian, bisnis tersebut tidak harus memiliki tingkat konversi tinggi untuk tetap menghasilkan keuntungan.

### Pelacakan sebagai industri

Di sisi lain, industri periklanan digital juga memiliki persoalan privasi.

Real-Time Bidding (RTB) dapat melibatkan pertukaran informasi pengguna dengan banyak pihak dalam proses penawaran iklan.

Informasi yang tampaknya tidak berbahaya jika berdiri sendiri dapat menjadi sangat sensitif ketika dikumpulkan dan dikorelasikan.

Masalahnya bukan hanya satu perusahaan yang mengetahui terlalu banyak.

Masalahnya adalah banyak perusahaan memiliki potongan informasi yang jika digabungkan dapat membentuk gambaran yang sangat lengkap tentang seseorang.

---

# Penutup: Internet Dibangun dari Kepercayaan

Setelah menelusuri seluruh lapisan ini, ada satu pola yang terus muncul.

**Internet bukan hanya kumpulan komputer yang saling terhubung. Internet adalah ekosistem kepercayaan.**

Kita mempercayai DNS untuk menemukan layanan.

Kita mempercayai sertifikat untuk mengidentifikasi server.

Kita mempercayai package manager untuk mengambil dependensi.

Kita mempercayai cloud provider untuk menjalankan aplikasi.

Kita mempercayai sistem autentikasi untuk melindungi identitas.

Dan kita mempercayai berbagai layanan pihak ketiga untuk menjadi bagian dari sistem yang kita bangun.

Namun, setiap hubungan kepercayaan memiliki risiko.

Satu konfigurasi yang terlupakan dapat membuka akses. Satu dependensi yang dikompromikan dapat memengaruhi ribuan sistem. Satu kesalahan routing dapat mengganggu konektivitas global.

Bagi seorang backend engineer, memahami dunia ini memberikan perspektif yang jauh lebih luas daripada sekadar membuat API bekerja.

Kita mulai memahami bahwa:

- Queue bukan hanya alat pemrosesan pekerjaan, tetapi juga komponen yang membutuhkan kontrol dan batas beban.
- Registry bukan hanya tempat menyimpan status layanan, tetapi juga harus mempertimbangkan validitas dan siklus hidup data.
- Routing bukan hanya soal distribusi trafik, tetapi juga soal kepercayaan terhadap sumber dan tujuan komunikasi.
- Observability bukan sekadar dashboard, tetapi kemampuan untuk mengetahui apa yang sebenarnya terjadi.
- Security bukan fitur tambahan, melainkan bagian dari desain sistem sejak awal.

## Ke Mana Harus Melangkah Selanjutnya?

Jika ingin mempelajari dunia ini secara bertanggung jawab, mulailah dari eksperimen yang berada dalam lingkungan milik sendiri.

Beberapa aktivitas yang layak dicoba:

1. Bangun honeypot terisolasi menggunakan Cowrie dan pelajari bagaimana aktivitas mencurigakan tercatat.
2. Pelajari ZMap dari perspektif pengukuran dan penelitian keamanan jaringan.
3. Baca studi Spamalytics untuk memahami hubungan antara teknologi dan ekonomi kejahatan siber.
4. Pelajari threat intelligence melalui laporan GreyNoise, CAIDA, RIPE Labs, dan APNIC.
5. Bangun sistem backend sederhana dengan queue, worker, retry, idempotency, dan observability, lalu pelajari bagaimana setiap komponen dapat gagal.

Untuk bacaan lanjutan, arsip Phrack juga memberikan perspektif historis yang menarik mengenai perkembangan keamanan komputer.

Pada akhirnya, menjadi engineer yang hebat bukan hanya tentang mengetahui bagaimana membangun sistem yang bekerja.

Tetapi juga memahami bagaimana sistem tersebut bisa gagal, bagaimana ia dapat disalahgunakan, dan bagaimana melindunginya.

**Karena untuk benar-benar memahami sebuah sistem, terkadang kita harus melihat bukan hanya bagaimana sistem itu dirancang, tetapi juga bagaimana dunia di luar sana berusaha mematahkannya.**
