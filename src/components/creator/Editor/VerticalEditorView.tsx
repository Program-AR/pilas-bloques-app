import { Box, Fab, Stack } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SceneTools } from "./SceneEdition/SceneTools";
import { Scenarios } from "./SceneEdition/Grid/Scenarios";
import { ConfigDrawer } from "./ConfigDrawer";
import { useThemeContext } from "../../../theme/ThemeContext";

/**
 * VerticalEditorView
 *
 * Mobile & tablet layout for the challenge editor.
 * Renders:
 *  1. The interactive scene grid occupying the available height.
 *  2. A horizontally-scrollable tool bar at the bottom.
 *  3. A floating action button (pencil) that opens the ConfigDrawer.
 */
export const VerticalEditorView = () => {
    const { theme } = useThemeContext()
    const { t } = useTranslation('creator')
    const [drawerOpen, setDrawerOpen] = useState(false)

    return (
        <Stack
            direction="column"
            sx={{
                flex: 1,
                minHeight: 0,
                height: '100%',
                width: '100%',
                overflow: 'hidden',
                backgroundColor: theme.palette.background.default,
            }}
        >
            {/* ── 1. Scene grid: fills remaining vertical space ── */}
            <Box
                sx={{
                    flex: 1,
                    minHeight: 0,
                    width: '100%',
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Box sx={{ width: '100%', maxWidth: 560, display: 'flex' }}>
                    <Scenarios />
                </Box>
            </Box>

            {/* ── 2. Bottom area: horizontal tool bar + FAB ── */}
            <Box
                sx={{
                    position: 'relative',
                    flexShrink: 0,
                    width: '100%',
                    backgroundColor: theme.palette.background.paper,
                    pb: 'env(safe-area-inset-bottom)',
                }}
            >
                {/* Floating Action Button — pencil icon — placed directly above toolbar */}
                <Fab
                    color="accent"
                    aria-label={t('drawer.title') ?? undefined}
                    data-testid="config-drawer-fab"
                    onClick={() => setDrawerOpen(true)}
                    sx={{
                        position: 'absolute',
                        right: 16,
                        bottom: 'calc(100% + 12px)',
                        zIndex: 10,
                        boxShadow: theme.shadows[6],
                        backgroundColor: theme.palette.accent.main,
                        color: theme.palette.accent.contrastText,
                        '&:hover': {
                            backgroundColor: theme.palette.accent.dark,
                        },
                    }}
                >
                    <EditIcon />
                </Fab>

                {/* Horizontal scrollable tool strip */}
                <SceneTools horizontal />
            </Box>

            {/* ── 3. Configuration drawer ── */}
            <ConfigDrawer
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
            />
        </Stack>
    )
}

