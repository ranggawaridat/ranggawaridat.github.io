---
title: "Design Patterns untuk Backend Go"
description: "Panduan praktis menerapkan design patterns secara idiomatis dalam pengembangan backend dengan Go."
layout: default
---

# Design Patterns untuk Backend Go

> **Catatan penting:** Jangan menggunakan pattern hanya karena kamu tahu pattern tersebut. Gunakan ketika ada masalah nyata yang memang terbantu olehnya. Go memiliki filosofi *"composition over inheritance"* dan *"simplicity over abstraction"*, sehingga banyak pattern klasik GoF diadaptasi agar lebih sederhana dan sesuai dengan tipe sistem Go.

## Daftar Isi

1. [Prinsip Desain: Kapan Pattern Dibutuhkan?](#prinsip-desain-kapan-pattern-dibutuhkan)
2. [Strategy Pattern](#strategy-pattern)
3. [Factory Pattern](#factory-pattern)
4. [Adapter Pattern](#adapter-pattern)
5. [Decorator Pattern](#decorator-pattern)
6. [Observer Pattern](#observer-pattern)
7. [Repository Pattern](#repository-pattern)
8. [Dependency Injection](#dependency-injection)
9. [Singleton Pattern](#singleton-pattern)
10. [Ringkasan Perbandingan](#ringkasan-perbandingan)

---

## Prinsip Desain: Kapan Pattern Dibutuhkan?

Sebelum masuk ke pattern, pahami dulu prinsip yang mendasarinya:

- **Separation of Concerns**: Pisahkan tanggung jawab yang berbeda ke dalam komponen yang berbeda.
- **Coupling & Cohesion**: Usahakan komponen saling terhubung secara longgar (*low coupling*) namun memiliki tanggung jawab yang terfokus (*high cohesion*).
- **Abstraction & Encapsulation**: Sembunyikan detail implementasi di balik interface yang stabil.
- **SOLID Principles**: Terutama *Dependency Inversion* — bergantunglah pada abstraksi, bukan konkresi.

**Kapan pattern benar-benar diperlukan?**
Ketika kamu menemukan **variasi** (perilaku yang bisa berubah), **ketidakcocokan interface** (komponen yang tidak bisa langsung disambungkan), atau **kebutuhan akan abstraksi** (detail yang perlu disembunyikan). Jika tidak ada variasi atau ketidakcocokan, pattern hanya akan menambah kompleksitas tanpa manfaat.

---

## Strategy Pattern

**Kegunaan:** Mengganti algoritma atau perilaku pada runtime tanpa mengubah kode klien.

### Masalah

Kamu memiliki beberapa algoritma (misalnya, beberapa metode pembayaran) dan ingin memilih salah satunya berdasarkan konfigurasi atau input pengguna, tanpa menulis `if-else` yang panjang di kode bisnis.

### Solusi di Go

Go tidak memiliki class hierarchy seperti Java, tetapi Strategy dapat diimplementasikan dengan **interface** atau **function type**. Untuk perilaku sederhana, function type lebih idiomatis.

```go
package strategy

import "fmt"

// Strategy sebagai interface
type PaymentStrategy interface {
    Pay(amount int) error
}

type CreditCard struct{}
func (c *CreditCard) Pay(amount int) error {
    fmt.Printf("Paid %d using Credit Card\n", amount)
    return nil
}

type BankTransfer struct{}
func (b *BankTransfer) Pay(amount int) error {
    fmt.Printf("Paid %d using Bank Transfer\n", amount)
    return nil
}

// Context
type Checkout struct {
    strategy PaymentStrategy
}

func NewCheckout(strategy PaymentStrategy) *Checkout {
    return &Checkout{strategy: strategy}
}

func (c *Checkout) Execute(amount int) error {
    return c.strategy.Pay(amount)
}
```

**Versi function type (lebih ringan):**

```go
type PayFunc func(amount int) error

func NewCheckout(payFn PayFunc) *Checkout {
    return &Checkout{payFn: payFn}
}

// Penggunaan
checkout := NewCheckout(func(amount int) error {
    fmt.Printf("Paid %d via function strategy\n", amount)
    return nil
})
```

### Kapan Menggunakan?

- Ada beberapa cara untuk melakukan sesuatu yang sama, dan pilihannya ditentukan oleh runtime (konfigurasi, input pengguna, dsb.).
- Ingin menghindari percabangan `if-else` yang terus membesar.
- Ingin menguji perilaku yang berbeda secara terisolasi.

### Jebakan

- Jangan membuat interface Strategy jika hanya ada **satu implementasi** dan tidak ada rencana untuk menambah variasi. Gunakan fungsi biasa.
- Untuk perilaku yang sangat sederhana (misalnya, satu baris logika), function type lebih dari cukup.

---

## Factory Pattern

**Kegunaan:** Membuat objek berdasarkan kebutuhan tanpa mengekspos detail konstruksi ke klien.

### Masalah

Klien membutuhkan sebuah objek, tetapi tipe konkretnya bergantung pada konfigurasi atau input. Klien tidak perlu tahu (dan tidak boleh bergantung pada) struct konkret yang digunakan.

### Solusi di Go

Factory di Go biasanya berupa **fungsi yang mengembalikan interface**.

```go
package factory

import "fmt"

type Notifier interface {
    Notify(message string) error
}

type EmailNotifier struct{}
func (e *EmailNotifier) Notify(message string) error {
    fmt.Println("Email:", message)
    return nil
}

type SMSNotifier struct{}
func (s *SMSNotifier) Notify(message string) error {
    fmt.Println("SMS:", message)
    return nil
}

// Factory function
func NewNotifier(kind string) (Notifier, error) {
    switch kind {
    case "email":
        return &EmailNotifier{}, nil
    case "sms":
        return &SMSNotifier{}, nil
    default:
        return nil, fmt.Errorf("unknown notifier type: %s", kind)
    }
}
```

**Penggunaan:**

```go
notifier, err := NewNotifier(cfg.NotifierType)
if err != nil {
    return err
}
notifier.Notify("Hello")
```

### Kapan Menggunakan?

- Tipe konkret yang dibutuhkan ditentukan saat runtime (misalnya dari variabel lingkungan atau file konfigurasi).
- Ingin menyembunyikan detail konstruksi (misalnya, dependensi internal yang rumit) dari pemanggil.
- Ingin mengembalikan interface agar klien tidak terikat pada struct konkret.

### Jebakan

- Jika hanya ada satu tipe konkret dan tidak ada rencana menambah variasi, factory hanyalah pembungkus yang tidak perlu.
- Factory yang mengembalikan `nil` tanpa `error` menyulitkan pemanggil untuk membedakan "tidak ditemukan" dan "gagal". Selalu kembalikan `error` untuk kasus yang tidak valid.

---

## Adapter Pattern

**Kegunaan:** Menyesuaikan interface yang berbeda agar dua komponen yang tidak kompatibel dapat bekerja sama.

### Masalah

Kamu memiliki komponen pihak ketiga (atau legacy) dengan interface yang tidak sesuai dengan interface yang diharapkan oleh kode kamu. Kamu tidak bisa mengubah kode pihak ketiga tersebut.

### Solusi di Go

Adapter membungkus objek yang tidak kompatibel dan menerjemahkan panggilan dari interface target ke interface yang dimiliki objek tersebut.

```go
package adapter

import "fmt"

// Target interface yang diharapkan klien
type Logger interface {
    Log(message string)
}

// Adaptee: komponen pihak ketiga dengan interface berbeda
type ThirdPartyLogger struct{}
func (t *ThirdPartyLogger) WriteLog(level, msg string) {
    fmt.Printf("[%s] %s\n", level, msg)
}

// Adapter
type LoggerAdapter struct {
    thirdParty *ThirdPartyLogger
}

func NewLoggerAdapter(tp *ThirdPartyLogger) *LoggerAdapter {
    return &LoggerAdapter{thirdParty: tp}
}

func (a *LoggerAdapter) Log(message string) {
    a.thirdParty.WriteLog("INFO", message)
}
```

**Penggunaan:**

```go
var logger Logger = NewLoggerAdapter(&ThirdPartyLogger{})
logger.Log("application started")
```

### Kapan Menggunakan?

- Mengintegrasikan library atau API pihak ketiga yang interface-nya tidak cocok dengan kode kamu.
- Memigrasikan sistem lama ke sistem baru secara bertahap tanpa mengubah kode lama.
- Ingin menjaga lapisan bisnis tetap bersih dari detail interface eksternal.

### Jebakan

- Jangan membuat adapter untuk interface yang **sudah kompatibel**. Adapter hanya untuk ketidakcocokan yang nyata.
- Jika adaptee memiliki banyak method yang tidak digunakan, pertimbangkan untuk membuat interface yang lebih kecil dan spesifik, bukan adapter yang membungkus semuanya.

---

## Decorator Pattern

**Kegunaan:** Menambahkan perilaku pada komponen tanpa mengubah kode komponen tersebut.

### Masalah

Kamu ingin menambahkan *cross-cutting concerns* (logging, caching, metrics, retry) pada sebuah komponen tanpa mengubah implementasi inti komponen tersebut. Kamu juga ingin bisa menggabungkan beberapa perilaku tambahan secara fleksibel.

### Solusi di Go

Go tidak memiliki inheritance, tetapi **embedding** dan **interface** memungkinkan Decorator. Pola ini sangat umum di Go untuk middleware HTTP atau wrapper pada service.

```go
package decorator

import (
    "fmt"
    "time"
)

type Service interface {
    DoWork() error
}

type BaseService struct{}
func (b *BaseService) DoWork() error {
    fmt.Println("doing work")
    return nil
}

// Decorator: logging
type LoggingDecorator struct {
    inner Service
}
func (d *LoggingDecorator) DoWork() error {
    start := time.Now()
    err := d.inner.DoWork()
    fmt.Printf("DoWork took %v, err=%v\n", time.Since(start), err)
    return err
}

// Decorator: retry
type RetryDecorator struct {
    inner    Service
    attempts int
}
func (d *RetryDecorator) DoWork() error {
    var err error
    for i := 0; i < d.attempts; i++ {
        err = d.inner.DoWork()
        if err == nil {
            return nil
        }
    }
    return err
}
```

**Penggunaan (komposisi):**

```go
var svc Service = &BaseService{}
svc = &LoggingDecorator{inner: svc}
svc = &RetryDecorator{inner: svc, attempts: 3}
svc.DoWork() // menjalankan logging + retry + base work
```

### Kapan Menggunakan?

- Menambahkan logging, caching, metrics, autentikasi, atau retry ke komponen tanpa mengubah inti.
- Ingin menggabungkan beberapa perilaku tambahan secara dinamis dan berurutan.
- Menghindari *subclass explosion* (terlalu banyak kombinasi perilaku jika menggunakan inheritance).

### Jebakan

- Urutan decorator penting. Pastikan urutan komposisi sesuai dengan perilaku yang diinginkan (misalnya, retry di luar logging vs logging di luar retry).
- Jangan menumpuk terlalu banyak decorator hingga alur eksekusi sulit dilacak. Jika sudah lebih dari 3–4 lapis, pertimbangkan apakah abstraksinya masih sehat.

---

## Observer Pattern

**Kegunaan:** Memberi notifikasi kepada banyak pihak ketika suatu kejadian terjadi, tanpa membuat pengirim event terikat pada penerima.

### Masalah

Sebuah komponen menghasilkan event (misalnya, user terdaftar), dan beberapa komponen lain perlu bereaksi terhadap event tersebut (kirim email, catat audit log, update cache). Pengirim event tidak boleh tahu siapa saja penerimanya.

### Solusi di Go

Go tidak memiliki event system bawaan, tetapi Observer dapat diimplementasikan dengan **channel** atau **daftar subscriber**. Untuk event bus sederhana, channel adalah pilihan idiomatis.

```go
package observer

import "sync"

type Event struct {
    Name    string
    Payload map[string]any
}

type Observer interface {
    Notify(event Event)
}

type EventBus struct {
    mu        sync.RWMutex
    observers map[string][]Observer
}

func NewEventBus() *EventBus {
    return &EventBus{observers: make(map[string][]Observer)}
}

func (b *EventBus) Subscribe(eventName string, obs Observer) {
    b.mu.Lock()
    defer b.mu.Unlock()
    b.observers[eventName] = append(b.observers[eventName], obs)
}

func (b *EventBus) Publish(event Event) {
    b.mu.RLock()
    obs := b.observers[event.Name]
    b.mu.RUnlock()
    for _, o := range obs {
        o.Notify(event)
    }
}

// Contoh observer
type AuditLogger struct{}
func (a *AuditLogger) Notify(event Event) {
    // log event
}
```

### Kapan Menggunakan?

- Ada satu kejadian yang perlu ditanggapi oleh beberapa komponen independen.
- Ingin memisahkan pengirim event dari penerima (*decoupling*).
- Ingin menambah atau menghapus penerima event tanpa mengubah pengirim.

### Jebakan

- **Goroutine leak**: Jika observer dijalankan di goroutine terpisah, pastikan ada mekanisme pembatalan (*cancellation*) dan penutupan channel yang benar.
- **Urutan eksekusi**: Observer berbasis daftar menjalankan notifikasi secara berurutan; jika salah satu lambat, observer lain menunggu. Untuk notifikasi asinkron, gunakan goroutine dengan buffer channel yang memadai.
- Jangan gunakan Observer untuk **request-response** — itu bukan tujuannya.

---

## Repository Pattern

**Kegunaan:** Mengabstraksi akses data, memisahkan logika bisnis dari detail penyimpanan.

### Masalah

Logika bisnis tidak boleh tahu apakah data disimpan di PostgreSQL, Redis, atau API eksternal. Menguji logika bisnis juga harus mungkin tanpa database sungguhan.

### Solusi di Go

Repository biasanya berupa **interface** yang didefinisikan di lapisan domain, dengan implementasi konkret di lapisan infrastruktur.

```go
package repository

import "context"

// Definisi di domain
type User struct {
    ID    int64
    Name  string
    Email string
}

type UserRepository interface {
    FindByID(ctx context.Context, id int64) (*User, error)
    Save(ctx context.Context, user *User) error
    Delete(ctx context.Context, id int64) error
}

// Implementasi di infrastructure (misal: PostgreSQL)
type postgresUserRepo struct {
    db *sql.DB
}

func NewPostgresUserRepo(db *sql.DB) UserRepository {
    return &postgresUserRepo{db: db}
}

func (r *postgresUserRepo) FindByID(ctx context.Context, id int64) (*User, error) {
    // query ke database
}
```

**Penggunaan di service:**

```go
type UserService struct {
    repo UserRepository
}

func NewUserService(repo UserRepository) *UserService {
    return &UserService{repo: repo}
}
```

### Kapan Menggunakan?

- Ingin menguji logika bisnis tanpa database (dengan *mock* atau *fake* repository).
- Ingin mengganti sumber data (misal dari PostgreSQL ke MongoDB, atau menambah cache) tanpa mengubah logika bisnis.
- Ingin menjaga lapisan domain tetap bersih dari detail SQL/ORM.

### Jebakan

- **Jangan membuat repository untuk setiap tabel** jika tidak ada kebutuhan abstraksi. Terkadang query langsung di service lebih sederhana dan tidak menambah nilai.
- Interface repository sebaiknya **kecil dan spesifik** (misalnya `UserReader` dan `UserWriter` terpisah) agar mudah di-mock dan tidak memaksa implementasi mengimplementasikan method yang tidak relevan.
- Hindari *generic repository* yang terlalu abstrak hingga sulit dipahami. Go lebih mementingkan kejelasan daripada pengurangan duplikasi kode.

---

## Dependency Injection

**Kegunaan:** Memberikan dependency dari luar, bukan membuatnya di dalam komponen.

### Masalah

Jika sebuah komponen membuat sendiri dependensinya (misalnya `NewUserService()` langsung memanggil `sql.Open`), maka komponen tersebut sulit diuji dan terikat pada implementasi konkret.

### Solusi di Go

Go tidak membutuhkan framework DI untuk sebagian besar kasus. **Manual constructor injection** adalah pendekatan yang paling idiomatis.

```go
package di

type UserService struct {
    repo   UserRepository
    logger *slog.Logger
}

func NewUserService(repo UserRepository, logger *slog.Logger) *UserService {
    return &UserService{repo: repo, logger: logger}
}

// Di main.go
func main() {
    db := mustOpenDB()
    logger := slog.Default()
    repo := NewPostgresUserRepo(db)
    svc := NewUserService(repo, logger)
    srv := NewServer(svc)
    srv.ListenAndServe()
}
```

**Untuk proyek besar:**

- **Wire** (Google): DI berbasis code generation, tanpa reflection saat runtime, aman secara kompilasi.
- **Fx** (Uber): DI berbasis reflection saat runtime, dengan manajemen lifecycle (startup/shutdown).

Namun, banyak tim menemukan bahwa **manual DI sudah cukup untuk sebagian besar layanan Go**. Framework DI baru dipertimbangkan ketika `main.go` menjadi sangat besar atau manajemen lifecycle menjadi kompleks.

### Kapan Menggunakan?

- Selalu — dalam arti bahwa dependensi harus selalu diberikan dari luar, bukan dibuat di dalam komponen.
- Framework DI (Wire/Fx) diperlukan ketika jumlah dependensi sangat banyak dan urutan inisialisasi/shutdown menjadi rumit.

### Jebakan

- **Jangan menggunakan global variable** untuk dependensi. Ini menciptakan *hidden coupling* dan menyulitkan pengujian.
- **Jangan over-engineer**: jika sebuah dependensi bisa diteruskan sebagai parameter fungsi biasa, tidak perlu membuat interface atau container.
- Framework DI menambah kompleksitas (code generation atau reflection). Pastikan manfaatnya sepadan dengan biaya maintenance-nya.

---

## Singleton Pattern

**Kegunaan:** Membatasi agar hanya ada satu instance dalam konteks tertentu.

### Masalah

Beberapa komponen membutuhkan akses ke satu instance bersama (misalnya, koneksi database pool atau konfigurasi global). Membuat instance berulang kali tidak efisien atau tidak aman.

### Solusi di Go

Di Go, Singleton biasanya diimplementasikan dengan **`sync.Once`** untuk inisialisasi lazy yang thread-safe.

```go
package singleton

import "sync"

type Config struct {
    DSN string
}

var (
    instance *Config
    once     sync.Once
)

func GetConfig() *Config {
    once.Do(func() {
        instance = &Config{DSN: "postgres://..."}
    })
    return instance
}
```

**Alternatif:** package-level variable yang diinisialisasi di `init()` atau langsung saat deklarasi, jika tidak perlu lazy initialization.

### Kapan Menggunakan?

- Ketika benar-benar diperlukan **satu instance bersama** (misalnya, logger global, konfigurasi aplikasi, atau connection pool).
- Dalam kasus yang sangat terbatas — Singleton adalah pattern yang paling sering disalahgunakan.

### Jebakan

- **Singleton adalah global state**. Ia menciptakan *hidden dependency* dan menyulitkan pengujian. Sebaiknya gunakan DI untuk meneruskan instance bersama, bukan mengaksesnya melalui `GetInstance()`.
- Di Go, **package-level variable** seringkali sudah cukup untuk kasus seperti logger atau config. `sync.Once` berguna ketika inisialisasi mahal dan tidak selalu dibutuhkan.
- **Jangan menggunakan Singleton untuk "menghemat" pembuatan objek** yang sebenarnya ringan. Itu optimasi prematur.

---

## Ringkasan Perbandingan

| Pattern | Tujuan Utama | Kapan Digunakan | Kapan **Tidak** Digunakan |
|---|---|---|---|
| **Strategy** | Mengganti algoritma/perilaku | Ada beberapa variasi perilaku yang dipilih saat runtime | Hanya ada satu implementasi |
| **Factory** | Membuat objek tanpa ekspos detail | Tipe konkret ditentukan runtime | Hanya ada satu tipe konkret |
| **Adapter** | Menyesuaikan interface berbeda | Integrasi pihak ketiga/legacy | Interface sudah kompatibel |
| **Decorator** | Menambah perilaku tanpa mengubah komponen | Cross-cutting concerns (log, cache, retry) | Perilaku tambahan hanya satu dan statis |
| **Observer** | Notifikasi event ke banyak pihak | Satu event, banyak reaksi independen | Request-response sinkron |
| **Repository** | Abstraksi akses data | Perlu testing tanpa DB atau ganti sumber data | Query sederhana yang tidak perlu abstraksi |
| **Dependency Injection** | Memberikan dependency dari luar | Selalu (manual DI); framework untuk skala besar | Dependensi bisa diteruskan sebagai parameter biasa |
| **Singleton** | Satu instance bersama | Benar-benar butuh satu instance global | Hanya untuk "menghemat" pembuatan objek |

---

## Prinsip Penutup

> *"Patterns are not goals. They are tools. The goal is clean, maintainable, and testable code."*

Gunakan pattern ketika ia **menyelesaikan masalah nyata** yang kamu hadapi. Jika kode tanpa pattern sudah jelas, sederhana, dan mudah diuji, tidak ada alasan untuk menambahkan abstraksi. Go adalah bahasa yang menghargai **kesederhanaan** dan **kejelasan** di atas segalanya.

---

*Materi ini disusun untuk keperluan pembelajaran. Contoh kode bersifat ilustratif dan dapat disesuaikan dengan konteks proyek.*