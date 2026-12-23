import { EventBus } from '@openuxkit/utils/eventbus';

const scopedBuses = new WeakMap(); // shadow root -> Map(bus -> scoped bus)

/**
 * Keeps the events of an app in a shadow root apart from the other apps on the page. Its listeners still receive the
 * events that are emitted on the shared bus directly. Without a root the shared bus is returned.
 */
export default function getScopedEventBus(bus, root) {
    if (!root) return bus;

    !scopedBuses.has(root) && scopedBuses.set(root, new Map());

    const buses = scopedBuses.get(root);

    if (!buses.has(bus)) {
        const { on, off, emit } = EventBus();

        buses.set(bus, {
            on(type, handler) {
                on(type, handler);
                bus.on(type, handler);
            },
            off(type, handler) {
                off(type, handler);
                bus.off(type, handler);
            },
            emit
        });
    }

    return buses.get(bus);
}
