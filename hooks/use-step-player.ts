"use client";

import { useEffect, useState } from "react";

/**
 * Drives the playhead over a recorded step array.
 *
 * Building the steps is the algorithm's job — entropy, recursion and all — so
 * the player only ever holds the finished array. Playback is a pure array walk,
 * which is what makes scrubbing backwards free.
 */
export type StepPlayer<Step> = {
	/** `null` until the algorithm has been run once. */
	steps: Step[] | null;
	step: Step | null;
	index: number;
	total: number;
	isIdle: boolean;
	isPlaying: boolean;
	isFinished: boolean;
	speed: number;
	setSpeed: (value: number) => void;
	/** Load a freshly built run and start playing it. */
	start: (steps: Step[]) => void;
	/** Play on, rewinding first if the run already finished. */
	resume: () => void;
	pause: () => void;
	/** Nudge the playhead, pausing playback. */
	stepBy: (delta: number) => void;
	/** Back to the first step, paused. */
	reset: () => void;
	/** Throw the run away and return to the idle state. */
	clear: () => void;
};

export function useStepPlayer<Step extends { kind: string }>(
	/** How long each kind of step is held on screen, in ms at 1× speed. */
	durations: Record<Step["kind"], number>,
): StepPlayer<Step> {
	const [steps, setSteps] = useState<Step[] | null>(null);
	const [index, setIndex] = useState(0);
	const [isPlaying, setIsPlaying] = useState(false);
	const [speed, setSpeed] = useState(1);

	const isFinished = steps !== null && index >= steps.length - 1;

	// Advance the playhead. Each step decides how long it lingers.
	useEffect(() => {
		if (!isPlaying || steps === null) return;
		if (index >= steps.length - 1) {
			setIsPlaying(false);
			return;
		}
		const timer = setTimeout(
			() => setIndex((current) => current + 1),
			durations[steps[index].kind as Step["kind"]] / speed,
		);
		return () => clearTimeout(timer);
	}, [isPlaying, steps, index, speed, durations]);

	return {
		steps,
		step: steps?.[index] ?? null,
		index,
		total: steps?.length ?? 0,
		isIdle: steps === null,
		isPlaying,
		isFinished,
		speed,
		setSpeed,
		start: (next) => {
			setSteps(next);
			setIndex(0);
			setIsPlaying(true);
		},
		resume: () => {
			if (isFinished) setIndex(0);
			setIsPlaying(true);
		},
		pause: () => setIsPlaying(false),
		stepBy: (delta) => {
			if (steps === null) return;
			setIsPlaying(false);
			setIndex((current) =>
				Math.min(steps.length - 1, Math.max(0, current + delta)),
			);
		},
		reset: () => {
			setIsPlaying(false);
			setIndex(0);
		},
		clear: () => {
			setIsPlaying(false);
			setSteps(null);
			setIndex(0);
		},
	};
}
