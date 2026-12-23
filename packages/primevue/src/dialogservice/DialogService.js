import { getScopedEventBus } from '@openvue/core/utils';
import DynamicDialogEventBus from 'openvue/dynamicdialogeventbus';
import { PrimeVueDialogSymbol } from 'openvue/usedialog';
import { markRaw } from 'vue';

export default {
    install: (app) => {
        const getBus = () => getScopedEventBus(DynamicDialogEventBus, app.config.globalProperties.$primevue?.root);
        const DialogService = {
            open: (content, options) => {
                const instance = {
                    content: content && markRaw(content),
                    options: options || {},
                    data: options && options.data,
                    close: (params) => {
                        getBus().emit('close', { instance, params });
                    }
                };

                getBus().emit('open', { instance });

                return instance;
            }
        };

        // app.config.unwrapInjectedRef = true; // Remove it after Vue 3.3. Details: https://vuejs.org/guide/components/provide-inject.html#working-with-reactivity
        app.config.globalProperties.$dialog = DialogService;
        app.provide(PrimeVueDialogSymbol, DialogService);
    }
};
