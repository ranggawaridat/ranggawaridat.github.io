---
layout: post
title: "Go Backend Engineering: Complete Development Workflow"
date: 2026-12-29
description: "Artikel ini membahas workflow membangun aplikasi backend menggunakan Go dengan pendekatan yang terstruktur dan mendekati praktik pengembangan software di dunia nyata."
categories: [Golang, Backend Engineering, Workflow]
tags: [go, notes, workflow]
---

Teknologi yang digunakan:

| Teknologi | Fungsi |
| :--- | :--- |
| Go | Backend programming language |
| PostgreSQL | Relational database |
| pgx | PostgreSQL driver |
| Goose | Database migration |
| Docker Compose | Menjalankan service |
| Caddy | Reverse proxy dan static file server |
| Makefile | Menyederhanakan perintah |
| Bruno | API testing |
| OpenAPI | API documentation |
| Git | Version control |
| GitHub Actions | Continuous Integration |
| HTML, CSS, JavaScript | Frontend sederhana |

## 1. Workflow utama

1. Menentukan requirements.
2. Membuat struktur project.
3. Menginisialisasi Go module.
4. Mengatur environment variables.
5. Menyiapkan PostgreSQL dengan Docker Compose.
6. Menghubungkan Go dengan PostgreSQL.
7. Membuat database migration menggunakan Goose.
8. Mengimplementasikan backend dengan Repository, Service, dan Handler.
9. Menghubungkan seluruh komponen melalui Dependency Injection.
10. Membuat Dockerfile dan Caddy.
11. Membuat Makefile.
12. Menjalankan dan menguji aplikasi.
13. Membuat dokumentasi API.
14. Membuat frontend berdasarkan dokumentasi API.
15. Mengelola source code menggunakan Git.
16. Mengotomatisasi pemeriksaan menggunakan GitHub Actions.

---

## 2. Requirements

Sebelum menulis kode, tentukan terlebih dahulu apa yang akan dibangun.

Kita akan membuat Task Management API.

### Fitur

- Membuat task.
- Mengambil seluruh task.
- Mengambil task berdasarkan ID.
- Memperbarui task.
- Menghapus task.

### Contoh data

```json
{
  "id": 1,
  "title": "Learn Go Backend"
}
```

### API endpoints

| Method | Endpoint | Fungsi |
| :--- | :--- | :--- |
| POST | `/tasks` | Membuat task |
| GET | `/tasks` | Mengambil semua task |
| GET | `/tasks/{id}` | Mengambil task berdasarkan ID |
| PUT | `/tasks/{id}` | Memperbarui task |
| DELETE | `/tasks/{id}` | Menghapus task |

Untuk tahap awal, kita akan membangun dua endpoint terlebih dahulu:

- `POST /tasks`
- `GET /tasks`

Endpoint lainnya dapat ditambahkan setelah fondasi aplikasi berjalan.

---

## 3. Project Structure

Gunakan struktur project berikut:

```text
task-api/
│
├── cmd/
│   └── api/
│       └── main.go
│
├── internal/
│   └── task/
│       ├── model.go
│       ├── repository.go
│       ├── service.go
│       └── handler.go
│
├── migrations/
│
├── web/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── .github/
│   └── workflows/
│       └── ci.yaml
│
├── .env
├── .env.example
├── .gitignore
├── go.mod
├── go.sum
├── Dockerfile
├── compose.yaml
├── Caddyfile
└── Makefile
```

### Penjelasan direktori

| Direktori/File | Tanggung jawab |
| :--- | :--- |
| `cmd/api` | Entry point aplikasi |
| `internal/task` | Business domain task |
| `model.go` | Struktur data |
| `repository.go` | Akses database |
| `service.go` | Business logic |
| `handler.go` | HTTP request dan response |
| `migrations` | Database migration |
| `web` | Frontend |
| `.github/workflows` | CI/CD workflow |
| `Dockerfile` | Instruksi build image |
| `compose.yaml` | Konfigurasi service |
| `Caddyfile` | Reverse proxy dan static file |
| `Makefile` | Kumpulan perintah otomatis |

---

## 4. Initialize Project

Buat direktori dan inisialisasi Go module.

```bash
mkdir task-api
cd task-api

go mod init task-api
```

Tambahkan dependency:

```bash
go get [github.com/jackc/pgx/v5](https://github.com/jackc/pgx/v5)
go get [github.com/joho/godotenv](https://github.com/joho/godotenv)
```

Install Goose CLI:

```bash
go install [github.com/pressly/goose/v3/cmd/goose@latest](https://github.com/pressly/goose/v3/cmd/goose@latest)
```

Pastikan binary Goose tersedia di PATH.

Jalankan:

```bash
go mod tidy
```

Perintah tersebut akan merapikan dependency dan menghasilkan `go.sum` jika diperlukan.

---

## 5. Environment Configuration

Gunakan environment variables untuk memisahkan konfigurasi dari source code.

Buat file `.env`:

```dotenv
APP_ENV=development
APP_PORT=8080

DB_HOST=localhost
DB_PORT=5432
DB_USER=taskuser
DB_PASSWORD=change-this-password
DB_NAME=taskdb
DB_SSLMODE=disable

DATABASE_URL=postgres://taskuser:change-this-password@localhost:5432/taskdb?sslmode=disable

GOOSE_DRIVER=postgres
GOOSE_DBSTRING=postgres://taskuser:change-this-password@localhost:5432/taskdb?sslmode=disable
GOOSE_MIGRATION_DIR=./migrations
```

Buat `.env.example`:

```dotenv
APP_ENV=development
APP_PORT=8080

DB_HOST=localhost
DB_PORT=5432
DB_USER=taskuser
DB_PASSWORD=your-password
DB_NAME=taskdb
DB_SSLMODE=disable

DATABASE_URL=postgres://taskuser:your-password@localhost:5432/taskdb?sslmode=disable

GOOSE_DRIVER=postgres
GOOSE_DBSTRING=postgres://taskuser:your-password@localhost:5432/taskdb?sslmode=disable
GOOSE_MIGRATION_DIR=./migrations
```

### Perbedaan konfigurasi

| Variable | Digunakan oleh |
| :--- | :--- |
| `DATABASE_URL` | Aplikasi Go |
| `GOOSE_DRIVER` | Goose CLI |
| `GOOSE_DBSTRING` | Goose CLI |
| `GOOSE_MIGRATION_DIR` | Goose CLI |

Ada dua hal yang perlu dipahami:

### Go application

Go tidak otomatis membaca file `.env`.

Kita bisa menggunakan `godotenv`:

```go
godotenv.Load()
```

Setelah itu, aplikasi dapat membaca environment variables menggunakan:

```go
os.Getenv("DATABASE_URL")
```

### Goose CLI

Goose CLI secara default dapat membaca `.env` dari working directory saat dijalankan.

Kita juga dapat menentukan file environment secara eksplisit:

```bash
goose -env config/development.env up
```

Atau menonaktifkan pemuatan environment file:

```bash
goose -env none up
```

Perlu diingat, kemampuan membaca `.env` tersebut merupakan fitur Goose CLI, bukan otomatis berlaku pada library Goose yang digunakan di dalam aplikasi Go.

### Gitignore

Buat `.gitignore`:

```gitignore
.env
.env.*
!.env.example

bin/
dist/
coverage.out

*.log
```

Jangan pernah memasukkan credential asli ke repository Git.

---

## 6. PostgreSQL with Docker Compose

Kita menggunakan Docker Compose untuk menjalankan PostgreSQL.

Buat `compose.yaml`:

```yaml
services:
  postgres:
    image: postgres:17-alpine
    container_name: task-postgres
    restart: unless-stopped

    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME}

    ports:
      - "5432:5432"

    volumes:
      - postgres_data:/var/lib/postgresql/data

    healthcheck:
      test:
        [
          "CMD-SHELL",
          "pg_isready -U ${DB_USER} -d ${DB_NAME}"
        ]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

### Menjalankan PostgreSQL

```bash
docker compose up -d postgres
```

Periksa container:

```bash
docker compose ps
```

Lihat logs:

```bash
docker compose logs -f postgres
```

Masuk ke PostgreSQL:

```bash
docker compose exec postgres psql -U taskuser -d taskdb
```

### Mengapa menggunakan volume?

Container bersifat sementara. Jika container dihapus, data yang hanya tersimpan di filesystem container dapat hilang.

Dengan named volume:

```yaml
volumes:
  - postgres_data:/var/lib/postgresql/data
```

Data PostgreSQL tetap tersimpan meskipun container dibuat ulang.

---

## 7. Connect Go to PostgreSQL

Gunakan pgx melalui interface `database/sql`.

Tambahkan import driver:

```go
import _ "[github.com/jackc/pgx/v5/stdlib](https://github.com/jackc/pgx/v5/stdlib)"
```

Koneksi database:

```go
db, err := sql.Open(
    "pgx",
    os.Getenv("DATABASE_URL"),
)

if err != nil {
    log.Fatal(err)
}

if err := db.Ping(); err != nil {
    log.Fatal(err)
}
```

`sql.Open()` belum tentu membuat koneksi fisik langsung. `db.Ping()` digunakan untuk memastikan database dapat dijangkau.

### Connection Pool

Konfigurasikan connection pool:

```go
db.SetMaxOpenConns(25)
db.SetMaxIdleConns(10)
db.SetConnMaxLifetime(5 * time.Minute)
```

Penjelasan:

| Method | Fungsi |
| :--- | :--- |
| `SetMaxOpenConns` | Batas maksimum koneksi terbuka |
| `SetMaxIdleConns` | Batas koneksi idle |
| `SetConnMaxLifetime` | Batas umur koneksi |

Angka tersebut merupakan nilai awal untuk latihan, bukan konfigurasi universal untuk production.

---

## 8. Database Migration with Goose

Database migration digunakan untuk mengelola perubahan struktur database secara terkontrol dan berurutan.

### Membuat migration

```bash
goose create create_tasks sql
```

Goose akan membuat file migration dengan timestamp.

Contoh nama:

```text
migrations/
└── 20261229000000_create_tasks.sql
```

### Isi migration

```sql
-- +goose Up
CREATE TABLE tasks (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- +goose Down
DROP TABLE tasks;
```

### Menjalankan migration

```bash
goose up
```

Melihat status:

```bash
goose status
```

Rollback satu migration:

```bash
goose down
```

Rollback seluruh migration:

```bash
goose down-to 0
```

Melihat versi migration:

```bash
goose version
```

### Workflow migration

Setiap perubahan struktur database sebaiknya dibuat melalui migration.

Contoh:

Migration 1: Create tasks
Migration 2: Add description
Migration 3: Add completed status
Migration 4: Add index

Hindari mengubah struktur database secara manual tanpa mencatat perubahan tersebut dalam migration.

### Perhatikan alamat database

Ketika Goose dijalankan dari host, gunakan:

```text
GOOSE_DBSTRING=postgres://taskuser:change-this-password@localhost:5432/taskdb?sslmode=disable
```

Ketika aplikasi Go dijalankan di dalam Docker Compose, alamat database menggunakan hostname service:

```text
postgres:5432
```

`localhost` dari dalam container API menunjuk ke container API itu sendiri, bukan container PostgreSQL.

---

## 9. Backend Implementation

Kita menggunakan tiga lapisan utama:

```text
Handler → Service → Repository → Database
```

Masing-masing memiliki tanggung jawab yang berbeda.

- Handler menangani komunikasi HTTP.
- Service menangani business logic.
- Repository menangani akses data.

### 9.1 Model

Buat `internal/task/model.go`:

```go
package task

type Task struct {
    ID    int64  `json:"id"`
    Title string `json:"title"`
}
```

Model merepresentasikan data task yang digunakan oleh aplikasi.

### 9.2 Repository

Buat `internal/task/repository.go`:

```go
package task

import (
    "context"
    "database/sql"
)

type Repository interface {
    Create(ctx context.Context, task Task) (Task, error)
    FindAll(ctx context.Context) ([]Task, error)
}

type repository struct {
    db *sql.DB
}

func NewRepository(db *sql.DB) Repository {
    return &repository{
        db: db,
    }
}

func (r *repository) Create(
    ctx context.Context,
    task Task,
) (Task, error) {

    query := `
        INSERT INTO tasks (title)
        VALUES ($1)
        RETURNING id
    `

    err := r.db.QueryRowContext(
        ctx,
        query,
        task.Title,
    ).Scan(&task.ID)

    if err != nil {
        return Task{}, err
    }

    return task, nil
}

func (r *repository) FindAll(
    ctx context.Context,
) ([]Task, error) {

    query := `
        SELECT id, title
        FROM tasks
        ORDER BY id DESC
    `

    rows, err := r.db.QueryContext(ctx, query)

    if err != nil {
        return nil, err
    }

    defer rows.Close()

    tasks := make([]Task, 0)

    for rows.Next() {
        var task Task

        if err := rows.Scan(
            &task.ID,
            &task.Title,
        ); err != nil {
            return nil, err
        }

        tasks = append(tasks, task)
    }

    if err := rows.Err(); err != nil {
        return nil, err
    }

    return tasks, nil
}
```

Repository bertanggung jawab terhadap operasi database.

Service tidak perlu mengetahui bagaimana SQL dijalankan.

### 9.3 Service

Buat `internal/task/service.go`:

```go
package task

import (
    "context"
    "errors"
    "strings"
)

var ErrInvalidTitle = errors.New("title cannot be empty")

type Service interface {
    CreateTask(ctx context.Context, task Task) (Task, error)
    GetAllTasks(ctx context.Context) ([]Task, error)
}

type service struct {
    repo Repository
}

func NewService(repo Repository) Service {
    return &service{
        repo: repo,
    }
}

func (s *service) CreateTask(
    ctx context.Context,
    task Task,
) (Task, error) {

    task.Title = strings.TrimSpace(task.Title)

    if task.Title == "" {
        return Task{}, ErrInvalidTitle
    }

    return s.repo.Create(ctx, task)
}

func (s *service) GetAllTasks(
    ctx context.Context,
) ([]Task, error) {

    return s.repo.FindAll(ctx)
}
```

Service menangani aturan bisnis.

Contohnya, task tidak boleh memiliki title kosong.

### 9.4 Handler

Buat `internal/task/handler.go`:

```go
package task

import (
    "encoding/json"
    "errors"
    "net/http"
)

type Handler struct {
    service Service
}

func NewHandler(service Service) *Handler {
    return &Handler{
        service: service,
    }
}

func (h *Handler) CreateTask(
    w http.ResponseWriter,
    r *http.Request,
) {

    var input Task

    if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
        http.Error(
            w,
            "Invalid request body",
            http.StatusBadRequest,
        )
        return
    }

    task, err := h.service.CreateTask(
        r.Context(),
        input,
    )

    if err != nil {
        if errors.Is(err, ErrInvalidTitle) {
            http.Error(
                w,
                err.Error(),
                http.StatusBadRequest,
            )
            return
        }

        http.Error(
            w,
            "Internal server error",
            http.StatusInternalServerError,
        )
        return
    }

    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(http.StatusCreated)

    json.NewEncoder(w).Encode(task)
}

func (h *Handler) GetAllTasks(
    w http.ResponseWriter,
    r *http.Request,
) {

    tasks, err := h.service.GetAllTasks(r.Context())

    if err != nil {
        http.Error(
            w,
            "Internal server error",
            http.StatusInternalServerError,
        )
        return
    }

    w.Header().Set("Content-Type", "application/json")

    json.NewEncoder(w).Encode(tasks)
}
```

Handler bertanggung jawab terhadap HTTP request dan response.

Pada aplikasi production, tambahkan validasi request yang lebih ketat, response error yang konsisten, dan logging yang memadai.

---

## 10. Dependency Injection and main.go

Sekarang seluruh komponen perlu dihubungkan.

Buat `cmd/api/main.go`:

```go
package main

import (
    "database/sql"
    "log"
    "net/http"
    "os"
    "time"

    "task-api/internal/task"

    "[github.com/joho/godotenv](https://github.com/joho/godotenv)"
    _ "[github.com/jackc/pgx/v5/stdlib](https://github.com/jackc/pgx/v5/stdlib)"
)

func main() {

    if err := godotenv.Load(); err != nil {
        log.Println(".env file not found, using system environment")
    }

    db, err := sql.Open(
        "pgx",
        os.Getenv("DATABASE_URL"),
    )

    if err != nil {
        log.Fatal(err)
    }

    defer db.Close()

    db.SetMaxOpenConns(25)
    db.SetMaxIdleConns(10)
    db.SetConnMaxLifetime(5 * time.Minute)

    if err := db.Ping(); err != nil {
        log.Fatal(err)
    }

    repo := task.NewRepository(db)
    service := task.NewService(repo)
    handler := task.NewHandler(service)

    mux := http.NewServeMux()

    mux.HandleFunc("POST /tasks", handler.CreateTask)
    mux.HandleFunc("GET /tasks", handler.GetAllTasks)

    port := os.Getenv("APP_PORT")

    if port == "" {
        port = "8080"
    }

    server := &http.Server{
        Addr:    ":" + port,
        Handler: mux,
    }

    log.Println("Server running on :" + port)

    log.Fatal(server.ListenAndServe())
}
```

### Memahami Dependency Injection

Perhatikan urutannya:

```go
repo := task.NewRepository(db)
service := task.NewService(repo)
handler := task.NewHandler(service)
```

Hubungan dependency:

```text
main.go
   │
   ▼
 Handler
   │
   ▼
 Service
   │
   ▼
Repository
   │
   ▼
Database
```

`main.go` bertugas menyusun dependency dan menjalankan aplikasi.

Komponen tidak perlu membuat dependency-nya sendiri.

Dengan begitu, setiap lapisan lebih mudah diuji dan diganti implementasinya.

---

## 11. Dockerfile

Buat `Dockerfile`:

```dockerfile
FROM golang:1.27-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux \
    go build -o /app/api ./cmd/api

FROM alpine:3.23

WORKDIR /app

COPY --from=builder /app/api .

EXPOSE 8080

CMD ["./api"]
```

Dockerfile menggunakan multi-stage build.

### Builder stage

Digunakan untuk:

- Mengunduh dependency.
- Mengompilasi aplikasi.
- Menghasilkan binary.

### Runtime stage

Digunakan untuk menjalankan binary hasil build tanpa membawa seluruh Go toolchain.

Sebelum melakukan build, pastikan `go.sum` sudah tersedia dengan menjalankan:

```bash
go mod tidy
```

---

## 12. Caddy Reverse Proxy

Caddy akan menjadi pintu masuk aplikasi.

Tugasnya:

- Menyajikan frontend.
- Meneruskan request API ke backend.
- Menyediakan HTTPS ketika dikonfigurasi dengan domain yang sesuai.

Buat `Caddyfile`:

```caddyfile
:80 {
    root * /srv
    encode gzip

    handle /api/* {
        uri strip_prefix /api
        reverse_proxy api:8080
    }

    handle {
        try_files {path} /index.html
        file_server
    }
}
```

Contoh request:

```text
Browser
   │
   ▼
Caddy :80
   │
   ├── /       → Frontend
   │
   └── /api/*  → Go API
```

Dengan konfigurasi tersebut:

```text
/api/tasks
```

akan diteruskan ke backend sebagai:

```text
/tasks
```

---

## 13. Complete Docker Compose

Setelah Dockerfile dan Caddy tersedia, kita dapat melengkapi `compose.yaml`.

```yaml
services:
  postgres:
    image: postgres:17-alpine
    restart: unless-stopped

    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME}

    ports:
      - "5432:5432"

    volumes:
      - postgres_data:/var/lib/postgresql/data

    healthcheck:
      test:
        [
          "CMD-SHELL",
          "pg_isready -U ${DB_USER} -d ${DB_NAME}"
        ]
      interval: 5s
      timeout: 5s
      retries: 5

  api:
    build:
      context: .
      dockerfile: Dockerfile

    restart: unless-stopped

    environment:
      APP_ENV: ${APP_ENV}
      APP_PORT: 8080
      DATABASE_URL: postgres://${DB_USER}:${DB_PASSWORD}@postgres:5432/${DB_NAME}?sslmode=disable

    depends_on:
      postgres:
        condition: service_healthy

  caddy:
    image: caddy:2-alpine
    restart: unless-stopped

    ports:
      - "80:80"
      - "443:443"

    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile
      - ./web:/srv
      - caddy_data:/data
      - caddy_config:/config

    depends_on:
      - api

volumes:
  postgres_data:
  caddy_data:
  caddy_config:
```

Perhatikan perbedaan koneksi:

| Aplikasi | Host database |
| :--- | :--- |
| Go berjalan di host | `localhost` |
| Go berjalan di Docker | `postgres` |
| Goose dijalankan dari host | `localhost` |

`depends_on` membantu mengatur urutan startup. Namun, `depends_on` biasa tidak menjamin API sudah siap menerima request ketika Caddy mulai berjalan. Untuk deployment yang lebih kuat, tambahkan healthcheck pada API dan mekanisme retry koneksi.

---

## 14. Makefile

Makefile digunakan untuk menyederhanakan perintah yang sering digunakan.

Buat `Makefile`:

```makefile
APP_NAME=task-api
GOOSE=goose

.PHONY: run build test fmt tidy
.PHONY: up down logs ps
.PHONY: migrate-create migrate-up migrate-down migrate-status
.PHONY: db-shell

run:
	go run ./cmd/api

build:
	go build -o bin/$(APP_NAME) ./cmd/api

test:
	go test ./...

fmt:
	gofmt -w .

tidy:
	go mod tidy

up:
	docker compose up -d postgres
	$(MAKE) migrate-up
	docker compose up -d --build api caddy

down:
	docker compose down

logs:
	docker compose logs -f

ps:
	docker compose ps

migrate-create:
	@test -n "$(name)" || (echo "Usage: make migrate-create name=create_tasks" && exit 1)
	$(GOOSE) create $(name) sql

migrate-up:
	$(GOOSE) up

migrate-down:
	$(GOOSE) down

migrate-status:
	$(GOOSE) status

db-shell:
	docker compose exec postgres sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'
```

### Contoh penggunaan

Menjalankan aplikasi secara lokal:

```bash
make run
```

Build aplikasi:

```bash
make build
```

Menjalankan test:

```bash
make test
```

Menjalankan seluruh stack:

```bash
make up
```

Menghentikan container:

```bash
make down
```

Membuat migration:

```bash
make migrate-create name=create_tasks
```

Menjalankan migration:

```bash
make migrate-up
```

Melihat status migration:

```bash
make migrate-status
```

Masuk ke database:

```bash
make db-shell
```

Makefile bukan pengganti Docker, Goose, atau Go. Makefile hanya menjadi lapisan kemudahan untuk menjalankan perintah-perintah tersebut.

---

## 15. Development and Database Workflow

Workflow pengembangan sehari-hari dapat dilakukan secara bertahap.

Menjalankan database

```bash
docker compose up -d postgres
```

Membuat migration

```bash
make migrate-create name=create_tasks
```

Edit file migration yang dihasilkan.

Menjalankan migration

```bash
make migrate-up
```

Menjalankan backend secara lokal

```bash
make run
```

Menguji aplikasi

```bash
make test
```

Menjalankan seluruh stack

```bash
make up
```

Melihat logs

```bash
make logs
```

Satu hal penting: selama pengembangan, kita dapat menjalankan Go secara langsung dari host agar proses debugging lebih mudah, sedangkan PostgreSQL tetap berjalan di Docker.

Untuk menguji keseluruhan deployment, jalankan seluruh service melalui Docker Compose.

---

## 16. API Testing with Bruno

Sebelum membuat frontend, pastikan API bekerja sesuai kontrak yang diharapkan.

Gunakan Bruno untuk menguji endpoint.

### POST /tasks

URL:

```text
POST http://localhost:8080/tasks
```

Request body:

```json
{
  "title": "Learn Go Backend"
}
```

Expected response:

```json
{
  "id": 1,
  "title": "Learn Go Backend"
}
```

Status:

```text
201 Created
```

### GET /tasks

URL:

```text
GET http://localhost:8080/tasks
```

Expected response:

```json
[
  {
    "id": 1,
    "title": "Learn Go Backend"
  }
]
```

Apa yang harus diperiksa?

- Status HTTP sesuai.
- Response JSON valid.
- Data benar-benar tersimpan di database.
- Input kosong ditolak.
- Error ditangani dengan benar.
- Endpoint dapat dipanggil berulang kali.

Jangan membuat frontend sebelum API selesai diuji.

---

## 17. API Documentation with OpenAPI

Setelah endpoint diuji, buat dokumentasi API menggunakan OpenAPI.

Dokumentasi ini menjelaskan kontrak antara frontend dan backend.

Contoh spesifikasi sederhana:

```yaml
openapi: 3.0.3

info:
  title: Task API
  version: 1.0.0

servers:
  - url: http://localhost:8080

paths:
  /tasks:
    post:
      summary: Create a task
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - title
              properties:
                title:
                  type: string
                  example: Learn Go Backend
      responses:
        "201":
          description: Task created
        "400":
          description: Invalid request

    get:
      summary: Get all tasks
      responses:
        "200":
          description: List of tasks
```

Dokumentasi dapat digunakan untuk:

- Memahami endpoint.
- Mengetahui request body.
- Mengetahui response.
- Mengetahui HTTP status.
- Membantu frontend berkomunikasi dengan backend.
- Menjadi referensi bagi developer lain.

Pastikan dokumentasi selalu mengikuti implementasi API yang sebenarnya.

---

## 18. Frontend with AI Assistance

Setelah API diuji dan dokumentasinya tersedia, kita dapat membuat frontend sederhana menggunakan HTML, CSS, dan JavaScript.

AI dapat membantu menghasilkan frontend berdasarkan dokumentasi OpenAPI.

Workflow:

```text
Go Backend
    │
    ▼
API Testing with Bruno
    │
    ▼
OpenAPI Documentation
    │
    ▼
AI Generates Frontend
    │
    ▼
Integration Testing
```

### Instruksi untuk AI

Berikan dokumentasi OpenAPI kepada AI dan gunakan prompt seperti:

```text
Build a simple Task Management frontend using:

- HTML
- CSS
- Vanilla JavaScript

Use the provided OpenAPI specification as the
single source of truth for API integration.

Requirements:
1. Display all tasks.
2. Create a new task.
3. Show loading states.
4. Show error messages.
5. Refresh the task list after creation.
6. Use the exact API endpoints and request formats.
7. Do not invent endpoints or response fields.

Keep the frontend simple and maintainable.
```

### Contoh HTML

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Task Manager</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <main>
        <h1>Task Manager</h1>

        <form id="task-form">
            <input
                id="task-title"
                type="text"
                placeholder="Enter task title"
                required
            >

            <button type="submit">Add Task</button>
        </form>

        <ul id="task-list"></ul>
    </main>

    <script src="app.js"></script>
</body>
</html>
```

### Contoh JavaScript

```javascript
const API_URL = "/api/tasks";

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-title");
const list = document.querySelector("#task-list");

async function getTasks() {
    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error("Failed to fetch tasks");
    }

    return response.json();
}

async function renderTasks() {
    try {
        const tasks = await getTasks();

        list.innerHTML = "";

        tasks.forEach((task) => {
            const item = document.createElement("li");

            item.textContent = task.title;

            list.appendChild(item);
        });
    } catch (error) {
        console.error(error);
    }
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = input.value.trim();

    if (!title) return;

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title })
        });

        if (!response.ok) {
            throw new Error("Failed to create task");
        }

        input.value = "";

        await renderTasks();
    } catch (error) {
        console.error(error);
        alert("Failed to create task");
    }
});

renderTasks();
```

Frontend ini masih sederhana. Selanjutnya dapat dikembangkan dengan loading indicator, notifikasi, validasi, dan tampilan yang lebih baik.

Prinsip penting: AI boleh membantu menulis frontend, tetapi kontrak API harus berasal dari backend dan dokumentasi yang telah diverifikasi. Jangan membiarkan AI mengarang endpoint atau format response.

---

## 19. Git Workflow

Git digunakan untuk mengelola perubahan source code.

### Inisialisasi Git

```bash
git init
```

Periksa perubahan:

```bash
git status
```

Tambahkan file:

```bash
git add .
```

Buat commit:

```bash
git commit -m "feat: initialize task API"
```

Hubungkan repository GitHub:

```bash
git remote add origin [https://github.com/username/task-api.git](https://github.com/username/task-api.git)
```

Push ke GitHub:

```bash
git branch -M main
git push -u origin main
```

### Conventional Commits

Gunakan pola commit yang konsisten.

| Prefix | Kegunaan |
| :--- | :--- |
| `feat` | Fitur baru |
| `fix` | Memperbaiki bug |
| `refactor` | Perubahan struktur kode |
| `test` | Menambah atau mengubah test |
| `docs` | Dokumentasi |
| `chore` | Pemeliharaan project |

Contoh:

```bash
git commit -m "feat: add task repository"
git commit -m "feat: add task service"
git commit -m "feat: add task handler"
git commit -m "test: add service tests"
git commit -m "docs: add OpenAPI specification"
```

Commit sebaiknya merepresentasikan satu perubahan yang jelas dan mudah dipahami.

---

## 20. GitHub Actions: Continuous Integration

Setelah source code dikelola menggunakan Git, kita dapat mengotomatisasi pemeriksaan kode menggunakan GitHub Actions.

### Apa itu GitHub Actions?

GitHub Actions adalah layanan otomatisasi yang dapat menjalankan workflow ketika suatu event terjadi di repository.

Contohnya:

- Ketika developer melakukan push.
- Ketika pull request dibuat.
- Ketika pull request diperbarui.
- Ketika workflow dijalankan secara manual.

### Mengapa kita membutuhkannya?

Bayangkan setiap kali melakukan perubahan kode, kita harus memeriksa semuanya secara manual:

```text
Push Code
   │
   ▼
Check Formatting
   │
   ▼
Run Go Vet
   │
   ▼
Run Tests
   │
   ▼
Build Application
```

GitHub Actions dapat menjalankan seluruh pemeriksaan tersebut secara otomatis.

Jika salah satu pemeriksaan gagal, workflow akan menunjukkan bahwa perubahan belum lolos validasi.

### CI vs CD

| Konsep | Fungsi |
| :--- | :--- |
| CI | Menguji dan memvalidasi perubahan kode |
| CD | Mengotomatisasi proses delivery atau deployment |

Untuk tahap awal, cukup implementasikan CI terlebih dahulu. Deployment otomatis dapat dipelajari setelah workflow aplikasi stabil.

### Membuat workflow

Buat file:

```text
.github/workflows/ci.yaml
```

Isi:

```yaml
name: Go CI

on:
  push:
    branches:
      - main

  pull_request:
    branches:
      - main

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Go
        uses: actions/setup-go@v5
        with:
          go-version-file: go.mod

      - name: Check formatting
        run: |
          test -z "$(gofmt -l .)"

      - name: Download dependencies
        run: go mod download

      - name: Run Go Vet
        run: go vet ./...

      - name: Run tests
        run: go test -race ./...

      - name: Build application
        run: go build -o /tmp/task-api ./cmd/api
```

Pastikan versi Go yang tercantum dalam `go.mod` sesuai dengan versi yang ingin digunakan.

Versi action di atas merupakan contoh konfigurasi; periksa versi stabil yang direkomendasikan GitHub saat mengimplementasikannya.

### Penjelasan setiap step

| Step | Fungsi |
| :--- | :--- |
| Checkout | Mengambil source code repository |
| Setup Go | Menyiapkan Go environment |
| Check formatting | Memastikan kode sudah diformat |
| Download dependencies | Mengunduh dependency |
| Go Vet | Memeriksa kemungkinan kesalahan kode |
| Go Test | Menjalankan automated tests dengan race detector |
| Build | Memastikan aplikasi dapat dikompilasi |

### Kapan workflow berjalan?

Ketika melakukan:

```bash
git add .
git commit -m "feat: add task feature"
git push origin main
```

GitHub Actions akan menjalankan workflow secara otomatis.

Kamu dapat melihat hasilnya pada tab Actions di repository GitHub.

### Apakah CI membutuhkan database?

Untuk unit test yang tidak bergantung pada database, CI sederhana ini tidak membutuhkan PostgreSQL.

Namun, ketika mulai menulis integration test yang benar-benar menguji PostgreSQL, kita dapat menambahkan PostgreSQL service ke workflow GitHub Actions.

### Tahap pengembangan CI/CD selanjutnya

Setelah CI dasar berjalan, pelajari secara bertahap:

1. Unit testing.
2. Integration testing dengan PostgreSQL.
3. Docker image build.
4. Docker image tagging.
5. Push image ke GitHub Container Registry (GHCR).
6. Automated deployment ke server.
7. Deployment verification dan rollback.

Jangan terburu-buru membuat deployment otomatis sebelum memahami proses build, testing, dan konfigurasi aplikasi.

---

## 21. Complete Development Workflow

Sekarang kita memiliki gambaran lengkap bagaimana seluruh komponen bekerja bersama.

### Development workflow

```text
Requirements
     │
     ▼
Project Structure
     │
     ▼
Go Module
     │
     ▼
Environment Configuration
     │
     ▼
PostgreSQL
     │
     ▼
Goose Migration
     │
     ▼
Backend Implementation
     │
     ▼
Dependency Injection
     │
     ▼
Docker + Caddy
     │
     ▼
Makefile
     │
     ▼
API Testing (Bruno)
     │
     ▼
OpenAPI Documentation
     │
     ▼
Frontend Development
     │
     ▼
Integration Testing
     │
     ▼
Git Workflow
     │
     ▼
GitHub Actions CI
```

### Gambaran arsitektur runtime

```text
                 Browser
                    │
                    ▼
                 Caddy
                    │
             ┌──────┴──────┐
             │             │
             ▼             ▼
          Frontend       Go API
                           │
                           ▼
                        Handler
                           │
                           ▼
                         Service
                           │
                           ▼
                       Repository
                           │
                           ▼
                       PostgreSQL
```

### Peran setiap teknologi

| Teknologi | Masalah yang diselesaikan |
| :--- | :--- |
| Go | Menjalankan business logic |
| PostgreSQL | Menyimpan data |
| pgx | Menghubungkan Go dengan PostgreSQL |
| Goose | Mengelola perubahan schema |
| Docker | Mengemas aplikasi |
| Docker Compose | Menjalankan beberapa service |
| Caddy | Mengatur traffic HTTP |
| Makefile | Menyederhanakan perintah |
| Bruno | Menguji API |
| OpenAPI | Mendokumentasikan kontrak API |
| Git | Mengelola perubahan kode |
| GitHub Actions | Mengotomatisasi validasi kode |

---

## 22. Engineering Recommendations

Beberapa prinsip penting yang perlu dibiasakan sejak awal.

1. Jangan mencampur tanggung jawab

Handler bukan tempat untuk menulis SQL.

Repository bukan tempat untuk menulis business logic.

Service bukan tempat untuk mengatur HTTP response.

Setiap lapisan memiliki tanggung jawabnya sendiri.

2. Buat migration untuk perubahan database

Jangan mengandalkan perubahan database manual.

Gunakan migration agar perubahan schema dapat dilacak dan direproduksi.

3. Pisahkan konfigurasi dari source code

Gunakan environment variables.

Jangan hardcode password, API key, atau credential di dalam kode.

4. Uji API sebelum membuat frontend

Backend harus memiliki kontrak yang jelas sebelum frontend menggunakannya.

Gunakan Bruno untuk menguji endpoint dan OpenAPI untuk mendokumentasikan kontraknya.

5. Jangan terlalu cepat menggunakan teknologi tambahan

Tidak semua aplikasi membutuhkan Redis, RabbitMQ, Kafka, Kubernetes, atau microservices.

Gunakan teknologi ketika memang ada kebutuhan yang dapat dijelaskan.

6. Biasakan automated testing

Jangan hanya mengandalkan pengujian manual.

Mulai dengan unit test, kemudian integration test.

7. Gunakan Git sejak awal

Commit secara bertahap.

Jangan menunggu seluruh aplikasi selesai untuk mulai menggunakan version control.

8. Gunakan CI untuk menjaga kualitas

Setiap perubahan penting harus melewati pemeriksaan otomatis sebelum digabungkan ke branch utama.

---

## 23. What to Learn Next

Setelah menyelesaikan project ini, ada beberapa area yang dapat dipelajari untuk meningkatkan kemampuan backend engineering.

### Go Programming

- Error handling.
- Interfaces.
- Context.
- Goroutines.
- Channels.
- Mutex dan WaitGroup.
- Graceful shutdown.
- Testing dan benchmarking.

### Database Engineering

- SQL fundamentals.
- Indexing.
- Transactions.
- Isolation levels.
- Query optimization.
- Connection pooling.
- Database locking.

### Backend Engineering

- Authentication.
- Authorization.
- Middleware.
- Pagination.
- Filtering.
- Rate limiting.
- API versioning.
- Idempotency.

### Testing

- Unit testing.
- Integration testing.
- Mocking.
- Testcontainers.
- Load testing.

### Infrastructure

- Linux fundamentals.
- Networking.
- Docker internals.
- Reverse proxy.
- TLS.
- CI/CD.
- Monitoring dan logging.

### Distributed Systems

- Caching.
- Message broker.
- Asynchronous processing.
- Retry dan backoff.
- Eventual consistency.
- Transactional outbox.
- Distributed tracing.

Pelajari topik-topik tersebut secara bertahap. Fokus pertama adalah mampu membangun, menjalankan, menguji, dan memahami aplikasi secara mandiri.

---

## 24. Final Checklist

Gunakan checklist berikut untuk memastikan project selesai.

### Project Setup

- [ ] Membuat project Go.
- [ ] Menginisialisasi Go module.
- [ ] Membuat struktur direktori.
- [ ] Membuat `.env`.
- [ ] Membuat `.env.example`.
- [ ] Membuat `.gitignore`.

### Database

- [ ] Menjalankan PostgreSQL dengan Docker.
- [ ] Memahami connection string.
- [ ] Menghubungkan Go dengan PostgreSQL.
- [ ] Mengatur connection pool.
- [ ] Membuat migration menggunakan Goose.
- [ ] Menjalankan migration.
- [ ] Memahami rollback.

### Backend

- [ ] Membuat model.
- [ ] Membuat repository.
- [ ] Membuat service.
- [ ] Membuat handler.
- [ ] Menghubungkan dependency melalui `main.go`.
- [ ] Membuat HTTP routes.
- [ ] Mengimplementasikan `POST /tasks`.
- [ ] Mengimplementasikan `GET /tasks`.

### Infrastructure

- [ ] Membuat Dockerfile.
- [ ] Memahami multi-stage build.
- [ ] Membuat Docker Compose.
- [ ] Mengonfigurasi Caddy.
- [ ] Menjalankan seluruh service.

### Development Tools

- [ ] Membuat Makefile.
- [ ] Menjalankan perintah melalui Makefile.
- [ ] Menggunakan Bruno.
- [ ] Menguji API.
- [ ] Membuat dokumentasi OpenAPI.
- [ ] Membuat frontend sederhana.

### Automation

- [ ] Menginisialisasi Git.
- [ ] Membuat commit secara teratur.
- [ ] Menghubungkan repository ke GitHub.
- [ ] Membuat workflow GitHub Actions.
- [ ] Menjalankan formatting check.
- [ ] Menjalankan Go Vet.
- [ ] Menjalankan automated tests.
- [ ] Memastikan aplikasi berhasil di-build.

---

## Conclusion

Membangun backend bukan hanya tentang menulis endpoint dan menjalankan server.

Seorang backend engineer perlu memahami bagaimana setiap bagian aplikasi bekerja dan berinteraksi:

- Bagaimana request masuk melalui HTTP.
- Bagaimana business logic diproses.
- Bagaimana data disimpan ke database.
- Bagaimana perubahan schema dikelola.
- Bagaimana aplikasi dikemas dan dijalankan.
- Bagaimana API diuji dan didokumentasikan.
- Bagaimana frontend berkomunikasi dengan backend.
- Bagaimana perubahan kode diperiksa secara otomatis.

Project Task Management API ini merupakan fondasi untuk mempraktikkan keseluruhan workflow tersebut.

Target akhirnya bukan sekadar aplikasi berhasil berjalan, tetapi mampu membangun ulang sistem serupa dari nol, memahami setiap keputusan teknis, dan mengetahui alasan setiap komponen digunakan.