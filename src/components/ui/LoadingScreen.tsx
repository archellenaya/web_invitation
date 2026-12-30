import { useState } from 'react'
import '../../styles/loading.css'

interface Props { completed: number; total: number }

export function LoadingScreen({ completed, total }: Props) {
  const [missing, setMissing] = useState(false)
  return (
    <div className="loading-screen">
      <div className="loading-art" aria-hidden="true">
        {missing ? <span className="loading-sweet" /> : (
          <img className="loading-lollipop" src="/images/decorations/lollipop.webp"
            width={512} height={512} alt="" onError={() => setMissing(true)} />
        )}
        <i className="loading-sparkle">✦</i><i className="loading-sparkle">✦</i>
        <i className="loading-sparkle">✦</i><i className="loading-sparkle">✦</i>
      </div>
      <p role="status" id="loading-message">Preparing a little sweetness for you...</p>
      <div className="loading-track" role="progressbar" aria-labelledby="loading-message"
        aria-valuemin={0} aria-valuemax={total} aria-valuenow={completed}>
        <div style={{ transform: 'scaleX(' + (total ? completed / total : 0) + ')' }} />
      </div>
    </div>
  )
}
