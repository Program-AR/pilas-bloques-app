import Blockly from 'blockly/core';
import { setupBlockly } from '../../../../components/blockly/blockly';

describe('setupBlockly', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    container.remove();
    jest.restoreAllMocks();
  });

  test('uses local blockly-media/ path by default', () => {
    const injectSpy = jest.spyOn(Blockly, 'inject');

    setupBlockly(container, { readOnly: true });

    expect(injectSpy).toHaveBeenCalledWith(
      container,
      expect.objectContaining({
        readOnly: true,
        media: 'blockly-media/',
      })
    );
  });

  test('respects custom media option when provided', () => {
    const injectSpy = jest.spyOn(Blockly, 'inject');

    setupBlockly(container, { media: 'custom-media/' });

    expect(injectSpy).toHaveBeenCalledWith(
      container,
      expect.objectContaining({
        media: 'custom-media/',
      })
    );
  });
});
