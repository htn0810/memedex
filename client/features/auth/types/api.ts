export type RegisterRequest = {
  email: string;
  password: string;
  displayName: string;
};

export type UserStatus = "PENDING" | "ACTIVE" | "LOCKED";

export type RegistrationResponse = {
  email: string;
  status: UserStatus;
};

export type LoginRequest = Omit<RegisterRequest, "displayName">;

export type SignInResponse = {
  accessToken: string,
  tokenType: string,
  expiresIn: number
}

export type CurrentUser = {
  userId: string;
  email: string;
  displayName: string;
  status: UserStatus;
};

export const AUTH_PROBLEM_CODES = [
  "validation_failed",
  "invalid_credentials",
  "email_not_verified",
  "account_locked",
  "email_already_registered",
  "invalid_verification_token",
] as const;

export type AuthProblemCode = (typeof AUTH_PROBLEM_CODES)[number];

export type ConstraintCode = "NotBlank" | "Email" | "Size" | "MaxBytes" | (string & {});

/** `message` is the backend's English text: never shown, map `code` instead. */
export type FieldProblem = {
  code: ConstraintCode;
  message?: string;
};

/** RFC 7807 body from GlobalExceptionHandler. Switch on `code`, never on `title`/`detail`. */
export type ProblemDetail<Field extends string = string> = {
  type: string;
  title: string;
  status: number;
  detail?: string;
  code: AuthProblemCode;
  errors?: Partial<Record<Field, FieldProblem>>;
};

/**
 * Failures that never come from the auth service as a ProblemDetail:
 * `unavailable` = network error, timeout or 5xx; `unexpected` = any other response we can't read.
 */
export type ClientProblem = { code: "unavailable" | "unexpected" };

export type AuthProblem<Field extends string = string> = ProblemDetail<Field> | ClientProblem;

export type AuthProblemKey = AuthProblem["code"];

export const AUTH_LIMITS = {
  emailMax: 254,
  passwordMin: 8,
  /** BCrypt reads 72 bytes; backend enforces bytes, the input can only cap characters. */
  passwordMaxBytes: 72,
  displayNameMax: 50,
} as const;
