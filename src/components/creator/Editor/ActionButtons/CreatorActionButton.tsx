import { Button, ButtonProps, darken, Tooltip, useMediaQuery } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useThemeContext } from "../../../../theme/ThemeContext";

type CreatorActionButtonProps = {
  nametag: string,
  isshortversion?: boolean
} & ButtonProps

export const CreatorActionButton = ({ isshortversion = false, ...props }: CreatorActionButtonProps) => {
  const { theme, isSmallScreen } = useThemeContext()
  const isPhoneScreen = useMediaQuery(theme.breakpoints.down('sm'))

  const { t } = useTranslation('creator')

  return (
    <Tooltip title={isPhoneScreen ? t(`editor.buttons.${props.nametag}`) : ''}>
      <span>
        <Button {...props} variant="outlined"
          size={isPhoneScreen ? "small" : "medium"}
          sx={{
            textTransform: "none",
            margin: isPhoneScreen ? '0 2px' : (isSmallScreen ? '0 4px' : '0 10px'),
            padding: isPhoneScreen ? '3px 6px' : (isSmallScreen ? '4px 10px' : undefined),
            fontSize: isPhoneScreen ? '0.75rem' : (isSmallScreen ? '0.82rem' : undefined),
            minWidth: isPhoneScreen ? 0 : undefined,
            whiteSpace: 'nowrap',
            '& .MuiButton-startIcon': isPhoneScreen ? {
              marginRight: '3px',
              marginLeft: '-1px',
              '& svg': {
                fontSize: '1.1rem',
              }
            } : undefined,
            ...props.sx
          }}>
          {t(`editor.buttons.${props.nametag}${!isshortversion && isPhoneScreen ? 'Short' : ''}`)}
        </Button>
      </span>
    </Tooltip>
  )
}

export const StyledCreatorActionButton = (props: CreatorActionButtonProps) => {
  const { theme, isSmallScreen } = useThemeContext()
  const isPhoneScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const backgroundColor = '#ffb600'

  return <CreatorActionButton
    sx={{
      height: isPhoneScreen ? 30 : (isSmallScreen ? 36 : 45),
      fontSize: isPhoneScreen ? '0.75rem' : (isSmallScreen ? '0.85rem' : 18),
      color: 'white',
      fontWeight: 'bold',
      border: 0,
      backgroundColor: backgroundColor,
      '&:hover': {
        backgroundColor: darken(backgroundColor, 0.2),
        border: 0,
      },
      ...props.sx
    }}
    {...props}>
    {props.children}
  </CreatorActionButton>
}
