export const validateForumEmail = (rawEmail: string): string | null => {
  const trimmed = rawEmail.trim()
  if (!trimmed) return "errorEmailRequired"
  if (!trimmed.includes("@")) return "errorInvalidEmail"
  return null
}

export const validateForumCode = (rawCode: string, codeLength?: number): string | null => {
  const trimmed = rawCode.trim()
  if (!trimmed) return "errorInvalidCode"
  if (codeLength && trimmed.length < codeLength) return "errorInvalidCode"
  return null
}

export const getWarningMessage = (
  hasMultipleAccounts: boolean,
  username: string,
  t: (key: string, options?: Record<string, string>) => string
): string => {
  const baseKey = hasMultipleAccounts ? "multipleAccountsWarning" : "primaryAccountWarning"
  return username ? t(baseKey, { username }) : t(`${baseKey}Generic`)
}
