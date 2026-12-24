export type MfNode = Node & {
    __mfEventListeners__?: Record<string, EventListener>;
    __mfKey?: string;
};

export function setEventListener(elem: MfNode, eventType: string, handler: EventListener) {
    // __mfEventListeners__: internal event registry
    if (!elem.__mfEventListeners__)
        elem.__mfEventListeners__ = {};

    removeEventListener(elem, eventType);
    elem.__mfEventListeners__[eventType] = handler;
    elem.addEventListener(eventType, handler);
}

export function removeEventListener(elem: MfNode, eventType: string) {
    const eventListeners = elem.__mfEventListeners__;
    const prevHandler = eventListeners?.[eventType];
    if (prevHandler) {
        elem.removeEventListener(eventType, prevHandler);
        delete eventListeners[eventType];
    }
}

export function setDomAttribute(elem: Element, key: string, value: any) {
    if (["checked", "disabled", "readonly", "selected"].includes(key)) {
        (elem as any)[key] = Boolean(value);
        value ?
            elem.setAttribute(key, "") :
            elem.removeAttribute(key);
    } else if (key === "value") { // value attribute is special ?!
        (elem as any).value = value ?? "";
        elem.setAttribute(key, value ?? "");
    } else {
        elem.setAttribute(key, value);
    }
}

export function removeDomAttribute(elem: Element, key: string) {
    if (["checked", "disabled", "readonly", "selected"].includes(key)) (elem as any)[key] = false;
    if (key === "value") (elem as any).value = "";
    elem.removeAttribute(key);
}