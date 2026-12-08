"use client";

import { parseParticipants } from "@/lib/participants";
import { segmentIndexAtPointer, spinDelta } from "@/lib/wheel";
import { useEffect, useRef, useState } from "react";

const COLORS = ["#3aa0ff", "#3ec01f", "#ff9e1b", "#ff3a30", "#c44bff"];
const DEFAULT_NAMES = ["Ibrahim", "Jasim", "Abdullah", "Sajid", "Rifat"].join("\n");
const WHEEL_SIZE = 500;
const CENTER = WHEEL_SIZE / 2;
const RADIUS = 214;
const SPIN_MS = 4800;

const startSpinAnimation = (
    from: number,
    to: number,
    duration: number,
    onFrame: (angle: number) => void,
    onDone: () => void
) => {
    const startedAt = performance.now();

    const tick = (now: number) => {
        const progress = duration === 0 ? 1 : Math.min(1, (now - startedAt) / duration);
        const eased = 1 - (1 - progress) ** 3;

        onFrame(from + (to - from) * eased);

        if (progress < 1) {
            return requestAnimationFrame(tick);
        }

        onDone();
        return 0;
    };

    return requestAnimationFrame(tick);
};

export const SpinWheel = () => {
    const [draft, setDraft] = useState(DEFAULT_NAMES);
    const [rotation, setRotation] = useState(0);
    const [spinning, setSpinning] = useState(false);
    const [winner, setWinner] = useState<string | null>(null);
    const frameRef = useRef(0);
    const names = parseParticipants(draft);

    useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

    const spin = () => {
        if (spinning || names.length === 0) {
            return;
        }

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const to = rotation + spinDelta(rotation, names.length);

        setSpinning(true);
        setWinner(null);
        frameRef.current = startSpinAnimation(rotation, to, reduceMotion ? 0 : SPIN_MS, setRotation, () => {
            setSpinning(false);
            const index = segmentIndexAtPointer(to, names.length);
            setWinner(names[index] ?? null);
        });
    };

    return (
        <main className="relative min-h-screen bg-white text-black">
            <div className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center gap-10 px-6 py-16 lg:flex-row lg:items-start lg:gap-28">
                <div className="flex flex-col items-center gap-12">
                    <div className="relative h-80 w-[320px] sm:h-95 sm:w-95">
                        <div className="absolute inset-8 -z-10 translate-y-4 rounded-full bg-black/10 blur-md" />
                        <svg
                            viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
                            className="h-full w-full"
                            role="img"
                            aria-label={
                                names.length > 0
                                    ? `Spin wheel with ${names.join(", ")}`
                                    : "Spin wheel with no names yet"
                            }
                            aria-busy={spinning}
                            style={{ transform: `rotate(${rotation}deg)` }}
                        >
                            <WheelSegments names={names} />
                        </svg>
                        <svg
                            viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 h-full w-full"
                        >
                            {names.map((name, index) => (
                                <SegmentLabel
                                    key={`${name}-${index}`}
                                    name={name}
                                    index={index}
                                    count={names.length}
                                    rotation={rotation}
                                />
                            ))}
                            <circle
                                cx={CENTER}
                                cy={CENTER}
                                r={58}
                                fill="white"
                            />
                        </svg>
                        <Pointer />
                    </div>
                    <button
                        type="button"
                        onClick={spin}
                        disabled={spinning || names.length === 0}
                        className="cursor-pointer rounded-md bg-[#3a46d6] px-7 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#2f3bc4] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Spin it!
                    </button>
                    {winner ? (
                        <WinnerBanner
                            name={winner}
                            onDismiss={() => setWinner(null)}
                        />
                    ) : null}
                </div>

                <div className="w-56 lg:pt-16">
                    <label
                        htmlFor="participant-names"
                        className="mb-4 block text-center text-lg font-bold"
                    >
                        Add Names
                    </label>
                    <textarea
                        id="participant-names"
                        value={draft}
                        onChange={(event) => {
                            setDraft(event.target.value);
                            setWinner(null);
                        }}
                        readOnly={spinning}
                        spellCheck={false}
                        rows={8}
                        className="h-48 w-full resize-none rounded-sm border border-neutral-400 px-3 py-2 text-sm leading-7 text-black transition-all duration-300 outline-none hover:border-neutral-700 focus:border-neutral-700"
                    />
                </div>
            </div>
        </main>
    );
};

const WheelSegments = ({ names }: { names: string[] }) => {
    if (names.length === 0) {
        return (
            <circle
                cx={CENTER}
                cy={CENTER}
                r={RADIUS}
                fill="#f3f4f6"
                stroke="#e5e7eb"
            />
        );
    }

    if (names.length === 1) {
        return (
            <>
                <circle
                    cx={CENTER}
                    cy={CENTER}
                    r={RADIUS}
                    fill={COLORS[0]}
                    data-name={names[0]}
                />
            </>
        );
    }

    return names.map((name, index) => (
        <path
            key={`${name}-${index}`}
            d={segmentPath(index, names.length)}
            fill={COLORS[index % COLORS.length]}
            stroke={COLORS[index % COLORS.length]}
            strokeWidth={1}
            data-name={name}
        />
    ));
};

const SegmentLabel = ({
    name,
    index,
    count,
    rotation,
}: {
    name: string;
    index: number;
    count: number;
    rotation: number;
}) => {
    const midDeg = ((index + 0.5) / count) * 360 + rotation;
    const mid = ((midDeg - 90) * Math.PI) / 180;
    const textRadius = RADIUS * 0.66;
    const x = CENTER + textRadius * Math.cos(mid);
    const y = CENTER + textRadius * Math.sin(mid);
    let rotate = (((midDeg - 90) % 360) + 360) % 360;

    if (rotate > 180) {
        rotate -= 360;
    }

    if (rotate > 90 || rotate < -90) {
        rotate += 180;
    }

    const maxChars = count > 10 ? 8 : 16;
    const label = name.length > maxChars ? `${name.slice(0, maxChars - 1)}…` : name;
    const fontSize = Math.max(14, Math.min(28, 150 / count));

    return (
        <text
            x={x}
            y={y}
            fill="white"
            fontSize={fontSize}
            fontWeight={700}
            fontFamily="Arial, Helvetica, sans-serif"
            textAnchor="middle"
            dominantBaseline="middle"
            transform={`rotate(${rotate} ${x} ${y})`}
        >
            {label}
        </text>
    );
};

const WinnerBanner = ({ name, onDismiss }: { name: string; onDismiss: () => void }) => {
    return (
        <div
            role="status"
            className="relative z-10 w-full max-w-sm rounded-lg bg-[#2b2b2b] px-8 py-4 pr-12 text-center text-xl font-bold text-white shadow-xl lg:fixed lg:right-10 lg:bottom-10 lg:w-auto lg:text-left"
        >
            <p>“{name}” is Winner!</p>
            <button
                type="button"
                aria-label="Dismiss winner"
                onClick={onDismiss}
                className="absolute top-2 right-3 cursor-pointer text-lg leading-none text-white/80 hover:text-white"
            >
                ×
            </button>
        </div>
    );
};

const Pointer = () => {
    return (
        <svg
            viewBox="0 0 48 40"
            aria-hidden="true"
            className="wheel-pointer pointer-events-none absolute top-1/2 left-[calc(92.8%-14px)] h-10 w-12 -translate-y-1/2 drop-shadow-md"
        >
            <polygon
                points="4,20 42,4 42,36"
                fill="white"
                stroke="#111111"
                strokeWidth="2.5"
                strokeLinejoin="round"
            />
        </svg>
    );
};

const segmentPath = (index: number, count: number): string => {
    const start = ((index / count) * 360 - 90) * (Math.PI / 180);
    const end = (((index + 1) / count) * 360 - 90) * (Math.PI / 180);
    const largeArc = 360 / count > 180 ? 1 : 0;
    const x1 = CENTER + RADIUS * Math.cos(start);
    const y1 = CENTER + RADIUS * Math.sin(start);
    const x2 = CENTER + RADIUS * Math.cos(end);
    const y2 = CENTER + RADIUS * Math.sin(end);

    return `M ${CENTER} ${CENTER} L ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${x2} ${y2} Z`;
};
