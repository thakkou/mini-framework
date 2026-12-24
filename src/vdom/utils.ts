import type { RouterInstance } from "../router.ts";
import type { VElementNode, VNode } from "./element.ts";
import { setDomAttribute, setEventListener, type MfNode } from "./mutators.ts";

export function getRootNode(): HTMLElement | null {
    return document.getElementById("root");
}

export function routeToVDom(router: RouterInstance): VNode {
    const current = location.hash.slice(1) || "/";
    const matched = router.routes[current];
    const route = router.routes[matched ? current : "*"];
    if (!route?.fake) throw new Error(`No component registered for route "${current}".`);
    return route.fake();
}

export function getNodeFromPath(root: Node, path: string): Node | null {
    if (path === "root") return root;

    // child indexes
    const indexes = [...path.matchAll(/children\[(\d+)\]/g)]
        .map((m) => Number(m[1]));

    let current: Node | null = root;
    for (const index of indexes) {
        if (!current || !current.childNodes[index]) return null;
        current = current.childNodes[index];
    }
    return current;
}

export function createActualNode(vnode: VNode | null | undefined): Node | null {
    if (!vnode) return null;

    if (vnode.tagName === "text" && "content" in vnode)
        return document.createTextNode(vnode.content);

    const vEl = vnode as VElementNode;
    const element = document.createElement(vEl.tagName) as HTMLElement & MfNode;

    // key's hidden property to avoid random behavior when deleting element !
    if (vEl.attributes && vEl.attributes["data-key"] !== undefined) {
        element.__mfKey = vEl.attributes["data-key"];
    }

    // attributes and special events
    for (const [key, value] of Object.entries(vEl.attributes || {})) {
        (key.startsWith("on") && typeof value === "function") ?
            setEventListener(element, key.slice(2).toLowerCase(), value) :
            setDomAttribute(element, key, value);
    }

    // explicit event listeners
    for (const [eventType, handler] of Object.entries(vEl.events || {})) {
        setEventListener(element, eventType, handler);
    }

    // render children recursively
    for (const child of vEl.children || []) {
        const childNode = createActualNode(child);
        if (childNode) element.appendChild(childNode);
    }

    return element;
}

export function getKey(node: VNode | null | undefined): string | undefined {
    return node && "attributes" in node ? node.attributes?.["data-key"] : undefined;
}