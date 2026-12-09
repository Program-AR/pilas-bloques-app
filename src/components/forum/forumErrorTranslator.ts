import { ApiError } from "../../pbApi"

const BACKEND_ERROR_KEY_MAP: Record<string, string> = {
  "Email is required": "errorEmailRequired",
  "Invalid email format": "errorInvalidEmail",
  "Verification code expired or not found": "errorCodeExpired",
  "Too many failed attempts. Please request a new code.": "errorTooManyAttempts",
  "Invalid verification code": "errorInvalidCode"
}

export const translateForumError = (err: unknown, t: (key: string) => string): string => {
  if (err instanceof ApiError) {
    const translationKey = BACKEND_ERROR_KEY_MAP[err.message.trim()]
    if (translationKey) {
      return t(translationKey)
    }
  }
  return t("serverError")
}
