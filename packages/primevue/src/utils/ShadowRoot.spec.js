import { containsNode, getActiveElement, getEventTarget, getShadowRoot, isEventInside } from '@openvue/core/utils';

describe('ShadowRoot utils', () => {
    let host, inner, outside;

    beforeEach(() => {
        document.body.innerHTML = '<div id="host"></div><button id="outside"></button>';
        host = document.getElementById('host');
        outside = document.getElementById('outside');
        host.attachShadow({ mode: 'open' }).innerHTML = '<div><button></button></div>';
        inner = host.shadowRoot.querySelector('button');
    });

    const listen = (target, callback) => {
        const listener = vi.fn(callback);

        document.addEventListener('click', listener, { once: true });
        target.click();
        expect(listener).toHaveBeenCalledOnce();
    };

    it('finds the shadow root of a node', () => {
        expect(getShadowRoot(inner)).toBe(host.shadowRoot);
        expect(getShadowRoot(host)).toBeUndefined();
        expect(getShadowRoot(undefined)).toBeUndefined();

        // detached, <a> has a `host` property of its own
        const link = document.createElement('a');

        link.href = 'https://openvue.dev';
        expect(getShadowRoot(link)).toBeUndefined();
    });

    it('returns the focused element of the tree', () => {
        inner.focus();
        expect(document.activeElement).toBe(host);
        expect(getActiveElement(inner)).toBe(inner);
        expect(getActiveElement(outside)).toBe(host);
    });

    it('sees through the retargeting of events', () => {
        listen(inner, (event) => {
            expect(event.target).toBe(host);
            expect(getEventTarget(event)).toBe(inner);
            expect(isEventInside(event, inner.parentElement)).toBe(true);
            expect(isEventInside(event, host)).toBe(true);
            expect(isEventInside(event, outside)).toBe(false);
            expect(isEventInside(event, undefined)).toBe(false);
        });
    });

    it('contains nodes of nested shadow roots', () => {
        const nested = document.createElement('div');
        const node = document.createElement('span');

        inner.parentElement.appendChild(nested);
        nested.attachShadow({ mode: 'open' }).appendChild(node);

        expect(containsNode(inner.parentElement, node)).toBe(true);
        expect(containsNode(document.body, node)).toBe(true);
        expect(containsNode(inner, node)).toBe(false);
        expect(containsNode(null, node)).toBe(false);
    });
});
