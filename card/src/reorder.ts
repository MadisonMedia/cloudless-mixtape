// Dragging a row of a list to a new place. The row lifts, the others make room, the list scrolls at its edges.

import { motion } from "./motion";
import { setDragActive } from "./swipe";

export interface DragHost {
  /** The element that scrolls the list. */
  scroller(): HTMLElement | null;
  /** The rows that can change places, in the order they show. */
  rows(): HTMLElement[];
  /** The row went from one place to another. The host reorders its data; this runs while the rows still sit shifted. */
  drop(row: HTMLElement, from: number, to: number): void;
  /** Nothing changed: the drag ended where it began. */
  cancel?(): void;
  /** The place the row would land on changed, for showing what it means there. */
  hover?(row: HTMLElement, from: number, to: number): void;
  /** The drag is over, whichever way. */
  end?(): void;
}

const EDGE_PX = 56;
const MAX_SPEED = 16;

/**
 * Start dragging `row` with the pointer that is down. Listens on the window, so it works whether the
 * pointer started on a handle or in a long press on the row.
 */
export function startDrag(host: DragHost, row: HTMLElement, pointerId: number, startY: number): void {
  const rows = host.rows();
  const from = rows.indexOf(row);
  if (from < 0) return;
  const scroller = host.scroller();
  const rects = rows.map((element) => element.getBoundingClientRect());
  const startScroll = scroller?.scrollTop ?? 0;
  const own = rects[from];
  const gap = rects.length > 1 ? Math.max(0, (rects[1].top - rects[0].bottom) | 0) : 4;
  const step = own.height + gap;
  const moving = motion(row) > 0;
  let pointerY = startY;
  let target = from;
  let frame = 0;
  let done = false;

  setDragActive(true);
  row.classList.add("dragging-row");
  for (const other of rows) if (other !== row) other.classList.add("shifting");
  row.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.03)" }], { duration: 160 * (moving ? 1 : 0), easing: "ease-out" });

  const place = () => {
    const scrolled = (scroller?.scrollTop ?? 0) - startScroll;
    const dy = pointerY - startY + scrolled;
    row.style.transform = `translateY(${dy}px) scale(1.03)`;
    // Where its middle is now, in the coordinates of the start
    const middle = own.top + own.height / 2 + dy;
    let next = from;
    for (let i = from - 1; i >= 0; i -= 1) if (middle < rects[i].top + rects[i].height / 2) next = i;
    for (let i = from + 1; i < rects.length; i += 1) if (middle > rects[i].top + rects[i].height / 2) next = i;
    if (next !== target) {
      target = next;
      navigator.vibrate?.(5);
      host.hover?.(row, from, target);
      rows.forEach((other, i) => {
        if (other === row) return;
        let shift = 0;
        if (target > from && i > from && i <= target) shift = -step;
        if (target < from && i < from && i >= target) shift = step;
        other.style.transform = shift ? `translateY(${shift}px)` : "";
      });
    }
  };

  const scroll = () => {
    frame = 0;
    if (done || !scroller) return;
    const box = scroller.getBoundingClientRect();
    let speed = 0;
    if (pointerY < box.top + EDGE_PX) speed = -MAX_SPEED * Math.min(1, (box.top + EDGE_PX - pointerY) / EDGE_PX);
    else if (pointerY > box.bottom - EDGE_PX) speed = MAX_SPEED * Math.min(1, (pointerY - (box.bottom - EDGE_PX)) / EDGE_PX);
    if (speed) {
      const before = scroller.scrollTop;
      scroller.scrollTop += speed;
      if (scroller.scrollTop !== before) place();
      frame = requestAnimationFrame(scroll);
    }
  };

  const move = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    event.preventDefault();
    pointerY = event.clientY;
    place();
    if (!frame) frame = requestAnimationFrame(scroll);
  };

  const finish = (event: PointerEvent) => {
    if (event.pointerId !== pointerId || done) return;
    done = true;
    window.removeEventListener("pointermove", move, true);
    window.removeEventListener("pointerup", finish, true);
    window.removeEventListener("pointercancel", finish, true);
    if (frame) cancelAnimationFrame(frame);
    // A click right after letting go is not a tap on the row
    const swallow = (click: Event) => {
      click.stopPropagation();
      click.preventDefault();
    };
    window.addEventListener("click", swallow, { capture: true, once: true });
    window.setTimeout(() => window.removeEventListener("click", swallow, true), 400);
    setDragActive(false);
    host.end?.();
    const cleanup = () => {
      for (const other of rows) {
        other.classList.remove("shifting", "dragging-row");
        other.style.transform = "";
      }
    };
    if (event.type === "pointercancel" || target === from) {
      // Back to where it was, gliding
      row.classList.remove("dragging-row");
      row.classList.add("shifting");
      row.style.transform = "";
      window.setTimeout(cleanup, 260);
      host.cancel?.();
      return;
    }
    host.drop(row, from, target);
    // The host has drawn the new order and measured where the rows showed; now they may sit as drawn
    cleanup();
  };

  window.addEventListener("pointermove", move, { capture: true, passive: false });
  window.addEventListener("pointerup", finish, true);
  window.addEventListener("pointercancel", finish, true);
  place();
}
