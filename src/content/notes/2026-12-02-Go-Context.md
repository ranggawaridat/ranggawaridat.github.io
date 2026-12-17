---
layout: post
title: "Go Context, Timeout, dan Graceful Shutdown pada Backend"
description: "Memahami Context, Cancellation, Timeout, dan Graceful Shutdown untuk mengelola goroutine serta menghentikan aplikasi Go Backend secara aman."
date: 2026-12-02
categories: [Golang, Backend Engineering]
tags: [golang, context, concurrency, graceful-shutdown]
---

## 1. Context pada Go

`context.Context` digunakan untuk mengontrol lifecycle proses, seperti cancellation, timeout, dan deadline.

Context banyak digunakan pada HTTP handler, database query, external API, dan background worker.

### Context Cancellation

```go
ctx, cancel := context.WithCancel(context.Background())
defer cancel()
```

- `ctx`: context yang diteruskan ke fungsi lain.
- `cancel`: fungsi untuk membatalkan proses.
- `ctx.Done()`: channel yang menerima sinyal cancellation.

Contoh:

```go
func worker(ctx context.Context) {
    for {
        select {
        case <-ctx.Done():
            fmt.Println("Worker stopped")
            return
        default:
            fmt.Println("Processing...")
            time.Sleep(time.Second)
        }
    }
}
```

### Context Timeout

Digunakan untuk membatasi waktu eksekusi.

```go
ctx, cancel := context.WithTimeout(
    context.Background(),
    5*time.Second,
)
defer cancel()
```

Ketika batas waktu tercapai, context otomatis dibatalkan.

Jenis context yang penting:

| Fungsi | Kegunaan |
|---|---|
| `Background()` | Root context |
| `WithCancel()` | Pembatalan manual |
| `WithTimeout()` | Batas waktu relatif |
| `WithDeadline()` | Batas waktu tertentu |

## 2. Context pada HTTP Request

Gunakan context dari HTTP request agar cancellation dapat diteruskan ke database atau service lain.

```go
func taskHandler(w http.ResponseWriter, r *http.Request) {
    ctx := r.Context()

    row := db.QueryRowContext(
        ctx,
        "SELECT id, title FROM tasks WHERE id = ?",
        1,
    )

    // Process query result
}
```

Dengan cara ini, proses database dapat mengikuti cancellation dari request.

## 3. Graceful Shutdown

Graceful Shutdown adalah proses menghentikan aplikasi secara aman tanpa langsung memutus pekerjaan yang sedang berjalan.

Tahapannya:

1. Menerima shutdown signal.
2. Berhenti menerima request baru.
3. Menyelesaikan request aktif.
4. Menutup resource.
5. Menghentikan aplikasi.

### Implementasi HTTP Server

```go
package main

import (
    "context"
    "errors"
    "log"
    "net/http"
    "os"
    "os/signal"
    "syscall"
    "time"
)

func main() {
    mux := http.NewServeMux()

    mux.HandleFunc("/tasks", func(w http.ResponseWriter, r *http.Request) {
        w.Write([]byte("TaskForge API"))
    })

    server := &http.Server{
        Addr:    ":8080",
        Handler: mux,
    }

    go func() {
        err := server.ListenAndServe()

        if err != nil && !errors.Is(err, http.ErrServerClosed) {
            log.Fatal(err)
        }
    }()

    quit := make(chan os.Signal, 1)

    signal.Notify(
        quit,
        syscall.SIGINT,
        syscall.SIGTERM,
    )

    <-quit

    ctx, cancel := context.WithTimeout(
        context.Background(),
        10*time.Second,
    )
    defer cancel()

    if err := server.Shutdown(ctx); err != nil {
        log.Println("Shutdown error:", err)
        server.Close()
    }

    log.Println("Server stopped")
}
```

`server.Shutdown(ctx)` menghentikan penerimaan koneksi baru dan menunggu koneksi aktif selesai selama batas waktu tersedia.

## 4. Graceful Shutdown pada Worker Pool

Untuk Worker Pool, tutup channel setelah producer berhenti mengirim pekerjaan.

```go
func worker(id int, jobs <-chan Job, wg *sync.WaitGroup) {
    defer wg.Done()

    for job := range jobs {
        fmt.Printf("Worker %d processing job %d\n", id, job.ID)
        time.Sleep(2 * time.Second)
    }
}
```

Setelah producer selesai:

```go
close(jobs)
wg.Wait()
```

Worker akan menyelesaikan seluruh pekerjaan yang sudah masuk ke channel sebelum berhenti.

## 5. Kesimpulan

- Context mengontrol lifecycle goroutine dan operasi backend.
- Cancellation menghentikan proses melalui sinyal.
- Timeout membatasi durasi eksekusi.
- Graceful Shutdown menghentikan aplikasi secara teratur.
- WaitGroup memastikan goroutine selesai sebelum program berakhir.
- Channel dapat digunakan untuk mengatur distribusi dan penghentian pekerjaan.

**Penerapan pada TaskForge API:** Context digunakan untuk HTTP request dan background worker, sedangkan Graceful Shutdown memastikan server berhenti tanpa meninggalkan pekerjaan yang sedang diproses begitu saja.

## Referensi

- [Go Context Package](https://pkg.go.dev/context)
- [Go net/http Package](https://pkg.go.dev/net/http)
- [Go os/signal Package](https://pkg.go.dev/os/signal)
