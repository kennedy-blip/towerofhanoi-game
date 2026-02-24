import React, { useCallback } from "react";
import { cn } from "@/utils/cn";
import { Disk } from "./Disk";

interface PegProps {
  disks: number[];
  pegIndex: number;
  maxDisks: number;
  isSelected: boolean;
  canDropHere: boolean;
  isSolving: boolean;
  onSelect: (pegIndex: number) => void;
  onDrop: (fromPeg: number, toPeg: number) => void;
  label: string;
}

export const Peg: React.FC<PegProps> = ({
  disks,
  pegIndex,
  maxDisks,
  isSelected,
  canDropHere,
  isSolving,
  onSelect,
  onDrop,
  label,
}) => {
  const [isDragOver, setIsDragOver] = React.useState(false);

  const handleClick = useCallback(() => {
    if (!isSolving) {
      onSelect(pegIndex);
    }
  }, [pegIndex, onSelect, isSolving]);

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      setIsDragOver(true);
    },
    []
  );

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const fromPeg = parseInt(e.dataTransfer.getData("fromPeg"), 10);
      if (!isNaN(fromPeg)) {
        onDrop(fromPeg, pegIndex);
      }
    },
    [pegIndex, onDrop]
  );

  const pegHeight = Math.max(maxDisks + 1, 6);

  return (
    <div
      className={cn(
        "flex flex-col items-center flex-1 min-w-0"
      )}
    >
      <div className="text-sm font-semibold text-slate-400 mb-2 tracking-wide uppercase">
        {label}
      </div>
      <div
        className={cn(
          "relative w-full rounded-2xl p-3 pt-4 transition-all duration-200 cursor-pointer",
          "bg-slate-800/50 backdrop-blur border border-slate-700/50",
          isDragOver && "bg-slate-700/60 border-blue-500/50 scale-[1.02]",
          isSelected && "border-amber-400/60 bg-slate-700/60",
          canDropHere && !isDragOver && "border-emerald-500/30"
        )}
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Peg rod */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-4 w-3 rounded-t-full bg-gradient-to-r from-slate-500 to-slate-400 shadow-inner"
          style={{ height: `${pegHeight * 2.5 + 0.5}rem` }}
        />

        {/* Base */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[85%] h-3 rounded-full bg-gradient-to-r from-slate-500 via-slate-400 to-slate-500 shadow-md" />

        {/* Disk stack */}
        <div
          className="relative flex flex-col-reverse justify-start gap-1 w-full"
          style={{ minHeight: `${pegHeight * 2.5 + 1}rem` }}
        >
          {disks.map((disk, index) => (
            <Disk
              key={`${disk}-${index}`}
              size={disk}
              maxDisks={maxDisks}
              isTop={index === disks.length - 1}
              isSelected={isSelected && index === disks.length - 1}
              pegIndex={pegIndex}
              canDrag={!isSolving && index === disks.length - 1}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
