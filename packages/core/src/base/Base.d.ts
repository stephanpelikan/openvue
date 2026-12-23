export interface BaseStyleRegistry {
    getLoadedStyleNames(): Set<string>;
    /**
     * The optional root is the shadow root the style is in. Without it, the style is in the document.
     */
    isStyleNameLoaded(name: string, root?: ShadowRoot): boolean;
    setLoadedStyleName(name: string, root?: ShadowRoot): void;
    deleteLoadedStyleName(name: string, root?: ShadowRoot): void;
    clearLoadedStyleNames(): void;
    isThemeStyleNameLoaded(name: string, root?: ShadowRoot): boolean;
    setLoadedThemeStyleName(name: string, root?: ShadowRoot): void;
}

declare const Base: BaseStyleRegistry;
export default Base;
