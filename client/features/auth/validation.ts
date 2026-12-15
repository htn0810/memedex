/** Mirrors the backend's Bean Validation and returns the same validation_failed shape, so messages.ts covers both. */
import {
  AUTH_LIMITS,
  type FieldProblem,
  type ProblemDetail,
  type RegisterRequest,
  SignInRequest
} from "@/features/auth/types/api";

/** Rough shape check only, as lenient as Hibernate Validator's @Email: the backend has the final say. */
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+$/;

const utf8 = new TextEncoder();

export function validateRegister(input: RegisterRequest): ProblemDetail<keyof RegisterRequest> | undefined {
  const errors: Partial<Record<keyof RegisterRequest, FieldProblem>> = {};

  if (!input.displayName.trim()) errors.displayName = { code: "NotBlank" };
  else if (input.displayName.length > AUTH_LIMITS.displayNameMax) errors.displayName = { code: "Size" };

  const emailError = checkEmail(input.email);
  if (emailError) errors.email = emailError;

  if (!input.password.trim()) errors.password = { code: "NotBlank" };
  else if (input.password.length < AUTH_LIMITS.passwordMin) errors.password = { code: "Size" };
  // Vietnamese letters with diacritics take 2–3 bytes, so 72 bytes can be well under 72 characters.
  else if (utf8.encode(input.password).length > AUTH_LIMITS.passwordMaxBytes) errors.password = { code: "MaxBytes" };

  return Object.keys(errors).length > 0 ? validationProblem(errors) : undefined;
}

export function validateSignIn(input: SignInRequest): ProblemDetail<keyof SignInRequest> | undefined {
  const errors: Partial<Record<keyof SignInRequest, FieldProblem>> = {};

  const emailError = checkEmail(input.email);
  if (emailError) errors.email = emailError;

  if (!input.password.trim()) errors.password = { code: "NotBlank" };
  else if (input.password.length < AUTH_LIMITS.passwordMin) errors.password = { code: "Size" };
  // Vietnamese letters with diacritics take 2–3 bytes, so 72 bytes can be well under 72 characters.
  else if (utf8.encode(input.password).length > AUTH_LIMITS.passwordMaxBytes) errors.password = { code: "MaxBytes" };

  return Object.keys(errors).length > 0 ? validationProblem(errors) : undefined;
}

export function validateEmail(email: string): ProblemDetail<"email"> | undefined {
  const error = checkEmail(email);
  return error ? validationProblem({ email: error }) : undefined;
}

function checkEmail(email: string): FieldProblem | undefined {
  if (!email) return { code: "NotBlank" };
  if (email.length > AUTH_LIMITS.emailMax) return { code: "Size" };
  if (!EMAIL_SHAPE.test(email)) return { code: "Email" };
  return undefined;
}

function validationProblem<Field extends string>(errors: Partial<Record<Field, FieldProblem>>): ProblemDetail<Field> {
  return {
    type: "urn:memedex:problem:validation_failed",
    title: "Validation failed",
    status: 400,
    code: "validation_failed",
    errors,
  };
}
