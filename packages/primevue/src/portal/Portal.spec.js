import { mount } from '@vue/test-utils';
import { adjustToContainingBlock } from '@openvue/core/utils';
import Badge from 'openvue/badgedirective';
import BlockUI from 'openvue/blockui';
import Tooltip from 'openvue/tooltip';
import { h, nextTick, withDirectives } from 'vue';
import Portal from './Portal.vue';

describe('Portal.vue', () => {
    let host, root, wrapper;

    const render = (component, options = {}) => {
        wrapper = mount(component, { attachTo: root.appendChild(document.createElement('div')), ...options });

        return nextTick();
    };

    beforeEach(() => {
        host = document.body.appendChild(document.createElement('div'));
        root = host.attachShadow({ mode: 'open' });
    });

    afterEach(() => {
        wrapper?.unmount();
        host.remove();
    });

    const slots = { default: () => h('p', { id: 'content' }) };

    it('attaches to the body in the light DOM', async () => {
        wrapper = mount(Portal, { attachTo: host, slots });
        await nextTick();
        expect(document.getElementById('content').parentNode).toBe(document.body);
    });

    it('attaches to the shadow root it is in', async () => {
        await render(Portal, { slots });
        expect(document.getElementById('content')).toBeNull();
        expect(root.getElementById('content').parentNode).toBe(root);
    });

    it('keeps an explicit element inside a shadow root', async () => {
        await render(Portal, { slots, props: { appendTo: document.body } });
        expect(document.getElementById('content').parentNode).toBe(document.body);
    });

    it('renders inline with self inside a shadow root', async () => {
        await render(Portal, { slots, props: { appendTo: 'self' } });
        expect(root.getElementById('content').parentNode).not.toBe(root);
    });

    it('adds and removes the tooltip in the shadow root', async () => {
        await render({ render: () => withDirectives(h('button'), [[Tooltip, 'text']]) });
        root.querySelector('button').dispatchEvent(new MouseEvent('mouseenter'));
        await new Promise((resolve) => setTimeout(resolve, 10));

        const tooltip = root.querySelector('[role="tooltip"]');

        expect(tooltip.parentNode).toBe(root);
        expect(document.querySelector('[role="tooltip"]')).toBeNull();

        wrapper.unmount();
        expect(root.querySelector('[role="tooltip"]')).toBeNull();
    });

    it('adds the full screen mask of BlockUI to the shadow root', async () => {
        await render(BlockUI, { props: { blocked: true, fullScreen: true } });
        expect(root.querySelector('.p-blockui-mask-document').parentNode).toBe(root);
    });

    it('corrects the position when the host is inside a positioned element', () => {
        const overlay = root.appendChild(document.createElement('div'));
        // jsdom has no layout: everything that is added to the root starts at the corner of the host
        const spy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ top: 60, left: 120 });

        overlay.style.top = '100px';
        overlay.style.left = '200px';
        adjustToContainingBlock(overlay);
        expect([overlay.style.top, overlay.style.left]).toEqual(['40px', '80px']);
        expect(root.childElementCount).toBe(1);

        document.body.appendChild(overlay);
        adjustToContainingBlock(overlay);
        expect(overlay.style.top).toBe('40px');
        overlay.remove();
        spy.mockRestore();
    });

    it('updates a badge in the shadow root', async () => {
        await render({ props: ['value'], render: ({ value }) => withDirectives(h('i'), [[Badge, value]]) }, { props: { value: '1' } });
        await wrapper.setProps({ value: '2' });
        expect(root.querySelector('i').textContent).toBe('2');
    });
});
