import {
    Box,
    Drawer,
    IconButton,
    Stack,
    Tab,
    Tabs,
    Typography,
} from "@mui/material";
import { KeyboardArrowLeft, KeyboardArrowRight, Close, ArrowBack } from "@mui/icons-material";
import ExtensionIcon from '@mui/icons-material/Extension';
import { Suspense, useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { CreatorContext } from "./CreatorContext";
import { useThemeContext } from "../../../theme/ThemeContext";
import { PBProgress } from "../../PBProgress";
import { SizeEditor } from "./SceneEdition/GridOptions/SizeEditor";
import { ScenarioEditionButtons } from "./SceneEdition/GridOptions/ScenarioEditionButtons";
import { SceneGrid } from "./SceneEdition/Grid/SceneGrid";
import { ToolboxContent, useToolboxEdition } from "./ChallengeDetailsEdition/ToolBoxEditor/ToolBoxEditor";
import { IconButtonTooltip } from "./SceneEdition/IconButtonTooltip";
import { MarkdownEditor } from "./MarkDownEdition/MarkdownEditor";
import { TitleInput } from "./ChallengeDetailsEdition/TitleInput";
import {
    getCreatorChallengeOrDefault,
    saveCreatorStatement,
    saveCreatorTitle,
} from "./ChallengeDetailsEdition/challengeDetailsStorage";

type ConfigDrawerProps = {
    open: boolean
    onClose: () => void
}

type TabPanelProps = {
    children: React.ReactNode
    value: number
    index: number
}

const TabPanel = ({ children, value, index }: TabPanelProps) =>
    <Box
        role="tabpanel"
        hidden={value !== index}
        id={`config-tabpanel-${index}`}
        aria-labelledby={`config-tab-${index}`}
        sx={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            p: 2,
            display: value === index ? 'block' : 'none',
        }}
    >
        {value === index && (
            <Suspense fallback={<PBProgress />}>
                {children}
            </Suspense>
        )}
    </Box>

type SectionHeaderProps = {
    icon: React.ReactNode
    title: string
    subtitle: string
}

const SectionHeader = ({ icon, title, subtitle }: SectionHeaderProps) =>
    <Stack spacing={0.5} mb={2}>
        <Stack direction="row" alignItems="center" spacing={1}>
            {icon}
            <Typography variant="h6" fontWeight="bold">{title}</Typography>
        </Stack>
        <Typography variant="body2">{subtitle}</Typography>
    </Stack>

// ─── Tab 0: Escenario ─────────────────────────────────────────────────────────

const SceneTab = () => {
    const { t } = useTranslation('creator')
    const { theme } = useThemeContext()
    const { index, maps, setIndex } = useContext(CreatorContext)

    const isFirstMap = index === 0
    const isLastMap = index === maps.length - 1

    return (
        <Stack spacing={2}>
            {/* Scenario navigation bar */}
            <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: 2,
                    px: 1,
                    py: 0.5,
                }}
            >
                <IconButtonTooltip
                    icon={<KeyboardArrowLeft />}
                    tooltip={t('mapNavigation.prev')}
                    onClick={() => setIndex(index - 1)}
                    disabled={isFirstMap}
                    sx={{ visibility: isFirstMap ? 'hidden' : 'visible' }}
                />
                <Typography variant="subtitle2" fontWeight="bold" letterSpacing={1}>
                    {t('drawer.scene.scenarioLabel', { current: index + 1, total: maps.length })}
                </Typography>
                <IconButtonTooltip
                    icon={<KeyboardArrowRight />}
                    tooltip={t('mapNavigation.next')}
                    onClick={() => setIndex(index + 1)}
                    disabled={isLastMap}
                    sx={{ visibility: isLastMap ? 'hidden' : 'visible' }}
                />
                <ScenarioEditionButtons />
            </Stack>

            {/* Grid size controls */}
            <SizeEditor />

            {/* Mini grid preview */}
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
                <SceneGrid />
            </Box>
        </Stack>
    )
}

// ─── Tab 1: Bloques ───────────────────────────────────────────────────────────

const BlocksTab = () => {
    const { t } = useTranslation('creator')
    const {
        challenge,
        toolboxState,
        toolBoxItems,
        setToolBoxItems,
        isCategorized,
        setIsCategorized,
    } = useToolboxEdition({ autoSave: true })

    return (
        <Stack spacing={2}>
            <SectionHeader
                icon={<ExtensionIcon color="primary" />}
                title={t('drawer.blocks.title')}
                subtitle={t('drawer.blocks.subtitle')}
            />
            <ToolboxContent
                toolboxState={toolboxState}
                toolBoxItems={toolBoxItems}
                setToolBoxItems={setToolBoxItems}
                isCategorized={isCategorized}
                setIsCategorized={setIsCategorized}
                challenge={challenge}
            />
        </Stack>
    )
}

// ─── Tab 2: Información ───────────────────────────────────────────────────────

const InfoTab = () => {
    const { t } = useTranslation('creator')

    const challenge = getCreatorChallengeOrDefault()
    const actor = challenge.scene.type

    const [title, setTitle] = useState(challenge.title)
    const [statement, setStatement] = useState(challenge.statement.description)
    const [clue, setClue] = useState<string | undefined>(challenge.statement.clue)

    const handleTitleChange = (newTitle: string) => {
        setTitle(newTitle)
        saveCreatorTitle(newTitle)
    }

    const handleStatementChange = (newStatement: string) => {
        setStatement(newStatement)
        saveCreatorStatement(newStatement, clue)
    }

    const handleClueChange = (newClue?: string) => {
        setClue(newClue)
        saveCreatorStatement(statement, newClue)
    }

    return (
        <Stack spacing={2.5}>
            {/* Title */}
            <Stack spacing={0.5}>
                <Typography variant="caption" fontWeight="bold" letterSpacing={1}>
                    {`${t('title.title')}${t(`selection.cards.${actor}.name`)}`}
                </Typography>
                <TitleInput
                    fullWidth
                    size="small"
                    label={t('title.input')}
                    value={title}
                    onChange={handleTitleChange}
                />
            </Stack>

            {/* Statement and Clue edition + live preview */}
            <MarkdownEditor
                statement={statement}
                clue={clue}
                setStatement={handleStatementChange}
                setClue={handleClueChange}
            />
        </Stack>
    )
}

// ─── Main Drawer ──────────────────────────────────────────────────────────────

export const ConfigDrawer = ({ open, onClose }: ConfigDrawerProps) => {
    const { t } = useTranslation('creator')
    const { theme } = useThemeContext()
    const [activeTab, setActiveTab] = useState(0)

    const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
        setActiveTab(newValue)
    }

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            sx={{
                zIndex: (muiTheme) => muiTheme.zIndex.drawer + 2,
            }}
            PaperProps={{
                sx: {
                    width: { xs: '100%', sm: 460 },
                    maxWidth: '100vw',
                    height: '100%',
                    minHeight: '100dvh',
                    maxHeight: '100dvh',
                    borderRadius: 0,
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    paddingBottom: 'env(safe-area-inset-bottom)',
                    backgroundColor: theme.palette.background.default,
                },
            }}
        >
            {/* ── Header ── */}
            <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ px: 2, pt: 2, pb: 1 }}
            >
                <Stack direction="row" alignItems="center" spacing={1}>
                    <IconButton onClick={onClose} size="small" aria-label={t('mapNavigation.prev') ?? undefined} color="inherit">
                        <ArrowBack />
                    </IconButton>
                    <Typography variant="h6" fontWeight="bold">
                        {t('drawer.title')}
                    </Typography>
                </Stack>
                <IconButton onClick={onClose} size="small" aria-label="close" data-testid="close-config-drawer" color="inherit">
                    <Close />
                </IconButton>
            </Stack>

            {/* ── Tabs ── */}
            <Tabs
                value={activeTab}
                onChange={handleTabChange}
                variant="fullWidth"
                textColor="inherit"
                indicatorColor="secondary"
                sx={{
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    '& .MuiTab-root': {
                        fontSize: '0.7rem',
                        fontWeight: 'bold',
                        letterSpacing: 0.5,
                        color: theme.palette.text.primary,
                    },
                    '& .Mui-selected': {
                        color: theme.palette.text.primary,
                    },
                }}
            >
                <Tab
                    label={t('drawer.tabs.scene')}
                    id="config-tab-0"
                    aria-controls="config-tabpanel-0"
                />
                <Tab
                    label={t('drawer.tabs.blocks')}
                    id="config-tab-1"
                    aria-controls="config-tabpanel-1"
                />
                <Tab
                    label={t('drawer.tabs.info')}
                    id="config-tab-2"
                    aria-controls="config-tabpanel-2"
                />
            </Tabs>

            {/* ── Tab content (single scrollable area per active panel) ── */}
            <TabPanel value={activeTab} index={0}>
                <SceneTab />
            </TabPanel>
            <TabPanel value={activeTab} index={1}>
                <BlocksTab />
            </TabPanel>
            <TabPanel value={activeTab} index={2}>
                <InfoTab />
            </TabPanel>
        </Drawer>
    )
}
