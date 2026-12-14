import type { AuthProblemKey, ConstraintCode, FieldProblem } from "@/features/auth/types/api";

export const AUTH_PROBLEM_MESSAGES: Record<AuthProblemKey, { title: string; detail: string }> = {
  validation_failed: {
    title: "Thông tin chưa hợp lệ",
    detail: "Kiểm tra lại các ô được đánh dấu đỏ nha.",
  },
  invalid_credentials: {
    title: "Sai email hoặc mật khẩu",
    detail: "Gõ lại cẩn thận, để ý Caps Lock nữa.",
  },
  email_not_verified: {
    title: "Email chưa được xác nhận",
    detail: "Mở link trong hộp thư để kích hoạt tài khoản rồi đăng nhập lại.",
  },
  account_locked: {
    title: "Tài khoản đã bị khoá",
    detail: "Liên hệ quản trị viên nếu bạn nghĩ đây là nhầm lẫn.",
  },
  email_already_registered: {
    title: "Email này đã có tài khoản",
    detail: "Đăng nhập luôn, hoặc dùng một email khác.",
  },
  invalid_verification_token: {
    title: "Link xác nhận hết hạn hoặc đã dùng",
    detail: "Link chỉ dùng được 1 lần trong 24 giờ. Gửi lại link mới bên dưới nha.",
  },
  unavailable: {
    title: "Server đang ngủ trưa",
    detail: "Ko kết nối được tới máy chủ. Thử lại sau xíu nha.",
  },
  unexpected: {
    title: "Có gì đó sai sai",
    detail: "Thử lại lần nữa, vẫn lỗi thì báo bọn mình nha.",
  },
};

const FIELD_MESSAGES: Record<string, Partial<Record<ConstraintCode, string>>> = {
  displayName: {
    NotBlank: "Nhập tên hiển thị đã nha.",
    Size: "Tên hiển thị tối đa 50 ký tự.",
  },
  email: {
    NotBlank: "Nhập email đã nha.",
    Email: "Email ko đúng định dạng.",
    Size: "Email tối đa 254 ký tự.",
  },
  password: {
    NotBlank: "Nhập mật khẩu đã nha.",
    Size: "Mật khẩu cần ít nhất 8 ký tự.",
    MaxBytes: "Mật khẩu dài quá rồi. Chữ có dấu tính 2–3 byte, tối đa 72 byte.",
  },
  token: {
    NotBlank: "Link xác nhận bị thiếu mã.",
  },
};

const FALLBACK_FIELD_MESSAGE = "Giá trị chưa hợp lệ.";

export function fieldErrorMessages<Field extends string>(
  errors: Partial<Record<Field, FieldProblem>> | undefined,
): Partial<Record<Field, string>> {
  const messages: Partial<Record<Field, string>> = {};
  for (const field in errors) {
    const problem = errors[field];
    if (problem) {
      messages[field] = FIELD_MESSAGES[field]?.[problem.code] ?? FALLBACK_FIELD_MESSAGE;
    }
  }
  return messages;
}
