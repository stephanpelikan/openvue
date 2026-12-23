import { usePreset } from '@openuxkit/styled';
import { mount } from '@vue/test-utils';
import Button from 'openvue/button';
import PrimeVue from 'openvue/config';
import Dialog from 'openvue/dialog';
import Tooltip from 'openvue/tooltip';
import { blockBodyScroll, unblockBodyScroll } from 'openvue/utils';
import VirtualScroller from 'openvue/virtualscroller';
import { createApp, defineCustomElement, h, nextTick, withDirectives } from 'vue';

const preset = (color) => ({ primitive: { test: { color } }, semantic: {}, components: { button: { root: { background: '{test.color}' } }, tooltip: { root: { background: '{test.color}' } } } });
const names = (root) => [...root.querySelectorAll('style[data-primevue-style-id]')].map((style) => style.getAttribute('data-primevue-style-id'));
const css = (root, name) => root.querySelector(`style[data-primevue-style-id="${name}"]`)?.textContent;

// not available in jsdom
global.ResizeObserver ??= class {
    observe() {}
    disconnect() {}
};

let id = 0;

const define = (render, options = { theme: { preset: preset('red') } }) => {
    const name = `style-probe-${++id}`;

    customElements.define(name, defineCustomElement({ render }, { configureApp: (app) => app.use(PrimeVue, options) }));

    return name;
};

const add = async (name) => {
    const host = document.body.appendChild(document.createElement(name));

    await nextTick();

    return host;
};

describe('styles of an app in a shadow root', () => {
    afterEach(async () => {
        document.body.innerHTML = '';
        await nextTick();
        document.head.innerHTML = '';
    });

    it('loads all styles into the shadow root and none into the head', async () => {
        const { shadowRoot } = await add(define(() => [h(Button, { label: 'button' }), h(VirtualScroller, { items: ['a'], itemSize: 10 })]));

        expect(names(shadowRoot)).toEqual(expect.arrayContaining(['base', 'virtualscroller', 'primitive-variables', 'global-style', 'button-variables', 'button-style']));
        expect(css(shadowRoot, 'primitive-variables')).toContain('--p-test-color:red');
        expect(names(document)).toEqual([]);
    });

    it('loads the styles into each of several elements', async () => {
        const name = define(() => withDirectives(h(Button, { label: 'button' }), [[Tooltip, 'text']]));
        const first = await add(name);
        const second = await add(name);

        expect(names(second.shadowRoot)).toEqual(expect.arrayContaining(['base', 'button-style', 'tooltip-directive-variables']));
        expect(names(second.shadowRoot).sort()).toEqual(names(first.shadowRoot).sort());
        expect(new Set(names(first.shadowRoot)).size).toBe(names(first.shadowRoot).length);
    });

    it('updates every element when the theme changes, also after another app was installed', async () => {
        const name = define(() => h(Button));
        const first = await add(name);
        const second = await add(name);

        usePreset(preset('blue'));
        await nextTick();

        for (const { shadowRoot } of [first, second]) {
            expect(css(shadowRoot, 'primitive-variables')).toContain('--p-test-color:blue');
        }

        expect(names(document)).toEqual([]);
    });

    it('does not touch the styles of an app in the light DOM', async () => {
        const wrapper = mount(Button, { attachTo: document.body, global: { mocks: { $primevue: undefined }, plugins: [[PrimeVue, { theme: { preset: preset('green') } }]] } });
        const before = document.head.innerHTML;

        expect(css(document, 'primitive-variables')).toContain('--p-test-color:green');
        await add(define(() => h(Button)));
        expect(document.head.innerHTML).toBe(before);
        wrapper.unmount();
    });

    it('supports an app that is mounted into an element inside a shadow root', () => {
        const root = document.body.appendChild(document.createElement('div')).attachShadow({ mode: 'open' });
        const container = root.appendChild(document.createElement('div'));
        const app = createApp({ render: () => h(Button) });

        app.use(PrimeVue, { theme: { preset: preset('red') } });
        app.mount(container);

        expect(names(root)).toContain('button-style');
        expect(names(document)).toEqual([]);
        app.unmount();
    });

    it('loads the common styles without waiting for an app that is mounted later', async () => {
        const app = createApp({ render: () => h(Button) });

        app.use(PrimeVue, { theme: { preset: preset('red') } });
        await nextTick();
        expect(names(document)).toContain('primitive-variables');
    });

    it('adds the style elements of components and scoped tokens to the shadow root', async () => {
        const { shadowRoot } = await add(define(() => [h(Dialog, { breakpoints: { '960px': '75vw' } }), h(Button, { dt: { root: { background: 'pink' } } })]));
        const all = [...shadowRoot.querySelectorAll('style')].map((style) => style.textContent).join();

        expect(all).toContain('width: 75vw');
        expect(all).toContain('--p-button-background:pink');
        expect(document.head.querySelector('style')).toBeNull();
    });

    it('locks the scrolling of the page, which the styles in the shadow root do not reach', async () => {
        const { shadowRoot } = await add(define(() => h(Button)));

        blockBodyScroll({ root: shadowRoot });
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);
        expect(css(document, 'scroll-lock')).toContain('overflow:hidden');
        unblockBodyScroll();
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
    });
});
