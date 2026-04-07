import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { motion, animate } from "framer-motion";

const categories = [
    "Formality",
    "Politeness",
    "Affect",
    "Strictness",
    "Clarity",
    "Vagueness",
    "Contestability"
];

// Dummy test profiles (so you can see what a scored policy looks like)
const EXAMPLES = {
    "Example: Enforcement-heavy": {
        Formality: 5,
        Politeness: 1,
        Affect: 1,
        Strictness: 5,
        Clarity: 4,
        Vagueness: 2,
        Contestability: 1
    },
    "Example: Autonomy-supportive": {
        Formality: 2,
        Politeness: 5,
        Affect: 4,
        Strictness: 2,
        Clarity: 4,
        Vagueness: 1,
        Contestability: 4
    },
    "Example: Vague + contestable": {
        Formality: 3,
        Politeness: 3,
        Affect: 2,
        Strictness: 3,
        Clarity: 2,
        Vagueness: 5,
        Contestability: 5
    }
};

function clamp01(x) {
    return Math.max(0, Math.min(1, x));
}

function usePrevious(value) {
    const ref = useRef(value);
    useEffect(() => {
        ref.current = value;
    }, [value]);
    return ref.current;
}

function AnimatedNumber({ value, className = "" }) {
    // Smoothly animates number changes
    const prev = usePrevious(value);
    const [display, setDisplay] = useState(value);

    useEffect(() => {
        const from = Number.isFinite(prev) ? prev : 0;
        const controls = animate(from, value, {
            duration: 0.5,
            ease: "easeOut",
            onUpdate: (v) => setDisplay(v)
        });
        return () => controls.stop();
    }, [value, prev]);

    return (
        <span className={className}>{Math.round(display)}</span>
    );
}

function ScoringBadge({ scoring }) {
    return (
        <div className="flex items-center justify-center">
        <motion.div
            className="text-[11px] px-3 py-1 rounded-full border border-indigo-400/30 bg-slate-900/40"
    initial={false}
    animate={{
        opacity: scoring ? 1 : 0.7,
            boxShadow: scoring
            ? "0 0 18px rgba(217,70,239,0.35)"
            : "0 0 0px rgba(0,0,0,0)"
    }}
    transition={{ duration: 0.25 }}
>
    {scoring ? "Scoring…" : "Ready"}
    </motion.div>
    </div>
);
}

export default function PerceptionMatrixVisuals() {
    const [view, setView] = useState("quadrant");
    const [scoring, setScoring] = useState(false);

    // Default baseline = 0 until a policy is scored.
    // (If you prefer baseline=3, change the 0 below to 3.)
    const [scores, setScores] = useState(
        Object.fromEntries(categories.map((c) => [c, 0]))
    );

    // Simulate a model returning scores (placeholder for your classifier)
    const scorePolicyRandom = () => {
        setScoring(true);
        setTimeout(() => {
            const next = {};
            categories.forEach((c) => {
                next[c] = Math.floor(Math.random() * 5) + 1; // 1..5
            });
            setScores(next);
            setScoring(false);
        }, 650);
    };

    const applyExample = (name) => {
        setScoring(true);
        setTimeout(() => {
            setScores(EXAMPLES[name]);
            setScoring(false);
        }, 450);
    };

    const resetBaseline = () => {
        setScoring(true);
        setTimeout(() => {
            setScores(Object.fromEntries(categories.map((c) => [c, 0])));
            setScoring(false);
        }, 350);
    };

    // Quadrant coordinates derived from two axes:
    // X axis: Enforcement (Strictness + Formality) vs Support (Politeness + Affect)
    // Y axis: Transparency (Clarity) vs Interpretive burden (Vagueness)
    // Values map 1..5 into 0..1, baseline 0 treated as 0.5 (neutral midpoint).
    const point = useMemo(() => {
        const v = (k) => {
            const raw = scores[k];
            if (raw === 0) return 0.5; // baseline midpoint so the dot sits in center
            return (raw - 1) / 4; // 1..5 -> 0..1
        };

        const enforcement = (v("Strictness") + v("Formality")) / 2;
        const support = (v("Politeness") + v("Affect")) / 2;
        const transparency = v("Clarity");
        const burden = v("Vagueness");

        const x = clamp01(0.5 + (enforcement - support) * 0.7);
        const y = clamp01(0.5 + (transparency - burden) * 0.7);

        const stance =
            x > 0.62 && y > 0.55
                ? "Directive + Transparent"
                : x > 0.62 && y <= 0.55
                    ? "Restrictive + Ambiguous"
                    : x <= 0.62 && y > 0.55
                        ? "Supportive + Transparent"
                        : "Supportive + Ambiguous";

        return { x, y, stance, enforcement, support, transparency, burden };
    }, [scores]);

    return (
        <div className="p-8 min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white grid gap-6">
        <div className="grid gap-2">
        <h1 className="text-4xl font-semibold text-center tracking-tight">
            AI Syllabus Policy Perception Matrix
    </h1>
    <ScoringBadge scoring={scoring} />
    </div>

    <p className="text-center text-sm text-indigo-200 max-w-3xl mx-auto">
        This interactive demo animates score updates across the dashboard.
        Baseline values start at <b>0</b> (meaning “not yet scored”). Once scores are
    returned (1–5), bars grow, numbers tick, and the quadrant point moves.
    </p>

    <div className="flex justify-center gap-2 flex-wrap">
        {["cards", "radar", "quadrant", "comparison"].map((v) => (
        <button
            key={v}
    onClick={() => setView(v)}
    className="px-4 py-1 rounded-2xl bg-indigo-700 hover:bg-fuchsia-600 transition text-xs shadow-lg"
        >
        {v}
        </button>
))}
    <button
        onClick={scorePolicyRandom}
    className="px-4 py-1 rounded-2xl bg-fuchsia-700 hover:bg-indigo-600 transition text-xs shadow-lg"
        >
        Score Policy (Random)
    </button>
    <button
    onClick={resetBaseline}
    className="px-4 py-1 rounded-2xl bg-slate-700 hover:bg-slate-600 transition text-xs shadow-lg"
        >
        Reset Baseline
    </button>
    </div>

    <div className="flex justify-center gap-2 flex-wrap">
        {Object.keys(EXAMPLES).map((name) => (
                <button
                    key={name}
            onClick={() => applyExample(name)}
    className="px-4 py-1 rounded-2xl bg-slate-800 border border-indigo-500/30 hover:border-fuchsia-500/60 transition text-xs shadow-lg"
        >
        {name}
        </button>
))}
    </div>

    {view === "cards" && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat, idx) => (
                    <motion.div
                        key={idx}
                initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
    >
        <Card className="rounded-2xl shadow-xl bg-slate-800 border border-indigo-500/30">
        <CardContent className="p-4">
        <h2 className="font-medium text-indigo-300">{cat}</h2>
            <div className="flex items-end justify-between">
    <p className="text-fuchsia-400 text-3xl leading-none">
    <AnimatedNumber value={scores[cat]} />
    </p>
    <motion.p
        className="text-xs text-indigo-200"
        initial={false}
        animate={{ opacity: scoring ? 0.75 : 1 }}
    >
        {scores[cat] === 0 ? "baseline" : "scored"}
        </motion.p>
        </div>
        </CardContent>
        </Card>
        </motion.div>
    ))}
        </div>
    )}

    {view === "radar" && (
        <Card className="rounded-2xl shadow-xl bg-slate-800 border border-fuchsia-500/30">
        <CardContent className="p-6">
        <p className="text-sm text-indigo-300 mb-3">
            Radar Perception Profile (animated bar-proxy)
        </p>
        <div className="grid grid-cols-7 gap-2 items-end">
        {categories.map((cat, i) => {
                const raw = scores[cat];
                const h = raw === 0 ? 0.18 : (raw / 5) * 0.95;
                return (
                    <div key={i} className="grid gap-2">
                <div className="h-28 rounded-2xl bg-slate-900/40 border border-indigo-500/20 p-1 flex items-end">
                <motion.div
                    className="w-full rounded-xl bg-gradient-to-t from-fuchsia-600 to-indigo-500"
                initial={false}
                animate={{ height: `${h * 100}%` }}
                transition={{ type: "spring", stiffness: 220, damping: 22 }}
                />
                </div>
                <div className="text-center text-[10px] text-indigo-200">
                    {cat}
                    <div className="text-fuchsia-300 font-semibold">
                <AnimatedNumber value={raw} />
                </div>
                </div>
                </div>
            );
            })}
        </div>
        </CardContent>
        </Card>
    )}

    {view === "quadrant" && (
        <Card className="rounded-2xl shadow-xl bg-slate-800 border border-indigo-500/30">
        <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
            <p className="text-sm text-indigo-300">Relational Quadrant Map</p>
    <motion.p
        className="text-xs text-indigo-200"
        initial={false}
        animate={{ opacity: scoring ? 0.8 : 1, y: scoring ? 1 : 0 }}
        transition={{ duration: 0.2 }}
    >
        {point.stance}
        </motion.p>
        </div>
        <div className="text-xs text-indigo-200 grid gap-1">
        <div>
            X: enforcement({point.enforcement.toFixed(2)}) vs
        support({point.support.toFixed(2)})
        </div>
        <div>
        Y: transparency({point.transparency.toFixed(2)}) vs
        vagueness({point.burden.toFixed(2)})
        </div>
        </div>
        </div>

        <div className="mt-4 relative w-full max-w-3xl mx-auto">
    <div className="grid grid-cols-2 gap-2">
    <div className="h-64 rounded-2xl bg-gradient-to-br from-indigo-700/60 to-slate-900 border border-indigo-500/20 flex items-start justify-start p-3 text-xs text-indigo-100">
        Supportive + Transparent
        </div>
        <div className="h-64 rounded-2xl bg-gradient-to-br from-fuchsia-700/60 to-slate-900 border border-fuchsia-500/20 flex items-start justify-start p-3 text-xs text-fuchsia-100">
        Directive + Transparent
        </div>
        <div className="h-64 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-700/40 border border-indigo-500/20 flex items-end justify-start p-3 text-xs text-indigo-100">
        Supportive + Ambiguous
        </div>
        <div className="h-64 rounded-2xl bg-gradient-to-br from-slate-900 to-fuchsia-700/40 border border-fuchsia-500/20 flex items-end justify-start p-3 text-xs text-fuchsia-100">
        Restrictive + Ambiguous
        </div>
        </div>

        <div className="pointer-events-none absolute inset-0">
    <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/15" />
    <div className="absolute top-1/2 left-0 right-0 h-px bg-white/15" />
        </div>

        {/* Pulse ring */}
        <motion.div
            className="absolute w-10 h-10 rounded-full border border-fuchsia-400/40"
        style={{
        left: `calc(${point.x * 100}% - 20px)`,
            top: `calc(${(1 - point.y) * 100}% - 20px)`
    }}
        initial={false}
        animate={{
        opacity: scoring ? [0.15, 0.45, 0.15] : 0,
            scale: scoring ? [0.9, 1.05, 0.9] : 0.9
    }}
        transition={{ duration: 0.8, repeat: scoring ? Infinity : 0 }}
        />

        {/* Moving point */}
        <motion.div
            className="absolute w-4 h-4 rounded-full bg-gradient-to-br from-fuchsia-500 to-indigo-500 shadow-[0_0_18px_rgba(217,70,239,0.55)]"
        style={{
        left: `calc(${point.x * 100}% - 8px)`,
            top: `calc(${(1 - point.y) * 100}% - 8px)`
    }}
        initial={false}
        animate={{
        scale: scoring ? 1.15 : 1,
            opacity: 1
    }}
        transition={{ type: "spring", stiffness: 240, damping: 18 }}
        title={point.stance}
        />

        <div className="mt-3 grid grid-cols-3 text-xs text-indigo-200">
    <div className="text-left">← Supportive</div>
    <div className="text-center">Relational Axis (X)</div>
    <div className="text-right">Enforcement →</div>
    </div>
    <div className="mt-1 grid grid-cols-3 text-xs text-indigo-200">
    <div className="text-left">↑ Transparent</div>
    <div className="text-center">Meaning Axis (Y)</div>
    <div className="text-right">Ambiguous ↓</div>
    </div>
    </div>
    </CardContent>
    </Card>
    )}

    {view === "comparison" && (
        <Card className="rounded-2xl shadow-xl bg-slate-800 border border-fuchsia-500/30">
        <CardContent className="p-6">
        <p className="text-sm text-indigo-300 mb-3">Gradient Heat Spectrum (animated)</p>
    <div className="grid grid-cols-7 gap-2">
        {categories.map((cat, i) => {
                const raw = scores[cat];
                const h = raw === 0 ? 0.18 : raw / 5;
                return (
                    <div key={i} className="grid gap-2">
                <div className="h-24 rounded-2xl bg-slate-900/40 border border-indigo-500/20 p-1 flex items-end">
                <motion.div
                    className="w-full rounded-xl bg-gradient-to-t from-fuchsia-600 to-indigo-500"
                initial={false}
                animate={{ height: `${h * 100}%` }}
                transition={{ type: "spring", stiffness: 220, damping: 22 }}
                />
                </div>
                <div className="text-center text-[10px] text-indigo-200">
                    {cat}
                    <div className="text-fuchsia-300 font-semibold">
                <AnimatedNumber value={raw} />
                </div>
                </div>
                </div>
            );
            })}
        </div>
        </CardContent>
        </Card>
    )}

    <Card className="rounded-2xl shadow-xl bg-slate-800 border border-indigo-500/30">
    <CardContent className="p-5 text-xs text-indigo-200 grid gap-2">
    <p className="font-semibold text-indigo-300">
        How scoring updates the visuals (dummy definitions)
    </p>
    <ul className="list-disc pl-4 grid gap-1">
        <li>
            <b>Formality</b>: institutional/procedural tone (e.g., “must,” “policy,” “violation”).
    </li>
    <li>
    <b>Politeness</b>: face-saving, respect, or supportive wording (e.g., “please,” “you may,” “we encourage”).
    </li>
    <li>
    <b>Affect</b>: emotional/motivational framing (e.g., “support your learning,” “build confidence”).
    </li>
    <li>
    <b>Strictness</b>: prohibitions + enforcement (e.g., “not permitted,” “zero tolerance”).
    </li>
    <li>
    <b>Clarity</b>: explicit allowed vs disallowed behaviors (clear examples, boundaries).
    </li>
    <li>
    <b>Vagueness</b>: ambiguous terms (e.g., “appropriate use,” “misuse,” “as needed”).
    </li>
    <li>
    <b>Contestability</b>: negotiation space (e.g., “case-by-case,” “talk with me,” appeal routes).
    </li>
    </ul>
    <p>
    In this prototype, score updates are animated: numbers tick to their
    new values, bars spring to new heights, and the quadrant point moves with
        a glow/pulse during scoring.
    </p>
    </CardContent>
    </Card>
    </div>
);
}
