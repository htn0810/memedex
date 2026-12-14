# Backend checklist (Spring Boot 4, Java 25)

Applies to every backend service folder (`auth/`, later `meme/`, `search/`, `notification/`, `gateway/`). Patterns marked *(see `X`)* already exist in `auth/` and are the reference implementation.

---

## Package layout (layered, by technical role)

Base package `com.velaris.memedex.<service>`.

| Package | Holds | Flag when |
|---|---|---|
| `controller/` | REST controllers | business logic, repository calls, `@Transactional`, entity in a signature |
| `service/` | service interfaces | implementation code here |
| `service/impl/` | `<Name>ServiceImpl` + `@Service` | missing interface; class name without `Impl` |
| `repository/` | Spring Data repositories | business logic in `default` methods |
| `entity/` | JPA entities | DTO-like setters, `@Data` |
| `common/` | `BaseEntity` and shared base classes | |
| `enums/` | enums for entities and DTOs | enums nested inside entities/DTOs that are shared |
| `dto/request/`, `dto/response/` | `record`s | classes instead of records; request and response mixed |
| `exception/` | `ApiException` subclasses, `GlobalExceptionHandler` | a second `@RestControllerAdvice` |
| `configuration/` | `@Configuration`, `@ConfigurationProperties` records | |
| `validation/`, `validation/validator/` | custom constraints, their validators | |
| `event/` | in-process event `record`s | |
| `log/` | logging-only components (local-profile listeners) | business logic |
| `utils/` | stateless helpers: `final` class, private constructor | Spring beans or state in `utils/` |

---

## Controllers

- [ ] Thin: `@Valid` on `@RequestBody`, delegate to a service interface, map to a response record.
- [ ] Depend on the service **interface**, not `*ServiceImpl`.
- [ ] Never return or accept JPA entities; return `dto/response` records.
- [ ] Caller identity from `@AuthenticationPrincipal Jwt jwt` (`jwt.getSubject()`), never from a body/query param.
- [ ] Cookie-authenticated endpoints (under `/auth/refresh`) are POST-only and check `Origin` *(see `AuthController.refresh`)*.
- [ ] Token responses set `CacheControl.noStore()`.

## Services & transactions

- [ ] `@Transactional` on `*ServiceImpl` methods only, not on controllers, repositories or interfaces.
- [ ] `@Transactional(readOnly = true)` on pure reads.
- [ ] No self-invocation of a `@Transactional` method (proxy is bypassed).
- [ ] No remote calls, email sending or Kafka publishing inside a transaction (see `architecture-rules.md › 3`).
- [ ] Time comes from an injected `Clock` (`clock.instant()`), never `Instant.now()` / `LocalDateTime.now()` in business code *(see `RegistrationServiceImpl`)*. Store `Instant` in UTC.
- [ ] Uniqueness races: an `exists` check is only a fast path; the unique constraint is the real guard. Use `saveAndFlush` inside `try` and map `DataIntegrityViolationException` by constraint name to an `ApiException` *(see `RegistrationServiceImpl.register`)*.
- [ ] Lost updates on concurrently modified rows (token rotation, counters): use a conditional update, `@Version`, or `PESSIMISTIC_WRITE` where needed.

## Entities & persistence

- [ ] Extend `BaseEntity` (UUID id, `createdAt`/`updatedAt`, final `equals`/`hashCode` on id). Do not override `equals`/`hashCode` in subclasses.
- [ ] No `@Data`, no `@Setter` on the class, no `@ToString` that touches lazy associations. `@Getter` + `@NoArgsConstructor(access = PROTECTED)` is the pattern.
- [ ] State changes via static factories (`User.registerLocal`, `RefreshToken.startFamily`) and intention-revealing methods (`markUsed`, `rotate`), not public setters.
- [ ] `@ManyToOne(fetch = LAZY, optional = false)` within the service; cross-service references are plain `UUID` columns.
- [ ] Explicitly named constraints and indexes: `uk_<table>_<col>`, `idx_<table>_<col>`, `fk_<table>_<ref>`. Indexes on columns used in lookups (`token_hash`, `email`, `family_id`, `expires_at`, `(owner_id, content_hash)`).
- [ ] No N+1: use `JOIN FETCH` / `@EntityGraph` when the association is read *(see `findWithUser`)*; `spring.jpa.open-in-view` stays `false`.
- [ ] No `CascadeType.ALL` / `orphanRemoval` without a clear parent-owns-child reason.
- [ ] Use `existsBy…` / `countBy…` instead of loading collections to check presence.
- [ ] No SQL string concatenation; derived queries, JPQL with parameters, or `@Query` with named params.
- [ ] Schema: `ddl-auto=update` is allowed **only** for local prototyping. When a service adopts Flyway: `V<n>__<desc>.sql`, `ddl-auto=validate`, backward-compatible (expand/contract) migrations; flag dropping/renaming a column in the same release that stops using it.

## Errors & validation

- [ ] Every business error is an `ApiException` subclass with a stable snake_case `code`, HTTP status and title. No `ResponseStatusException`, no raw `RuntimeException`, no custom error body.
- [ ] Response format is RFC 7807 `ProblemDetail` from `GlobalExceptionHandler`, type `urn:memedex:problem:<code>`. Validation errors carry `errors: { field: { code, message } }`, where `code` is the constraint's simple name (`FieldError.getCode()`: `NotBlank`, `Email`, `Size`, `MaxBytes`). Changing this shape is a contract change (see `architecture-rules.md › Contract sync`).
- [ ] No empty `catch`, no `catch (Exception | Throwable)` that swallows; rethrow or map. Keep the cause when wrapping.
- [ ] Login and token errors do not reveal whether the email exists or which check failed.
- [ ] All request records have Bean Validation annotations (`@NotBlank`, `@Email`, `@Size`, custom `@MaxBytes` for byte-length limits such as BCrypt's 72 bytes).
- [ ] Custom constraints: annotation in `validation/`, validator in `validation/validator/`.

## Configuration

- [ ] Custom settings bound by `@ConfigurationProperties` **records** in `configuration/`, annotated `@Validated`, defaults via `@DefaultValue`. No `@Value` scattered in services.
- [ ] Never reuse a key Spring Boot owns (`spring.security.*`, `spring.mail.*`, `spring.kafka.*`, `spring.datasource.*` …) for custom properties.
- [ ] Custom properties live under `memedex.<feature>` (as `CLAUDE.md` says). A new custom key under `spring.*` is a violation.
- [ ] `application.yml` holds only non-secret defaults; secrets come from env vars / `.env` / `application-local.*`.
- [ ] `spring.application.name` = folder name.

## Security

- [ ] Passwords hashed with the `PasswordEncoder` bean (BCrypt/Argon2).
- [ ] Opaque tokens (refresh, email verification) generated by `OpaqueTokens.generate()` (`SecureRandom`, 256 bits) and stored as `OpaqueTokens.sha256Hex`; lookups by hash.
- [ ] Refresh rotation: old token marked used, new token in the same family; presenting a used/revoked token revokes the whole family.
- [ ] `SecurityConfiguration`: resource server with RS256 JWT; new endpoints are authenticated by default; `permitAll` only for public auth endpoints and health. CSRF disabled only because auth is via bearer token + Origin check on cookie endpoints.
- [ ] No sensitive data in logs (see `architecture-rules.md › Security`).

## Logging & observability

- [ ] `@Slf4j` with `{}` placeholders, never string concatenation.
- [ ] Log context ids (`userId`, `memeId`, masked email), not payloads.
- [ ] JSON logs (logstash-logback-encoder) and traceId propagated through HTTP and Kafka headers once those are set up; flag code that drops headers when forwarding.
- [ ] Errors logged once, where they are handled, not at every layer.

## Lombok & Java style

- [ ] Constructor injection via `@RequiredArgsConstructor` + `private final` fields. No `@Autowired` on fields.
- [ ] Lombok used sparingly; `record` for DTOs, events and properties.
- [ ] Prefer modern Java (records, switch expressions, pattern matching, `Optional` return for "may be absent" lookups). Never return `null` from a repository-style lookup; never use `Optional` as a field or parameter.
- [ ] Methods do one thing; extract when a method mixes validation, persistence and mapping.

## Tests

- [ ] New business logic has unit tests (pure logic: entity methods, utils, validators).
- [ ] Integration tests are named `*IT` (run by failsafe in `./mvnw verify`, so `./mvnw test` stays Docker-free) and import `TestcontainersConfiguration`; unit tests are `*Test`.
- [ ] Integration tests use **Testcontainers** (MySQL 8.4, Kafka, Elasticsearch). Flag H2, embedded DBs or mocked repositories in tests of persistence logic.
- [ ] Security-relevant paths have tests: refresh reuse detection, Origin check, locked/unverified accounts.
- [ ] Tests use a fixed `Clock` instead of sleeping.

## Comments

- [ ] Comments follow `CLAUDE.md › Comments`: only *why* / gotcha / contract. A comment that restates the code, narrates steps (`// 1. …`) or is commented-out code is **Low**: delete it. A missing *why* on a race, security or framework gotcha is also **Low**.
