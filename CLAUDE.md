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
   - **Deferred:** the Transactional Outbox (outbox table/entity, relay, `user.registered` event) will be added once the app is stable. Until then, do not create outbox tables or entities, and do not take a shortcut by calling `KafkaTemplate` from business code. Flows that need a side effect (such as the verification email) stop at writing their own data; in the `local` profile only, the verification link may be logged for manual testing. When the outbox is built, this rule applies in full.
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
  - `log/`: components whose only job is logging, such as local-profile listeners that print verification links.
  - `utils/`: stateless helpers (`final` class, private constructor).
- `spring.application.name` = the service name (`auth`, `meme`…). It drives gateway routes, metric labels and `service.name` in logs.
- Validate every request with Bean Validation; return errors as **RFC 7807 `ProblemDetail`** via `@RestControllerAdvice`. No custom error formats.
- Security: JWT **RS256**, 5-minute access tokens (also the maximum time a revoked session keeps working, since JWTs cannot be recalled); 7-day refresh tokens with rotation, and reuse detection revokes the whole chain. Every service is a resource server that verifies tokens via JWKS. Google login uses Authorization Code + PKCE.
- Refresh cookie: `HttpOnly; Secure; SameSite=Lax; Path=/auth/refresh`; the endpoint accepts POST only and checks `Origin`.
- Hash passwords with BCrypt or Argon2.
- DB schema: during the prototype phase `auth` uses `spring.jpa.hibernate.ddl-auto=update` (local only). Once a service's schema stabilizes, switch it to **Flyway** (`flyway-core` + `flyway-mysql`): dump the current schema as `V1__baseline.sql`, set `ddl-auto=validate`, and keep migrations **backward-compatible** (expand/contract) so rolling back an image never breaks the schema. Never use `update` outside local dev.
- Config: `application.yml` is committed; secrets go in `application-local.*` or env vars. **Never commit secrets.**
- Custom config properties are bound with `@ConfigurationProperties` records in `configuration/` and live under `spring.<feature>` (e.g. `spring.jwt.*`, `spring.registration.*`). Never reuse a key Spring Boot itself defines (`spring.security.*`, `spring.mail.*`, `spring.kafka.*`…), and check the Spring Boot property list before adding a new `spring.<feature>` prefix.
- Log as JSON (logstash-logback-encoder) and propagate traceId through HTTP headers and Kafka headers.
- Lombok: use sparingly (`@RequiredArgsConstructor`, `@Getter`…). Avoid `@Data` on JPA entities; prefer `record` for DTOs.
- Tests: unit tests for logic; integration tests use **Testcontainers** (MySQL, Kafka, ES). Do not mock the database.

## Frontend conventions (Next.js)

- App Router: Server Components by default (SSR for the gallery and detail pages, for SEO); add `"use client"` only when state, effects or browser APIs are needed (upload, search).
- Search input uses `useDeferredValue`; tab and filter changes use `useTransition` to show a pending state.
- Redux, tesseract.js, ffmpeg.wasm and react-window are not installed yet; add each one when the feature that needs it is built. Client state uses Redux Toolkit (upload queue: progress, pause, resume, cancel); client-side API calls use RTK Query.
- Heavy work (OCR with tesseract.js, AVIF/WebP compression with OffscreenCanvas, EXIF stripping, SHA-256, chunking, ffmpeg.wasm) **always runs in a Web Worker**, never on the main thread.
- Lazy-load tesseract and ffmpeg with dynamic `import()` inside the Worker; never import them at the top level of a page.
- Style with Tailwind CSS v4 (CSS-first config in `app/globals.css`); do not add CSS-in-JS libraries.
- React Compiler is enabled: don't sprinkle `useMemo`/`useCallback`/`memo` out of habit; add them only when profiling shows a need.
- `cacheComponents` is enabled: wrap dynamic data in Server Components with `<Suspense>`, and mark cacheable data with `"use cache"`.
- Virtualize long galleries with react-window.
- TypeScript is `strict`; no `any` without a documented reason.

## Security & git

- Never commit `.env*` (except `.env.example`), keys or `application-local.*`; see the root `.gitignore`.
- This personal repo is pushed over SSH (`git@github.com:htn0810/memedex.git`); never touch the machine's global git config.
- Commit messages are short, in the present tense, and scoped by service, e.g. `auth: add refresh token rotation`, `client: search input with useDeferredValue`.

## Working in this repo

- Read the design docs above before adding a new service, topic, table or index; if you deviate from the design, state why.
- When adding a dependency, state what problem it solves.
- Do not expand scope beyond the MVP (social feed, HLS, Eureka/Config Server, storing original images) unless asked.
