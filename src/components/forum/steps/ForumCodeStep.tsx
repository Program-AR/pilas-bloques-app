import React, { FC } from "react"
import { Button, Stack, Typography } from "@mui/material"
import { useTranslation } from "react-i18next"
import { AccessForm } from "../AccessForm"

type ForumCodeStepProps = {
  email: string
  code: string
  codeLength?: number
  loading: boolean
  resendCooldown: number
  warningMessage: string
  onCodeChange: (value: string) => void
  onSubmit: () => void
  onResend: () => void
}

export const ForumCodeStep: FC<ForumCodeStepProps> = ({
  email,
  code,
  codeLength,
  loading,
  resendCooldown,
  warningMessage,
  onCodeChange,
  onSubmit,
  onResend
}) => {
  const { t } = useTranslation("forum")

  return (
    <Stack spacing={2.5}>
      <Typography variant="h6" fontWeight="bold" color="text.primary">
        {t("enterCodeTitle")}
      </Typography>
      <Typography variant="body2" color="text.primary" sx={{ opacity: 0.9 }}>
        {t("enterCodeDesc", { email })}
      </Typography>
      <AccessForm
        step="code"
        code={code}
        codeLength={codeLength}
        loading={loading}
        warningMessage={warningMessage}
        onCodeChange={(e) => onCodeChange(e.target.value)}
        onSubmit={onSubmit}
      />
      <Button
        variant="text"
        color="secondary"
        disabled={resendCooldown > 0 || loading}
        onClick={onResend}
        sx={{ fontWeight: "bold", "&:hover": { textDecoration: "underline" } }}
      >
        {resendCooldown > 0 ? t("resendCodeIn", { seconds: resendCooldown }) : t("resendCode")}
      </Button>
    </Stack>
  )
}
