import { useContext, useState, useRef, useEffect } from 'react';
import { Stack, Button, Typography, Box, Paper, Popper, ClickAwayListener } from "@mui/material";
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { useTranslation } from "react-i18next";
import { LocalStorage } from '../../../../localStorage';
import { SerializedChallenge, sceneObjectByType } from '../../../serializedChallenge';
import { CreatorContext } from '../CreatorContext';
import { PBCard } from '../../../PBCard';
import { useThemeContext } from '../../../../theme/ThemeContext';

type ToolProps = {
    id: string
    testId?: string
    image?: string
    horizontal: boolean
    isSelected: boolean
    onSelect: (id: string) => void
}

const Tool = ({ id, testId, image, horizontal, isSelected, onSelect }: ToolProps) => {
    const { theme } = useThemeContext()

    return (
        <Button
            variant='outlined'
            id={id}
            data-testid={testId ?? id}
            onClick={() => onSelect(id)}
            style={{
                backgroundImage: `url("${image}")`,
                backgroundSize: "contain",
                backgroundRepeat: "no-repeat",
                backgroundPositionX: "center",
                backgroundPositionY: "center",
                boxShadow: `0 0px calc(10px * ${Number(isSelected)})`,
                height: horizontal ? '56px' : '40px',
                minWidth: horizontal ? '56px' : undefined,
                width: horizontal ? '56px' : undefined,
                borderRadius: horizontal ? '12px' : undefined,
                marginTop: horizontal ? 0 : theme.spacing(0.5),
                borderColor: isSelected ? theme.palette.primary.main : undefined,
                borderWidth: isSelected ? 2 : undefined,
            }}
        />
    )
}

type ToolGroupProps = {
    children: React.ReactNode
    type: string
    name?: string
    horizontal: boolean
}

const ToolGroup = ({ children, type, name, horizontal }: ToolGroupProps) => {
    const { theme } = useThemeContext()
    const { t } = useTranslation('creator')

    return (
        <Stack
            alignItems="center"
            sx={{
                marginY: horizontal ? 0 : theme.spacing(0.5),
                marginX: horizontal ? theme.spacing(0.75) : 0,
                flexShrink: 0,
            }}
        >
            {children}
            <Typography
                sx={{
                    textAlign: 'center',
                    lineHeight: "1",
                    marginTop: theme.spacing(0.5),
                    fontSize: horizontal ? '0.6rem' : undefined,
                    textTransform: 'uppercase',
                    letterSpacing: horizontal ? '0.03em' : undefined,
                }}
                variant="subtitle2"
            >
                {t(`tools.${type}`)}{name}
            </Typography>
        </Stack>
    )
}

type PutObjectToolProps = {
    validCells: string[]
    imagePathScene: string
    horizontal: boolean
    selectedTool: string
    onSelectTool: (id: string) => void
}

const PutObjectTool = ({
    validCells,
    imagePathScene,
    horizontal,
    selectedTool,
    onSelectTool,
}: PutObjectToolProps) => {
    const { theme } = useThemeContext()
    const [menuOpen, setMenuOpen] = useState(false)
    const [lastSelectedObject, setLastSelectedObject] = useState<string>(() =>
        validCells.includes(selectedTool) ? selectedTool : validCells[0]
    )
    const anchorRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        if (validCells.includes(selectedTool)) {
            setLastSelectedObject(selectedTool)
        } else if (!validCells.includes(lastSelectedObject)) {
            setLastSelectedObject(validCells[0])
        }
    }, [selectedTool, validCells, lastSelectedObject])

    // Desktop: render all valid cells vertically inside PBCard
    if (!horizontal) {
        return (
            <ToolGroup type='putObject' horizontal={false}>
                {validCells.map((object) => (
                    <Tool
                        id={object}
                        key={object}
                        image={`${imagePathScene}/${object}.png`}
                        horizontal={false}
                        isSelected={object === selectedTool}
                        onSelect={onSelectTool}
                    />
                ))}
            </ToolGroup>
        )
    }

    // Horizontal mobile/tablet with single object available -> render standard tool button
    if (validCells.length <= 1) {
        const singleObject = validCells[0]
        return (
            <ToolGroup type='putObject' horizontal>
                <Tool
                    id={singleObject}
                    image={`${imagePathScene}/${singleObject}.png`}
                    horizontal
                    isSelected={singleObject === selectedTool}
                    onSelect={onSelectTool}
                />
            </ToolGroup>
        )
    }

    // Horizontal mobile/tablet with multiple objects -> main button + upward submenu Popper
    const rememberedObject = validCells.includes(lastSelectedObject) ? lastSelectedObject : validCells[0]
    const activeObject = validCells.includes(selectedTool) ? selectedTool : rememberedObject
    const isSelected = validCells.includes(selectedTool)

    const handleToggle = () => {
        if (!isSelected) {
            onSelectTool(activeObject)
            setMenuOpen(true)
        } else {
            setMenuOpen((prev) => !prev)
        }
    }

    return (
        <ClickAwayListener onClickAway={() => setMenuOpen(false)}>
            <Box ref={anchorRef} sx={{ position: 'relative' }}>
                <ToolGroup type='putObject' horizontal>
                    <Box sx={{ position: 'relative' }}>
                        <Button
                            variant='outlined'
                            id="putObject-tool-main"
                            data-testid="putObject-tool-main"
                            aria-haspopup="true"
                            aria-expanded={menuOpen}
                            onClick={handleToggle}
                            style={{
                                backgroundImage: `url("${imagePathScene}/${activeObject}.png")`,
                                backgroundSize: "contain",
                                backgroundRepeat: "no-repeat",
                                backgroundPositionX: "center",
                                backgroundPositionY: "center",
                                boxShadow: `0 0px calc(10px * ${Number(isSelected)})`,
                                height: '56px',
                                minWidth: '56px',
                                width: '56px',
                                borderRadius: '12px',
                                marginTop: 0,
                                borderColor: isSelected ? theme.palette.primary.main : undefined,
                                borderWidth: isSelected ? 2 : undefined,
                            }}
                        />
                        <ArrowDropUpIcon
                            fontSize="small"
                            sx={{
                                position: 'absolute',
                                top: -2,
                                right: -2,
                                fontSize: 16,
                                pointerEvents: 'none',
                                color: theme.palette.text.primary,
                                backgroundColor: theme.palette.background.paper,
                                borderRadius: '50%',
                            }}
                        />
                    </Box>
                </ToolGroup>

                <Popper
                    open={menuOpen}
                    anchorEl={anchorRef.current}
                    placement="top"
                    modifiers={[{ name: 'offset', options: { offset: [0, 8] } }]}
                    sx={{ zIndex: 1200 }}
                >
                    <Paper
                        elevation={6}
                        sx={{
                            p: 0.75,
                            display: 'flex',
                            flexDirection: 'row',
                            gap: 0.75,
                            borderRadius: '12px',
                            backgroundColor: theme.palette.background.paper,
                            border: `1px solid ${theme.palette.divider}`,
                            boxShadow: theme.shadows[6],
                        }}
                    >
                        {validCells.map((object) => {
                            const isObjSelected = object === selectedTool
                            return (
                                <Button
                                    key={object}
                                    id={object}
                                    data-testid={`object-tool-${object}`}
                                    onClick={() => {
                                        setLastSelectedObject(object)
                                        onSelectTool(object)
                                        setMenuOpen(false)
                                    }}
                                    variant="outlined"
                                    style={{
                                        backgroundImage: `url("${imagePathScene}/${object}.png")`,
                                        backgroundSize: "contain",
                                        backgroundRepeat: "no-repeat",
                                        backgroundPositionX: "center",
                                        backgroundPositionY: "center",
                                        height: '48px',
                                        width: '48px',
                                        minWidth: '48px',
                                        borderRadius: '8px',
                                        boxShadow: isObjSelected ? `0 0 8px ${theme.palette.primary.main}` : undefined,
                                        borderColor: isObjSelected ? theme.palette.primary.main : theme.palette.divider,
                                        borderWidth: isObjSelected ? 2 : 1,
                                    }}
                                />
                            )
                        })}
                    </Paper>
                </Popper>
            </Box>
        </ClickAwayListener>
    )
}

export type SceneToolsProps = {
    /** When true, renders a horizontal scrollable toolbar for mobile & tablet */
    horizontal?: boolean
}

export const SceneTools = ({ horizontal = false }: SceneToolsProps) => {
    const { theme } = useThemeContext()
    const { t } = useTranslation('creator')
    const { selectedTool, setSelectedTool } = useContext(CreatorContext)

    const challenge: SerializedChallenge | null = LocalStorage.getCreatorChallenge()
    const sceneType = challenge?.scene.type ?? 'Duba'
    const validCells = sceneObjectByType(sceneType).validCells

    const imagePath = 'imagenes/sceneImages'
    const imagePathScene = `${imagePath}/${sceneType}`

    const tools = (
        <>
            <ToolGroup type='putActor' name={t(`selection.cards.${sceneType}.name`)!} horizontal={horizontal}>
                <Tool
                    id="A"
                    image={`${imagePathScene}/tool.png`}
                    horizontal={horizontal}
                    isSelected={selectedTool === "A"}
                    onSelect={setSelectedTool}
                />
            </ToolGroup>
            <ToolGroup type='putObstacle' horizontal={horizontal}>
                <Tool
                    id="O"
                    image={`${imagePathScene}/O.png`}
                    horizontal={horizontal}
                    isSelected={selectedTool === "O"}
                    onSelect={setSelectedTool}
                />
            </ToolGroup>
            <PutObjectTool
                validCells={validCells}
                imagePathScene={imagePathScene}
                horizontal={horizontal}
                selectedTool={selectedTool}
                onSelectTool={setSelectedTool}
            />
            <ToolGroup type='delete' horizontal={horizontal}>
                <Tool
                    id="-"
                    image={`${imagePath}/eraser.png`}
                    horizontal={horizontal}
                    isSelected={selectedTool === "-"}
                    onSelect={setSelectedTool}
                />
            </ToolGroup>
        </>
    )

    if (horizontal) {
        return (
            <Stack
                direction="row"
                alignItems="flex-end"
                sx={{
                    justifyContent: { xs: 'flex-start', sm: 'center' },
                    overflowX: 'auto',
                    overflowY: 'hidden',
                    padding: theme.spacing(1, 1.5),
                    WebkitOverflowScrolling: 'touch',
                    '&::-webkit-scrollbar': { display: 'none' },
                    scrollbarWidth: 'none',
                    backgroundColor: theme.palette.background.paper,
                    borderTop: `1px solid ${theme.palette.divider}`,
                    width: '100%',
                }}
            >
                {tools}
            </Stack>
        )
    }

    return (
        <PBCard>
            <Stack alignItems="center" justifyContent="flex-start" style={{ padding: theme.spacing(1), height: "100%" }}>
                {tools}
            </Stack>
        </PBCard>
    )
}
