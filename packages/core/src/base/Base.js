import { Theme } from '@openuxkit/styled';

// Marks the names below as valid. The theme clears its own names whenever it changes, and this one with them.
const THEME_KEY = 'shadow-roots';

// names of the styles loaded into each shadow root, the ones in the document are tracked in the sets of Base and Theme
let rootStyleNames = new WeakMap();
let rootThemeStyleNames = new WeakMap();

const add = (map, root, name) => {
    !map.has(root) && map.set(root, new Set());
    map.get(root).add(name);
};

export default {
    _loadedStyleNames: new Set(),
    getLoadedStyleNames() {
        return this._loadedStyleNames;
    },
    isStyleNameLoaded(name, root) {
        return root ? !!rootStyleNames.get(root)?.has(name) : this._loadedStyleNames.has(name);
    },
    setLoadedStyleName(name, root) {
        root ? add(rootStyleNames, root, name) : this._loadedStyleNames.add(name);
    },
    deleteLoadedStyleName(name, root) {
        root ? rootStyleNames.get(root)?.delete(name) : this._loadedStyleNames.delete(name);
    },
    clearLoadedStyleNames() {
        this._loadedStyleNames.clear();
        rootStyleNames = new WeakMap();
    },
    isThemeStyleNameLoaded(name, root) {
        if (!root) return Theme.isStyleNameLoaded(name);

        return Theme.isStyleNameLoaded(THEME_KEY) && !!rootThemeStyleNames.get(root)?.has(name);
    },
    setLoadedThemeStyleName(name, root) {
        if (!root) return Theme.setLoadedStyleName(name);

        if (!Theme.isStyleNameLoaded(THEME_KEY)) {
            rootThemeStyleNames = new WeakMap();
            Theme.setLoadedStyleName(THEME_KEY);
        }

        add(rootThemeStyleNames, root, name);
    }
};
