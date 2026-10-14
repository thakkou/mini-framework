export function setEventListener(elem, eventType, handler) {
    // __mfEventListeners__: internal event registry
    if (!elem.__mfEventListeners__)
        elem.__mfEventListeners__ = {};

    removeEventListener(elem, eventType);
    elem.__mfEventListeners__[eventType] = handler;
    elem.addEventListener(eventType, handler);
}

export function removeEventListener(elem, eventType) {
    const eventListeners = elem.__mfEventListeners__;
    const prevHandler = eventListeners?.[eventType];
    if (prevHandler) {
        elem.removeEventListener(eventType, prevHandler);
        delete eventListeners[eventType];
    }
}

export function setDomAttribute(elem, key, value) {
    if (["checked", "disabled", "readonly", "selected"].includes(key)) {
        elem[key] = Boolean(value);
        value ?
            elem.setAttribute(key, "") :
            elem.removeAttribute(key);
    } else if (key === "value") { // value attribute is special ?!
        elem.value = value ?? "";
        elem.setAttribute(key, value ?? "");
    } else {
        elem.setAttribute(key, value);
    }
}

export function removeDomAttribute(elem, key) {
    if (["checked", "disabled", "readonly", "selected"].includes(key)) elem[key] = false;
    if (key === "value") elem.value = "";
    elem.removeAttribute(key);
}