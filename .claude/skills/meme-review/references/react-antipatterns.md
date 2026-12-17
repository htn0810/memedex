# Frontend checklist & anti-patterns (Next.js 16, React 19)

Stack in `client/`: Next.js 16 App Router + Turbopack, React 19, **React Compiler on**, **`cacheComponents` on**, TypeScript `strict`, Tailwind CSS v4 (CSS-first in `app/globals.css`), pnpm. Redux Toolkit / RTK Query, tesseract.js, ffmpeg.wasm and react-window are added only with the feature that needs them.

Part A is the checklist. Part B shows the anti-patterns with fixes.

---

# Part A — Checklist

## Folder layout (`CLAUDE.md › Frontend layout`)

- [ ] Feature code lives in `features/<feature>/` (`api/`, `actions/`, `components/<screen>/`, `hooks/`, `types/`, `validation.ts`, `messages.ts`, `mocks.ts`). `app/` holds only thin `page.tsx` / `layout.tsx` that render a feature's components. → Medium.
- [ ] Imports point one way: `app/` → `features/` → `components/`, `lib/`. `components/` and `lib/` never import a feature (ESLint enforces). → Medium.
- [ ] Something moves up into `components/` or `lib/` only when a second feature uses it.
- [ ] A feature uses another feature only through its `actions/`, `components/` or `types/`, never its `api/`.
- [ ] `types/api.ts` mirrors the backend DTOs exactly; UI-only state goes in `types/form-state.ts`.
- [ ] No barrel `index.ts`. File names: components `PascalCase.tsx`, hooks `useXxx.ts`, the rest `kebab-case.ts`.
- [ ] Legacy `components/home/`, `components/meme/`, `app/(main)/_mock.ts` may stay until the meme feature gets logic; do not flag them, but flag **new** files added there.

## Server / Client boundary

- [ ] Components are Server Components by default. `"use client"` only where state, effects, event handlers or browser APIs are needed (upload, search input, auth forms).
- [ ] `"use client"` sits on the smallest leaf, not on a `page.tsx` / `layout.tsx` that could stay on the server. Gallery and meme detail pages are SSR for SEO.
- [ ] Every file in `features/*/api/` starts with `import "server-only"` (a client import then fails the build). Missing → Medium.
- [ ] Who calls `api/`: **reads** for rendering → a Server Component calls `api/` directly; **writes / browser interaction** → a client component calls a server action in `actions/`, which calls `api/`. A hook or client component importing `api/` → High (see Part B §13).
- [ ] One server action per file in `actions/`, `"use server"` at the top; helpers that are not actions (FormData parsing) live in a separate file without `"use server"`.
- [ ] Server actions validate input again (`validation.ts`) before calling the backend, and never `redirect()` inside `try/catch`.
- [ ] Props crossing the boundary are serializable (no functions except Server Actions, no class instances, no `Date` surprises).

## Caching & data (cacheComponents)

- [ ] Dynamic data in Server Components (`cookies()`, `headers()`, `searchParams`, uncached `fetch`) is wrapped in `<Suspense>` with a meaningful fallback.
- [ ] Cacheable data marked with `"use cache"` (plus `cacheLife` / `cacheTag` where invalidation matters).
- [ ] **Never** `"use cache"` on user-specific or auth-dependent data (my memes, `/auth/me`).
- [ ] Mutations invalidate the right tag (`revalidateTag` / `updateTag`).
- [ ] `params` and `searchParams` are `Promise`s in Next 16: awaited (server) or unwrapped with `use()` (client).
- [ ] Request interception lives in `proxy.ts` (Next 16 name), not a new `middleware.ts`.

## React Compiler & hooks

- [ ] No `useMemo` / `useCallback` / `React.memo` added out of habit. Allowed only with a comment pointing to a profiling result or a third-party API that needs a stable reference.
- [ ] Code follows the Rules of React so the compiler can optimize it: no mutating props/state, no reading/writing `ref.current` during render, no side effects during render.
- [ ] No `useEffect` for derived state, event logic, or resetting state on prop change (Part B §1).
- [ ] Effects that subscribe, start timers, create Workers or object URLs return a cleanup.
- [ ] No conditional hooks; no `eslint-disable react-hooks/*`.
- [ ] Search input uses `useDeferredValue`; tab/filter changes use `useTransition` and show `isPending`.

## State & API calls

- [ ] Local UI state stays local (`useState`). Global client state (upload queue: progress, pause, resume, cancel) goes in Redux Toolkit once installed.
- [ ] Forms and mutations go through server actions (above). RTK Query is only for calls the browser itself must make once it is installed (e.g. upload queue status). Flag TanStack Query, SWR, Zustand, axios or similar added without a stated reason.
- [ ] Server data is not copied into local/Redux state (Part B §4).
- [ ] Forms use React 19 form actions / `useActionState` / `useFormStatus` where they fit; no manual `isSubmitting` juggling.
- [ ] API errors are parsed as `ProblemDetail`: switch on `code` (stable). Field errors come as `errors[field].code`; show the copy from `messages.ts` for `(field, code)`, never the backend's English `message`, `title` or `detail`.
- [ ] Network errors, timeouts and 5xx map to a client problem (`unavailable` / `unexpected`) with its own copy; the form never crashes or shows a blank state.
- [ ] After a failed action, the form refills non-secret values from the returned state (React resets uncontrolled inputs); the password is never echoed back.

## Auth (client side)

BFF design (`CLAUDE.md › Auth session`): tokens live only in HttpOnly cookies on the Next domain; browser JavaScript never sees them.

- [ ] Tokens never in `localStorage` / `sessionStorage` / a non-HttpOnly cookie / client component state or props. → Critical.
- [ ] Session cookies are written and cleared only through `features/auth/session.ts` (`writeSession` / `clearSession`); no hand-written cookie names or options elsewhere. → Medium.
- [ ] Refresh happens only in `proxy.ts`, before render. Flag refresh-and-retry on 401 inside `api/` or a Server Component (it cannot persist the rotated cookie, and the next request replays a dead token). → High.
- [ ] Code that touches the session never logs tokens, `Set-Cookie` headers or a whole `Response`/`NextResponse`. → Critical.
- [ ] Pages that need a user call `getCurrentUser()` inside `<Suspense>` and handle `null` (redirect to sign-in).
- [ ] Server Actions and Route Handlers re-check auth themselves; never trust a client-passed user id.

## Uploads, OCR & heavy work

- [ ] Uploads go straight to storage with the presigned URL (`PUT`), never through our API (see `architecture-rules.md › 1`).
- [ ] OCR (tesseract.js), AVIF/WebP compression (OffscreenCanvas), EXIF stripping, SHA-256, chunking, ffmpeg.wasm run in a **Web Worker**, never on the main thread. → High.
- [ ] tesseract.js and ffmpeg.wasm loaded via dynamic `import()` **inside the Worker**; never a top-level import in a page or component.
- [ ] Large buffers passed to/from Workers as transferables (`postMessage(msg, [buffer])`).
- [ ] Workers terminated and `URL.createObjectURL` revoked on cleanup/cancel.
- [ ] Hash/size/mime computed on the client are treated as hints; the server verifies.
- [ ] Uploads are cancellable (`AbortController`) and report progress.

## Search & Vietnamese text

- [ ] Search works with and without diacritics and with teencode: normalization/matching belongs in Elasticsearch analyzers, not ad-hoc client string hacks. Client may only trim/limit the query.
- [ ] Use `String.prototype.normalize("NFC")` before hashing or comparing user text.
- [ ] `<html lang="vi">` (or correct per-locale value).

## Rendering & performance

- [ ] Long galleries virtualized with react-window (once installed).
- [ ] Images via `next/image` with `width`/`height` or `fill` + `sizes`; `priority` only on the LCP image.
- [ ] Heavy client libraries loaded with `next/dynamic` / `import()`. No `import * as` from large libs.
- [ ] No barrel `index.ts` files in app code.
- [ ] Keys are stable ids, not array indexes, in lists that can change.

## Styling

- [ ] Tailwind CSS v4 utilities; theme tokens in `@theme` inside `app/globals.css`. No `tailwind.config.js`, no CSS-in-JS (styled-components, emotion), no inline `style` for static styles.
- [ ] Conditional classes are readable (small helper or template literal), no class strings built from unchecked input.

## TypeScript

- [ ] No `any` without a comment explaining why; prefer `unknown` + narrowing for `response.json()`.
- [ ] Props typed with a `type`/`interface` on the parameter; no `React.FC`.
- [ ] Discriminated unions for mutually exclusive props and request states (`idle | uploading | done | error`).
- [ ] Exported functions and hooks have explicit return types when non-trivial.
- [ ] Array index access checked for `undefined` (`noUncheckedIndexedAccess` is not on yet; do not flag its absence, flag the unchecked access).

## Accessibility

- [ ] Interactive elements are `<button>`/`<a>`/`<input>`, not `<div onClick>`.
- [ ] Meme images have meaningful `alt` (title or OCR text excerpt); decorative images `alt=""`.
- [ ] Icon-only buttons have `aria-label`; form inputs have `<label>`; errors linked with `aria-describedby`.
- [ ] Upload progress exposed (`<progress>` or `role="progressbar"` with values).
- [ ] `target="_blank"` links have `rel="noopener noreferrer"`.

## Error handling

- [ ] `error.tsx` / `not-found.tsx` at sensible route levels; `loading.tsx` or `<Suspense>` for slow segments.
- [ ] Every async call handles failure; no unhandled promise in event handlers.

---

# Part B — Anti-patterns

## 1. useEffect misuse

### Derived state in an effect

```tsx
// ❌ extra render, can desync
const [query, setQuery] = useState("");
const [normalized, setNormalized] = useState("");
useEffect(() => setNormalized(query.trim().toLowerCase()), [query]);

// ✅ compute during render (the compiler memoizes if needed)
const normalized = query.trim().toLowerCase();
```

### Event logic in an effect

```tsx
// ❌ fires again on remount/reload
useEffect(() => {
  if (upload.status === "done") toast("Uploaded!");
}, [upload.status]);

// ✅ in the handler / thunk that completes the upload
async function handleComplete() {
  await completeUpload(id);
  toast("Uploaded!");
}
```

### Resetting state on prop change

```tsx
// ❌
useEffect(() => setCaption(""), [memeId]);

// ✅ reset with a key
<MemeEditor key={memeId} memeId={memeId} />
```

### Missing cleanup

```tsx
// ❌ Worker and object URL leak
useEffect(() => {
  const worker = new Worker(new URL("./ocr.worker.ts", import.meta.url));
  setPreview(URL.createObjectURL(file));
}, [file]);

// ✅
useEffect(() => {
  const worker = new Worker(new URL("./ocr.worker.ts", import.meta.url), { type: "module" });
  const url = URL.createObjectURL(file);
  setPreview(url);
  return () => {
    worker.terminate();
    URL.revokeObjectURL(url);
  };
}, [file]);
```

### Fetching in an effect

Prefer a Server Component (with `<Suspense>`) or RTK Query. If an effect must fetch, use `AbortController` and ignore `AbortError`.

## 2. Manual memoization with React Compiler on

```tsx
// ❌ noise: the compiler already memoizes this
const fullName = useMemo(() => `${first} ${last}`, [first, last]);
const onClick = useCallback(() => select(id), [id]);
export default React.memo(MemeCard);

// ✅ plain code
const fullName = `${first} ${last}`;
const onClick = () => select(id);
export default MemeCard;
```

Exception: a documented profiling result, or a library that requires a stable reference identity. Add a comment saying which.

## 3. Breaking the Rules of React (compiler bails out)

```tsx
// ❌ mutates a prop; reads a ref during render
function Gallery({ memes }: { memes: Meme[] }) {
  memes.sort(byDate);
  const width = containerRef.current?.offsetWidth;
}

// ✅
function Gallery({ memes }: { memes: Meme[] }) {
  const sorted = memes.toSorted(byDate);
  // measure in an effect / ResizeObserver, store in state
}
```

Immutable operations: `toSorted`, `toReversed`, `toSpliced`, `with`, spread, `map`/`filter`.

## 4. Copying server data into state

```tsx
// ❌ stale copy
const { data } = useGetMemesQuery(params);
const [memes, setMemes] = useState<Meme[]>([]);
useEffect(() => { if (data) setMemes(data); }, [data]);

// ✅ the query result is the source of truth
const { data: memes = [] } = useGetMemesQuery(params);
```

Same for Redux: do not mirror RTK Query cache into a slice.

## 5. Unnecessary client boundary

```tsx
// ❌ the whole page ships to the client for one input
"use client";
export default function MemePage() { /* data + SearchBox */ }

// ✅ page stays a Server Component; only the box is client
export default async function MemePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <Suspense fallback={<MemeSkeleton />}><MemeDetail id={id} /></Suspense>
      <SearchBox />
    </>
  );
}
```

## 6. Dynamic data outside Suspense / wrong cache

```tsx
// ❌ blocks the whole route; or caches per-user data for everyone
async function MyMemes() {
  "use cache";
  const token = (await cookies()).get("…");
}

// ✅ user data uncached and suspended; public data cached
<Suspense fallback={<GridSkeleton />}><MyMemes /></Suspense>

async function TrendingMemes() {
  "use cache";
  cacheLife("minutes");
  cacheTag("memes:trending");
  return fetchTrending();
}
```

## 7. Heavy work on the main thread

```tsx
// ❌ freezes the UI and bloats the page bundle
import Tesseract from "tesseract.js";
const { data } = await Tesseract.recognize(file, "vie");

// ✅ ocr.worker.ts
self.onmessage = async (e: MessageEvent<{ buffer: ArrayBuffer }>) => {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("vie");
  const { data } = await worker.recognize(new Blob([e.data.buffer]));
  await worker.terminate();
  self.postMessage({ text: data.text });
};
```

## 8. Search input without deferral

```tsx
// ❌ every keystroke re-renders the result list synchronously
<Results query={query} />

// ✅
const deferredQuery = useDeferredValue(query);
const isStale = query !== deferredQuery;
<Results query={deferredQuery} dimmed={isStale} />
```

Tabs/filters: `const [isPending, startTransition] = useTransition();` and wrap the state change.

## 9. Token storage

```ts
// ❌ readable by any XSS
localStorage.setItem("accessToken", token);

// ✅ BFF: the server action writes HttpOnly cookies; api/ reads them with cookies() on the server
writeSession(await cookies(), session);
```

## 10. Error handling against the API

```ts
// ❌ couples UI to human text
if (err.title === "Email already registered") …

// ✅ switch on the stable code from ProblemDetail
type FieldProblem = { code: string; message?: string };
type Problem = { code: string; title: string; detail?: string; errors?: Record<string, FieldProblem> };
if (problem.code === "email_already_registered") …

// ❌ shows the backend's English validator text
<Field error={problem.errors?.email?.message} />

// ✅ map (field, constraint code) to Vietnamese copy
<Field error={fieldErrorMessages(problem.errors).email} />
```

## 11. Component structure

- Component defined inside another component → remounts every render. Define at module level.
- Index as key in reorderable/filterable lists → state corruption. Use `meme.id`.
- Components over ~300 lines or mixing data fetching, upload state and layout → split; extract hooks for logic.

## 12. TypeScript

```ts
// ❌
const data: any = await res.json();

// ✅
const data: unknown = await res.json();
if (!isMemePage(data)) throw new Error("Unexpected response");
```

No `React.FC`; type props on the parameter. Use discriminated unions for request/upload state instead of several booleans.

## 13. Calling the backend from the browser

```tsx
// ❌ builds and type-checks, breaks at runtime: in the browser AUTH_SERVICE_URL is undefined,
//    the call goes to the fallback URL, CORS blocks it (and the backend URL ships in the bundle)
"use client";
import { resendVerificationEmail } from "@/features/auth/api/registration";
<button onClick={() => resendVerificationEmail(email)}>Gửi lại</button>

// ✅ client → server action → api/
"use client";
import { resendVerification } from "@/features/auth/actions/resend-verification";
const [state, action, pending] = useActionState(resendVerification, { status: "idle" });
<form action={action}>…</form>
```

`import "server-only"` at the top of every `api/` file turns the ❌ case into a build error.

---

# Comments

- [ ] Comments follow `CLAUDE.md › Comments`: only *why* / gotcha / contract. A comment that restates the code, narrates steps or is commented-out code is **Low**: delete it.
