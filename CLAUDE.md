# CLAUDE.md

Guidance for Claude (and new contributors) working in the MemeDex repository.

## Project

MemeDex is a Vietnamese meme library searchable by the text inside images: OCR runs in the browser, the text is indexed in Elasticsearch, and search works with or without diacritics and understands teencode. It is a fullstack pet project built as event-driven microservices. Every technology in the stack must solve a real problem. **Do not add libraries or services just to fill out the list.**

Design docs (in the "MemeDex" Claude Project): `claude/memedex-architecture.md`, `claude/memedex-review-notes.md`, `claude/memedex-cicd-jenkins.md`. Use them to understand **intent and business flows** (services, events, tables, indexes), but they may be outdated on versions, build tooling and folder layout.

> **The code in this repo is the source of truth.** When a doc conflicts with the code, follow the code. Ask before changing code to match a doc.

## Actual layout & stack

Monorepo. Each service is a top-level folder, and the folder name is the service name:

```
meme-dex/
├─ client/   # frontend
├─ auth/     # auth service
└─ …         # meme/, search/, notification/, gateway/ will follow the same pattern
```

| Folder | Stack | Build |
|---|---|---|
| `client/` | Next.js 16 (App Router, Turbopack), React 19, TypeScript strict, Tailwind CSS v4, React Compiler, `cacheComponents` | pnpm |
| `auth/` | Spring Boot 4.2, Java 25, Spring Security (OAuth2 client + resource server), Data JPA, Kafka, Validation, Actuator, MySQL 8.4, Lombok | Maven wrapper (`./mvnw`) |

New backend services follow the same template as `auth/`: a standalone Maven project (with `mvnw`), Java 25, Spring Boot 4.x, package `com.velaris.memedex.<service>`, and both `artifactId` and `spring.application.name` set to the folder name.

## Common commands

```bash
# Frontend
cd client && pnpm install
pnpm dev | pnpm build | pnpm lint

# Auth service
cd auth
./mvnw spring-boot:run
./mvnw test
./mvnw clean verify
```

## Architecture rules (mandatory)

1. **File bytes never pass through the backend.** The client uploads directly to R2/B2/MinIO via presigned URLs. The backend only issues URLs, confirms uploads and stores metadata.
2. **One database per service.** No cross-database joins or queries. Get another service's data through events or its API.
3. **Side effects go through Kafka + Transactional Outbox.** Write the entity and the outbox row in **the same transaction**. Never publish to Kafka directly from business code.
   - **Outbox (auth, in progress):** `OutboxService.append()` (`Propagation.MANDATORY`) writes an `outbox_events` row in the business transaction; `OutboxRelayService`, polled by `scheduler/OutboxRelayScheduler`, publishes rows oldest first (`FOR UPDATE SKIP LOCKED`, `acks=all`) and deletes each one once Kafka acks it. Events implement `event/IntegrationEvent`. Never call `KafkaTemplate` from business code; only the relay does. **Temporary:** until the `notification/` consumer exists (phase 2), `listener/VerificationEmailListener` (`@Async` + `AFTER_COMMIT`) still sends the verification email directly; it is not durable. In the `local` profile, the verification link is also logged for manual testing.
4. **Consumers must be idempotent:** check `eventId` against `processed_events`; on failure, retry with backoff, then route to `*.DLT`.
5. **Event schema:** always include `eventId`, `occurredAt` and `version`; use the entity id (`userId`, `memeId`) as the key to preserve ordering.
6. **Elasticsearch is a read model only.** Always go through the `memes` alias. To change a mapping, create a new index, reindex from MySQL, then switch the alias.
7. **Never trust client-declared data** (size, hash, mime): verify it server-side (`HeadObject` on `/complete`), and dedupe by `(owner_id, content_hash)`.

## Backend conventions (Spring Boot)

- Packages: `com.velaris.memedex.<service>` (e.g. `com.velaris.memedex.auth`), organized **by technical role** (layered). Each package has a single responsibility:
  - `controller/`: REST controllers. Thin: validate input with `@Valid`, delegate to a service, map to a response.
  - `service/`: service interfaces (the contract controllers depend on).
  - `service/impl/`: implementations (`<Name>ServiceImpl`, annotated `@Service`), holding business logic and transaction boundaries (`@Transactional` on the impl methods).
  - `repository/`: Spring Data repositories.
  - `entity/`: JPA entities; `common/` holds shared base classes such as `BaseEntity`.
  - `enums/`: enums used by entities and DTOs.
  - `dto/request/`, `dto/response/`: request and response `record`s.
  - `exception/`: `ApiException` subclasses and the `@RestControllerAdvice` that maps them to `ProblemDetail`.
  - `configuration/`: `@Configuration` classes and `@ConfigurationProperties` records.
  - `validation/`: custom Bean Validation constraints; their validators go in `validation/validator/`.
  - `event/`: in-process application events (`record`s), published with `ApplicationEventPublisher`.
  - `scheduler/`: `@Scheduled` triggers that only call a service (e.g. the outbox relay).
  - `listener/`: in-process event listeners that cause a side effect (e.g. sending the verification email).
  - `log/`: components whose only job is logging, such as local-profile listeners that print verification links.
  - `utils/`: stateless helpers (`final` class, private constructor).
- `spring.application.name` = the service name (`auth`, `meme`…). It drives gateway routes, metric labels and `service.name` in logs.
- Validate every request with Bean Validation; return errors as **RFC 7807 `ProblemDetail`** via `@RestControllerAdvice`. No custom error formats.
- Security: JWT **RS256**, 5-minute access tokens (also the maximum time a revoked session keeps working, since JWTs cannot be recalled); 7-day refresh tokens with rotation, and reuse detection revokes the whole chain (except a replay within `memedex.jwt.refresh-reuse-grace`, 10 s, which gets a sibling token so two tabs refreshing at once don't log the user out). Every service is a resource server that verifies tokens via JWKS. Google login uses Authorization Code + PKCE.
- Refresh cookie (set by the auth service): `HttpOnly; Secure; SameSite=Lax; Path=/auth/refresh`; the endpoint accepts POST only and checks `Origin`. The client's Next server is the only caller (see "Auth session" below), so it forwards the cookie and sends its own public origin.
- Hash passwords with BCrypt or Argon2.
- DB schema: during the prototype phase `auth` uses `spring.jpa.hibernate.ddl-auto=update` (local only). Once a service's schema stabilizes, switch it to **Flyway** (`flyway-core` + `flyway-mysql`): dump the current schema as `V1__baseline.sql`, set `ddl-auto=validate`, and keep migrations **backward-compatible** (expand/contract) so rolling back an image never breaks the schema. Never use `update` outside local dev.
- Config: `application.yml` is committed; secrets go in `application-local.*` or env vars. **Never commit secrets.**
- Custom config properties are bound with `@ConfigurationProperties` records in `configuration/` and live under `memedex.<feature>` (e.g. `memedex.jwt.*`, `memedex.registration.*`, `memedex.frontend.*`). Never put custom keys under `spring.*`: that namespace belongs to Spring Boot, and a custom key there can collide with a property a future Boot version adds.
- Log as JSON (logstash-logback-encoder) and propagate traceId through HTTP headers and Kafka headers.
- Lombok: use sparingly (`@RequiredArgsConstructor`, `@Getter`…). Avoid `@Data` on JPA entities; prefer `record` for DTOs.
- Tests: unit tests for logic; integration tests use **Testcontainers** (MySQL, Kafka, ES). Do not mock the database.

## Frontend conventions (Next.js)

### Frontend layout (by feature)

```
client/
├─ app/                        # routing only: thin page/layout files that render a feature's components
├─ features/<feature>/         # everything one feature owns, e.g. features/auth/
│  ├─ api/                     # backend service clients; every file starts with `import "server-only"`
│  ├─ actions/                 # "use server" files, one per action; FormData helpers next to them
│  ├─ components/<screen>/     # UI grouped by screen (sign-up/, verify-email/…); shared/ for the feature's own shared bits
│  ├─ hooks/                   # client hooks (useXxx.ts)
│  ├─ types/                   # api.ts = backend contract (mirror the DTOs), form-state.ts = UI/action state
│  ├─ validation.ts            # client mirror of the backend's Bean Validation
│  ├─ messages.ts              # Vietnamese copy keyed by problem code / (field, constraint)
│  └─ mocks.ts                 # typed fake data for preview routes
├─ components/{ui,layout,icons}/  # shared, feature-agnostic
└─ lib/                        # shared helpers that belong to no feature (gifs, format)
```

- Dependencies point one way: `app/` → `features/` → `components/`, `lib/`. Shared code never imports a feature (ESLint `no-restricted-imports`).
- Who calls `api/`:

  | Case | How |
  |---|---|
  | **Read** data to render (gallery, detail page) | Server Component calls `api/` directly |
  | **Write** or interact from the browser (form submit, button) | Client component calls a server action in `actions/`, which calls `api/` |
  | Client component or hook calls `api/` | Never. `import "server-only"` fails the build; ESLint also blocks it from `hooks/` |

- A feature uses another feature only through that feature's `actions/`, `components/` or `types/`, never its `api/`.
- Move something up into `components/` or `lib/` only when a second feature needs it, not in advance.
- No barrel `index.ts`: it mixes server and client modules in one import graph.
- File names: components `PascalCase.tsx`, hooks `useXxx.ts`, everything else `kebab-case.ts`.
- `components/home/`, `components/meme/` and `app/(main)/_mock.ts` predate this layout; move them into `features/meme/` when the meme feature gets its logic.

### Auth session (BFF)

The browser never talks to the auth service and never holds a token in JavaScript. The Next server does it:

- Sign-in action calls `/auth/login`, then writes three cookies on the Next domain through `features/auth/session.ts`: `access_token`, `refresh_token`, `access_expires_at`. All are `HttpOnly; Secure; SameSite=Lax; Path=/` (`Path=/` because server actions post to the page URL).
- `api/` reads `access_token` with `cookies()` and sends `Authorization: Bearer`. A 401 means "signed out"; it never refreshes and retries, because Server Components cannot write cookies.
- `proxy.ts` refreshes **before** render, when the access token is missing or expires within 30 s: one `POST /auth/refresh`, new cookies on both the forwarded request and the response. Prefetch requests never refresh. A rejected refresh clears the cookies; an unreachable backend keeps them.
- Cookie names and options live only in `features/auth/session.ts` / `session-cookies.ts`.

### Rules

- App Router: Server Components by default (SSR for the gallery and detail pages, for SEO); add `"use client"` only when state, effects or browser APIs are needed (upload, search).
- Search input uses `useDeferredValue`; tab and filter changes use `useTransition` to show a pending state.
- Redux, tesseract.js, ffmpeg.wasm and react-window are not installed yet; add each one when the feature that needs it is built. Client state uses Redux Toolkit (upload queue: progress, pause, resume, cancel). Forms and mutations go through server actions (see the `api/` table above); RTK Query is only for calls the browser itself must make.
- Heavy work (OCR with tesseract.js, AVIF/WebP compression with OffscreenCanvas, EXIF stripping, SHA-256, chunking, ffmpeg.wasm) **always runs in a Web Worker**, never on the main thread.
- Lazy-load tesseract and ffmpeg with dynamic `import()` inside the Worker; never import them at the top level of a page.
- Style with Tailwind CSS v4 (CSS-first config in `app/globals.css`); do not add CSS-in-JS libraries.
- React Compiler is enabled: don't sprinkle `useMemo`/`useCallback`/`memo` out of habit; add them only when profiling shows a need.
- `cacheComponents` is enabled: wrap dynamic data in Server Components with `<Suspense>`, and mark cacheable data with `"use cache"`.
- Virtualize long galleries with react-window.
- TypeScript is `strict`; no `any` without a documented reason.

## Comments

- Default to **no comment**. Clear names, types and small functions say *what* the code does.
- Comment only what the code cannot say:
  - *why* a non-obvious choice was made (e.g. `noRollbackFor` so the family revoke survives the exception),
  - a gotcha: security, concurrency, a framework or external-system quirk (e.g. bulk updates bypass `@UpdateTimestamp`),
  - a contract the type cannot express (e.g. "always 202, so emails can't be probed").
- Never: restate the code or the name, narrate steps (`// 1. find user`), describe what the file path already says, leave commented-out code, or write a TODO without saying what blocks it.
- One or two lines. If it needs a paragraph, it belongs in the design docs or the PR description.
- When a change makes a comment untrue, fix or delete it in the same change.

## Security & git

- Never commit `.env*` (except `.env.example`), keys or `application-local.*`; see the root `.gitignore`.
- This personal repo is pushed over SSH (`git@github.com:htn0810/memedex.git`); never touch the machine's global git config.
- Commit messages are short, in the present tense, and scoped by service, e.g. `auth: add refresh token rotation`, `client: search input with useDeferredValue`.

## Working in this repo

- Read the design docs above before adding a new service, topic, table or index; if you deviate from the design, state why.
- When adding a dependency, state what problem it solves.
- Do not expand scope beyond the MVP (social feed, HLS, Eureka/Config Server, storing original images) unless asked.
