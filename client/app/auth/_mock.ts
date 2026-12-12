import type { LoginRequest, ProblemDetail, RegisterRequest, RegistrationResponse } from "@/types/auth";

/**
 * Fake API results for the auth screens, shaped like the real auth service responses.
 * Used only by the (preview)/auth-states route; delete with it once the logic lands.
 */

const TYPE = "urn:memedex:problem:";

export const mockSignInDraft = { email: "meobeo.2k3@gmail.com" } satisfies Partial<LoginRequest>;

export const mockSignUpDraft = {
  displayName: "Anh Ba Khía hài vl",
  email: "anh.ba.khia.chuyen.suu.tam.meme.cuc.ky.dai@vidu-email-rat-dai.com",
} satisfies Partial<RegisterRequest>;

export const mockProblems = {
  invalidCredentials: {
    type: `${TYPE}invalid_credentials`,
    title: "Invalid credentials",
    status: 401,
    code: "invalid_credentials",
  },
  emailNotVerified: {
    type: `${TYPE}email_not_verified`,
    title: "Email not verified",
    status: 403,
    code: "email_not_verified",
  },
  accountLocked: {
    type: `${TYPE}account_locked`,
    title: "Account locked",
    status: 403,
    detail: "This account has been locked.",
    code: "account_locked",
  },
  emailAlreadyRegistered: {
    type: `${TYPE}email_already_registered`,
    title: "Email already registered",
    status: 409,
    code: "email_already_registered",
  },
} satisfies Record<string, ProblemDetail>;

export const mockSignInValidation: ProblemDetail<keyof LoginRequest> = {
  type: `${TYPE}validation_failed`,
  title: "Validation failed",
  status: 400,
  code: "validation_failed",
  errors: {
    email: "Email ko đúng định dạng.",
    password: "Nhập mật khẩu đã nha.",
  },
};

export const mockSignUpValidation: ProblemDetail<keyof RegisterRequest> = {
  type: `${TYPE}validation_failed`,
  title: "Validation failed",
  status: 400,
  code: "validation_failed",
  errors: {
    displayName: "Tên hiển thị tối đa 50 ký tự.",
    email: "Email ko đúng định dạng.",
    password: "Mật khẩu cần ít nhất 8 ký tự.",
  },
};

export const mockRegistration: RegistrationResponse = {
  email: "meobeo.2k3@gmail.com",
  status: "PENDING",
};
