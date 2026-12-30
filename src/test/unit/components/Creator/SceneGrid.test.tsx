import { screen } from '@testing-library/react'
import { defaultChallenge, SerializedChallenge } from '../../../../components/serializedChallenge';
import { LocalStorage } from '../../../../localStorage';
import { getGridWidthStyle, SceneGrid } from '../../../../components/creator/Editor/SceneEdition/Grid/SceneGrid';
import { renderWithContext } from '../../../testUtils';

describe('Scene Grid', () => {
    afterEach(() => {
        localStorage.clear()
    })

    const getAmountFromChallenge = async (id: string) => await screen.getAllByTestId(`challenge-${id}`).length

    const getGridSize = async () => {

        const rows = await getAmountFromChallenge('row')
        const columns = await getAmountFromChallenge('cell') / rows

        return {rows, columns}
    }

    test('Should set grid size to default when there is no challenge saved', async () => {
        localStorage.clear()
        renderWithContext(<SceneGrid />)

        const grid = await screen.findByTestId("dummy-test-scene-grid")

        expect((await getGridSize()).rows).toBe(3)
        expect((await getGridSize()).columns).toBe(3)
        expect(grid).toHaveStyle({ width: '65%' })
    })

    test('Should set grid size according to local storage', async () => {
        let challenge: SerializedChallenge = {
            ...defaultChallenge("Duba"),
            scene: {
                type: "Duba",
                maps: [[["A", "-", "-", "-", "-"], ["-", "-", "-", "-", "-"], ["-", "-", "-", "-", "-"]]]
            }
        }

        LocalStorage.saveCreatorChallenge(challenge)
        
        renderWithContext(<SceneGrid />)

        await screen.findByTestId("dummy-test-scene-grid")

        expect((await getGridSize()).rows).toBe(3)
        expect((await getGridSize()).columns).toBe(5)

    })

    test('Should have both object images in a cell when there is a & operator', async () => {
        let challenge: SerializedChallenge = {
            ...defaultChallenge("Duba"),
            scene: {
                type: "Duba",
                maps: [[["A&P"]]]
            }
        }

        LocalStorage.saveCreatorChallenge(challenge)
        renderWithContext(<SceneGrid />)
        
        await screen.findByTestId("dummy-test-scene-grid")

        expect(await getAmountFromChallenge('cell-image')).toBe(2)
    })

    test('Calculates proportional grid width and caps wide grids to avoid overflow', () => {
        expect(getGridWidthStyle(3, 3)).toEqual({ width: '65%', maxWidth: '100%' })
        expect(getGridWidthStyle(10, 3)).toEqual({ width: '20%', maxWidth: '100%' })
        expect(getGridWidthStyle(1, 8)).toEqual({ width: '90%', maxWidth: '100%' })
    })

})
