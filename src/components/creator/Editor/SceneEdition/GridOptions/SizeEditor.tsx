import { Stack } from "@mui/material"
import { CSSProperties, useContext, useState, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { CreatorContext } from "../../CreatorContext"
import { INITIAL_ROW, EMPTY, relocateActorIfRemoved } from "../mapUtils"
import { IncDecButtons } from "./IncDecButtons"
import { getGridWidthStyle } from "../Grid/SceneGrid"

export type StyleGridProps = {
    setStyleGrid?: (style: CSSProperties) => void
}

export const SizeEditor = ({ setStyleGrid }: StyleGridProps) => {
    const { t } = useTranslation("creator")

    const { currentMap, setCurrentMap } = useContext(CreatorContext)
    const [width, setWidth] = useState('')

    const rows = currentMap.length
    const columns = currentMap[INITIAL_ROW].length

    const addColumn = () => {
        currentMap.forEach((row, i) => currentMap[i] = row.concat(EMPTY))

        setCurrentMap(currentMap)
    }

    const removeColumn = () => {
        currentMap.forEach((row) => {row.pop()})
        relocateActorIfRemoved(currentMap)

        setCurrentMap(currentMap)
    }

    const addRow = () => {
        currentMap.push(currentMap[INITIAL_ROW].slice().fill(EMPTY))

        setCurrentMap(currentMap)
    }

    const removeRow = () => {
        currentMap.pop()
        relocateActorIfRemoved(currentMap)

        setCurrentMap(currentMap)
    }

    const updateStyleGrid = useCallback(() => {
        if (!setStyleGrid) return
        const style = getGridWidthStyle(rows, columns)
        const widthValue = String(style.width ?? '')
        if (width !== widthValue) {
            setWidth(widthValue)
            setStyleGrid(style)
        }
    }, [setStyleGrid, width, columns, rows])

    useEffect(() => {
        updateStyleGrid()
    }, [updateStyleGrid]);

    return (
        <Stack>
            <IncDecButtons add={addRow} remove={removeRow} value={rows} min={1} max={10} label={t("scene.numRows")} testId="row" data-testid="map-row" />
            <IncDecButtons add={addColumn} remove={removeColumn} value={columns} min={1} max={8} label={t("scene.numCols")} testId="col" data-testid="map-col" />
        </Stack>
    )
}
