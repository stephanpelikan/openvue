import PrimeVue from 'openvue/config';
import ConfirmationService from 'openvue/confirmationservice';
import ConfirmPopup from 'openvue/confirmpopup';
import Menu from 'openvue/menu';
import MultiSelect from 'openvue/multiselect';
import Popover from 'openvue/popover';
import { useConfirm } from 'openvue/useconfirm';
import { defineCustomElement, h, nextTick, ref } from 'vue';

global.ResizeObserver ??= class {
    observe() {}
    disconnect() {}
};

let id = 0;

// Mounts the setup function as a custom element. Overlays go into #container inside the shadow root.
async function mountElement(setup) {
    const name = `event-probe-${++id}`;

    customElements.define(
        name,
        defineCustomElement(
            {
                setup() {
                    const container = ref();
                    const render = setup(container);

                    return () => h('div', [h('p', { id: 'outside' }), h('div', { id: 'container', ref: container }), h('div', container.value ? render() : [])]);
                }
            },
            {
                configureApp(app) {
                    app.use(PrimeVue, { unstyled: true });
                    app.use(ConfirmationService);
                }
            }
        )
    );

    const host = document.createElement(name);

    host.setAttribute('data-probe', '');
    document.body.appendChild(host);
    await settle();

    return host.shadowRoot;
}

const settle = async () => {
    for (let i = 0; i < 5; i++) await nextTick();
    await new Promise((resolve) => setTimeout(resolve, 100));
};

const click = async (root, selector) => {
    root.querySelector(selector).click();
    await settle();
};

describe('overlays inside a shadow root', () => {
    afterEach(() => {
        document.body.querySelectorAll('[data-probe]').forEach((host) => host.remove());

        return settle();
    });

    it('Popover stays open after the opening click and closes on an outside click', async () => {
        const root = await mountElement((container) => {
            const popover = ref();

            return () => [h('button', { id: 'open', onClick: (event) => popover.value.toggle(event) }), h(Popover, { ref: popover, appendTo: container.value }, () => h('button', { id: 'action' }))];
        });

        await click(root, '#open');
        expect(root.querySelector('#action')).not.toBeNull();
        await click(root, '#action');
        expect(root.querySelector('#action')).not.toBeNull();
        await click(root, '#outside');
        expect(root.querySelector('#action')).toBeNull();
    });

    it('ConfirmPopup stays open after the opening click and accepts', async () => {
        const accept = vi.fn();
        const findAccept = (root) => [root, document].map((node) => node.querySelector('[data-pc-name="pcacceptbutton"]')).find(Boolean);
        const root = await mountElement(() => {
            const confirm = useConfirm();

            return () => [h('button', { id: 'open', onClick: (event) => confirm.require({ target: event.currentTarget, message: 'message', accept }) }), h(ConfirmPopup)];
        });

        await click(root, '#open');
        // give the document listener an event after the popup is bound to it
        root.querySelector('#open').dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
        await settle();
        expect(findAccept(root)).toBeDefined();
        findAccept(root).click();
        expect(accept).toHaveBeenCalledOnce();
    });

    it('Menu runs the command of the clicked item', async () => {
        const command = vi.fn();
        const root = await mountElement((container) => {
            const menu = ref();
            // a browser updates the DOM between two listeners, so an item of a menu that was hidden first is never reached
            const model = [{ label: 'item', command: () => command(menu.value.overlayVisible) }];

            return () => [h('button', { id: 'open', onClick: (event) => menu.value.toggle(event) }), h(Menu, { ref: menu, popup: true, appendTo: container.value, model })];
        });

        await click(root, '#open');
        await click(root, '[data-pc-section="itemcontent"]');
        expect(command).toHaveBeenCalledWith(true);
    });

    it('MultiSelect stays open when an option is chosen', async () => {
        const root = await mountElement((container) => {
            const value = ref([]);

            return () => [h(MultiSelect, { modelValue: value.value, 'onUpdate:modelValue': (v) => (value.value = v), options: ['A', 'B'], appendTo: container.value })];
        });

        await click(root, '[data-pc-name="multiselect"]');
        await click(root, '[data-pc-section="option"]');
        expect(root.querySelector('[data-pc-section="option"]').getAttribute('aria-selected')).toBe('true');
        await click(document, 'body');
        expect(root.querySelector('[data-pc-section="option"]')).toBeNull();
    });
});
