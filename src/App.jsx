import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const BOARD_SIZE = 520
const CIRCLE_SIZE = 36
const AUTO_PLAY_DELAY_MS = 10

const clampPoints = (value) => {
  const parsed = Number.parseInt(value, 10)
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 1
  }
  return parsed
}

const createCircles = (total) => {
  const circles = []
  const maxLeft = BOARD_SIZE - CIRCLE_SIZE
  const maxTop = BOARD_SIZE - CIRCLE_SIZE

  for (let i = 1; i <= total; i += 1) {
    circles.push({
      number: i,
      x: Math.random() * maxLeft,
      y: Math.random() * maxTop,
    })
  }

  return circles
}

function App() {
  const [pointsInput, setPointsInput] = useState(5)
  const [pointsTotal, setPointsTotal] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [circles, setCircles] = useState([])
  const [nextNumber, setNextNumber] = useState(1)
  const [status, setStatus] = useState('idle')
  const [gameId, setGameId] = useState(0)
  const [autoPlay, setAutoPlay] = useState(false)

  const gameIdRef = useRef(0)
  const timerRef = useRef(null)

  const statusLabel = useMemo(() => {
    if (status === 'over') return 'GAME OVER'
    if (status === 'cleared') return 'ALL CLEARED'
    return "LET'S PLAY"
  }, [status])

  const statusClass = useMemo(() => {
    if (status === 'over') return 'status-over'
    if (status === 'cleared') return 'status-cleared'
    if (status === 'playing') return 'status-playing'
    return 'status-idle'
  }, [status])

  const startGame = useCallback((value) => {
    const total = clampPoints(value)

    setGameId((prev) => {
      const next = prev + 1
      gameIdRef.current = next
      return next
    })

    setPointsTotal(total)
    setCircles(createCircles(total))
    setNextNumber(1)
    setElapsed(0)
    setStatus('playing')
  }, [])

  const handlePlay = () => {
    startGame(pointsInput)
  }

  const handleRestart = () => {
    startGame(pointsInput)
  }

  const handlePick = useCallback(
    (number) => {
      if (status !== 'playing') return

      const target = circles.find((circle) => circle.number === number)
      if (!target) return

      if (number !== nextNumber) {
        setStatus('over')
        return
      }

      setCircles((prev) =>
        prev.filter((circle) => circle.number !== number),
      )
      setNextNumber((prev) => prev + 1)
    },
    [circles, nextNumber, status],
  )

  useEffect(() => {
    if (status !== 'playing') return
    if (pointsTotal > 0 && circles.length === 0) {
      setStatus('cleared')
    }
  }, [circles.length, pointsTotal, status])

  useEffect(() => {
    if (status !== 'playing') {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      return undefined
    }

    const startTime = performance.now()
    timerRef.current = setInterval(() => {
      setElapsed((performance.now() - startTime) / 1000)
    }, 50)

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [gameId, status])

  useEffect(() => {
    if (!autoPlay || status !== 'playing') return undefined

    const target = circles.find((circle) => circle.number === nextNumber)
    if (!target) return undefined

    const timeoutId = setTimeout(() => {
      handlePick(target.number)
    }, AUTO_PLAY_DELAY_MS)

    return() => clearTimeout(timeoutId)
  }, [autoPlay, circles, handlePick, nextNumber, status])

  return (
    <div className="app">
      <h1 className={`status ${statusClass}`}>{statusLabel}</h1>

      <div className="controls">
        <label className="field">
          Points:
          <input
            type="number"
            min="1"
            value={pointsInput}
            onChange={(event) => setPointsInput(event.target.value)}
          />
        </label>

        <div className="field">Time: {elapsed.toFixed(1)}s</div>

        <div className="field">Next: {nextNumber}</div>

        <div className="buttons">
          <button type="button" onClick={handlePlay} disabled={status === 'playing'}>
            Play
          </button>
          <button type="button" onClick={handleRestart}>
            Restart
          </button>
          <button type="button" onClick={() => setAutoPlay((prev) => !prev)}>
            {autoPlay ? 'Auto Play OFF' : 'Auto Play ON'}
          </button>
        </div>
      </div>

      <div
        className="board"
        style={{ width: BOARD_SIZE, height: BOARD_SIZE }}
      >
        {circles.map((circle) => (
          <button
            key={circle.number}
            type="button"
            className="circle"
            style={{
              left: circle.x,
              top: circle.y,
              width: CIRCLE_SIZE,
              height: CIRCLE_SIZE,
            }}
            onClick={() => handlePick(circle.number)}
            disabled={status !== 'playing'}
          >
            {circle.number}
          </button>
        ))}
      </div>
    </div>
  )
}

export default App