import { createFileRoute } from '@tanstack/react-router'
import CanvasApp from '@/components/canvas'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  return <CanvasApp />
}
