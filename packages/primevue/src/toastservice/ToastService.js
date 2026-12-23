import { getScopedEventBus } from '@openvue/core/utils';
import ToastEventBus from 'openvue/toasteventbus';
import { PrimeVueToastSymbol } from 'openvue/usetoast';

var messageIdx = 0;

export default {
    install: (app) => {
        const getBus = () => getScopedEventBus(ToastEventBus, app.config.globalProperties.$primevue?.root);
        const ToastService = {
            add: (message) => {
                if (message.id == null) {
                    message.id = messageIdx++;
                }

                getBus().emit('add', message);

                return message.id;
            },
            remove: (message) => {
                getBus().emit('remove', message);
            },
            removeGroup: (group) => {
                getBus().emit('remove-group', group);
            },
            removeAllGroups: () => {
                getBus().emit('remove-all-groups');
            }
        };

        app.config.globalProperties.$toast = ToastService;
        app.provide(PrimeVueToastSymbol, ToastService);
    }
};
