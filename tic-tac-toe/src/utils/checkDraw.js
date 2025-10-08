export const checkDraw = (board) => {
  return board.every(cell => cell !== null);
};