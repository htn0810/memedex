/**
 * Shapes of the auth service API (auth/ → dto/request, dto/response, exception codes).
 * Shared by the auth UI and its mocks; the logic task reuses them for the real calls.
 */

/** POST /auth/login */
export type LoginRequest = {
  email: string;
  password: string;
};

/** POST /auth/register */
export type RegisterRequest = {
  email: string;
  password: string;
  displayName: string;
};

export type UserStatus = "PENDING" | "ACTIVE" | "LOCKED";

/** 201 from POST /auth/register */
export type RegistrationResponse = {
  email: string;
  status: UserStatus;
};

/** Stable `code` values the auth service returns in its ProblemDetail bodies. */
export type AuthProblemCode =
  | "validation_failed"
  | "invalid_credentials"
  | "email_not_verified"
  | "account_locked"
  | "email_already_registered";

/** RFC 7807 body from GlobalExceptionHandler. Switch on `code`, never on `title`/`detail`. */
export type ProblemDetail<Field extends string = string> = {
  type: string;
  title: string;
  status: number;
  detail?: string;
  code: AuthProblemCode;
  /** Only for `validation_failed`: field name → first message. */
  errors?: Partial<Record<Field, string>>;
};

/** Field limits mirrored from the backend's Bean Validation annotations. */
export const AUTH_LIMITS = {
  emailMax: 254,
  passwordMin: 8,
  /** BCrypt reads 72 bytes; backend enforces bytes, the input can only cap characters. */
  passwordMaxBytes: 72,
  displayNameMax: 50,
} as const;
