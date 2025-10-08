import React, { useState, useEffect } from 'react';
import { checkWinner } from '../utils/checkWinner';
import { checkDraw } from '../utils/checkDraw';
import { TicTacToeAI } from '../utils/TicTacToeAI';
import { Item } from './Item';

export default function TicTacToeGame() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(null);
  const [winningCombo, setWinningCombo] = useState(null);
  const [difficulty, setDifficulty] = useState('hard');
  const [stats, setStats] = useState({ wins: 0, losses: 0, draws: 0, streak: 0 });
  const [metrics, setMetrics] = useState({ positions: 0, thinkingTime: 0 });
  const [ai] = useState(new TicTacToeAI(difficulty));

  useEffect(() => {
    ai.difficulty = difficulty;
  }, [difficulty, ai]);

  useEffect(() => {
    const saved = localStorage.getItem('tictactoe-stats');
    if (saved) {
      setStats(JSON.parse(saved));
    }
  }, []);

  // AI move
  useEffect(() => {
    if (!isPlayerTurn && !gameOver) {
      const timer = setTimeout(() => {
        const { move, thinkingTime, positionsEvaluated } = ai.getMove([...board]);
        makeMove(move, 'O');
        setMetrics({ positions: positionsEvaluated, thinkingTime });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, gameOver, board]);

  const makeMove = (index, player) => {
    const newBoard = [...board];
    newBoard[index] = player;
    setBoard(newBoard);

    const result = checkWinner(newBoard);
    if (result) {
      setGameOver(true);
      setWinner(result.winner);
      setWinningCombo(result.combination);
      updateStats(result.winner);
    } else if (checkDraw(newBoard)) {
      setGameOver(true);
      setWinner('draw');
      updateStats('draw');
    } else {
      setIsPlayerTurn(!isPlayerTurn);
    }
  };

  const handleCellClick = (index) => {
    if (board[index] || !isPlayerTurn || gameOver) return;
    makeMove(index, 'X');
  };

  const updateStats = (result) => {
    const newStats = { ...stats };

    if (result === 'X') {
      newStats.wins++;
      newStats.streak = newStats.streak >= 0 ? newStats.streak + 1 : 1;
    } else if (result === 'O') {
      newStats.losses++;
      newStats.streak = newStats.streak <= 0 ? newStats.streak - 1 : -1;
    } else {
      newStats.draws++;
      newStats.streak = 0;
    }

    setStats(newStats);
    localStorage.setItem('tictactoe-stats', JSON.stringify(newStats));
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setGameOver(false);
    setWinner(null);
    setWinningCombo(null);
    setMetrics({ positions: 0, thinkingTime: 0 });
  };

  const resetStats = () => {
    const newStats = { wins: 0, losses: 0, draws: 0, streak: 0 };
    setStats(newStats);
    localStorage.setItem('tictactoe-stats', JSON.stringify(newStats));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500  to-pink-500 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2">TicTacToe AI</h1>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="flex gap-3 mb-6">
            <button
              onClick={() => !gameOver && board.every(c => c === null) && setDifficulty('easy')}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${difficulty === 'easy'
                ? 'bg-green-500 text-white shadow-lg scale-105'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              disabled={gameOver || !board.every(c => c === null)}
            >
              Easy Mode
            </button>
            <button
              onClick={() => !gameOver && board.every(c => c === null) && setDifficulty('hard')}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${difficulty === 'hard'
                ? 'bg-red-500 text-white shadow-lg scale-105'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              disabled={gameOver || !board.every(c => c === null)}
            >
              Hard Mode
            </button>
          </div>

          <div className="text-center mb-6">
            {!gameOver ? (
              <div className="text-2xl font-bold text-gray-800">
                {isPlayerTurn ? (
                  <span className="text-blue-600">Your Turn (X)</span>
                ) : (
                  <span className="text-red-600">AI Thinking... (O)</span>
                )}
              </div>
            ) : (
              <div className="text-3xl font-bold">
                {winner === 'X' && <span className="text-green-600">You Win!</span>}
                {winner === 'O' && <span className="text-red-600">AI Wins!</span>}
                {winner === 'draw' && <span className="text-yellow-600">Draw!</span>}
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6 max-w-md mx-auto">
            {board.map((cell, idx) => (
              <Item
                key={idx}
                idx={idx}
                cell={cell}
                isPlayerTurn={isPlayerTurn}
                gameOver={gameOver}
                winningCombo={winningCombo}
                handleCellClick={handleCellClick}
              />
            ))}
          </div>

          {difficulty === 'hard' && metrics.positions > 0 && (
            <div className="bg-purple-50 rounded-xl p-4 mb-6">
              <h3 className="font-semibold text-purple-900 mb-2">AI Performance</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-purple-600">Positions Evaluated</div>
                  <div className="text-2xl font-bold text-purple-900">{metrics.positions}</div>
                </div>
                <div>
                  <div className="text-purple-600">Thinking Time</div>
                  <div className="text-2xl font-bold text-purple-900">{metrics.thinkingTime}ms</div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-4 gap-3 mb-6">
            <div className="bg-green-50 rounded-xl p-3 text-center">
              <div className="text-green-600 text-sm font-medium">Wins</div>
              <div className="text-2xl font-bold text-green-700">{stats.wins}</div>
            </div>
            <div className="bg-red-50 rounded-xl p-3 text-center">
              <div className="text-red-600 text-sm font-medium">Losses</div>
              <div className="text-2xl font-bold text-red-700">{stats.losses}</div>
            </div>
            <div className="bg-yellow-50 rounded-xl p-3 text-center">
              <div className="text-yellow-600 text-sm font-medium">Draws</div>
              <div className="text-2xl font-bold text-yellow-700">{stats.draws}</div>
            </div>
            <div className="bg-purple-50 rounded-xl p-3 text-center">
              <div className="text-purple-600 text-sm font-medium">Streak</div>
              <div className={`text-2xl font-bold ${stats.streak > 0 ? 'text-green-700' : stats.streak < 0 ? 'text-red-700' : 'text-gray-700'}`}>
                {stats.streak > 0 ? '+' : ''}{stats.streak}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={resetGame}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-600 hover:to-purple-600 transition-all shadow-lg hover:shadow-xl"
            >
              New Game
            </button>
            <button
              onClick={resetStats}
              className="bg-gray-200 text-gray-700 py-3 px-6 rounded-xl font-semibold hover:bg-gray-300 transition-all"
            >
              Reset Stats
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}