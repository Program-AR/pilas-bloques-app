import React, { FC } from "react"
import { Stack, Typography } from "@mui/material"
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead"
import { useTranslation } from "react-i18next"
import { AccessForm } from "../AccessForm"

type ForumEmailStepProps = {
  email: string
  hasRegisteredEmail: boolean
  loading: boolean
  warningMessage: string
  onEmailChange: (value: string) => void
  onSubmit: () => void
}

export const ForumEmailStep: FC<ForumEmailStepProps> = ({
  email,
  hasRegisteredEmail,
  loading,
  warningMessage,
  onEmailChange,
  onSubmit
}) => {
  const { t } = useTranslation("forum")

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" spacing={1.5} alignItems="center">
        <MarkEmailReadIcon sx={{ fontSize: 32, color: "text.primary" }} />
        <Typography variant="h6" fontWeight="bold" color="text.primary">
          {t(hasRegisteredEmail ? "confirmEmailTitle" : "needEmailTitle")}
        </Typography>
      </Stack>
      <Typography variant="body2" color="text.primary" sx={{ opacity: 0.9 }}>
        {t(hasRegisteredEmail ? "confirmEmailDesc" : "needEmailDesc")}
      </Typography>
      <AccessForm
        step="email"
        email={email}
        emailReadOnly={hasRegisteredEmail}
        loading={loading}
        warningMessage={warningMessage}
        onEmailChange={(e) => onEmailChange(e.target.value)}
        onSubmit={onSubmit}
      />
    </Stack>
  )
}
