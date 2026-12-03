import { HashRouter } from 'react-router-dom'
import { MotionConfig } from 'motion/react'

import AppRoutes from './routes/AppRoutes'
import useSmoothScroll from './hooks/useSmoothScroll'

function App() {
  useSmoothScroll()

  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </MotionConfig>
  )
}

export default App
