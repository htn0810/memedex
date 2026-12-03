# MemeDex

> A Vietnamese meme library you can search by the **text inside the image**. Type "khum" or "ủa alo" and get exactly the meme you need.

Memes end up scattered across photo libraries and group chats, and since the text is baked into the image, they can't be searched. You end up scrolling through thousands of pictures by hand. MemeDex runs OCR right in the browser, indexes the extracted text in Elasticsearch, and supports search with or without Vietnamese diacritics, including teencode.

> 🚧 **Status:** early development. Only `client` (Next.js) and the `auth` service exist so far.

## Features (MVP)

| Feature | Description |
|---|---|
| Sign up, sign in | Email + password with email verification, or Google OAuth2 |
| Upload memes | Images and short videos; compression, OCR and hashing happen on the client |
| Search | Search-as-you-type over image text, tags and captions; with/without diacritics, teencode synonyms |
| Gallery | Trending, newest, mine; tag filters; virtualized list |
| Quick copy | One-click copy of an image to the clipboard, ready to paste into Messenger or Zalo |
| Quota | Per-user storage limit, with an email warning when it is nearly full |

## Architecture

```
                 ┌──────────────────────────── Browser ────────────────────────────┐
                 │  Next.js (App Router, React 19)                                 │
                 │  Web Worker: OCR tesseract.js · AVIF/WebP compression ·         │
                 │              SHA-256 · chunking                                 │
                 └───────┬───────────────────────────────────────────┬─────────────┘
                         │ REST (JWT)                                │ PUT bytes (presigned URL)
                         ▼                                           ▼
                ┌─────────────────┐                         ┌──────────────────┐
                │   API Gateway   │                         │ Cloudflare R2 /  │
                │ (Spring Cloud)  │                         │ Backblaze B2     │
                └──┬─────┬─────┬──┘                         └──────────────────┘
                   │     │     │
        ┌──────────┘     │     └───────────┐
        ▼                ▼                 ▼
  ┌──────────┐    ┌────────────┐    ┌──────────────┐     ┌──────────────────────┐
  │   auth   │    │    meme    │    │    search    │     │    notification      │
  │ auth_db  │    │  meme_db   │    │ Elasticsearch│     │ notification_db      │
  └────┬─────┘    └─────┬──────┘    └──────▲───────┘     └──────────▲───────────┘
       │ outbox         │ outbox           │                        │  SendGrid
       └────────────────┴──────► Kafka (KRaft) ───────────────────────┘
```

- **One gateway + four business services**, each with its own database and its own image.
- Client requests go **synchronously** through the gateway. Side effects (search indexing, emails) happen **asynchronously** over Kafka, using a Transactional Outbox and idempotent consumers (`processed_events`, DLT).
- **File bytes never pass through the backend:** the browser processes files in a Web Worker and uploads them straight to R2/B2 via presigned URLs.
- Elasticsearch is a **read model** only and can be rebuilt from Postgres. The index is always accessed through the `memes` alias.

| Service | Responsibility |
|---|---|
| `auth` | Users, JWT RS256 (15-minute access tokens, refresh token rotation), Google OAuth2 + PKCE, JWKS |
| `meme` | Uploads, dedupe, quota, StorageRouter (R2/B2) |
| `search` | ES indexing, Vietnamese full-text search, autocomplete |
| `notification` | Verification and quota-warning emails via SendGrid |

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16 (App Router, Turbopack), React 19 + React Compiler, TypeScript, Tailwind CSS v4, Redux Toolkit + RTK Query, Web Worker (tesseract.js, ffmpeg.wasm), react-window |
| Backend | Java 25, Spring Boot 4.2, Maven, Spring Security (OAuth2 client + resource server, JWT), Spring Cloud Gateway, Spring Data JPA, Bean Validation, RFC 7807 ProblemDetail |
| Data | PostgreSQL (one database per service), Elasticsearch, Kafka (KRaft) |
| Storage | Cloudflare R2 + Backblaze B2 (S3 API); MinIO locally |
| Email | SendGrid; Mailpit locally |
| Observability | ELK (JSON logs + traceId), Micrometer Tracing, Prometheus + Grafana |
| DevOps | Docker, Jib (Maven plugin), Jenkins (Multibranch + GitHub App), GHCR |

## Repository layout

```
meme-dex/
├─ client/        # Next.js frontend (pnpm)
├─ auth/          # auth service (Spring Boot, Maven)
└─ …              # meme/, search/, notification/, gateway/ will be added, each as a standalone Maven project
```

## Running locally

### Prerequisites
- JDK 25
- Node.js 20.9+ and pnpm
- Docker (for Postgres, Kafka, ES, MinIO, Mailpit; Compose setup coming later)

### Frontend
```bash
cd client
pnpm install
pnpm dev            # http://localhost:3000
```

### Auth service
```bash
cd auth
./mvnw spring-boot:run
```

Local secrets go in `application-local.properties` or a `.env` file, both of which are gitignored. Run with `--spring.profiles.active=local`.
