import { fireEvent, screen } from '@testing-library/react'
import { useContext } from 'react'
import { defaultChallenge } from "../../../../components/serializedChallenge"
import { SceneTools } from '../../../../components/creator/Editor/SceneEdition/SceneTools';
import { CreatorContext, CreatorContextProvider } from '../../../../components/creator/Editor/CreatorContext';
import { LocalStorage } from '../../../../localStorage';
import { renderComponent } from '../../../testUtils';

const SelectedToolProbe = () => {
    const { selectedTool } = useContext(CreatorContext)
    return <span data-testid="selected-tool-probe">{selectedTool}</span>
}

describe('Scene Tools', () => {
    afterEach(() => {
        localStorage.clear()
    })

    beforeEach(() => {
        localStorage.clear()
        LocalStorage.saveCreatorChallenge(defaultChallenge("Lita"))
    })

    test('check tool button belongs to the scene', async () => {
        renderComponent(<SceneTools />)

        const toolButton = await screen.findByTestId('L')

        expect(toolButton).toBeInTheDocument()
    })

    test('check tool button not belongs to the scene', async () => {
        renderComponent(<SceneTools />)

        const toolButton = screen.queryByTestId('K')

        expect(toolButton).toBeNull()
    })

    test('horizontal mode renders direct object button when scene has a single valid object', async () => {
        LocalStorage.saveCreatorChallenge(defaultChallenge("Duba"))

        renderComponent(
            <CreatorContextProvider>
                <SceneTools horizontal />
            </CreatorContextProvider>
        )

        expect(await screen.findByTestId('P')).toBeInTheDocument()
        expect(screen.queryByTestId('putObject-tool-main')).toBeNull()
    })

    test('horizontal mode opens multi-object submenu on the first click and selects chosen object', async () => {
        renderComponent(
            <CreatorContextProvider>
                <SceneTools horizontal />
                <SelectedToolProbe />
            </CreatorContextProvider>
        )

        expect(screen.getByTestId('selected-tool-probe')).toHaveTextContent('A')

        const mainObjectBtn = await screen.findByTestId('putObject-tool-main')
        fireEvent.click(mainObjectBtn)

        // Submenu opens on the very first click even when switching from Actor ('A')
        const lettuceBtn = await screen.findByTestId('object-tool-L')
        const tomatoBtn = await screen.findByTestId('object-tool-T')
        expect(lettuceBtn).toBeInTheDocument()
        expect(tomatoBtn).toBeInTheDocument()
        expect(screen.getByTestId('selected-tool-probe')).toHaveTextContent('L')

        // Selecting another object updates context and closes submenu
        fireEvent.click(tomatoBtn)
        expect(screen.getByTestId('selected-tool-probe')).toHaveTextContent('T')
        expect(screen.queryByTestId('object-tool-T')).toBeNull()

        // Switching to another tool (Obstacle 'O') and clicking main object button again remembers 'T'
        const obstacleBtn = await screen.findByTestId('O')
        fireEvent.click(obstacleBtn)
        expect(screen.getByTestId('selected-tool-probe')).toHaveTextContent('O')
        expect(mainObjectBtn.style.backgroundImage).toContain('/T.png')

        fireEvent.click(mainObjectBtn)
        expect(screen.getByTestId('selected-tool-probe')).toHaveTextContent('T')
    })
})
