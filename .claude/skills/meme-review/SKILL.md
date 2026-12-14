---
name: meme-review
description: Review MemeDex code changes (Spring Boot services such as auth/, Next.js client/) against the project's mandatory architecture rules, backend conventions and frontend conventions from CLAUDE.md. Use when reviewing a branch, a PR, a commit range, or uncommitted changes in this repo.
---

# MemeDex code review

Review the changes between a base revision and `HEAD` (plus uncommitted work when asked) against MemeDex's rules.

**Source of truth:** `CLAUDE.md` at the repo root, then the code that already exists in the repo. The references below turn those rules into checklists. When a reference and `CLAUDE.md` disagree, `CLAUDE.md` wins; when `CLAUDE.md` and existing code disagree, raise it as a **Question**, not a violation.

## Process

### 1. Determine the scope

- Base given by the user (commit, branch, tag, PR number): use it. For a PR number, use `gh pr diff <n>` and `gh pr view <n>`.
- No base given:
  - On a feature branch: `git merge-base HEAD main`.
  - On `main` with no commits ahead of `origin/main`, or if the user says "my changes" / "uncommitted": review the working tree (`git diff HEAD` **and** untracked files from `git status --porcelain`; read untracked files in full).
- Collect:

  ```sh
  git diff <base>...HEAD --stat
  git diff <base>...HEAD
  git log <base>..HEAD --oneline
  ```
- If the base is invalid or nothing changed, stop and say so.
- Skip generated or vendored files: `pnpm-lock.yaml`, `.next/`, `target/`, `mvnw*`, `.mvn/`, `public/*.svg`.

### 2. Route each changed file to its references

| Path | Load |
|---|---|
| any file | `references/architecture-rules.md` (always) |
| a backend `dto/`, `ApiException` subclass or `GlobalExceptionHandler` **or** a `client/features/*/types/api.ts` | also `architecture-rules.md › Contract sync`, and check the other side of the contract |
| `<service>/src/**` (`auth/`, later `meme/`, `search/`, `notification/`, `gateway/`), `pom.xml`, `application*.yml` | `references/java-checklist.md` |
| `client/**` | `references/react-antipatterns.md` |
| `.env*`, `docker-compose.yaml`, `.gitignore`, keys, `*.pem` | security + git sections of `references/architecture-rules.md` |

Load only the references the diff needs.

### 3. Review

- Read enough surrounding code to judge each change (the whole method, the entity behind a repository call, the `GlobalExceptionHandler` when a new exception appears). Report only issues **introduced or touched by the diff**.
- Check each changed file against the loaded checklists. Do not invent rules outside them and `CLAUDE.md`.
- Ignore formatting and pure style (tabs vs spaces, import order, quote style); `pnpm lint` covers the frontend.
- Respect deferred items in `CLAUDE.md`: the Transactional Outbox is deferred. Do not ask for outbox tables, but **do** flag any `KafkaTemplate` call from business code and any new outbox table/entity.
- Respect the MVP scope: flag new dependencies with no stated problem they solve, and features outside the MVP (social feed, HLS, Eureka/Config Server, storing original images).
- Check the commit messages in range: short, present tense, scoped by service (`auth: …`, `client: …`). Low severity only.

### 4. Severity

| Severity | Meaning in MemeDex |
|---|---|
| **Critical** | Breaks a mandatory architecture rule (file bytes through the backend, cross-service DB access, Kafka from business code, writing to ES outside the `memes` alias, trusting client-declared size/hash/mime); security hole (secret committed, raw token/password logged or stored, missing Origin check on a cookie-authenticated endpoint, token in `localStorage`); data loss or corruption. |
| **High** | Correctness bug, race condition, wrong transaction boundary, missing `@Valid`, entity leaked in an API response, non-idempotent consumer, OCR/compression/hashing on the main thread, Server Component turned client without need, uncached dynamic data outside `<Suspense>`. |
| **Medium** | Convention violation: wrong package/layer, frontend code outside its `features/<feature>/` folder or importing against the dependency direction, an `api/` file without `import "server-only"`, FE contract (`types/api.ts`, `messages.ts`, `validation.ts`) not updated with a backend contract change, error format other than `ProblemDetail`, config bound without a `@ConfigurationProperties` record, `@Data` on an entity, manual memoization without profiling, `any` without reason, missing tests for new logic, mocking the database. |
| **Low** | Minor quality: naming, dead code, missing *why* comment on non-obvious logic, a comment that only restates the code (see `CLAUDE.md › Comments`), commit message format. |

### 5. Report

Group findings by severity, most severe first. For each:

- **Severity** · `path/to/File.java:42`
- **Rule:** reference file + section (e.g. `architecture-rules.md › 3 Side effects`, or `CLAUDE.md › Backend conventions`)
- **Problem:** what is wrong and the concrete failure it causes
- **Fix:** smallest change that fixes it, with a code snippet when useful

Then add:

- **Questions:** places where the code and `CLAUDE.md` or the design docs disagree, or intent is unclear.
- **Good:** at most 3 bullets, only if something deserves to be kept as a pattern.

If no issues are found, say explicitly that the reviewed changes comply with `CLAUDE.md` and the loaded references, and list which references were applied.
