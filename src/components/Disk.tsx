import React, { useCallback } from "react";
import { cn } from "@/utils/cn";

const DISK_COLORS = [
  "from-rose-400 to-rose-600",
  "from-orange-400 to-orange-600",
  "from-amber-400 to-amber-600",
  "from-lime-400 to-lime-600",
  "from-emerald-400 to-emerald-600",
  "from-cyan-400 to-cyan-600",
  "from-blue-400 to-blue-600",
  "from-violet-400 to-violet-600",
  "from-fuchsia-400 to-fuchsia-600",
  "from-pink-400 to-pink-600",
];

interface DiskProps {
  size: number;
  maxDisks: number;
  isTop: boolean;
  isSelected: boolean;
  pegIndex: number;
  canDrag: boolean;
}

export const Disk: React.FC<DiskProps> = ({
  size,
  maxDisks,
  isTop,
  isSelected,
  pegIndex,
  canDrag,
}) => {
  const widthPercent = 30 + (size / maxDisks) * 70;
  const colorIndex = (size - 1) % DISK_COLORS.length;

  const handleDragStart = useCallback(
    (e: React.DragEvent) => {
      if (!isTop || !canDrag) {
        e.preventDefault();
        return;
      }
      e.dataTransfer.setData("fromPeg", pegIndex.toString());
      e.dataTransfer.setData("disk", size.toString());
      e.dataTransfer.effectAllowed = "move";
    },
    [isTop, canDrag, pegIndex, size]
  );

  return (
    <div
      draggable={isTop && canDrag}
      onDragStart={handleDragStart}
      className={cn(
        "relative mx-auto rounded-xl h-9 md:h-10 transition-all duration-200",
        "bg-gradient-to-b shadow-md",
        DISK_COLORS[colorIndex],
        isTop && canDrag && "cursor-grab active:cursor-grabbing hover:brightness-110 hover:scale-[1.02]",
        !isTop && "cursor-default",
        isSelected && "ring-2 ring-white ring-offset-2 ring-offset-slate-800 -translate-y-3 brightness-125 scale-[1.03]"
      )}
      style={{ width: `${widthPercent}%` }}
    >
      <div className="absolute inset-x-0 top-0 h-1/3 rounded-t-xl bg-white/20" />
      <div className="flex items-center justify-center h-full">
        <span className="text-white/90 text-xs font-bold drop-shadow">{size}</span>
      </div>
    </div>
  );
};
