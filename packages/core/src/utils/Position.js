import { $dt } from '@openuxkit/styled';
import * as utils from '@openuxkit/utils/dom';
import { getShadowRoot } from './ShadowRoot';

/**
 * Overlays are positioned with page coordinates, which is right inside the body. Inside a shadow root the host or one of
 * its ancestors may be positioned, then `top` and `left` count from there. Moves the overlay back by that distance.
 */
export function adjustToContainingBlock(element) {
    if (!getShadowRoot(element)) return;

    const probe = utils.createElement('div', { style: { position: 'absolute', top: '0', left: '0' } });

    element.parentNode.appendChild(probe);

    const { top, left } = utils.getOffset(probe);

    probe.remove();

    const shift = (property, distance) => {
        const value = parseFloat(element.style[property]);

        distance && !isNaN(value) && (element.style[property] = `${value - distance}px`);
    };

    shift('top', top);
    // absolutePosition uses the logical properties, both hold the distance from the left
    ['left', 'insetInlineStart', 'insetInlineEnd'].forEach((property) => shift(property, left));
}

export function absolutePosition(element, target, gutter = true) {
    utils.absolutePosition(element, target, gutter);

    if (!element || !getShadowRoot(element)) return;

    adjustToContainingBlock(element);

    // the original looks for the gutter in the style sheets of the document only
    const anchorGutter = gutter && getComputedStyle(element).getPropertyValue($dt('anchor.gutter').name).trim();

    anchorGutter && (element.style.marginTop = element.style.transformOrigin.includes('bottom') ? `calc(${anchorGutter} * -1)` : anchorGutter);
}
