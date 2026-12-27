---
layout: post
title: "Memahami Message Broker dan RabbitMQ"
date: 2026-12-27
description: "Memahami konsep Message Broker, arsitektur RabbitMQ, mekanisme pengiriman pesan, serta implementasi Consumer menggunakan Go."
categories: [Golang, Backend Engineering]
tags: [go, RabbitMQ, Message Broker, Asynchronous Processing, Distributed System]
---

## 1. Apa Itu Message Broker?

Message Broker adalah perantara yang bertugas menerima, menyimpan, dan meneruskan pesan antara Producer dan Consumer.

Dalam sistem backend, Producer merupakan komponen yang menghasilkan pesan, sedangkan Consumer merupakan komponen yang menerima dan memproses pesan tersebut.

Contohnya, ketika pengguna melakukan pemesanan:

1. Order Service membuat pesanan.
2. Order Service mengirim pesan ke Message Broker.
3. Notification Service menerima pesan.
4. Notification Service mengirim notifikasi kepada pengguna.

Dengan pendekatan ini, Order Service tidak perlu menunggu Notification Service menyelesaikan pekerjaannya.

### Mengapa Message Broker Dibutuhkan?

- **Decoupling:** Producer dan Consumer tidak harus saling mengetahui implementasi internal.
- **Asynchronous Processing:** Pekerjaan dapat diproses tanpa menahan request utama.
- **Buffering:** Pesan dapat menunggu ketika Consumer belum siap.
- **Scalability:** Consumer dapat ditambah sesuai kebutuhan pemrosesan.
- **Reliability:** Pesan dapat dipertahankan dan diproses ulang dengan konfigurasi yang tepat.

## 2. Konsep Dasar Message Broker

Sebelum memahami RabbitMQ, ada beberapa konsep penting.

### Producer

Komponen yang menghasilkan dan mengirimkan pesan.

Contoh: Order Service yang mengirimkan informasi pesanan baru.

### Consumer

Komponen yang menerima dan memproses pesan.

Contoh: Notification Service yang menerima informasi pesanan untuk mengirim email.

### Queue

Tempat pesan menunggu sampai diambil oleh Consumer.

Pada pola point-to-point, beberapa Consumer dapat mengambil pesan dari Queue yang sama. Setiap pesan normalnya diberikan kepada satu Consumer, bukan disebarkan ke seluruh Consumer.

### Pub/Sub

Pola komunikasi ketika satu pesan dapat diterima oleh beberapa subscriber.

Berbeda dengan pola Queue point-to-point, Pub/Sub digunakan ketika beberapa komponen perlu menerima informasi mengenai event yang sama.

## 3. Delivery Guarantees

Delivery Guarantees menjelaskan jaminan pengiriman dan pemrosesan pesan.

### At-Most-Once

Pesan dikirim paling banyak satu kali.

Pesan dapat hilang jika terjadi kegagalan, tetapi tidak sengaja dikirim ulang.

### At-Least-Once

Pesan dikirim sampai mendapatkan konfirmasi yang sesuai.

Pesan dapat diterima lebih dari satu kali sehingga Consumer perlu menerapkan idempotency.

### Exactly-Once

Exactly-once delivery bukan jaminan sederhana yang otomatis diberikan oleh Message Broker untuk seluruh proses bisnis.

Untuk menghasilkan efek bisnis yang hanya terjadi satu kali, sistem biasanya membutuhkan idempotency, deduplication, dan transaksi yang dirancang dengan benar.

## 4. ACK, NACK, dan Reject

ACK (Acknowledgment) merupakan konfirmasi dari Consumer bahwa pesan telah berhasil diproses.

Pada RabbitMQ, terdapat beberapa mekanisme:

- **ACK:** Mengonfirmasi pesan telah selesai diproses.
- **NACK:** Menolak pesan dan dapat memilih apakah pesan dikembalikan ke Queue.
- **Reject:** Menolak satu pesan dan dapat memilih apakah pesan dikembalikan ke Queue.

Jika Consumer menggunakan manual acknowledgment, pesan yang belum mendapatkan ACK dapat dikirim ulang ketika Consumer atau koneksinya mengalami kegagalan.

Contoh:

```go
for msg := range msgs {
    err := processMessage(msg.Body)

    if err != nil {
        msg.Nack(false, true)
        continue
    }

    msg.Ack(false)
}
```

Dalam contoh tersebut, pesan dikembalikan ke Queue ketika pemrosesan gagal.

Namun, strategi requeue harus dirancang dengan hati-hati agar pesan yang selalu gagal tidak menyebabkan perulangan tanpa akhir.

## 5. Persistence dan Durability

RabbitMQ menyediakan mekanisme untuk mempertahankan Queue dan pesan.

Dua konsep yang harus dibedakan:

**Durable Queue**

Queue tetap tersedia setelah broker mengalami restart.

**Persistent Message**

Pesan ditandai agar dapat dipertahankan melalui mekanisme penyimpanan broker.

Keduanya berbeda. Durable Queue tidak otomatis membuat semua pesan di dalamnya menjadi persistent.

Untuk meningkatkan keandalan pengiriman, sistem juga perlu mempertimbangkan Publisher Confirms dan Consumer Acknowledgments.

## 6. Backpressure

Backpressure merupakan mekanisme untuk mengendalikan aliran pekerjaan ketika Producer menghasilkan pesan lebih cepat daripada kemampuan Consumer memprosesnya.

Misalnya:

- Producer menghasilkan 1.000 pesan per detik.
- Consumer hanya mampu memproses 100 pesan per detik.

Jika kondisi ini berlangsung terus-menerus, Queue akan semakin menumpuk.

Beberapa pendekatan untuk mengatasinya:

- Membatasi jumlah pesan yang dikirim ke Consumer melalui prefetch.
- Menambah jumlah Consumer.
- Mengoptimalkan proses pemrosesan.
- Mengatur kapasitas dan aliran Producer.

---

# 7. Mengenal RabbitMQ

RabbitMQ merupakan Message Broker yang mengimplementasikan protokol AMQP (Advanced Message Queuing Protocol).

RabbitMQ memungkinkan berbagai aplikasi berkomunikasi melalui pengiriman pesan tanpa harus terhubung langsung satu sama lain.

## 8. Arsitektur RabbitMQ

Alur dasar pengiriman pesan:

**Producer → Exchange → Queue → Consumer**

### Producer

Mengirimkan pesan kepada Exchange.

### Exchange

Menerima pesan dari Producer dan menentukan Queue tujuan berdasarkan jenis Exchange serta Binding.

### Binding

Hubungan antara Exchange dan Queue, yang dapat memiliki Binding Key untuk menentukan aturan routing.

### Routing Key

Informasi yang diberikan Producer saat mengirim pesan. Exchange menggunakan informasi ini bersama aturan Binding untuk menentukan tujuan pesan.

### Queue

Menyimpan pesan sampai dikonsumsi.

### Consumer

Mengambil dan memproses pesan dari Queue.

## 9. Jenis Exchange

RabbitMQ memiliki empat jenis Exchange utama.

### Direct Exchange

Mengirim pesan berdasarkan kecocokan Routing Key dengan Binding Key.

Contoh:

```text
Routing Key : order.created
Binding Key : order.created
```

Pesan akan diarahkan ke Queue yang memiliki Binding Key tersebut.

### Fanout Exchange

Meneruskan pesan ke seluruh Queue yang terhubung melalui Binding.

Routing Key tidak digunakan untuk menentukan tujuan.

Cocok untuk menyebarkan event ke banyak layanan.

### Topic Exchange

Menggunakan pola Routing Key untuk mencocokkan Binding Key.

Contoh:

```text
order.created
order.cancelled
payment.success
```

Wildcard yang digunakan:

- `*` untuk satu kata.
- `#` untuk nol atau lebih kata.

### Headers Exchange

Melakukan routing berdasarkan nilai Header pada pesan, bukan Routing Key.

---

# 10. Publisher Confirms dan Consumer ACK

Keduanya merupakan mekanisme konfirmasi, tetapi memiliki tujuan berbeda.

### Publisher Confirms

Konfirmasi dari RabbitMQ kepada Producer bahwa pesan telah diterima dan ditangani sesuai mekanisme konfirmasi broker.

Publisher Confirms membantu Producer mengetahui apakah pesan berhasil diterima oleh broker.

### Consumer ACK

Konfirmasi dari Consumer kepada RabbitMQ bahwa pesan telah berhasil diproses.

Perbedaan sederhananya:

| Mekanisme | Arah | Tujuan |
|---|---|---|
| Publisher Confirms | Broker → Producer | Mengonfirmasi penerimaan pesan |
| Consumer ACK | Consumer → Broker | Mengonfirmasi pemrosesan pesan |

---

# 11. Dead Letter Queue (DLQ)

Dead Letter Queue merupakan Queue khusus untuk menampung pesan yang tidak dapat diproses melalui alur normal.

Pesan dapat menjadi dead letter ketika:

- Consumer menolak pesan tanpa requeue.
- TTL pesan berakhir.
- Queue mencapai batas tertentu dan kebijakan dead lettering berlaku.

DLQ membantu sistem memisahkan pesan bermasalah agar dapat diperiksa atau diproses kembali sesuai kebijakan.

---

# 12. Implementasi RabbitMQ dengan Docker Compose

RabbitMQ dapat dijalankan menggunakan Docker Compose.

Buat file `compose.yaml`:

```yaml
services:
  rabbitmq:
    image: rabbitmq:4-management
    container_name: rabbitmq
    hostname: rabbitmq
    restart: unless-stopped
    ports:
      - "5672:5672"
      - "15672:15672"
    environment:
      RABBITMQ_DEFAULT_USER: admin
      RABBITMQ_DEFAULT_PASS: secret123
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq

volumes:
  rabbitmq_data:
```

Jalankan:

```bash
docker compose up -d
```

Port yang digunakan:

| Port | Kegunaan |
|---|---|
| 5672 | AMQP |
| 15672 | RabbitMQ Management UI |

Management UI dapat diakses melalui:

```text
http://localhost:15672
```

Kredensial untuk contoh lokal:

```text
Username: admin
Password: secret123
```

---

# 13. Memahami Consumer dengan Go

Untuk menggunakan RabbitMQ dari Go, salah satu library yang dapat digunakan adalah `amqp091-go`.

Instalasi:

```bash
go get github.com/rabbitmq/amqp091-go
```

### Membuat Connection

```go
conn, err := amqp.Dial(
    "amqp://admin:secret123@localhost:5672/",
)
if err != nil {
    log.Fatal(err)
}
defer conn.Close()
```

Connection merupakan koneksi antara aplikasi Go dengan RabbitMQ.

### Membuat Channel

```go
ch, err := conn.Channel()
if err != nil {
    log.Fatal(err)
}
defer ch.Close()
```

Channel merupakan jalur komunikasi logis di dalam Connection.

Perlu diingat, AMQP Channel berbeda dengan Go Channel.

### Mendeklarasikan Queue

```go
q, err := ch.QueueDeclare(
    "orders",
    true,
    false,
    false,
    false,
    nil,
)
if err != nil {
    log.Fatal(err)
}
```

Parameter yang digunakan:

| Parameter | Nilai | Keterangan |
|---|---|---|
| name | orders | Nama Queue |
| durable | true | Queue bertahan setelah broker restart |
| autoDelete | false | Tidak otomatis dihapus |
| exclusive | false | Tidak eksklusif untuk satu koneksi |
| noWait | false | Menunggu respons deklarasi |
| args | nil | Tanpa argumen tambahan |

QueueDeclare akan mendeklarasikan Queue. Jika Queue sudah ada dengan konfigurasi yang cocok, informasi Queue tersebut dikembalikan. Jika konfigurasinya berbeda, deklarasi dapat gagal.

### Mendaftarkan Consumer

```go
msgs, err := ch.Consume(
    q.Name,
    "",
    false,
    false,
    false,
    false,
    nil,
)
if err != nil {
    log.Fatal(err)
}
```

Return value `msgs` merupakan Go Channel bertipe `<-chan amqp.Delivery`.

Artinya, aplikasi menerima pesan melalui Go Channel tersebut.

Parameter `autoAck` bernilai `false`, sehingga Consumer harus memberikan ACK secara manual setelah pemrosesan berhasil.

### Menerima dan Memproses Pesan

```go
for msg := range msgs {
    log.Printf("Received: %s", msg.Body)

    if err := processMessage(msg.Body); err != nil {
        msg.Nack(false, true)
        continue
    }

    msg.Ack(false)
}
```

Alur kerjanya:

1. Consumer menerima pesan.
2. Pesan dibaca melalui `msg.Body`.
3. Consumer menjalankan proses bisnis.
4. Jika berhasil, kirim ACK.
5. Jika gagal, kirim NACK sesuai kebijakan requeue.

`Delivery` merupakan representasi pesan yang diterima Consumer.

---

# 14. Memahami Resource Lifecycle di Go

Dalam Go, beberapa objek memiliki resource yang harus dilepaskan setelah selesai digunakan.

Contohnya:

```go
defer conn.Close()
defer ch.Close()
```

Connection dan Channel perlu ditutup ketika lifecycle penggunaannya selesai.

Namun, tidak semua objek harus ditutup.

| Objek | Perlu Close? |
|---|---|
| RabbitMQ Connection | Ya |
| RabbitMQ Channel | Ya |
| Queue result | Tidak |
| Delivery | Tidak |
| Go Channel dari Consume | Jangan ditutup sendiri |

Perbedaan penting:

- `Close()` biasanya merupakan method untuk melepaskan resource.
- `close(ch)` merupakan built-in Go untuk menandakan bahwa tidak ada lagi pengiriman nilai melalui channel.

Keduanya memiliki tujuan berbeda.

Selain itu, `defer` akan dijalankan ketika fungsi tempat defer tersebut berada selesai. Pada aplikasi Consumer yang berjalan terus-menerus, proses cleanup baru terjadi ketika fungsi tersebut berakhir.

---

# Kesimpulan

Message Broker membantu komponen backend berkomunikasi secara asynchronous dan mengurangi ketergantungan langsung antar layanan.

RabbitMQ menyediakan infrastruktur untuk menerima, melakukan routing, menyimpan, dan mendistribusikan pesan.

Konsep utama yang harus dikuasai:

1. Producer dan Consumer.
2. Queue dan Exchange.
3. Routing Key dan Binding.
4. Direct, Fanout, Topic, dan Headers Exchange.
5. ACK, NACK, dan Reject.
6. Durability dan Persistence.
7. Publisher Confirms.
8. Backpressure.
9. Dead Letter Queue.
10. Connection dan Channel pada implementasi Go.

Memahami konsep-konsep tersebut merupakan fondasi sebelum membangun sistem asynchronous processing dan distributed systems yang lebih kompleks.
