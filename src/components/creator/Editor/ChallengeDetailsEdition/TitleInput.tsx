import { TextField, TextFieldProps } from "@mui/material";

export const TITLE_MAX_LENGTH = 38;

type TitleInputProps = {
    value: string;
    onChange: (newTitle: string) => void;
    variant?: TextFieldProps["variant"];
    size?: TextFieldProps["size"];
    fullWidth?: boolean;
    autoFocus?: boolean;
    label?: TextFieldProps["label"];
    sx?: TextFieldProps["sx"];
};

/**
 * Shared title input for challenge editing (used in both desktop modal and mobile drawer).
 */
export const TitleInput = ({
    value,
    onChange,
    variant = "outlined",
    size,
    fullWidth = false,
    autoFocus = false,
    label,
    sx,
}: TitleInputProps) => (
    <TextField
        fullWidth={fullWidth}
        variant={variant}
        size={size}
        label={label}
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        inputProps={{ maxLength: TITLE_MAX_LENGTH }}
        sx={sx}
    />
);

