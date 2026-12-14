import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  mockProblems,
  mockRegistration,
  mockSignInDraft,
  mockSignInValidation,
  mockSignUpDraft,
  mockSignUpValidation,
} from "@/features/auth/mocks";
import { CheckEmailCard } from "@/features/auth/components/sign-up/CheckEmailCard";
import { SignInForm } from "@/features/auth/components/sign-in/SignInForm";
import { SignUpForm } from "@/features/auth/components/sign-up/SignUpForm";

export const metadata: Metadata = { title: "Preview · Auth states", robots: { index: false } };

export default function AuthStatesPreview() {
  return (
    <main className="mx-auto w-full max-w-[1320px] px-4 py-10">
      <header className="mb-10 text-center">
        <h1 className="wordmark font-display text-4xl font-bold uppercase tracking-[0.08em]">Auth states</h1>
        <p className="mt-2 font-text text-sm text-ink-muted">Preview tĩnh, dữ liệu giả từ features/auth/mocks.ts</p>
      </header>

      <Group title="Đăng nhập">
        <State caption="Đang gửi">
          <SignInForm defaultEmail={mockSignInDraft.email} pending idPrefix="p1" />
        </State>
        <State caption="Lỗi validation (400)">
          <SignInForm defaultEmail="meobeo@" problem={mockSignInValidation} idPrefix="p2" />
        </State>
        <State caption="Sai thông tin (401 invalid_credentials)">
          <SignInForm defaultEmail={mockSignInDraft.email} problem={mockProblems.invalidCredentials} idPrefix="p3" />
        </State>
        <State caption="Chưa xác nhận email (403 email_not_verified)">
          <SignInForm defaultEmail={mockSignInDraft.email} problem={mockProblems.emailNotVerified} idPrefix="p4" />
        </State>
        <State caption="Tài khoản bị khoá (403 account_locked)">
          <SignInForm defaultEmail={mockSignInDraft.email} problem={mockProblems.accountLocked} idPrefix="p5" />
        </State>
        <State caption="Vừa kích hoạt email (?verified=1)">
          <SignInForm notice="verified" idPrefix="p9" />
        </State>
        <State caption="Server ko phản hồi (unavailable)">
          <SignInForm defaultEmail={mockSignInDraft.email} problem={{ code: "unavailable" }} idPrefix="p10" />
        </State>
      </Group>

      <Group title="Đăng ký">
        <State caption="Đang gửi">
          <SignUpForm defaultValues={mockSignUpDraft} pending idPrefix="p6" />
        </State>
        <State caption="Lỗi validation (400)">
          <SignUpForm defaultValues={mockSignUpDraft} problem={mockSignUpValidation} idPrefix="p7" />
        </State>
        <State caption="Email đã tồn tại (409 email_already_registered)">
          <SignUpForm defaultValues={mockSignUpDraft} problem={mockProblems.emailAlreadyRegistered} idPrefix="p8" />
        </State>
        <State caption="Đăng ký xong (202, status PENDING)">
          <CheckEmailCard email={mockRegistration.email} />
        </State>
        <State caption="Đã gửi lại email xác nhận">
          <CheckEmailCard email={mockSignUpDraft.email} resent />
        </State>
      </Group>
    </main>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-14">
      <h2 className="mb-5 border-b border-line pb-2 font-display text-lg font-bold">{title}</h2>
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">{children}</div>
    </section>
  );
}

function State({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="flex flex-col items-center gap-3">
      <figcaption className="self-start rounded-sm bg-surface-2 px-2 py-1 font-mono text-[0.75rem] text-ink-soft">
        {caption}
      </figcaption>
      {children}
    </figure>
  );
}
