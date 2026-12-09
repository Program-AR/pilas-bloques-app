import React, { FC, ReactNode } from "react"
import { Button, Stack, Typography } from "@mui/material"

export type ForumMessageAction = {
  label: ReactNode
  onClick: () => void
  variant?: "contained" | "outlined"
  testId?: string
}

type ForumMessageStepProps = {
  icon: ReactNode
  title?: ReactNode
  message?: ReactNode
  actions?: ForumMessageAction[]
}

export const ForumMessageStep: FC<ForumMessageStepProps> = ({ icon, title, message, actions = [] }) => (
  <Stack spacing={3} alignItems="center" sx={{ textAlign: "center", py: 2 }}>
    {icon}
    {title && (
      <Typography variant="h6" fontWeight="bold" color="text.primary">
        {title}
      </Typography>
    )}
    {message && (
      <Typography variant="body1" color="text.primary" sx={{ px: 2 }}>
        {message}
      </Typography>
    )}
    {actions.length > 0 && (
      <Stack direction="row" spacing={2} sx={{ pt: 1 }}>
        {actions.map(({ label, onClick, variant = "contained", testId }, index) => (
          <Button
            key={index}
            data-testid={testId}
            variant={variant}
            color={variant === "outlined" ? "primary" : "secondary"}
            onClick={onClick}
            sx={{ px: 4, fontWeight: "bold" }}
          >
            {label}
          </Button>
        ))}
      </Stack>
    )}
  </Stack>
)
