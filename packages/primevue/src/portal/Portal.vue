<template>
    <template v-if="inline">
        <slot></slot>
    </template>
    <template v-else-if="mounted">
        <Teleport :to="target">
            <slot></slot>
        </Teleport>
    </template>
</template>

<script>
import { isClient } from '@openuxkit/utils/dom';
import { getShadowRoot } from '@openvue/core/utils';

export default {
    name: 'Portal',
    props: {
        appendTo: {
            type: [String, Object],
            default: 'body'
        },
        disabled: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            mounted: false,
            shadowRoot: undefined
        };
    },
    mounted() {
        this.shadowRoot = getShadowRoot(this.$el);
        this.mounted = isClient();
    },
    computed: {
        inline() {
            return this.disabled || this.appendTo === 'self';
        },
        target() {
            // styles and events of the app do not reach the body from inside a shadow root
            return (this.appendTo === 'body' && this.shadowRoot) || this.appendTo;
        }
    }
};
</script>
