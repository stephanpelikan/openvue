import PrimeVue from 'openvue/config';
import ConfirmationEventBus from 'openvue/confirmationeventbus';
import ConfirmationService from 'openvue/confirmationservice';
import ConfirmDialog from 'openvue/confirmdialog';
import DialogService from 'openvue/dialogservice';
import DynamicDialog from 'openvue/dynamicdialog';
import Ripple from 'openvue/ripple';
import Toast from 'openvue/toast';
import ToastEventBus from 'openvue/toasteventbus';
import ToastService from 'openvue/toastservice';
import { defineCustomElement, h, nextTick, withDirectives } from 'vue';

describe('services of several custom elements on one page', () => {
    const apps = [];
    let first, second;

    customElements.define(
        'service-probe',
        defineCustomElement(
            { render: () => [h(Toast), h(ConfirmDialog), h(DynamicDialog), withDirectives(h('button', { id: 'ripple' }), [[Ripple]])] },
            {
                configureApp(app) {
                    app.use(PrimeVue, { unstyled: true, ripple: true });
                    [ToastService, ConfirmationService, DialogService].forEach((service) => app.use(service));
                    apps.push(app.config.globalProperties);
                }
            }
        )
    );

    beforeEach(async () => {
        apps.length = 0;
        [first, second] = [0, 1].map(() => document.body.appendChild(document.createElement('service-probe')).shadowRoot);
        await nextTick();
    });

    afterEach(async () => {
        document.body.querySelectorAll('service-probe').forEach((host) => host.remove());
        await new Promise((resolve) => setTimeout(resolve, 50));
    });

    it('shows a toast only in the element that added it', async () => {
        apps[0].$toast.add({ summary: 'summary' });
        await nextTick();
        expect(first.textContent).toContain('summary');
        expect(second.textContent).not.toContain('summary');
    });

    it('shows a toast of the shared event bus in every element', async () => {
        ToastEventBus.emit('add', { id: 'shared', summary: 'summary' });
        await nextTick();
        expect(first.textContent).toContain('summary');
        expect(second.textContent).toContain('summary');
    });

    it('opens a confirmation only in the element that requires it', async () => {
        const listener = vi.fn();

        ConfirmationEventBus.on('confirm', listener);
        apps[1].$confirm.require({ message: 'message' });
        await new Promise((resolve) => setTimeout(resolve, 20));
        ConfirmationEventBus.off('confirm', listener);
        expect(second.textContent).toContain('message');
        expect(first.textContent).not.toContain('message');
        expect(listener).not.toHaveBeenCalled();
    });

    it('opens a dynamic dialog only in the element that opens it', async () => {
        const dialog = apps[0].$dialog.open({ render: () => 'content' });

        await new Promise((resolve) => setTimeout(resolve, 20));
        expect(first.textContent).toContain('content');
        expect(second.textContent).not.toContain('content');
        dialog.close();
    });

    it('changes the ripple of one element only', async () => {
        apps[0].$primevue.config.ripple = false;
        await nextTick();
        expect(first.querySelector('#ripple [data-p-ink="true"]')).toBeNull();
        expect(second.querySelector('#ripple [data-p-ink="true"]')).not.toBeNull();
    });
});
