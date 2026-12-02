// Pointer helpers for press-and-hold controls.

/**
 * Keeps the pointer's events on the element while it is held. Some browsers
 * refuse capture (an inactive pointer, an element mid-removal); that is not an
 * error worth failing the gesture over.
 */
export function capturePointer(element: Element, pointerId: number) {
  try {
    if (!element.hasPointerCapture(pointerId)) element.setPointerCapture(pointerId);
  } catch {
    // Capture is a convenience; the hold works without it.
  }
}

export function releasePointer(element: Element, pointerId: number) {
  try {
    if (element.hasPointerCapture(pointerId)) element.releasePointerCapture(pointerId);
  } catch {
    // Already released.
  }
}

/**
 * Stops a long press from selecting the label, opening the iOS callout or
 * flashing the tap highlight.
 */
export const TOUCH_GESTURE_CLASS =
  "select-none [-webkit-user-select:none] [-webkit-touch-callout:none] [-webkit-tap-highlight-color:transparent]";
