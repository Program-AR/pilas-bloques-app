import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Suspense } from 'react'
import { defaultChallenge } from "../../../../components/serializedChallenge"
import { VerticalEditorView } from '../../../../components/creator/Editor/VerticalEditorView'
import { CreatorEditor } from '../../../../components/creator/Editor/Editor'
import { CreatorContextProvider } from '../../../../components/creator/Editor/CreatorContext'
import { TITLE_MAX_LENGTH } from '../../../../components/creator/Editor/ChallengeDetailsEdition/TitleInput'
import { ThemeContextProvider, useThemeContext } from '../../../../theme/ThemeContext'
import { SceneView } from '../../../../components/challengeView/SceneView'
import { LocalStorage } from '../../../../localStorage'
import { renderComponent } from '../../../testUtils'

const createMatchMedia = (widthPx: number) => (query: string): MediaQueryList => {
    const maxMatch = query.match(/max-width:\s*([\d.]+)px/)
    const minMatch = query.match(/min-width:\s*([\d.]+)px/)
    let matches = false
    if (maxMatch) {
        matches = widthPx <= parseFloat(maxMatch[1])
    } else if (minMatch) {
        matches = widthPx >= parseFloat(minMatch[1])
    }
    return {
        matches,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
    }
}

describe('VerticalEditorView and ConfigDrawer (mobile & tablet)', () => {
    const originalMatchMedia = window.matchMedia

    beforeEach(() => {
        localStorage.clear()
        LocalStorage.saveCreatorChallenge(defaultChallenge("Lita"))
    })

    afterEach(() => {
        localStorage.clear()
        window.matchMedia = originalMatchMedia
    })

    test('opens ConfigDrawer from FAB and edits scene size, blocks, title and statement in LocalStorage', async () => {
        renderComponent(
            <Suspense fallback={null}>
                <CreatorContextProvider>
                    <VerticalEditorView />
                </CreatorContextProvider>
            </Suspense>
        )

        const fab = await screen.findByTestId('config-drawer-fab')
        fireEvent.click(fab)

        // Tab 0 (Scene): increment rows from 3 to 4
        const incRowsBtn = await screen.findByTestId('inc-btn-row')
        fireEvent.click(incRowsBtn)
        expect(LocalStorage.getCreatorChallenge()?.scene.maps[0].length).toBe(4)

        // Tab 1 (Blocks): toggle a block switch and verify live persistence
        const blocksTab = screen.getByRole('tab', { name: /bloques|blocks|blocos/i })
        fireEvent.click(blocksTab)

        const checkboxes = await waitFor(() => {
            const list = screen.getAllByRole('checkbox') as HTMLInputElement[]
            expect(list.some((cb) => cb.name === 'AgarrarTomate')).toBe(true)
            return list
        })
        const tomatoSwitch = checkboxes.find((cb) => cb.name === 'AgarrarTomate')!
        const wasChecked = tomatoSwitch.checked
        fireEvent.click(tomatoSwitch)
        expect(LocalStorage.getCreatorChallenge()?.toolbox.blocks.includes('AgarrarTomate')).toBe(!wasChecked)

        // Tab 2 (Info): live-edit title (respecting TITLE_MAX_LENGTH) and statement
        const infoTab = screen.getByRole('tab', { name: /información|information|informação/i })
        fireEvent.click(infoTab)

        const statementInput = await screen.findByTestId('statement-input')
        const textboxes = screen.getAllByRole('textbox')
        const titleInput = textboxes.find((el) => el !== statementInput) as HTMLInputElement
        expect(titleInput).toBeDefined()
        expect(titleInput.maxLength).toBe(TITLE_MAX_LENGTH)

        fireEvent.change(titleInput, { target: { value: 'Mi desafío mobile' } })
        expect(LocalStorage.getCreatorChallenge()?.title).toBe('Mi desafío mobile')

        fireEvent.change(statementInput, { target: { value: 'Consigna desde tablet' } })
        expect(LocalStorage.getCreatorChallenge()?.statement.description).toBe('Consigna desde tablet')
    })

    test('ThemeContext isSmallScreen and CreatorEditor use vertical layout on tablet (< 900px) and desktop layout on >= 900px', async () => {
        const IsSmallScreenProbe = () => {
            const { isSmallScreen } = useThemeContext()
            return <span data-testid="is-small-screen">{String(isSmallScreen)}</span>
        }

        // Tablet viewport (768px < 900px 'md' breakpoint)
        window.matchMedia = createMatchMedia(768)
        const { unmount } = renderComponent(
            <Suspense fallback={null}>
                <ThemeContextProvider>
                    <IsSmallScreenProbe />
                    <CreatorEditor />
                    <SceneView descriptor="new EscenaDuba([])" />
                </ThemeContextProvider>
            </Suspense>
        )

        expect(await screen.findByTestId('is-small-screen')).toHaveTextContent('true')
        expect(await screen.findByTestId('config-drawer-fab')).toBeInTheDocument()
        expect(screen.queryByTestId('title-button')).toBeNull()
        expect(screen.getByTestId('scene-iframe')).toHaveStyle({ width: '250px', height: '293px' })
        unmount()

        // Desktop viewport (1024px >= 900px 'md' breakpoint)
        window.matchMedia = createMatchMedia(1024)
        renderComponent(
            <Suspense fallback={null}>
                <ThemeContextProvider>
                    <IsSmallScreenProbe />
                    <CreatorEditor />
                    <SceneView descriptor="new EscenaDuba([])" />
                </ThemeContextProvider>
            </Suspense>
        )

        expect(await screen.findByTestId('is-small-screen')).toHaveTextContent('false')
        expect(await screen.findByTestId('title-button')).toBeInTheDocument()
        expect(screen.queryByTestId('config-drawer-fab')).toBeNull()
        expect(screen.getByTestId('scene-iframe')).toHaveStyle({ width: '300px', height: '343px' })
    })
})
