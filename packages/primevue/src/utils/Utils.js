import { $dt, dt } from '@openuxkit/styled';
import * as utils from '@openuxkit/utils';
import { useStyle } from '@openvue/core/usestyle';

export function blockBodyScroll({ root, nonce } = {}) {
    // the class is set on the body, which the base styles of an app in a shadow root do not reach
    root && useStyle(`.p-overflow-hidden{overflow:hidden;padding-right:${dt('scrollbar.width')}}`, { name: 'scroll-lock', nonce });

    utils.blockBodyScroll({ variableName: $dt('scrollbar.width').name });
}

export function unblockBodyScroll() {
    utils.unblockBodyScroll({ variableName: $dt('scrollbar.width').name });
}
