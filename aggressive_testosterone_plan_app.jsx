import React, { useState, useEffect } from "react";

// Single-file React component (Tailwind CSS assumed to be available in the app)
// Default export a page component that renders the full aggressive 7-day plan,
// 4-week progression, 1RM-based weight calculator and printable layout.

const DEFAULT_ONE_RMS = { squat: 160, bench: 120, deadlift: 200, clean: 100 };

const PLAN_DAYS = [
  {
    id: 1,
    title: "Day 1 — Heavy Lower (Max Strength)",
    bullets: [
      "Back Squat 5×5 @ 80–85% 1RM (RPE 8) — 3–4 min rest",
      "Paused Front Squat 3×3 @ 75–80% 1RM — 2.5–3 min rest",
      "Romanian Deadlift 4×6 — 90–120s rest",
      "Heavy Farmer's Carry 4×40–60 m — 90–120s rest",
      "Core: 3×20s weighted plank or 3×12 hanging leg raises",
    ],
  },
  {
    id: 2,
    title: "Day 2 — Heavy Upper (Push/Pull Strength + Density Finisher)",
    bullets: [
      "Bench Press 5×5 @ 78–83% 1RM (RPE 8) — 3 min rest",
      "Weighted Pull-ups 5×5–6 or T-bar rows 5×6 — 2.5–3 min rest",
      "Strict Overhead Press 4×6 (or Push Press 4×4) — 2 min rest",
      "Bent-over/Chest-supported Row 4×6–8 — 90s rest",
      "Density Finisher (12 min AMRAP): 6 push-ups, 6 KB swings, 6 DB rows",
    ],
  },
  {
    id: 3,
    title: "Day 3 — Sprint / Explosive Power",
    bullets: [
      "Full sprint warm-up + mobility 10–15 min",
      "Hill Sprints: 8×12–15s all-out, walk-back recovery (~2–3 min)",
      "Broad Jumps 5×3 explosive — full rest",
      "Med-ball slams 4×8–10 (max intent)",
      "Single-leg RDL 3×8 each (posterior chain maintenance)",
    ],
  },
  {
    id: 4,
    title: "Day 4 — Heavy Deadlift + Posterior Chain",
    bullets: [
      "Deadlift 5×3 @ 85–90% 1RM (RPE 8–9) — 3–4 min rest",
      "Deficit Deadlift / Rack Pulls 3×3 OR Heavy Hip Thrusts 4×6–8",
      "Glute-ham raise / Nordic 3×6–8",
      "Sled Push/Drag 6×20–40 m heavy",
      "Heavy loaded carry 3×60s",
    ],
  },
  {
    id: 5,
    title: "Day 5 — Power / Olympic / Contrast (Speed)",
    bullets: [
      "Power Clean / Hang Clean 6×2 @ 70–82% 1RM (or KB swings 6×6 if unskilled)",
      "Push Press 4×4 (explosive)",
      "Contrast Squat: Back Squat 6×2 @ 60–65% with max intent",
      "Weighted Chin-ups 4×6",
      "Accessory: Face pulls 3×15, Triceps 3×10",
    ],
  },
  {
    id: 6,
    title: "Day 6 — High-Intensity Conditioning + Hypertrophy",
    bullets: [
      "Circuit (4 rounds): Farmer's carry 40 m, KB swings 20, Sled push 30 m — 90s rest",
      "Optional hypertrophy block: 3×10–12 incline press / single-arm row / leg press",
      "Finisher: 4 min Tabata bike or assault bike (if tolerated)",
    ],
  },
  {
    id: 7,
    title: "Day 7 — Active Recovery / Restoration",
    bullets: [
      "30–50 min low-effort walk / bike + mobility, foam rolling",
      "Optional sauna / contrast showers, prioritize 8–9 hours of sleep",
      "No heavy lifting — CNS reset",
    ],
  },
];

function roundToNearest(value, step) {
  return Math.round(value / step) * step;
}

function pctToWeight(oneRM, pct, unit, roundingStep = 2.5) {
  if (!oneRM || !pct) return "—";
  const raw = (oneRM * pct) / 100;
  const rounded = roundToNearest(raw, roundingStep);
  return `${rounded} ${unit}`;
}

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

export default function TestosteronePlanApp() {
  const [unit, setUnit] = useState("kg");
  const [oneRM, setOneRM] = useState(DEFAULT_ONE_RMS);
  const [roundStep, setRoundStep] = useState(2.5); // kg or lb rounding
  const [expandedDay, setExpandedDay] = useState(1);
  const [level, setLevel] = useState("intermediate");
  const [showCalc, setShowCalc] = useState(true);

  useEffect(() => {
    if (unit === "lb") setRoundStep(5);
    else setRoundStep(2.5);
  }, [unit]);

  function handleOneRmChange(lift, val) {
    const num = Number(val);
    setOneRM((s) => ({ ...s, [lift]: isNaN(num) ? "" : num }));
  }

  function generateWeekWeights(dayId) {
    // returns example main-lift weights for main exercises on the day
    const day = PLAN_DAYS.find((d) => d.id === dayId);
    if (!day) return [];
    // map keywords to lift 1RMs
    const lines = [];
    day.bullets.forEach((b) => {
      if (/Back Squat/i.test(b)) {
        lines.push({ name: "Back Squat", calc: pctToWeight(oneRM.squat, 82.5, unit, roundStep) });
      } else if (/Front Squat/i.test(b)) {
        lines.push({ name: "Front Squat (paused)", calc: pctToWeight(oneRM.squat, 77.5, unit, roundStep) });
      } else if (/Romanian Deadlift/i.test(b) || /RDL/i.test(b)) {
        lines.push({ name: "RDL", calc: pctToWeight(oneRM.deadlift, 60, unit, roundStep) });
      } else if (/Bench Press/i.test(b)) {
        lines.push({ name: "Bench Press", calc: pctToWeight(oneRM.bench, 80.5, unit, roundStep) });
      } else if (/Pull-?ups/i.test(b) || /Weighted Pull-ups/i.test(b)) {
        lines.push({ name: "Weighted Pull-ups / Rows", calc: "Bodyweight + load (prog.)" });
      } else if (/Deadlift/i.test(b)) {
        lines.push({ name: "Deadlift", calc: pctToWeight(oneRM.deadlift, 87.5, unit, roundStep) });
      } else if (/Power Clean/i.test(b) || /Clean/i.test(b)) {
        lines.push({ name: "Power Clean", calc: pctToWeight(oneRM.clean, 76, unit, roundStep) });
      }
    });
    return lines;
  }

  function generateProgression(week) {
    // week 1 baseline, week 2 +2.5-5, week 3 +5-7.5, week4 deload
    const factor = {
      1: 0,
      2: 2.5,
      3: 5,
      4: -10,
    }[week];
    const out = {};
    Object.keys(oneRM).forEach((k) => {
      const val = Number(oneRM[k]) || 0;
      const add = (Math.abs(val) * (factor / 100)) || 0; // if using percent
      // The simpler approach: add fixed kg values for progression relative to unit
      let step = unit === "kg" ? (week === 2 ? 2.5 : week === 3 ? 5 : week === 4 ? -10 : 0) : unit === "lb" ? (week === 2 ? 5 : week === 3 ? 10 : week === 4 ? -20 : 0) : 0;
      const value = clamp(Math.round((val + step) * 10) / 10, 0, 9999);
      out[k] = `${value} ${unit}`;
    });
    return out;
  }

  function printPage() {
    window.print();
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-6xl mx-auto bg-white shadow-lg rounded-2xl overflow-hidden">
        <header className="p-6 border-b">
          <h1 className="text-2xl font-extrabold">Aggressive 7‑Day Testosterone‑Priming Plan</h1>
          <p className="mt-2 text-slate-600">Very aggressive, high‑intensity microcycle — built for strength, power and endocrine stimulus.</p>
        </header>

        <main className="p-6 grid gap-6 md:grid-cols-3">
          <section className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1">
                <label className="text-sm font-medium text-slate-700">Lifter level</label>
                <select value={level} onChange={(e) => setLevel(e.target.value)} className="mt-1 block w-44 rounded-md border px-3 py-2">
                  <option value="beginner">Beginner (scale down)</option>
                  <option value="intermediate">Intermediate (recommended)</option>
                  <option value="advanced">Advanced (push limits)</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-sm">Unit</label>
                <div className="inline-flex rounded-md border">
                  <button className={`px-3 py-2 ${unit === "kg" ? "bg-slate-800 text-white" : "text-slate-700"}`} onClick={() => setUnit("kg")}>kg</button>
                  <button className={`px-3 py-2 ${unit === "lb" ? "bg-slate-800 text-white" : "text-slate-700"}`} onClick={() => setUnit("lb")}>lb</button>
                </div>
              </div>

              <div className="ml-auto">
                <button onClick={() => setShowCalc((s) => !s)} className="px-3 py-2 rounded-md border">{showCalc ? "Hide" : "Show"} 1RM Calculator</button>
                <button onClick={printPage} className="ml-2 px-3 py-2 rounded-md bg-slate-800 text-white">Print</button>
              </div>
            </div>

            {/* Plan Accordion */}
            <div className="space-y-3">
              {PLAN_DAYS.map((day) => (
                <article key={day.id} className="border rounded-lg">
                  <button
                    onClick={() => setExpandedDay(expandedDay === day.id ? null : day.id)}
                    className="w-full text-left p-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{day.title}</h3>
                      <p className="text-sm text-slate-500 mt-1">High intensity — follow warm-up and autoregulation rules.</p>
                    </div>
                    <div className="text-slate-400">{expandedDay === day.id ? "▲" : "▼"}</div>
                  </button>

                  {expandedDay === day.id && (
                    <div className="p-4 border-t bg-slate-50">
                      <ul className="list-disc pl-6 space-y-2">
                        {day.bullets.map((b, i) => (
                          <li key={i} className="text-sm text-slate-700">{b}</li>
                        ))}
                      </ul>

                      <div className="mt-4 border-t pt-4">
                        <h4 className="font-medium">Estimated main-lift weights</h4>
                        <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-3">
                          {generateWeekWeights(day.id).map((w, i) => (
                            <div key={i} className="p-3 bg-white rounded-md shadow-sm">
                              <div className="text-sm font-semibold">{w.name}</div>
                              <div className="text-slate-500 text-sm mt-1">{w.calc}</div>
                            </div>
                          ))}
                          {generateWeekWeights(day.id).length === 0 && (
                            <div className="p-3 text-slate-500">No direct weight calc for this day (conditioning / carries / sprints).</div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>

            {/* 4-week progression block */}
            <div className="mt-6 p-4 border rounded-lg bg-white">
              <h3 className="font-semibold">4‑Week Progression (very aggressive)</h3>
              <p className="text-sm text-slate-500 mt-1">Simple progression example — track RPE and autoregulate. Week 4 is mandatory deload.</p>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((w) => (
                  <div key={w} className="p-3 rounded-md border">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold">Week {w}</div>
                      <div className="text-sm text-slate-500">{w === 4 ? "Deload" : w === 1 ? "Build" : w === 2 ? "+ small load" : "+ push"}</div>
                    </div>

                    <div className="mt-3 text-sm text-slate-700">
                      <ul className="list-disc pl-5 space-y-1">
                        <li>Squat ≈ {generateProgression(w).squat}</li>
                        <li>Bench ≈ {generateProgression(w).bench}</li>
                        <li>Deadlift ≈ {generateProgression(w).deadlift}</li>
                        <li>Clean ≈ {generateProgression(w).clean}</li>
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Warm-up, Nutrition & Monitoring */}
            <div className="mt-6 p-4 border rounded-lg bg-white">
              <h3 className="font-semibold">Warm-up / Nutrition / Monitoring</h3>
              <ul className="list-disc pl-5 mt-3 text-sm text-slate-700 space-y-2">
                <li><strong>Warm-up:</strong> 5–8 min light cardio, dynamic mobility, progressive warm-up sets.</li>
                <li><strong>Protein:</strong> 1.6–2.2 g/kg/day. Calories at maintenance or slight surplus.</li>
                <li><strong>Sleep:</strong> 7–9 hrs (aim 8). Avoid alcohol near heavy sessions.</li>
                <li><strong>Supplements:</strong> Creatine 5 g/day, Vitamin D if deficient, fish oil.</li>
                <li><strong>Monitoring:</strong> Track RPE, resting HR, mood, performance — autoregulate if drops occur.</li>
              </ul>
            </div>
          </section>

          {/* Sidebar */}
          <aside className="space-y-4">
            <div className="p-4 bg-gradient-to-br from-slate-900 to-slate-700 text-white rounded-lg">
              <h4 className="font-semibold">1RM Calculator</h4>
              <p className="text-sm mt-2 text-slate-200">Enter your estimated 1RMs (used to auto-calc training percentages).</p>

              {showCalc && (
                <div className="mt-3 space-y-2">
                  <label className="text-xs text-slate-200">Back Squat ({unit})</label>
                  <input value={oneRM.squat} onChange={(e) => handleOneRmChange("squat", e.target.value)} className="w-full rounded-md p-2 text-slate-900" />

                  <label className="text-xs text-slate-200">Bench Press ({unit})</label>
                  <input value={oneRM.bench} onChange={(e) => handleOneRmChange("bench", e.target.value)} className="w-full rounded-md p-2 text-slate-900" />

                  <label className="text-xs text-slate-200">Deadlift ({unit})</label>
                  <input value={oneRM.deadlift} onChange={(e) => handleOneRmChange("deadlift", e.target.value)} className="w-full rounded-md p-2 text-slate-900" />

                  <label className="text-xs text-slate-200">Power Clean ({unit})</label>
                  <input value={oneRM.clean} onChange={(e) => handleOneRmChange("clean", e.target.value)} className="w-full rounded-md p-2 text-slate-900" />
                </div>
              )}

              <div className="mt-4 text-sm text-slate-300">
                <div>Round to nearest: {roundStep} {unit}</div>
                <div className="mt-2">Tip: If you don’t know 1RM, estimate conservatively and use RPE auto-regulation.</div>
              </div>
            </div>

            <div className="p-4 border rounded-lg bg-white">
              <h4 className="font-semibold">Quick Tools</h4>
              <div className="mt-3 space-y-2">
                <button onClick={() => {setExpandedDay(1); window.scrollTo({top:0, behavior:'smooth'})}} className="w-full px-2 py-2 rounded-md border">Jump to Day 1</button>
                <button onClick={() => {setExpandedDay(4); window.scrollTo({top:0, behavior:'smooth'})}} className="w-full px-2 py-2 rounded-md border">Jump to Day 4</button>
                <button onClick={() => {setExpandedDay(5); window.scrollTo({top:0, behavior:'smooth'})}} className="w-full px-2 py-2 rounded-md border">Jump to Day 5</button>
              </div>
            </div>

            <div className="p-4 border rounded-lg bg-white text-sm">
              <h4 className="font-semibold">Safety & Autoregulation</h4>
              <ul className="list-disc pl-5 mt-3 text-slate-600 space-y-2">
                <li>If RPE jumps >1.5 or reps drop, reduce load and consider extra rest.</li>
                <li>Replace cleans with KB swings if technique is not solid.</li>
                <li>Seek coach for Olympic lift technique if attempting heavy loads.</li>
              </ul>
            </div>
          </aside>
        </main>

        <footer className="p-6 border-t text-sm text-slate-500">
          <div className="max-w-6xl mx-auto">This app renders an aggressive 7‑day microcycle. Use responsibly and consult healthcare provider if you have medical concerns.</div>
        </footer>
      </div>
    </div>
  );
}
