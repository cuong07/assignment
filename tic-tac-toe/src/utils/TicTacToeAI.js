import { checkDraw } from "./checkDraw";
import { checkWinner } from "./checkWinner";
import { getAvailableMoves } from "./getAvailableMoves";

// AI Logic
export class TicTacToeAI {
  constructor(difficulty = 'hard') {
    this.difficulty = difficulty;
    this.positionsEvaluated = 0;
  }

  // Easy AI: Random moves with occasional mistakes
  getEasyMove(board) {
    const available = getAvailableMoves(board);

    // 70% chance to make a random move, 30% chance to make a smart move
    if (Math.random() > 0.3) {
      return available[Math.floor(Math.random() * available.length)];
    }

    // Sometimes make a smart move (block or win)
    return this.getSmartMove(board, available);
  }

  // Check for immediate win or block
  getSmartMove(board, available) {
    // Check if AI can win
    for (let move of available) {
      const testBoard = [...board];
      testBoard[move] = 'O';
      if (checkWinner(testBoard)?.winner === 'O') {
        return move;
      }
    }

    // Check if need to block player
    for (let move of available) {
      const testBoard = [...board];
      testBoard[move] = 'X';
      if (checkWinner(testBoard)?.winner === 'X') {
        return move;
      }
    }

    return available[Math.floor(Math.random() * available.length)];
  }

  // Hard AI: Minimax algorithm
  minimax(board, depth, isMaximizing) {
    this.positionsEvaluated++;

    const result = checkWinner(board);

    // Terminal states
    if (result?.winner === 'O') return 10 - depth;
    if (result?.winner === 'X') return depth - 10;
    if (checkDraw(board)) return 0;

    const available = getAvailableMoves(board);

    if (isMaximizing) {
      let maxScore = -Infinity;
      for (let move of available) {
        board[move] = 'O';
        const score = this.minimax(board, depth + 1, false);
        board[move] = null;
        maxScore = Math.max(maxScore, score);
      }
      return maxScore;
    } else {
      let minScore = Infinity;
      for (let move of available) {
        board[move] = 'X';
        const score = this.minimax(board, depth + 1, true);
        board[move] = null;
        minScore = Math.min(minScore, score);
      }
      return minScore;
    }
  }

  getHardMove(board) {
    this.positionsEvaluated = 0;
    const available = getAvailableMoves(board);
    let bestScore = -Infinity;
    let bestMove = available[0];

    console.log('--- AI Evaluation Start ---');

    for (let move of available) {
      board[move] = 'O';
      const score = this.minimax(board, 0, false);
      board[move] = null;

      console.log(`Move ${move}: Score = ${score}`);

      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }

    console.log(`Best move: ${bestMove} with score ${bestScore}`);
    console.log(`Positions evaluated: ${this.positionsEvaluated}`);
    console.log('--- AI Evaluation End ---');

    return bestMove;
  }

  getMove(board) {
    const startTime = performance.now();
    const move = this.difficulty === 'easy'
      ? this.getEasyMove(board)
      : this.getHardMove(board);
    const thinkingTime = Math.round(performance.now() - startTime);

    return { move, thinkingTime, positionsEvaluated: this.positionsEvaluated };
  }
}
