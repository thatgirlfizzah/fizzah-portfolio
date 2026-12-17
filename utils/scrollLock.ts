/**
 * Determines whether Lenis smooth scrolling should stand aside so native
 * wheel and touch scrolling inside dialogs, modals, or marked containers works freely.
 */
export function shouldLenisPreventNode(node: Element | null | undefined): boolean {
  if (!node || typeof node.closest !== 'function') {
    return false;
  }
  return Boolean(node.closest('[role="dialog"], [data-lenis-prevent]'));
}

/**
 * Computes scrollbar compensation width in pixels to prevent horizontal
 * layout shift when root scrolling is locked.
 */
export function computeScrollbarWidth(innerWidth: number, clientWidth: number): number {
  return Math.max(0, innerWidth - clientWidth);
}
