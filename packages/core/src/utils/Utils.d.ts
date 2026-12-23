export * from '@openuxkit/utils';

export declare class ConnectedOverlayScrollHandler {
    constructor(element: any, listener?: () => void);
    bindScrollListener(): void;
    unbindScrollListener(): void;
    destroy(): void;
}

export declare class HelperSet {
    constructor(options: { init?: any; type?: string });
    add(instance: any): void;
    update(): void;
    delete(instance: any): void;
    clear(): void;
    get(parentInstance?: any, slots?: any): any[] | null | undefined;
}

export declare const OverlayRegistry: {
    /**
     * Registers an open overlay and the element of the component that owns it.
     */
    register(overlay: Element | null | undefined, owner: Node | null | undefined): void;
    /**
     * Unregisters an overlay when it starts to hide.
     */
    unregister(overlay: Element | null | undefined): void;
    /**
     * Whether the event happened inside the container, or inside an overlay owned by a component placed in it, at any depth.
     */
    isInside(event: Event | null | undefined, container: Element | null | undefined): boolean;
    /**
     * Whether an overlay owned by a component placed in the container is open.
     */
    hasNestedOverlay(container: Element | null | undefined): boolean;
};

export declare class SafeTriangle {
    constructor(delay?: number);
    bind(): void;
    unbind(): void;
    defer(event: MouseEvent, target: Element | null | undefined, callback: () => void): boolean;
    isPending(): boolean;
    cancel(): void;
}

/**
 * Corrects the page coordinates set on an absolutely positioned element in a shadow root whose host is inside a positioned element.
 */
export declare function adjustToContainingBlock(element: HTMLElement): void;

/**
 * Returns the shadow root the node is in, or undefined in the light DOM and for detached nodes.
 */
export declare function getShadowRoot(node: Node | null | undefined): ShadowRoot | undefined;

/**
 * Returns the focused element of the tree the node is in, also inside a shadow root.
 */
export declare function getActiveElement(node: Node | null | undefined): Element | null;

/**
 * Returns the innermost target of the event, also inside a shadow root.
 */
export declare function getEventTarget(event: Event): EventTarget | null;

/**
 * Like `container.contains(node)`, but also true for a node in a shadow root that is attached inside the container.
 */
export declare function containsNode(container: Node | null | undefined, node: Node | null | undefined): boolean;

/**
 * Whether the event happened inside the container, no matter which shadow roots are between it and the listener.
 */
export declare function isEventInside(event: Event, container: Node | null | undefined): boolean;

/**
 * Returns an event bus for the app in the given shadow root, that also receives the events of the shared bus.
 */
export declare function getScopedEventBus<T extends { on: any; off: any; emit: any }>(bus: T, root?: ShadowRoot): Pick<T, 'on' | 'off' | 'emit'>;

/**
 * @deprecated since v4.3.0. Use `uuid` from @openuxkit/utils instead.
 * @param {string} prefix
 * @return {string}
 */
export declare function UniqueComponentId(prefix?: string): string;
