import { useState, useCallback, useRef } from "react";

export type Pegs = [number[], number[], number[]];

export interface HanoiState {
  pegs: Pegs;
  numDisks: number;
  moveCount: number;
  selectedPeg: number | null;
  dragDisk: { peg: number; disk: number } | null;
  isComplete: boolean;
  isSolving: boolean;
  optimalMoves: number;
  history: Pegs[];
}

function createInitialPegs(numDisks: number): Pegs {
  const disks = Array.from({ length: numDisks }, (_, i) => numDisks - i);
  return [disks, [], []];
}

function canMove(pegs: Pegs, from: number, to: number): boolean {
  if (from === to) return false;
  if (pegs[from].length === 0) return false;
  const disk = pegs[from][pegs[from].length - 1];
  const topDest = pegs[to][pegs[to].length - 1];
  if (topDest !== undefined && disk > topDest) return false;
  return true;
}

function moveDisk(pegs: Pegs, from: number, to: number): Pegs {
  const newPegs: Pegs = [pegs[0].slice(), pegs[1].slice(), pegs[2].slice()];
  const disk = newPegs[from].pop()!;
  newPegs[to].push(disk);
  return newPegs;
}

function generateSolveMoves(
  n: number,
  from: number,
  to: number,
  aux: number
): [number, number][] {
  if (n === 0) return [];
  return [
    ...generateSolveMoves(n - 1, from, aux, to),
    [from, to] as [number, number],
    ...generateSolveMoves(n - 1, aux, to, from),
  ];
}

export function useHanoi(initialDisks = 5) {
  const [state, setState] = useState<HanoiState>(() => ({
    pegs: createInitialPegs(initialDisks),
    numDisks: initialDisks,
    moveCount: 0,
    selectedPeg: null,
    dragDisk: null,
    isComplete: false,
    isSolving: false,
    optimalMoves: Math.pow(2, initialDisks) - 1,
    history: [createInitialPegs(initialDisks)],
  }));

  const solveTimeoutsRef = useRef<number[]>([]);

  const reset = useCallback((numDisks?: number) => {
    solveTimeoutsRef.current.forEach(clearTimeout);
    solveTimeoutsRef.current = [];
    const disks = numDisks ?? 5;
    setState({
      pegs: createInitialPegs(disks),
      numDisks: disks,
      moveCount: 0,
      selectedPeg: null,
      dragDisk: null,
      isComplete: false,
      isSolving: false,
      optimalMoves: Math.pow(2, disks) - 1,
      history: [createInitialPegs(disks)],
    });
  }, []);

  const performMove = useCallback((from: number, to: number) => {
    setState((prev) => {
      if (prev.isComplete || prev.isSolving) return prev;
      if (!canMove(prev.pegs, from, to)) return prev;
      const newPegs = moveDisk(prev.pegs, from, to);
      const newMoveCount = prev.moveCount + 1;
      const isComplete = newPegs[2].length === prev.numDisks;
      return {
        ...prev,
        pegs: newPegs,
        moveCount: newMoveCount,
        selectedPeg: null,
        dragDisk: null,
        isComplete,
        history: [...prev.history, newPegs],
      };
    });
  }, []);

  const selectPeg = useCallback(
    (pegIndex: number) => {
      setState((prev) => {
        if (prev.isComplete || prev.isSolving) return prev;

        if (prev.selectedPeg === null) {
          if (prev.pegs[pegIndex].length === 0) return prev;
          return { ...prev, selectedPeg: pegIndex };
        }

        if (prev.selectedPeg === pegIndex) {
          return { ...prev, selectedPeg: null };
        }

        if (canMove(prev.pegs, prev.selectedPeg, pegIndex)) {
          const newPegs = moveDisk(prev.pegs, prev.selectedPeg, pegIndex);
          const newMoveCount = prev.moveCount + 1;
          const isComplete = newPegs[2].length === prev.numDisks;
          return {
            ...prev,
            pegs: newPegs,
            moveCount: newMoveCount,
            selectedPeg: null,
            isComplete,
            history: [...prev.history, newPegs],
          };
        }

        // Invalid move - if clicking peg has disks, select it instead
        if (prev.pegs[pegIndex].length > 0) {
          return { ...prev, selectedPeg: pegIndex };
        }

        return { ...prev, selectedPeg: null };
      });
    },
    []
  );

  const handleDrop = useCallback(
    (fromPeg: number, toPeg: number) => {
      performMove(fromPeg, toPeg);
    },
    [performMove]
  );

  const undo = useCallback(() => {
    setState((prev) => {
      if (prev.history.length <= 1 || prev.isSolving) return prev;
      const newHistory = prev.history.slice(0, -1);
      const newPegs = newHistory[newHistory.length - 1];
      return {
        ...prev,
        pegs: newPegs,
        moveCount: prev.moveCount - 1,
        selectedPeg: null,
        isComplete: false,
        history: newHistory,
      };
    });
  }, []);

  const autoSolve = useCallback(() => {
    solveTimeoutsRef.current.forEach(clearTimeout);
    solveTimeoutsRef.current = [];

    setState((prev) => {
      const initialPegs = createInitialPegs(prev.numDisks);
      return {
        ...prev,
        pegs: initialPegs,
        moveCount: 0,
        selectedPeg: null,
        dragDisk: null,
        isComplete: false,
        isSolving: true,
        history: [initialPegs],
      };
    });

    // We need to get numDisks from state at the time of calling
    setState((prev) => {
      const moves = generateSolveMoves(prev.numDisks, 0, 2, 1);
      let currentPegs = createInitialPegs(prev.numDisks);

      moves.forEach((move, index) => {
        const timeout = window.setTimeout(() => {
          currentPegs = moveDisk(currentPegs, move[0], move[1]);
          const pegsCopy: Pegs = [
            currentPegs[0].slice(),
            currentPegs[1].slice(),
            currentPegs[2].slice(),
          ];

          setState((s) => ({
            ...s,
            pegs: pegsCopy,
            moveCount: index + 1,
            isComplete: index === moves.length - 1,
            isSolving: index !== moves.length - 1,
            history: [...s.history, pegsCopy],
          }));
        }, (index + 1) * 400);
        solveTimeoutsRef.current.push(timeout);
      });

      return prev;
    });
  }, []);

  const canMoveTo = useCallback(
    (toPeg: number): boolean => {
      if (state.selectedPeg === null) return false;
      return canMove(state.pegs, state.selectedPeg, toPeg);
    },
    [state.selectedPeg, state.pegs]
  );

  const canDragDiskTo = useCallback(
    (fromPeg: number, toPeg: number): boolean => {
      return canMove(state.pegs, fromPeg, toPeg);
    },
    [state.pegs]
  );

  return {
    ...state,
    selectPeg,
    performMove,
    handleDrop,
    reset,
    undo,
    autoSolve,
    canMoveTo,
    canDragDiskTo,
  };
}
