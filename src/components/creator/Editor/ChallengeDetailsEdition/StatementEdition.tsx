import { Box } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GenericModalDialog } from "../../../modalDialog/GenericModalDialog";
import { DetailsEditionButton } from "./DetailsEditionButton";
import { MarkdownEditor } from "../MarkDownEdition/MarkdownEditor";
import { getCreatorChallengeOrDefault, saveCreatorStatement } from "./challengeDetailsStorage";

export const StatementEdition = () => {
    const { t } = useTranslation('creator');

    const currentChallenge = getCreatorChallengeOrDefault();
    const actor = currentChallenge.scene.type;

    const [statement, setStatement] = useState<string>(currentChallenge.statement.description);
    const [clue, setClue] = useState<string | undefined>(currentChallenge.statement.clue);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);

    const handleOpen = () => {
        const fresh = getCreatorChallengeOrDefault();
        setStatement(fresh.statement.description);
        setClue(fresh.statement.clue);
        setDialogOpen(true);
    };

    const handleOnConfirm = () => {
        saveCreatorStatement(statement, clue);
        setDialogOpen(false);
    };

    const handleOnCancel = () => {
        const fresh = getCreatorChallengeOrDefault();
        setStatement(fresh.statement.description);
        setClue(fresh.statement.clue);
        setDialogOpen(false);
    };

    return <>
        <DetailsEditionButton
            imageurl="imagenes/boton_enunciado.png"
            text={t('statement.button')}
            onClick={handleOpen}
            data-testid="statement-button"
        />

        <GenericModalDialog
            isOpen={dialogOpen}
            dialogProps={{ open: dialogOpen, fullWidth: true, maxWidth: "lg" }}
            onConfirm={handleOnConfirm}
            onCancel={handleOnCancel}
            isDraggable
            title={`${t('statement.title')}${t(`selection.cards.${actor}.name`)}`}>
            <Box style={{ justifyContent: 'center' }}>
                <MarkdownEditor
                    statement={statement}
                    clue={clue}
                    setStatement={setStatement}
                    setClue={setClue}
                />
            </Box>
        </GenericModalDialog>
    </>
}
