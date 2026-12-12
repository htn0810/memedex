import type { AuthProblemCode } from "@/types/auth";

/** UI copy per backend problem `code`. The API's English title/detail are never shown directly. */
export const AUTH_PROBLEM_MESSAGES: Record<AuthProblemCode, { title: string; detail: string }> = {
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
};
