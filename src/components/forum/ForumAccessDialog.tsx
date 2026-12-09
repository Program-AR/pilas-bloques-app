import React, { FC } from "react"
import { Alert, CircularProgress, Dialog, DialogContent, DialogTitle, IconButton, Typography } from "@mui/material"
import CloseIcon from "@mui/icons-material/Close"
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline"
import LockIcon from "@mui/icons-material/Lock"
import PeopleIcon from "@mui/icons-material/People"
import { useTranslation } from "react-i18next"
import { useForumAccessFlow } from "./useForumAccessFlow"
import { ForumMessageStep } from "./steps/ForumMessageStep"
import { ForumEmailStep } from "./steps/ForumEmailStep"
import { ForumCodeStep } from "./steps/ForumCodeStep"

const iconSx = { fontSize: 56, color: "text.primary" }

export type ForumAccessDialogProps = {
  open: boolean
  onClose: () => void
  onOpenLogin?: () => void
}

export const ForumAccessDialog: FC<ForumAccessDialogProps> = ({ open, onClose, onOpenLogin }) => {
  const { t } = useTranslation("forum")
  const {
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
  } = useForumAccessFlow({ open, onClose })

  const handleLogin = () => {
    onClose()
    onOpenLogin?.()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: 520,
          maxWidth: "95vw",
          borderRadius: 4,
          backgroundColor: "background.paper",
          color: "text.primary",
          border: 1,
          borderColor: "divider"
        }
      }}
    >
      <DialogTitle
        sx={{
          backgroundColor: "text.secondary",
          color: "text.primary",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 3,
          py: 1.75,
          borderBottom: 1,
          borderColor: "divider"
        }}
      >
        <Typography component="span" variant="h6" fontWeight="bold" color="text.primary">
          {t("communityTitle")}
        </Typography>
        <IconButton onClick={onClose} sx={{ color: "text.primary" }} aria-label="close">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 3.5, color: "text.primary" }}>
        {errorMessage && step !== "ERROR" && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={clearError}>
            {errorMessage}
          </Alert>
        )}

        {step === "LOADING" && (
          <ForumMessageStep icon={<CircularProgress color="secondary" />} message={t("loading")} />
        )}
        {step === "ERROR" && (
          <ForumMessageStep
            icon={<ErrorOutlineIcon sx={{ fontSize: 56 }} color="error" />}
            message={errorMessage || t("serverError")}
            actions={[
              { label: t("cancel"), variant: "outlined", onClick: onClose },
              { label: t("retry"), onClick: initForumFlow, testId: "retryButton" }
            ]}
          />
        )}
        {step === "NOT_LOGGED_IN" && (
          <ForumMessageStep
            icon={<LockIcon sx={iconSx} />}
            message={t("notLoggedInDesc")}
            actions={[{ label: t("loginToContinue"), onClick: handleLogin }]}
          />
        )}
        {step === "NEED_EMAIL" && (
          <ForumEmailStep
            email={email}
            hasRegisteredEmail={hasRegisteredEmail}
            loading={isSubmitting}
            warningMessage={warningMessage}
            onEmailChange={setEmail}
            onSubmit={handleSendEmailSubmit}
          />
        )}
        {step === "ENTER_CODE" && (
          <ForumCodeStep
            email={email}
            code={code}
            codeLength={codeLength}
            loading={isSubmitting}
            resendCooldown={resendCooldown}
            warningMessage={warningMessage}
            onCodeChange={setCode}
            onSubmit={handleVerifyCodeSubmit}
            onResend={handleResendCode}
          />
        )}
        {step === "SECONDARY_NOTICE" && (
          <ForumMessageStep
            icon={<PeopleIcon sx={iconSx} />}
            title={t("secondaryAccountNotice")}
            message={t("secondaryAccountDesc", { primaryUsername })}
            actions={[{ label: "OK", onClick: onClose }]}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
