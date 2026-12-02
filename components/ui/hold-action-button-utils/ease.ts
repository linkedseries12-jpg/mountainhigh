import type { Transition } from "motion/react";

/** A quick start and a long, soft landing: for things settling into place. */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/** The press-down squeeze on a button: fast, with no wobble. */
export const SPRING_PRESS: Transition = { type: "spring", stiffness: 520, damping: 32, mass: 0.6 };
