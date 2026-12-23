import { getScopedEventBus } from '@openvue/core/utils';
import ConfirmationEventBus from 'openvue/confirmationeventbus';
import { PrimeVueConfirmSymbol } from 'openvue/useconfirm';

export default {
    install: (app) => {
        const getBus = () => getScopedEventBus(ConfirmationEventBus, app.config.globalProperties.$primevue?.root);
        const ConfirmationService = {
            require: (options) => {
                getBus().emit('confirm', options);
            },
            close: () => {
                getBus().emit('close');
            }
        };

        app.config.globalProperties.$confirm = ConfirmationService;
        app.provide(PrimeVueConfirmSymbol, ConfirmationService);
    }
};
