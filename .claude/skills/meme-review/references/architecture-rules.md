# MemeDex architecture rules (all services)

These are the mandatory rules from `CLAUDE.md`, with what to look for in a diff. A violation of rules 1–7 is **Critical** unless stated otherwise.

## 1. File bytes never pass through the backend

The client uploads straight to R2/B2/MinIO with a presigned URL. The backend only issues URLs, confirms the upload and stores metadata.

Flag:
- `MultipartFile`, `@RequestPart`, `InputStream`/`byte[]` request bodies, or `multipart/form-data` in any service controller.
- Backend code that downloads the object body (`GetObject`) to process it. `HeadObject` is fine.
- Client code that `POST`s a `File`/`Blob`/`FormData` to our API instead of `PUT`ting it to the presigned URL.
- Storing original images (out of MVP scope).

## 2. One database per service

- Each service has its own schema (`auth_db`, …) and datasource. Flag a second datasource pointing at another service's DB, native queries naming another service's tables, or a JPA entity that maps another service's table.
- Data from another service comes through events or its HTTP API, never a join.
- Foreign keys exist only within a service. Cross-service references are plain ids (`UUID userId`), not `@ManyToOne`.

## 3. Side effects go through Kafka + Transactional Outbox

- Target: entity + outbox row in the **same** transaction; a relay publishes to Kafka.
- **Implemented in auth** (`OutboxService` + `OutboxRelayService`). Flag:
  - any `KafkaTemplate` / `KafkaProducer` use outside the relay (Critical);
  - `OutboxService.append()` without an enclosing business transaction, or its propagation changed from `MANDATORY` (Critical: dual write);
  - a relay that deletes a row before the send is acked, or fire-and-forget `send()` without waiting (Critical: lost events);
  - logging an outbox payload or `ProducerRecord` (payloads can hold one-time tokens);
  - an event that does not implement `IntegrationEvent` (missing `eventId`/`occurredAt`/`version`).
- In-process `ApplicationEvent`s are still allowed; listeners that only log belong in `log/`, are `@Profile("local")`, and use `@TransactionalEventListener(phase = AFTER_COMMIT)`. `listener/VerificationEmailListener` is a documented temporary exception until the notification consumer exists.
- Flag side effects (email, HTTP calls to other services) executed inside a `@Transactional` method before commit.

## 4. Consumers are idempotent

Applies once a `@KafkaListener` appears.
- Check `eventId` against `processed_events` in the **same** transaction as the business write.
- Retry with backoff, then route to `<topic>.DLT` (`DefaultErrorHandler` + `DeadLetterPublishingRecoverer`).
- No catch-and-swallow in listeners: an exception must reach the error handler.

## 5. Event schema

- Every event payload has `eventId` (UUID), `occurredAt` (`Instant`), `version` (int).
- Message key = the entity id (`userId`, `memeId`) to preserve ordering per entity.
- Events are `record`s. Additive changes only; a breaking change needs a new `version`.

## 6. Elasticsearch is a read model only

- Reads and writes go through the `memes` **alias**, never a concrete index name (`memes_v1`).
- A mapping change = new index + reindex from MySQL + alias switch. Flag in-place mapping updates.
- ES is never the source of truth: flag code that reads ES to make a business decision or writes data that is not also in MySQL.

## 7. Never trust client-declared data

- Size, hash, mime type from the client are hints. On `/complete`, verify with `HeadObject` (content length, content type) before persisting.
- Dedupe by `(owner_id, content_hash)` with a unique constraint, not only an `exists` check.
- Ownership comes from the JWT `sub`, never from a request field like `ownerId`/`userId`.

## Contract sync (backend ↔ client)

The client mirrors each service's API in `client/features/<feature>/`. A change on one side without the other is **Medium** (a silent UI bug, not a crash).

| Backend change | Client must update |
|---|---|
| New/renamed `ApiException` `code` | `types/api.ts` (`*_PROBLEM_CODES`), `messages.ts` copy for it |
| Request record field or Bean Validation annotation (`@Size`, `@MaxBytes`…) | `types/api.ts` request type, `AUTH_LIMITS`-style constants, `validation.ts`, `messages.ts` `(field, constraint)` copy |
| Response record shape or status code | `types/api.ts`, the `api/` function, the action mapping it |
| Validation error body (`errors: { field: { code, message } }`) | `FieldProblem` type; UI shows copy mapped from `code`, never `message` |

Unknown codes must still degrade safely on the client (`unexpected`), so flag code that assumes the union is complete (e.g. indexing a copy table without a fallback).

## Security (all services)

- **Secrets:** no secrets, private keys (`*.pem`), `.env` (except `.env.example`) or `application-local.*` in the diff. Defaults in `application.yml` must not be real secrets. → Critical.
- **JWT:** RS256 only, 5-minute access tokens, verified via JWKS by every resource server. Flag HS256, long access TTLs, or a service that parses JWTs by hand.
- **Refresh token:** 7 days, rotated on every use, reuse revokes the whole family. Stored as a SHA-256 hash, never raw.
- **Refresh cookie (auth service):** `HttpOnly; Secure; SameSite=Lax; Path=/auth/refresh`, built only via `RefreshTokenCookies`. Endpoints under that path are POST-only and check `Origin` against `FrontendProperties`.
- **Session cookies (client, BFF):** the Next server re-issues the tokens as its own cookies, `HttpOnly; Secure; SameSite=Lax; Path=/`, only through `features/auth/session.ts`. `Path=/` there is intended (server actions post to the page URL); do not flag it against the auth-service rule above.
- **Reuse grace:** a refresh token replayed within `refresh-reuse-grace` (10 s) of its rotation gets a sibling token instead of a family revoke. Flag a larger window or a grace path that skips the revoked/expired checks.
- **Token responses:** `Cache-Control: no-store`.
- **Passwords:** BCrypt or Argon2 via `PasswordEncoder`. Never compared or logged in plain text.
- **Google login:** Authorization Code + PKCE.
- **Logging:** no raw tokens, passwords or full emails (use `LogMasks.maskEmail`). The only exception is the `local`-profile verification link logger.
- **Errors:** never expose stack traces, SQL or internal class names. Distinguish "wrong email" from "wrong password" only where the design allows (login must not reveal which).

## Git & repo hygiene

- Commit messages: short, present tense, scoped by service (`auth: add refresh token rotation`). → Low.
- Never touch the global git config.
- New service folder: standalone Maven project with `mvnw`, Java 25, Spring Boot 4.x, package `com.velaris.memedex.<service>`, `artifactId` = `spring.application.name` = folder name.
- New dependency: the PR/commit must state what problem it solves. Redux, tesseract.js, ffmpeg.wasm, react-window are added only with the feature that needs them. → Medium.
