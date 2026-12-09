import React from "react";
import { Alert, Button, CircularProgress, Stack, TextField } from "@mui/material";
import { alpha } from "@mui/material/styles";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useTranslation } from "react-i18next";
import { useThemeContext } from "../../theme/ThemeContext";
import { validateForumCode } from "./forumFlowHelpers";

type AccessFormProps = {
  step: "email" | "code";
  email?: string;
  emailReadOnly?: boolean;
  code?: string;
  codeLength?: number;
  loading: boolean;
  warningMessage?: string;
  onEmailChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCodeChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: () => void;
};

export const AccessForm: React.FC<AccessFormProps> = ({
  step,
  email,
  emailReadOnly = false,
  code,
  codeLength,
  loading,
  warningMessage,
  onEmailChange,
  onCodeChange,
  onSubmit,
}) => {
  const { t } = useTranslation("forum");
  const { darkModeEnabled } = useThemeContext();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <Stack spacing={2.5}>
        {warningMessage && (
          <Alert
            severity="warning"
            icon={<InfoOutlinedIcon fontSize="small" color="secondary" />}
            sx={(muiTheme) => ({
              backgroundColor: alpha(muiTheme.palette.secondary.main, darkModeEnabled ? 0.08 : 0.12),
              border: `1px solid ${alpha(muiTheme.palette.secondary.main, darkModeEnabled ? 0.3 : 0.45)}`,
              borderRadius: 2,
              color: muiTheme.palette.text.primary,
            })}
          >
            {warningMessage}
          </Alert>
        )}

        {step === "email" && (
          <TextField
            data-testid="forumEmailInput"
            label={t("enterEmail")}
            type="email"
            color="secondary"
            required
            fullWidth
            value={email ?? ""}
            onChange={onEmailChange}
            disabled={loading || emailReadOnly}
            autoFocus={!emailReadOnly}
          />
        )}

        {step === "code" && (
          <TextField
            data-testid="forumCodeInput"
            label={t("codeLabel")}
            color="secondary"
            required
            fullWidth
            value={code ?? ""}
            onChange={onCodeChange}
            disabled={loading}
            autoFocus
            inputProps={{
              maxLength: codeLength,
              style: {
                fontSize: 24,
                letterSpacing: 8,
                textAlign: "center",
              },
            }}
          />
        )}

        <Button
          type="submit"
          data-testid={step === "email" ? "sendCodeButton" : "verifyCodeButton"}
          variant="contained"
          color="secondary"
          disabled={loading || (step === "code" && validateForumCode(code ?? "", codeLength) !== null)}
          sx={{ py: 1.2, fontWeight: "bold" }}
        >
          {loading ? (
            <CircularProgress size={24} color="secondary" />
          ) : step === "email" ? (
            t("sendCode")
          ) : (
            t("verifyCode")
          )}
        </Button>
      </Stack>
    </form>
  );
};
