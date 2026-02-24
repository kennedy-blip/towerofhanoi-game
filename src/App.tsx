import { useHanoi } from "@/hooks/useHanoi";
import { Peg } from "@/components/Peg";
import { cn } from "@/utils/cn";
import { useState } from "react";

const PEG_LABELS = ["Source", "Auxiliary", "Target"];

export function App() {
  const {
    pegs,
    numDisks,
    moveCount,
    selectedPeg,
    isComplete,
    isSolving,
    optimalMoves,
    selectPeg,
    handleDrop,
    reset,
    undo,
    autoSolve,
    canMoveTo,
    history,
  } = useHanoi(4);

  const [diskCount, setDiskCount] = useState(4);

  const canUndo = history.length > 1 && !isSolving && !isComplete;
  const efficiency =
    moveCount > 0
      ? Math.max(0, Math.round((optimalMoves / moveCount) * 100))
      : 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex flex-col">
      {/* Header */}
      <header className="text-center pt-6 pb-2 px-4">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-400 bg-clip-text text-transparent drop-shadow-lg">
          🗼 Tower of Hanoi
        </h1>
        <p className="text-slate-400 text-sm mt-1 max-w-md mx-auto">
          Move all disks from Source to Target. A larger disk cannot be placed on a smaller one.
        </p>
      </header>

      {/* Stats Bar */}
      <div className="flex flex-wrap items-center justify-center gap-3 md:gap-5 px-4 py-3">
        <StatCard label="Moves" value={moveCount} accent="text-blue-400" />
        <StatCard
          label="Optimal"
          value={optimalMoves}
          accent="text-emerald-400"
        />
        <StatCard
          label="Efficiency"
          value={`${efficiency}%`}
          accent={
            efficiency >= 100
              ? "text-emerald-400"
              : efficiency >= 70
              ? "text-amber-400"
              : "text-rose-400"
          }
        />
        <StatCard label="Disks" value={numDisks} accent="text-violet-400" />
      </div>

      {/* Completion banner */}
      {isComplete && (
        <div className="mx-4 mb-2">
          <div
            className={cn(
              "max-w-2xl mx-auto text-center py-3 px-4 rounded-xl",
              "bg-gradient-to-r from-emerald-500/20 via-green-500/20 to-emerald-500/20",
              "border border-emerald-500/40",
              "animate-pulse"
            )}
          >
            <span className="text-2xl">🎉</span>{" "}
            <span className="font-bold text-emerald-300 text-lg">
              Puzzle Complete!
            </span>{" "}
            <span className="text-emerald-200">
              {moveCount === optimalMoves
                ? "Perfect! You solved it in the optimal number of moves!"
                : `Solved in ${moveCount} moves (optimal: ${optimalMoves})`}
            </span>
          </div>
        </div>
      )}

      {/* Game Board */}
      <div className="flex-1 flex items-start justify-center px-2 md:px-6 pt-2 pb-4">
        <div className="flex gap-2 md:gap-4 w-full max-w-5xl">
          {pegs.map((pegDisks, index) => (
            <Peg
              key={index}
              disks={pegDisks}
              pegIndex={index}
              maxDisks={numDisks}
              isSelected={selectedPeg === index}
              canDropHere={
                selectedPeg !== null && selectedPeg !== index && canMoveTo(index)
              }
              isSolving={isSolving}
              onSelect={selectPeg}
              onDrop={handleDrop}
              label={PEG_LABELS[index]}
            />
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="px-4 pb-6">
        <div className="max-w-2xl mx-auto space-y-4">
          {/* Disk count selector */}
          <div className="flex items-center justify-center gap-3">
            <label className="text-slate-400 text-sm font-medium">
              Number of Disks:
            </label>
            <div className="flex gap-1">
              {[3, 4, 5, 6, 7, 8].map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    setDiskCount(n);
                    reset(n);
                  }}
                  disabled={isSolving}
                  className={cn(
                    "w-9 h-9 rounded-lg font-bold text-sm transition-all",
                    n === numDisks
                      ? "bg-gradient-to-b from-amber-400 to-amber-600 text-slate-900 shadow-lg shadow-amber-500/30"
                      : "bg-slate-700/60 text-slate-300 hover:bg-slate-600/80 hover:text-white",
                    isSolving && "opacity-50 cursor-not-allowed"
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <button
              onClick={() => reset(diskCount)}
              disabled={isSolving}
              className={cn(
                "px-5 py-2.5 rounded-xl font-semibold text-sm transition-all",
                "bg-slate-700/60 hover:bg-slate-600/80 text-slate-200 hover:text-white",
                "border border-slate-600/50 hover:border-slate-500/50",
                "active:scale-95",
                isSolving && "opacity-50 cursor-not-allowed"
              )}
            >
              🔄 Reset
            </button>

            <button
              onClick={undo}
              disabled={!canUndo}
              className={cn(
                "px-5 py-2.5 rounded-xl font-semibold text-sm transition-all",
                "bg-slate-700/60 hover:bg-slate-600/80 text-slate-200 hover:text-white",
                "border border-slate-600/50 hover:border-slate-500/50",
                "active:scale-95",
                !canUndo && "opacity-40 cursor-not-allowed"
              )}
            >
              ↩️ Undo
            </button>

            <button
              onClick={autoSolve}
              disabled={isSolving}
              className={cn(
                "px-5 py-2.5 rounded-xl font-semibold text-sm transition-all",
                "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500",
                "text-white shadow-lg shadow-indigo-500/30",
                "active:scale-95",
                isSolving && "opacity-50 cursor-not-allowed animate-pulse"
              )}
            >
              {isSolving ? "⏳ Solving..." : "🤖 Auto-Solve"}
            </button>
          </div>

          {/* Instructions */}
          <div className="text-center text-xs text-slate-500 space-y-0.5">
            <p>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-700/80 text-slate-400 text-[10px]">Click</kbd>{" "}
              a peg to select the top disk, then click destination peg.
            </p>
            <p>
              Or <kbd className="px-1.5 py-0.5 rounded bg-slate-700/80 text-slate-400 text-[10px]">Drag</kbd>{" "}
              the top disk from one peg and drop it on another.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent: string;
}) {
  return (
    <div className="flex flex-col items-center bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl px-4 py-2 min-w-[80px]">
      <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
        {label}
      </span>
      <span className={cn("text-xl font-bold tabular-nums", accent)}>
        {value}
      </span>
    </div>
  );
}
