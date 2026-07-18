import { Scene } from '@/components/canvas/Scene'
import { LoadingScreen } from '@/components/ui/LoadingScreen'
import { Overlay } from '@/components/ui/Overlay'

export default function App() {
  return (
    <>
      <Scene />
      <Overlay />
      <LoadingScreen />
    </>
  )
}
