/**
 * Helpers for apps mounted inside a shadow root, e.g. through `defineCustomElement`. In the light DOM they behave like
 * the plain DOM API they replace.
 */

/**
 * Returns the shadow root the node is in, or undefined in the light DOM and for detached nodes.
 */
export function getShadowRoot(node) {
    const root = node?.getRootNode?.();

    // nodeType 11 is a document fragment, a detached <a> has a `host` as well
    return root?.nodeType === 11 && root.host ? root : undefined;
}

/**
 * Returns the focused element of the tree the node is in. `document.activeElement` is only the host of a shadow root.
 */
export function getActiveElement(node) {
    return (getShadowRoot(node) || document).activeElement;
}

/**
 * Returns the innermost target. For listeners outside of a shadow root `event.target` is retargeted to its host.
 */
export function getEventTarget(event) {
    return event.composedPath?.()[0] || event.target;
}

/**
 * Like `container.contains(node)`, but also true for a node in a shadow root that is attached inside the container.
 */
export function containsNode(container, node) {
    while (container && node) {
        if (container.contains(node)) return true;

        node = getShadowRoot(node)?.host;
    }

    return false;
}

/**
 * Whether the event happened inside the container, no matter which shadow roots are between it and the listener.
 */
export function isEventInside(event, container) {
    return containsNode(container, getEventTarget(event));
}
