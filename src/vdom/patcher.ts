import type { RouterInstance } from "../router.ts";
import diffDOM from "./differ.ts";
import { parseElement, type VNode } from "./element.ts";
import { setDomAttribute, setEventListener, removeDomAttribute, removeEventListener } from "./mutators.ts";
import { routeToVDom, getNodeFromPath, createActualNode } from "./utils.ts";

function getChildPath(root: Node, target: Node): string | null {
  const path: number[] = [];
  let current: Node | null = target;
  while (current && current !== root) {
    const parent: HTMLElement | null = current.parentElement;
    if (!parent) return null;
    path.unshift([...parent.childNodes].indexOf(current as ChildNode));
    current = parent;
  }
  return current === root ? "root" + path.map(i => `.children[${i}]`).join('') : null;
}

export default function patchDOM(
  router: RouterInstance,
  prev: Element | null = null,
  next: VNode | null = null
) {
  const parent = document.getElementById("root");
  if (!parent) return;

  const prevTree = parseElement(prev || parent);
  const nextTree = next || routeToVDom(router);
  const childPath = prev ? getChildPath(parent, prev) : "root";
  if (!childPath) return;
  const diffs = diffDOM(prevTree, nextTree, childPath);

  diffs.forEach((diff) => {
    const target = getNodeFromPath(parent, diff.path);

    switch (diff.type) {
      // TEXT UPDATE
      case "TEXT":
        if (target)
          target.textContent = diff.nextValue;
        break;

      // ATTRIBUTE ADD OR UPDATE
      case "ATTRIBUTE":
        if (target instanceof Element)
          setDomAttribute(target, diff.attribute, diff.nextValue);
        break;

      // ATTRIBUTE REMOVE
      case "REMOVE_ATTRIBUTE":
        if (target instanceof Element)
          removeDomAttribute(target, diff.attribute);
        break;

      // EVENT ADD OR UPDATE
      case "EVENT":
        if (target)
          setEventListener(target, diff.eventType, diff.nextValue);
        break;

      // EVENT REMOVE
      case "REMOVE_EVENT":
        if (target)
          removeEventListener(target, diff.eventType);
        break;

      // CHILD REPLACE
      case "REPLACE":
        if (target && target.parentNode) {
          const newElement = createActualNode(diff.nextValue);
          if (newElement) target.parentNode.replaceChild(newElement, target);
        }
        break;

      // CHILD ADD
      case "ADD": {
        const match = diff.path.match(/^(.*)\.children\[(\d+)\]$/);
        if (!match) break;

        const [, parentPath, indexStr] = match;
        const index = Number(indexStr);
        const parentNode = getNodeFromPath(parent, parentPath);

        if (parentNode) {
          // Insert before whatever currently sits at this index, so the
          // new node lands in the right position instead of always at
          // the end. If nothing is there yet, insertBefore(node, null)
          // behaves exactly like appendChild.
          const newNode = createActualNode(diff.nextValue);
          if (newNode) {
            const referenceNode = parentNode.childNodes[index] || null;
            parentNode.insertBefore(newNode, referenceNode);
          }
        }
        break;
      }

      // case "REPLACE_CHILDREN":
      //   if (target) {
      //     target.replaceChildren(...diff.nextValue.map(createActualNode));
      //   }
      //   break;

      // CHILD REMOVE
      case "REMOVE":
        if (target && target.parentNode)
          target.parentNode.removeChild(target);
        break;
    }
  });
}