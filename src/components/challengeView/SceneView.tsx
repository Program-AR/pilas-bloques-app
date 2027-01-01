import { Challenge } from "../../staticData/challenges"
import { PBCard } from "../PBCard"
import { scene } from "./scene"
import { useMediaQuery } from "@mui/material"
import { useThemeContext } from "../../theme/ThemeContext"
import { useState } from "react"
import { PBProgress } from "../PBProgress"
import { adaptURL } from "../../scriptLoader"

type SceneViewProps = {
    descriptor: Challenge["sceneDescriptor"]
    onLoad?: (event: any) => void
}

// It should react and rerender only on changes to the scene descriptor.
export const SceneView = ({ descriptor, onLoad }: SceneViewProps) => {
    const { theme, isSmallScreen } = useThemeContext()
    const isPhoneScreen = useMediaQuery(theme.breakpoints.down('sm'))
    const isDownXl = useMediaQuery(theme.breakpoints.down('xl'))
    const size = isPhoneScreen
        ? { width: "200px", height: "243px" }
        : isSmallScreen
            ? { width: "250px", height: "293px" }
            : isDownXl
                ? { width: "300px", height: "343px" }
                : { width: "420px", height: "480px" }

    const [isLoading, setIsLoading] = useState(true)

    const loadPilasWebScene = async (event: any) => {
        await scene.load(descriptor)
        // Now that both the iframe and the pilasweb scene have been loaded, this component has finished loading.
        setIsLoading(false)
        onLoad && onLoad(event)
    }

    return <PBCard>
        {isLoading ? <PBProgress sx={{ ...size, position: "absolute" }} /> : <></>}
        <iframe
            style={{ border: "inherit", borderRadius: "inherit", ...size }}
            id="sceneIframe"
            data-testid="scene-iframe"
            data-loaded={!isLoading}
            key={descriptor} // rerenders on descriptor changes
            title='iframePilas'
            src={adaptURL(`pilas.html`)}
            onLoad={loadPilasWebScene} />
    </PBCard>
}

