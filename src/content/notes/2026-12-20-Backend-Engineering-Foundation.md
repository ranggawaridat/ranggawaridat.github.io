---
title: "Backend Engineering Foundation: Peta Belajar Terstruktur"
description: "Panduan lengkap fondasi backend engineering dengan Go sebagai bahasa utama, dari pemrograman hingga infrastruktur dan operasi."
layout: default
---

# Backend Engineering Foundation

> **Cara membaca materi ini:** Tujuh bagian di bawah ini disusun sebagai fondasi yang saling membangun. Bagian 1–3 adalah dasar yang wajib solid sebelum masuk ke bagian 4–7. Jangan melompati bagian awal hanya karena terlihat "dasar" — sebagian besar masalah produksi berakar pada pemahaman yang lemah di sini.

## Daftar Isi

1. [Programming — Go](#1-programming--go)
2. [Computer Science](#2-computer-science)
3. [Networking](#3-networking)
4. [Database](#4-database)
5. [Software Engineering](#5-software-engineering)
6. [Distributed Systems](#6-distributed-systems)
7. [Infrastructure & Operations](#7-infrastructure--operations)

---

## 1. Programming — Go

**Fokus:** Bahasa, sintaksis, tipe, interface, penanganan error, pengujian dasar.

### Konsep Inti

- **Tipe dan zero value**: Go memiliki tipe statis dengan zero value yang terdefinisi (`0`, `""`, `nil`). Memahami zero value mencegah bug inisialisasi.
- **Interface implisit**: Sebuah tipe memenuhi interface jika memiliki method yang sesuai — tidak perlu deklarasi eksplisit. Ini adalah fondasi *composition over inheritance* di Go[reference:0].
- **Error sebagai nilai**: Go tidak memiliki exception. Error dikembalikan sebagai nilai biasa dan diperiksa secara eksplisit. `panic`/`recover` hanya untuk kondisi yang benar-benar tidak terduga[reference:1].
- **Slices dan maps**: Slices adalah view atas array dengan panjang dinamis; maps adalah hash table. Keduanya memiliki perilaku yang perlu dipahami (aliasing pada slice, iterasi map yang tidak berurutan).
- **Generics (Go 1.18+)**: Memungkinkan penulisan fungsi dan tipe yang parameterized, mengurangi duplikasi tanpa mengorbankan type safety[reference:2].

### Praktik Idiomatis

- **Wrap error untuk konteks**: Gunakan `fmt.Errorf("...: %w", err)` agar rantai error dapat diperiksa dengan `errors.Is` dan `errors.As`[reference:3].
- **Sentinel error secukupnya**: Definisikan error global hanya untuk kasus yang perlu dirujuk berulang kali (misalnya `ErrNotFound`). Untuk kasus spesifik, definisikan error lokal atau custom error type[reference:4].
- **Table-driven tests**: Idiom pengujian standar di Go. Definisikan slice of cases, loop, dan jalankan sebagai subtest dengan `t.Run`[reference:5].
- **Fuzzing native**: Sejak Go 1.18, `func FuzzXxx(f *testing.F)` tersedia di paket `testing` standar dan menemukan edge case yang terlewat oleh table tests[reference:6].

### Kapan Menggunakan Apa

- **Interface**: Definisikan di sisi konsumen, bukan produsen. Interface kecil (1–3 method) lebih mudah dipenuhi dan di-mock.
- **`panic`/`recover`**: Hanya untuk kondisi yang tidak dapat dipulihkan (misalnya, inisialisasi yang gagal total). Jangan gunakan untuk alur normal[reference:7].
- **`sync.Pool`**: Untuk objek sementara yang sering dialokasikan (misalnya buffer), mengurangi tekanan GC[reference:8].

### Jebakan

- Mengabaikan error dengan `_` tanpa alasan yang jelas.
- Menggunakan `panic` untuk error yang seharusnya dikembalikan.
- Membuat interface besar yang memaksa implementasi method yang tidak relevan.
- Tidak menjalankan `-race` saat pengujian konkurensi — race detector menangkap data race yang nondeterministik[reference:9].

---

## 2. Computer Science

**Fokus:** Data structures, algorithms, OS, memori, konkurensi.

### Konsep Inti

- **Struktur data dan algoritma**: Array, slice, map, tree, graph, sorting, searching. Fokus pada *pola* dan *trade-off* (waktu vs ruang), bukan hafalan.
- **Manajemen memori**: Go mengelola memori dengan garbage collector. Stack vs heap, escape analysis, dan `sync.Pool` adalah konsep yang relevan untuk backend[reference:10].
- **Konkurensi**: Goroutine adalah unit eksekusi ringan yang dikelola oleh Go runtime, bukan thread OS. Channel adalah mekanisme komunikasi dan sinkronisasi antar goroutine[reference:11].
- **Scheduler Go (GMP)**: Goroutine (G), OS thread (M), dan processor (P) membentuk model scheduler yang memungkinkan jutaan goroutine berjalan efisien[reference:12].

### Praktik Idiomatis

- **Gunakan `context` untuk cancellation dan timeout**: Teruskan `ctx` ke seluruh call chain. Ini adalah praktik wajib untuk layanan backend[reference:13].
- **`errgroup` untuk grup goroutine**: `golang.org/x/sync/errgroup` mengelola grup goroutine, mengembalikan error pertama, dan membatalkan sibling melalui context yang diturunkan[reference:14].
- **Batasi konkurensi**: Gunakan worker pool atau semaphore untuk mencegah goroutine explosion.

### Kapan Menggunakan Apa

- **Channel buffered vs unbuffered**: Unbuffered untuk sinkronisasi ketat (rendezvous), buffered untuk decoupling pengirim dan penerima hingga kapasitas buffer[reference:15].
- **Mutex vs channel**: Channel untuk komunikasi kepemilikan data; mutex untuk melindungi state bersama yang diakses dari banyak goroutine.

### Jebakan

- **Goroutine leak**: Goroutine yang tidak pernah selesai karena channel tidak ditutup atau context tidak dibatalkan.
- **Data race**: Akses bersamaan ke variabel tanpa sinkronisasi. Selalu jalankan `-race` di CI.
- **Menutup channel dari sisi receiver**: Channel harus ditutup dari sisi sender. Menutup channel yang sudah ditutup menyebabkan panic[reference:16].

---

## 3. Networking

**Fokus:** TCP/IP, DNS, HTTP, TLS, koneksi, socket.

### Konsep Inti

- **TCP/IP**: TCP menyediakan koneksi reliable, ordered, dan byte-stream. IP menyediakan pengalamatan dan routing.
- **DNS**: Resolusi nama domain ke alamat IP. Memahami caching, TTL, dan record types (A, AAAA, CNAME, MX) penting untuk debugging.
- **HTTP**: Protokol request-response di atas TCP. Di Go, `net/http` adalah fondasi layanan web. HTTP/2 dan HTTP/3 membawa multiplexing dan header compression.
- **TLS**: Enkripsi di atas TCP. Go menyediakan `crypto/tls` dengan konfigurasi yang aman secara default. TLS 1.2 adalah floor untuk interoperabilitas[reference:17].

### Praktik Idiomatis

- **Gunakan `http.Server` dengan konfigurasi timeout**: `ReadTimeout`, `WriteTimeout`, `IdleTimeout` mencegah slowloris dan koneksi menggantung.
- **Connection pooling**: `http.Transport` menyimpan koneksi idle dalam pool yang di-key oleh host, sehingga koneksi dapat digunakan kembali[reference:18].
- **TLS termination**: Di backend, TLS sering di-terminate di load balancer atau reverse proxy. Jika di-terminate di aplikasi, gunakan `ListenAndServeTLS` dengan sertifikat yang dikelola dengan benar[reference:19].
- **Graceful shutdown**: Gunakan `Server.Shutdown(ctx)` untuk menyelesaikan request yang sedang berjalan sebelum menutup listener.

### Kapan Menggunakan Apa

- **HTTP/1.1 vs HTTP/2**: HTTP/2 untuk multiplexing dan performa; HTTP/1.1 masih relevan untuk kompatibilitas.
- **Keep-alive**: Aktifkan untuk mengurangi overhead handshake TCP, tetapi sesuaikan timeout dengan pola trafik.

### Jebakan

- Tidak mengatur timeout pada `http.Client` dan `http.Server` — ini adalah sumber masalah produksi yang umum.
- Membuat `http.Client` baru untuk setiap request alih-alih menggunakan ulang — kehilangan connection pooling.
- Mengabaikan error dari `resp.Body.Close()` — dapat menyebabkan kebocoran koneksi.

---

## 4. Database

**Fokus:** SQL, indexing, transaksi, isolasi, replikasi.

### Konsep Inti

- **Indexing**: B-tree index mempercepat pencarian berdasarkan kolom yang di-index. **Leftmost prefix rule** berlaku untuk composite index: index `(user_id, status, created_at)` dapat digunakan untuk query yang memfilter `user_id`, atau `user_id` + `status`, tetapi tidak untuk query yang hanya memfilter `status`[reference:20].
- **Covering index**: Jika semua kolom yang dibutuhkan query ada di index, database tidak perlu melakukan table lookup — query menjadi jauh lebih cepat[reference:21].
- **Transaksi dan ACID**: Transaksi membungkus beberapa operasi agar atomik, konsisten, terisolasi, dan durable. `START TRANSACTION`, `COMMIT`, `ROLLBACK` adalah primitif dasarnya[reference:22].
- **Isolation levels**: `READ UNCOMMITTED` (dirty read mungkin), `READ COMMITTED` (default di banyak sistem), `REPEATABLE READ` (snapshot konsisten, default MySQL), `SERIALIZABLE` (paling ketat, paling lambat)[reference:23]. Anomali yang perlu dipahami: dirty read, non-repeatable read, phantom read.
- **Replikasi**: Primary-replica untuk skala baca dan ketersediaan. Pahami replikasi sinkron vs asinkron dan implikasinya terhadap konsistensi.

### Praktik Idiomatis

- **Keyset pagination**: Untuk offset besar, `LIMIT 100000, 20` tidak efisien karena database harus memindai 100.000 baris. Gunakan `WHERE id > last_id ORDER BY id LIMIT 20`[reference:24].
- **Upsert**: `INSERT ... ON CONFLICT DO NOTHING` (PostgreSQL) atau `ON DUPLICATE KEY UPDATE` (MySQL) untuk operasi idempoten[reference:25].
- **Pilih isolation level sesuai kebutuhan**: `READ COMMITTED` cukup untuk banyak aplikasi web, tetapi pemeriksaan invariant (misalnya saldo tidak boleh negatif) membutuhkan `SERIALIZABLE` atau locking eksplisit[reference:26].

### Kapan Menggunakan Apa

- **Index**: Buat index pada kolom yang sering muncul di `WHERE`, `JOIN`, dan `ORDER BY`. Jangan membuat index berlebihan karena memperlambat write.
- **Transaksi**: Gunakan untuk operasi yang harus atomik. Jangan membuka transaksi yang terlalu lama — ini menyebabkan lock contention.

### Jebakan

- **N+1 query**: Mengambil data dalam loop alih-alih satu query dengan `JOIN` atau batch.
- **Mengandalkan `SELECT FOR UPDATE` tanpa memahami isolation level**: Lock tidak selalu mencegah anomali yang diharapkan[reference:27].
- **Tidak memahami perilaku MVCC**: Di PostgreSQL, `REPEATABLE READ` menggunakan snapshot isolation, yang mencegah non-repeatable read tetapi masih memungkinkan write skew.

---

## 5. Software Engineering

**Fokus:** SOLID, design patterns, arsitektur, testing, refactoring.

### Konsep Inti

- **SOLID**: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion. Di Go, prinsip-prinsip ini diekspresikan melalui interface kecil dan komposisi, bukan inheritance.
- **Design patterns**: Strategy, Factory, Adapter, Decorator, Observer, Repository, Dependency Injection, Singleton. Materi lengkap dengan contoh kode Go telah disusun terpisah; intinya adalah **gunakan pattern hanya ketika ada masalah nyata yang terbantu olehnya**.
- **Arsitektur**: Layered, Clean, Hexagonal, Modular Monolith, Microservices. Untuk sebagian besar backend Go, **Modular Monolith** adalah titik awal yang baik — microservices menambah kompleksitas operasional yang harus dibenarkan oleh kebutuhan skala atau organisasi.
- **Testing**: Unit test (table-driven, fuzzing), integration test (testcontainers), end-to-end test. Piramida testing yang sehat: banyak unit test, cukup integration test, sedikit E2E test.

### Praktik Idiomatis

- **Dependency Injection manual**: Constructor injection (`NewUserService(repo, logger)`) adalah pendekatan paling idiomatis di Go. Framework DI (Wire, Fx) baru dipertimbangkan ketika `main.go` menjadi terlalu besar.
- **Interface kecil di sisi konsumen**: Definisikan interface sesuai kebutuhan komponen yang mengonsumsinya, bukan sesuai implementasi yang tersedia.
- **Refactoring bertahap**: Jangan menulis ulang semuanya sekaligus. Perbaiki satu bagian, jalankan test, commit, ulangi.

### Jebakan

- **Over-abstraction**: Membuat interface dan layer yang tidak memberikan nilai tambah. Go menghargai kesederhanaan.
- **Microservices prematur**: Memecah sistem menjadi layanan terpisah sebelum ada kebutuhan nyata akan skala atau otonomi tim.
- **Test yang rapuh**: Test yang bergantung pada urutan eksekusi atau state global.

---

## 6. Distributed Systems

**Fokus:** Konsistensi, messaging, idempotency, replikasi, fault tolerance.

### Konsep Inti

- **CAP Theorem**: Dalam menghadapi network partition, sistem harus memilih antara Consistency atau Availability. Pilihan ini memengaruhi desain replikasi dan konsensus.
- **At-least-once delivery**: Broker pesan seperti Kafka, RabbitMQ, dan Azure Service Bus memberikan jaminan at-least-once — pesan bisa dikirim lebih dari sekali. **Exactly-once delivery di seluruh sistem terdistribusi tidak praktis**; yang bisa dicapai adalah *effectively-once processing* melalui consumer yang idempoten[reference:28].
- **Idempotent Consumer Pattern**: Consumer menyimpan record pesan yang sudah diproses dan melewati duplikat berdasarkan identifier stabil. Kunci deduplikasi harus unik dan konsisten di setiap redelivery[reference:29].
- **Replikasi dan konsensus**: Raft dan Paxos untuk mencapai kesepakatan di antara node. Pahami trade-off antara latency dan consistency.
- **Fault tolerance**: Timeout, retry dengan backoff, circuit breaker, bulkhead. Kegagalan jaringan dan proses adalah norma, bukan pengecualian.

### Praktik Idiomatis

- **Outbox pattern**: Simpan event di tabel outbox dalam transaksi yang sama dengan perubahan state, lalu relay ke broker secara terpisah. Ini mencegah kehilangan event saat transaksi database berhasil tetapi publish ke broker gagal.
- **Idempotency key**: Gunakan `Envelope.id` atau `MessageId` yang stabil sebagai kunci deduplikasi di consumer. Jangan gunakan `CorrelationId` untuk tujuan ini[reference:30].
- **Timeout dan retry**: Setiap panggilan jaringan harus memiliki timeout. Retry hanya untuk error yang bersifat transient, dengan exponential backoff dan jitter.

### Jebakan

- **Menganggap broker memberikan exactly-once**: Tidak ada broker yang dapat mengontrol efek samping di sistem eksternal yang dilakukan consumer[reference:31].
- **Retry tanpa idempotency**: Retry pada operasi yang tidak idempoten (misalnya, charge kartu kredit) menyebabkan duplikasi efek.
- **Mengabaikan partial failure**: Dalam sistem terdistribusi, beberapa komponen bisa gagal sementara yang lain berhasil. Desain harus menangani keadaan parsial.

---

## 7. Infrastructure & Operations

**Fokus:** Linux, Docker, deployment, CI/CD, monitoring.

### Konsep Inti

- **Linux**: Proses, file descriptor, sinyal, system call, resource limits (`ulimit`, `cgroup`). Di Go, `GOMEMLIMIT` (Go 1.19+) memberikan soft limit pada heap untuk menghindari OOM di lingkungan container[reference:32].
- **Docker**: Container mengisolasi aplikasi dan dependensinya. Multi-stage build menghasilkan image kecil (misalnya `distroless`) yang hanya berisi binary dan dependensi runtime[reference:33].
- **CI/CD**: Pipeline otomatis untuk build, test, dan deploy. GitHub Actions, GitLab CI, atau Jenkins. Prinsip: build sekali, deploy berkali-kali.
- **Monitoring dan observability**: Prometheus untuk metrics, Grafana untuk visualisasi, Loki/ELK untuk logs. Di Go, `log/slog` (Go 1.21+) menyediakan structured logging[reference:34]. OpenTelemetry untuk tracing terdistribusi.

### Praktik Idiomatis

- **Health checks**: Definisikan `livenessProbe` dan `readinessProbe` di Kubernetes, atau `HEALTHCHECK` di Dockerfile. Liveness menentukan apakah container perlu di-restart; readiness menentukan apakah container siap menerima trafik[reference:35].
- **Graceful shutdown di Kubernetes**: Tangani `SIGTERM` dengan `signal.NotifyContext`, selesaikan request yang berjalan, lalu matikan server. Ini mencegah request terputus saat rolling update.
- **Resource limits**: Set `GOMEMLIMIT` sesuai limit memori container. Tanpa ini, Go runtime mungkin tidak cukup agresif melakukan GC dan menyebabkan OOM kill.
- **Structured logging**: Gunakan `slog` dengan key-value pairs. Log adalah data, bukan teks bebas — harus bisa di-query dan di-agregasi.

### Kapan Menggunakan Apa

- **Docker Compose vs Kubernetes**: Compose untuk pengembangan lokal dan deployment sederhana; Kubernetes untuk skala, self-healing, dan orkestrasi multi-service.
- **Prometheus + Grafana**: Stack default untuk metrics dan alerting. Untuk tracing, tambahkan OpenTelemetry dan backend seperti Jaeger atau Tempo.

### Jebakan

- **Tidak mengatur `GOMEMLIMIT` di container**: Go runtime tidak tahu batas memori container dan bisa melebihi limit, menyebabkan OOM kill.
- **Log ke file alih-alih stdout/stderr**: Di container, log harus ditulis ke stdout/stderr agar dapat dikumpulkan oleh log driver atau agent[reference:36].
- **Monitoring tanpa alert yang actionable**: Metrics yang tidak memiliki ambang batas dan prosedur respons hanyalah dekorasi.
- **Deploy tanpa health check**: Rolling update tanpa readiness probe dapat mengirim trafik ke instance yang belum siap.

---

## Jalur Belajar yang Disarankan

| Fase | Fokus | Estimasi |
|---|---|---|
| **Fase 1: Fondasi Bahasa** | Bagian 1 (Go) dan Bagian 2 (CS) | 6–8 minggu |
| **Fase 2: Sistem Inti** | Bagian 3 (Networking) dan Bagian 4 (Database) | 6–8 minggu |
| **Fase 3: Rekayasa Perangkat Lunak** | Bagian 5 (Software Engineering) | 4–6 minggu |
| **Fase 4: Skala dan Keandalan** | Bagian 6 (Distributed Systems) | 6–8 minggu |
| **Fase 5: Operasi Produksi** | Bagian 7 (Infrastructure & Operations) | 4–6 minggu |

**Total estimasi:** 6–9 bulan pada tempo 10–15 jam per minggu, dengan asumsi praktik langsung di setiap fase. Fase 1–2 tidak boleh dilewati; fase 3–5 dapat dipelajari secara paralel setelah fondasi solid.

---

## Prinsip Penutup

> *"Fondasi yang kuat membuat kompleksitas di atasnya menjadi dapat dikelola."*

Tujuh bagian ini saling terkait: error handling yang baik (Bagian 1) memengaruhi idempotency (Bagian 6); pemahaman isolation level (Bagian 4) memengaruhi desain transaksi di sistem terdistribusi; penguasaan konkurensi (Bagian 2) memengaruhi cara menulis handler HTTP yang aman (Bagian 3). Jangan memperlakukan topik-topik ini sebagai silo yang terpisah — hubungan antar-topik adalah tempat pemahaman yang sesungguhnya terbentuk.