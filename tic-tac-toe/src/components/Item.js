
export const Item = ({ handleCellClick, idx, cell, isPlayerTurn, gameOver, winningCombo }) => {
  return <button
    onClick={() => handleCellClick(idx)}
    className={`aspect-square rounded-2xl text-5xl font-bold transition-all ${cell
      ? 'bg-gray-100 cursor-not-allowed'
      : 'bg-gradient-to-br from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 cursor-pointer'
      } ${winningCombo?.includes(idx)
        ? 'bg-gradient-to-br from-yellow-200 to-yellow-300 ring-4 ring-yellow-400'
        : ''
      }`}
    disabled={!!cell || !isPlayerTurn || gameOver}
  >
    <span className={cell === 'X' ? 'text-blue-600' : 'text-red-600'}>
      {cell}
    </span>
  </button>
}
