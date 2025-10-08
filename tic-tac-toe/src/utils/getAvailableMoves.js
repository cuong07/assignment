export const getAvailableMoves = (board) => {
  return board.map((cell, idx) => cell === null ? idx : null).filter(idx => idx !== null);
};
