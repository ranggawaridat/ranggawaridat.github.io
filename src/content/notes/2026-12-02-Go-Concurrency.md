---
layout: post
title: "Memahami Konkurensi di Go: Goroutine, Channel, dan Worker Pool"
description: "Goroutine, Channel, dan Worker Pool"
date: 2026-12-02 14:00:00 +0700
categories: [Golang, Backend Engineering]
tags: [golang, concurrency, goroutine, channel, worker-pool, backend]
---

## 1. Pendahuluan

Concurrency merupakan salah satu konsep penting dalam pengembangan backend menggunakan Go. Dengan concurrency, aplikasi dapat menangani beberapa pekerjaan secara bersamaan tanpa harus menunggu satu pekerjaan selesai terlebih dahulu.

Dalam backend production, concurrency sering digunakan untuk:

- Memproses background jobs.
- Mengirim email dan notifikasi.
- Memanggil beberapa external API.
- Memproses data dalam jumlah besar.
- Menangani banyak request secara bersamaan.

Go menyediakan mekanisme concurrency melalui goroutine dan channel. Selain itu, terdapat pola Worker Pool untuk mengontrol jumlah pekerjaan yang berjalan secara bersamaan.

Pada artikel ini, kita akan mempelajari ketiga konsep tersebut melalui praktik menggunakan Go.

---

# 2. Goroutine

## 2.1 Apa Itu Goroutine?

Goroutine adalah fungsi yang berjalan secara concurrent dan dikelola oleh Go Runtime.

Goroutine memungkinkan aplikasi menjalankan beberapa pekerjaan secara bersamaan.

Bayangkan sebuah restoran yang memiliki beberapa pegawai. Ketika satu pegawai sedang menyiapkan pesanan, pegawai lainnya dapat mengerjakan pesanan berbeda.

Konsep tersebut mirip dengan goroutine.

Untuk menjalankan sebuah fungsi sebagai goroutine, Go menggunakan keyword `go`.

## 2.2 Membuat Project

Buat project baru:

```bash
mkdir go-concurrency
cd go-concurrency

go mod init go-concurrency
```

Buat file `main.go`.

## 2.3 Menjalankan Goroutine

```go
package main

import (
    "fmt"
    "time"
)

func sayHello() {
    fmt.Println("Hello from Goroutine!")
}

func main() {
    go sayHello()

    time.Sleep(time.Second)

    fmt.Println("Main function finished")
}
```

Jalankan:

```bash
go run main.go
```

Output:

```text
Hello from Goroutine!
Main function finished
```

Penjelasan:

1. Fungsi `main()` mulai dijalankan.
2. `go sayHello()` menjalankan fungsi `sayHello()` sebagai goroutine.
3. Goroutine berjalan secara concurrent dengan fungsi main.
4. `time.Sleep()` menunda eksekusi main selama satu detik.
5. Program selesai.

## 2.4 Masalah Goroutine

Sekarang hapus `time.Sleep()`:

```go
package main

import "fmt"

func sayHello() {
    fmt.Println("Hello from Goroutine!")
}

func main() {
    go sayHello()

    fmt.Println("Main function finished")
}
```

Output yang mungkin muncul:

```text
Main function finished
```

Mengapa?

Karena ketika fungsi `main()` selesai, program Go akan berhenti. Goroutine yang masih berjalan juga akan dihentikan.

Artinya, menjalankan fungsi menggunakan keyword `go` tidak otomatis membuat fungsi main menunggu pekerjaan tersebut selesai.

Untuk mengatasi masalah komunikasi dan sinkronisasi antar-goroutine, kita membutuhkan channel dan mekanisme sinkronisasi lainnya.

---

# 3. Channel

## 3.1 Apa Itu Channel?

Channel adalah mekanisme komunikasi antar-goroutine di Go.

Channel memungkinkan satu goroutine mengirim data dan goroutine lainnya menerima data.

Bayangkan sebuah restoran:

- Pegawai pertama menyiapkan makanan.
- Pegawai kedua bertugas mengantarkan makanan.
- Makanan dikirim melalui sebuah nampan.

Dalam Go, channel berperan sebagai media pengiriman data tersebut.

## 3.2 Membuat Channel

Channel dibuat menggunakan fungsi `make()`.

```go
ch := make(chan string)
```

Kode tersebut membuat channel yang hanya dapat mengirim dan menerima data bertipe string.

Mengirim data:

```go
ch <- "Hello"
```

Menerima data:

```go
message := <-ch
```

## 3.3 Mengirim Data Antar-Goroutine

Contoh implementasi:

```go
package main

import "fmt"

func worker(ch chan string) {
    ch <- "Task berhasil diproses"
}

func main() {
    ch := make(chan string)

    go worker(ch)

    result := <-ch

    fmt.Println(result)
}
```

Output:

```text
Task berhasil diproses
```

Penjelasan:

1. `make(chan string)` membuat channel bertipe string.
2. `go worker(ch)` menjalankan worker sebagai goroutine.
3. Worker mengirim data menggunakan `ch <-`.
4. Fungsi main menerima data menggunakan `<-ch`.
5. Data ditampilkan menggunakan `fmt.Println()`.

### Unbuffered Channel

Channel yang dibuat tanpa kapasitas buffer disebut unbuffered channel.

```go
ch := make(chan string)
```

Pada unbuffered channel, operasi pengiriman dan penerimaan harus saling bertemu.

Pengirim akan menunggu sampai terdapat penerima yang siap menerima data.

Mekanisme ini membantu sinkronisasi antar-goroutine.

### Buffered Channel

Channel juga dapat dibuat dengan kapasitas buffer.

```go
ch := make(chan string, 5)
```

Channel tersebut dapat menampung maksimal lima data tanpa harus menunggu penerima mengambil setiap data.

Contoh:

```go
package main

import "fmt"

func main() {
    ch := make(chan string, 3)

    ch <- "Task 1"
    ch <- "Task 2"
    ch <- "Task 3"

    fmt.Println(<-ch)
    fmt.Println(<-ch)
    fmt.Println(<-ch)
}
```

Output:

```text
Task 1
Task 2
Task 3
```

Buffered channel sering digunakan sebagai antrean pekerjaan dalam implementasi Worker Pool.

---

# 4. Simulasi Background Processing

Dalam backend, tidak semua pekerjaan harus dilakukan secara langsung ketika user mengirim HTTP request.

Misalnya, ketika user membuat task baru di TaskForge, aplikasi dapat melakukan beberapa pekerjaan tambahan:

- Mengirim notifikasi.
- Membuat activity log.
- Memproses informasi tambahan.

Pekerjaan tersebut dapat dijalankan di background.

Contoh:

```go
package main

import (
    "fmt"
    "time"
)

type Task struct {
    ID   int
    Name string
}

func processTask(task Task) {
    fmt.Printf(
        "Processing task %d: %s\n",
        task.ID,
        task.Name,
    )

    time.Sleep(2 * time.Second)

    fmt.Printf(
        "Task %d completed\n",
        task.ID,
    )
}

func main() {
    tasks := []Task{
        {ID: 1, Name: "Send notification"},
        {ID: 2, Name: "Create activity log"},
        {ID: 3, Name: "Process report"},
    }

    for _, task := range tasks {
        go processTask(task)
    }

    time.Sleep(3 * time.Second)

    fmt.Println("All background tasks finished")
}
```

Pada contoh tersebut, ketiga pekerjaan dijalankan menggunakan goroutine.

Namun, implementasi ini masih memiliki beberapa kekurangan:

1. Menggunakan `time.Sleep()` sebagai mekanisme menunggu.
2. Tidak ada kontrol jumlah goroutine.
3. Tidak ada mekanisme untuk memastikan seluruh pekerjaan selesai.
4. Belum memiliki mekanisme penanganan error.

Untuk mengatasi keterbatasan tersebut, kita dapat menggunakan Worker Pool.

---

# 5. Worker Pool

## 5.1 Apa Itu Worker Pool?

Worker Pool adalah pola concurrency yang menggunakan sejumlah worker untuk memproses pekerjaan dari sebuah antrean.

Contohnya, sebuah aplikasi memiliki 100 pekerjaan yang harus diproses.

Jika aplikasi membuat 100 goroutine sekaligus, jumlah goroutine yang berjalan dapat meningkat secara tidak terkendali.

Dengan Worker Pool, kita dapat membatasi jumlah worker.

Misalnya:

- Total pekerjaan: 100.
- Jumlah worker: 5.
- Setiap worker mengambil pekerjaan dari antrean.
- Setelah menyelesaikan pekerjaan, worker mengambil pekerjaan berikutnya.

Dengan demikian, jumlah pekerjaan yang diproses secara bersamaan dapat dikontrol.

## 5.2 Arsitektur Worker Pool

Secara umum, Worker Pool memiliki beberapa komponen:

**Producer**

Komponen yang menghasilkan pekerjaan.

**Job Queue**

Antrean yang menampung pekerjaan sebelum diproses.

**Worker**

Goroutine yang mengambil dan memproses pekerjaan.

**WaitGroup**

Mekanisme untuk menunggu seluruh worker selesai.

Alur sederhananya:

```text
             PRODUCER
                 |
                 v
             JOB QUEUE
                 |
        +--------+--------+
        |        |        |
        v        v        v
     Worker 1 Worker 2 Worker 3
        |        |        |
        v        v        v
     Process  Process  Process
        |        |        |
        +--------+--------+
                 |
                 v
             WaitGroup
                 |
                 v
           ALL COMPLETED
```

## 5.3 Membuat Project Worker Pool

Buat project:

```bash
mkdir worker-pool
cd worker-pool

go mod init worker-pool
```

Buat file `main.go`.

## 5.4 Membuat Struktur Job

Pertama, kita definisikan struktur pekerjaan.

```go
type Job struct {
    ID   int
    Name string
}
```

Struct `Job` digunakan untuk merepresentasikan pekerjaan yang akan diproses.

Contoh:

```go
Job{
    ID:   1,
    Name: "Send notification",
}
```

## 5.5 Membuat Fungsi Worker

Selanjutnya, buat fungsi worker.

```go
func worker(id int, jobs <-chan Job) {
    for job := range jobs {
        fmt.Printf(
            "Worker %d processing job %d: %s\n",
            id,
            job.ID,
            job.Name,
        )

        time.Sleep(2 * time.Second)

        fmt.Printf(
            "Worker %d completed job %d\n",
            id,
            job.ID,
        )
    }
}
```

Penjelasan:

### Parameter id

```go
id int
```

Digunakan untuk membedakan setiap worker.

### Parameter jobs

```go
jobs <-chan Job
```

Merupakan receive-only channel.

Artinya, worker hanya diperbolehkan menerima data dari channel tersebut.

### Perulangan range

```go
for job := range jobs
```

Worker akan terus mengambil pekerjaan selama channel masih terbuka dan masih memiliki data.

Ketika channel ditutup dan seluruh data sudah diterima, perulangan akan berhenti.

## 5.6 Membuat Job Queue

Sekarang kita membutuhkan antrean pekerjaan.

```go
jobs := make(chan Job, 5)
```

Kode tersebut membuat buffered channel dengan kapasitas lima pekerjaan.

Artinya, producer dapat mengirim hingga lima pekerjaan tanpa harus menunggu worker menerima setiap pekerjaan.

## 5.7 Menjalankan Worker

Selanjutnya, jalankan tiga worker.

```go
workerCount := 3

for i := 1; i <= workerCount; i++ {
    go worker(i, jobs)
}
```

Program akan membuat tiga goroutine worker.

Ketiganya akan menunggu pekerjaan dari channel `jobs`.

Ketika pekerjaan tersedia, worker yang siap akan mengambilnya.

## 5.8 Mengirim Pekerjaan

Masukkan lima pekerjaan ke dalam antrean.

```go
for i := 1; i <= 5; i++ {
    jobs <- Job{
        ID:   i,
        Name: fmt.Sprintf("Task %d", i),
    }
}

close(jobs)
```

Setelah seluruh pekerjaan dikirim, channel ditutup menggunakan `close(jobs)`.

Penutupan channel memberi tahu worker bahwa producer tidak akan mengirim pekerjaan baru.

Worker tetap dapat menyelesaikan pekerjaan yang sudah berada di dalam channel.

---

# 6. Sinkronisasi Menggunakan WaitGroup

Implementasi sebelumnya masih memiliki masalah.

Fungsi main dapat selesai sebelum seluruh worker menyelesaikan pekerjaannya.

Untuk mengatasi masalah ini, Go menyediakan `sync.WaitGroup`.

Import package:

```go
import "sync"
```

WaitGroup memiliki tiga operasi utama:

**Add()**

Menambah counter WaitGroup.

```go
wg.Add(1)
```

**Done()**

Mengurangi counter sebanyak satu.

```go
wg.Done()
```

**Wait()**

Menunggu sampai counter kembali menjadi nol.

```go
wg.Wait()
```

## 6.1 Memodifikasi Worker

```go
func worker(
    id int,
    jobs <-chan Job,
    wg *sync.WaitGroup,
) {
    defer wg.Done()

    for job := range jobs {
        fmt.Printf(
            "Worker %d processing job %d\n",
            id,
            job.ID,
        )

        time.Sleep(2 * time.Second)

        fmt.Printf(
            "Worker %d completed job %d\n",
            id,
            job.ID,
        )
    }
}
```

`defer wg.Done()` memastikan counter dikurangi ketika fungsi worker selesai.

## 6.2 Menggunakan WaitGroup pada Main

```go
var wg sync.WaitGroup

workerCount := 3

for i := 1; i <= workerCount; i++ {
    wg.Add(1)

    go worker(i, jobs, &wg)
}
```

Setelah pekerjaan dikirim dan channel ditutup:

```go
close(jobs)

wg.Wait()

fmt.Println("All jobs completed")
```

Dengan demikian, fungsi main akan menunggu sampai seluruh worker selesai.

---

# 7. Implementasi Lengkap Worker Pool

Berikut implementasi lengkap yang menggabungkan goroutine, channel, dan WaitGroup.

```go
package main

import (
    "fmt"
    "sync"
    "time"
)

type Job struct {
    ID   int
    Name string
}

func worker(
    id int,
    jobs <-chan Job,
    wg *sync.WaitGroup,
) {
    defer wg.Done()

    for job := range jobs {
        fmt.Printf(
            "Worker %d processing job %d: %s\n",
            id,
            job.ID,
            job.Name,
        )

        time.Sleep(2 * time.Second)

        fmt.Printf(
            "Worker %d completed job %d\n",
            id,
            job.ID,
        )
    }
}

func main() {
    const workerCount = 3
    const totalJobs = 5

    jobs := make(chan Job, totalJobs)

    var wg sync.WaitGroup

    // Start workers
    for i := 1; i <= workerCount; i++ {
        wg.Add(1)

        go worker(i, jobs, &wg)
    }

    // Send jobs
    for i := 1; i <= totalJobs; i++ {
        jobs <- Job{
            ID:   i,
            Name: fmt.Sprintf("Task %d", i),
        }
    }

    // Close job queue
    close(jobs)

    // Wait for all workers
    wg.Wait()

    fmt.Println("All jobs completed")
}
```

Jalankan:

```bash
go run main.go
```

Output dapat bervariasi karena goroutine tidak memiliki urutan eksekusi yang dijamin.

Contoh:

```text
Worker 1 processing job 1: Task 1
Worker 2 processing job 2: Task 2
Worker 3 processing job 3: Task 3

Worker 1 completed job 1
Worker 1 processing job 4: Task 4

Worker 2 completed job 2
Worker 2 processing job 5: Task 5

Worker 3 completed job 3
Worker 1 completed job 4
Worker 2 completed job 5

All jobs completed
```

---

# 8. Memahami Alur Eksekusi Worker Pool

Mari kita uraikan prosesnya.

1. Program membuat channel `jobs`.
2. Program membuat WaitGroup.
3. Program menjalankan tiga goroutine worker.
4. Setiap worker menunggu pekerjaan melalui channel.
5. Producer mengirim lima pekerjaan.
6. Worker mengambil pekerjaan yang tersedia.
7. Setiap worker memproses pekerjaan secara concurrent.
8. Producer menutup channel.
9. Worker menyelesaikan pekerjaan yang tersisa.
10. WaitGroup memastikan semua worker selesai sebelum program berhenti.

Inilah dasar implementasi Worker Pool dalam Go.

---

# 9. Praktik Worker Pool dalam Backend Production

Worker Pool sangat berguna dalam berbagai kebutuhan backend.

Contohnya pada TaskForge API:

| Pekerjaan | Fungsi |
|---|---|
| Send Notification | Mengirim notifikasi |
| Create Activity Log | Mencatat aktivitas user |
| Generate Report | Membuat laporan |
| Process Attachment | Memproses file lampiran |
| Send Email | Mengirim email |

Namun, implementasi Worker Pool sederhana ini masih memiliki keterbatasan.

Beberapa hal yang perlu diperhatikan:

1. Goroutine harus dibatasi sesuai kebutuhan resource.
2. Kapasitas queue perlu ditentukan dengan tepat.
3. Error dari pekerjaan harus ditangani.
4. Penutupan channel harus dikoordinasikan dengan producer.
5. Aplikasi belum memiliki mekanisme durable queue.
6. Jika aplikasi mati, pekerjaan yang masih berada di memory dapat hilang.

Untuk kebutuhan asynchronous processing yang lebih kompleks, kita akan mempelajari Redis, Asynq, RabbitMQ, dan NATS.

---

# 10. Latihan Praktik

Untuk memperkuat pemahaman, lakukan latihan berikut.

### Latihan 1: Mengubah Jumlah Worker

Ubah:

```go
const workerCount = 3
```

Menjadi:

```go
const workerCount = 5
```

Amati bagaimana distribusi pekerjaan berubah.

### Latihan 2: Menambah Jumlah Job

Ubah:

```go
const totalJobs = 5
```

Menjadi:

```go
const totalJobs = 20
```

Amati bagaimana worker mengambil pekerjaan secara bergantian.

### Latihan 3: Menambahkan Status Job

Modifikasi struct:

```go
type Job struct {
    ID     int
    Name   string
    Status string
}
```

Berikan status ketika pekerjaan mulai diproses dan ketika selesai.

### Latihan 4: Mengukur Durasi Pekerjaan

Gunakan:

```go
start := time.Now()
```

Kemudian hitung durasinya:

```go
duration := time.Since(start)
```

Tampilkan durasi pemrosesan setiap pekerjaan.

### Latihan 5: Menjalankan Race Detector

Jalankan:

```bash
go run -race main.go
```

Perintah tersebut digunakan untuk membantu mendeteksi race condition.

---

# 11. Kesimpulan

Pada artikel ini kita telah mempelajari tiga konsep penting dalam Go Concurrency.

**Goroutine**

Digunakan untuk menjalankan fungsi secara concurrent.

**Channel**

Digunakan sebagai mekanisme komunikasi dan sinkronisasi antar-goroutine.

**Worker Pool**

Digunakan untuk membatasi jumlah worker yang memproses pekerjaan secara bersamaan.

Ketiga konsep ini merupakan fondasi penting dalam membangun backend menggunakan Go.

Memahami concurrency bukan hanya tentang menjalankan banyak pekerjaan sekaligus, tetapi juga tentang bagaimana mengatur komunikasi, sinkronisasi, dan penggunaan resource agar aplikasi tetap stabil.