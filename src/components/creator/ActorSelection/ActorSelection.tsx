import { Stack } from "@mui/material"
import { Header, HeaderText } from "../../header/Header"
import { useTranslation } from "react-i18next"
import styles from "./selection.module.css"
import { Actors } from "./Actors"
import { useThemeContext } from "../../../theme/ThemeContext"
import { ChallengeInProgressDialog } from "./InProgressDialog"

export const ActorSelection = () => {
	const { t } = useTranslation("creator")
    const { theme, isSmallScreen } = useThemeContext()

	return (
        <Stack alignItems="center" height="inherit" sx={{backgroundColor: theme.palette.background.paper}}>
            <Header CenterComponent={
                <HeaderText text={t("selection.title")}/>}/>
            <ChallengeInProgressDialog />
            <Stack className={styles['selection']}
                   style={isSmallScreen ? {} : {height: "100%"}}>
            <Actors/>
            </Stack>
        </Stack>
)};

