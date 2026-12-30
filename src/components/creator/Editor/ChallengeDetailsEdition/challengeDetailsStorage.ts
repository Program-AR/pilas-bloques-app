import { LocalStorage } from "../../../../localStorage";
import { defaultChallenge, SerializedChallenge } from "../../../serializedChallenge";

export const getCreatorChallengeOrDefault = (): SerializedChallenge =>
    LocalStorage.getCreatorChallenge() ?? defaultChallenge("Duba");

export const saveCreatorTitle = (title: string): void => {
    const challenge = LocalStorage.getCreatorChallenge();
    if (!challenge) return;
    challenge.title = title;
    LocalStorage.saveCreatorChallenge(challenge);
};

export const saveCreatorStatement = (description: string, clue?: string): void => {
    const challenge = LocalStorage.getCreatorChallenge();
    if (!challenge) return;
    challenge.statement.description = description;
    challenge.statement.clue = clue;
    LocalStorage.saveCreatorChallenge(challenge);
};
