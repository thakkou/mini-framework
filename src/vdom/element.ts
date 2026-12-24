import { setDomAttribute, setEventListener, type MfNode } from "./mutators.ts";

export interface VTextNode {
    tagName: "text";
    content: string;
}

export interface VElementNode {
    tagName: string;
    attributes: Record<string, any>;
    events: Record<string, EventListener>;
    children: VNode[];
}

export type VNode = VTextNode | VElementNode;
export type VNodeChild = VNode | string | number | boolean | null | undefined | VNodeChild[];

export function parseElement(domEl: Node): VNode {
    if (domEl.nodeType === Node.TEXT_NODE) return {
        tagName: "text",
        content: domEl.textContent ?? "",
    };

    const el = domEl as Element & MfNode;
    const attributes: Record<string, any> = {};
    for (const attr of el.attributes) {
        attributes[attr.name] = attr.value;
    }

    // key's hidden property
    if (el.__mfKey !== undefined) {
        attributes["data-key"] = el.__mfKey;
    }

    const children: VNode[] = [];
    for (const child of el.childNodes) {
        children.push(parseElement(child));
    }

    return {
        // Framework listeners are retained on the node by mutators.js.
        tagName: el.tagName.toLowerCase(),
        attributes,
        events: { ...(el.__mfEventListeners__ || {}) },
        children,
    };
}

export function createElement(
    tagName: string,
    attributes: Record<string, any> = {},
    events: Record<string, EventListener> = {},
    ...children: VNodeChild[]
): VElementNode {
    const normalizedChildren: VNode[] = ((children as unknown[]).flat(Infinity) as VNodeChild[]) // flatten all levels
        .filter((child): child is VNode | string | number | true => child != null && child !== false)
        .map(child => {
            if (typeof child === "string" || typeof child === "number") {
                return { tagName: "text", content: String(child) };
            }
            if (!child || typeof child !== "object" || typeof child.tagName !== "string") {
                throw new TypeError("Children must be virtual nodes, strings, or numbers.");
            }
            return child;
        });

    return {
        tagName,
        attributes,
        events,
        children: normalizedChildren
    };
}

export function renderElement(
    clear: boolean,
    parent: Element,
    ...elements: Array<VNode | null | false | undefined>
) {
    if (clear) parent.innerHTML = "";

    elements.forEach(el => {
        if (el == null || el === false) return;

        if (el.tagName === "text" && "content" in el) {
            const textNode = document.createTextNode(el.content);
            parent.appendChild(textNode);
            return;
        }

        const vEl = el as VElementNode;
        const domEl = document.createElement(vEl.tagName);

        if (vEl.attributes) {
            for (const [key, value] of Object.entries(vEl.attributes)) {
                if (key.startsWith("on") && typeof value === "function") {
                    const eventType = key.slice(2).toLowerCase();
                    setEventListener(domEl, eventType, value);
                } else {
                    setDomAttribute(domEl, key, value);
                }
            }
        }

        if (vEl.events) {
            for (const [eventType, eventHandler] of Object.entries(vEl.events)) {
                setEventListener(domEl, eventType, eventHandler);
            }
        }

        // renders children recursively
        if (vEl.children?.length > 0) {
            renderElement(false, domEl, ...vEl.children);
        }

        parent.appendChild(domEl);
    });
}