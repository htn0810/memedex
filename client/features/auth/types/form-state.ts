import type {AuthProblem, LoginRequest, RegisterRequest} from "@/features/auth/types/api";

export type SignUpValues = Pick<RegisterRequest, "displayName" | "email">;

export type SignUpState =
  | { status: "idle" }
  /** `values` refill the form: React resets uncontrolled inputs after an action. Never includes the password. */
  | { status: "error"; problem: AuthProblem<keyof RegisterRequest>; values: SignUpValues }
  | { status: "registered"; email: string };

export type ResendState =
  | { status: "idle" }
  | { status: "sent"; sentAt: number }
  | { status: "error"; problem: AuthProblem<"email"> };

export type VerifyEmailState = { status: "idle" } | { status: "error"; problem: AuthProblem };

export type SignInState =
    | { status: "idle" }
    | { status: "error"; problem: AuthProblem<keyof LoginRequest>; email: string };