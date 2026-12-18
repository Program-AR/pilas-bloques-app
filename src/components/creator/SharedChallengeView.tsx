import { useLoaderData } from "react-router-dom"
import { ChallengeView } from "../challengeView/ChallengeView"
import { Header } from "../header/Header"
import { IMPORTED_CHALLENGE_PATH } from "../ImportedChallengeView"
import { SerializedChallenge } from "../serializedChallenge"
import { CreatorViewHeader } from "./Editor/CreatorViewMode"

export const SharedChallengeView = () => {
    const challenge = useLoaderData() as SerializedChallenge

    return <>
        <Header CenterComponent={<CreatorViewHeader title={challenge?.title} />} />
        <ChallengeView path={IMPORTED_CHALLENGE_PATH} serializedChallenge={challenge} />
    </>
}

