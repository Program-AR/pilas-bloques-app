import { Box } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GenericModalDialog } from "../../../modalDialog/GenericModalDialog";
import { DetailsEditionButton } from "./DetailsEditionButton";
import { TitleInput } from "./TitleInput";
import { getCreatorChallengeOrDefault, saveCreatorTitle } from "./challengeDetailsStorage";

export const TitleEdition = () => {
    const { t } = useTranslation('creator');

    const currentChallenge = getCreatorChallengeOrDefault();
    const actor = currentChallenge.scene.type;

    const [titleInProgress, setTitleInProgress] = useState<string>(currentChallenge.title);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);

    const handleOpen = () => {
        setTitleInProgress(getCreatorChallengeOrDefault().title);
        setDialogOpen(true);
    };

    const handleOnConfirm = () => {
        saveCreatorTitle(titleInProgress);
        setDialogOpen(false);
    };

    const handleOnCancel = () => {
        setTitleInProgress(getCreatorChallengeOrDefault().title);
        setDialogOpen(false);
    };

    return <>
        <DetailsEditionButton
            imageurl="imagenes/boton_titulo.png"
            text={t('title.button')}
            onClick={handleOpen}
            data-testid="title-button"
        />

        <GenericModalDialog
            isOpen={dialogOpen}
            dialogProps={{ open: dialogOpen }}
            onConfirm={handleOnConfirm}
            onCancel={handleOnCancel}
            title={`${t('title.title')}${t(`selection.cards.${actor}.name`)}`}>
            <Box style={{ justifyContent: 'center' }}>
                <TitleInput
                    sx={{ width: "350px", margin: '0 10px' }}
                    variant="standard"
                    label={t('title.input')}
                    value={titleInProgress}
                    autoFocus
                    onChange={setTitleInProgress}
                />
            </Box>
        </GenericModalDialog>
    </>
}
