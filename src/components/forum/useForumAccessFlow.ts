import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { LocalStorage } from "../../localStorage"
import { ForumStatus, PilasBloquesApi } from "../../pbApi"
import { translateForumError } from "./forumErrorTranslator"
import { getWarningMessage, validateForumCode, validateForumEmail } from "./forumFlowHelpers"

export type ForumStep =
  | "LOADING"
  | "ERROR"
  | "NOT_LOGGED_IN"
  | "NEED_EMAIL"
  | "ENTER_CODE"
  | "SECONDARY_NOTICE"

type UseForumAccessFlowParams = {
  open: boolean
  onClose: () => void
}

const RESEND_COOLDOWN_SECONDS = 60

export const useForumAccessFlow = ({ open, onClose }: UseForumAccessFlowParams) => {
  const { t } = useTranslation("forum")
  const currentUser = LocalStorage.getUser()
  const currentUsername = currentUser?.nickName ?? ""

  const [step, setStep] = useState<ForumStep>("LOADING")
  const [email, setEmail] = useState<string>("")
  const [hasRegisteredEmail, setHasRegisteredEmail] = useState<boolean>(false)
  const [code, setCode] = useState<string>("")
  const [codeLength, setCodeLength] = useState<number | undefined>(undefined)
  const [hasMultipleAccounts, setHasMultipleAccounts] = useState<boolean>(false)
  const [primaryUsername, setPrimaryUsername] = useState<string>("")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const [resendCooldown, setResendCooldown] = useState<number>(0)

  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  const isOpenRef = useRef(open)
  isOpenRef.current = open

  const flowRunIdRef = useRef(0)
  const tRef = useRef(t)
  tRef.current = t

  const openForumAndClose = useCallback(() => {
    window.open(PilasBloquesApi.forumURL, "_blank")
    onCloseRef.current()
  }, [])

  const resetState = useCallback(() => {
    flowRunIdRef.current += 1
    setStep("LOADING")
    setEmail("")
    setHasRegisteredEmail(false)
    setCode("")
    setCodeLength(undefined)
    setHasMultipleAccounts(false)
    setPrimaryUsername("")
    setErrorMessage(null)
    setIsSubmitting(false)
    setResendCooldown(0)
  }, [])

  const initForumFlow = useCallback(async () => {
    const runId = ++flowRunIdRef.current
    const isStale = () => !isOpenRef.current || flowRunIdRef.current !== runId

    setErrorMessage(null)
    if (!LocalStorage.getUser()) {
      setStep("NOT_LOGGED_IN")
      return
    }

    setStep("LOADING")
    try {
      const status: ForumStatus = await PilasBloquesApi.getForumStatus()
      if (isStale()) return

      setEmail(status.email ?? "")
      setHasRegisteredEmail(status.hasEmail)
      setHasMultipleAccounts(status.hasMultipleAccounts)

      if (status.canAccessForum) {
        await PilasBloquesApi.getForumSession()
        if (isStale()) return
        openForumAndClose()
        return
      }

      if (
        status.hasMultipleAccounts &&
        !status.isCurrentAccountPrimary &&
        status.primaryAccountUsername
      ) {
        setPrimaryUsername(status.primaryAccountUsername)
        setStep("SECONDARY_NOTICE")
        return
      }

      setStep("NEED_EMAIL")
    } catch {
      if (isStale()) return
      setErrorMessage(tRef.current("serverError"))
      setStep("ERROR")
    }
  }, [openForumAndClose])

  useEffect(() => {
    return () => {
      isOpenRef.current = false
      flowRunIdRef.current += 1
    }
  }, [])

  useEffect(() => {
    if (!open || resendCooldown <= 0) {
      return
    }
    const timer = setTimeout(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearTimeout(timer)
  }, [open, resendCooldown])

  useEffect(() => {
    if (open) {
      void initForumFlow()
    } else {
      resetState()
    }
  }, [open, initForumFlow, resetState])

  const runSubmitting = async (action: (isStale: () => boolean) => Promise<void>) => {
    const runId = flowRunIdRef.current
    const isStale = () => !isOpenRef.current || flowRunIdRef.current !== runId

    setIsSubmitting(true)
    setErrorMessage(null)
    try {
      await action(isStale)
    } catch (err: unknown) {
      if (!isStale()) {
        setErrorMessage(translateForumError(err, tRef.current))
      }
    } finally {
      if (!isStale()) {
        setIsSubmitting(false)
      }
    }
  }

  const handleSendCode = async (targetEmail?: string) => {
    await runSubmitting(async (isStale) => {
      const res = await PilasBloquesApi.sendForumCode(targetEmail)
      if (isStale()) return

      setEmail(res.email)
      setCodeLength(res.codeLength)
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
      setStep("ENTER_CODE")
    })
  }

  const handleSendEmailSubmit = async () => {
    if (!hasRegisteredEmail) {
      const validationErrorKey = validateForumEmail(email)
      if (validationErrorKey) {
        setErrorMessage(t(validationErrorKey))
        return
      }
    }
    await handleSendCode(email.trim() || undefined)
  }

  const handleResendCode = async () => {
    await handleSendCode(email.trim() || undefined)
  }

  const handleVerifyCodeSubmit = async () => {
    const validationErrorKey = validateForumCode(code, codeLength)
    if (validationErrorKey) {
      setErrorMessage(t(validationErrorKey))
      return
    }

    await runSubmitting(async (isStale) => {
      const res = await PilasBloquesApi.verifyForumCode(
        code.trim(),
        email || undefined
      )
      if (isStale()) return

      if (res.canAccessForum) {
        openForumAndClose()
      } else {
        setPrimaryUsername(res.selectedPrimaryUsername || "")
        setStep("SECONDARY_NOTICE")
      }
    })
  }

  const clearError = () => setErrorMessage(null)
  const warningMessage = getWarningMessage(hasMultipleAccounts, currentUsername, t)

  return {
    step,
    email,
    setEmail,
    hasRegisteredEmail,
    code,
    setCode,
    codeLength,
    primaryUsername,
    errorMessage,
    clearError,
    isSubmitting,
    resendCooldown,
    warningMessage,
    initForumFlow,
    handleSendEmailSubmit,
    handleVerifyCodeSubmit,
    handleResendCode
  }
}
