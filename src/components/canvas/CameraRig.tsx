import { useScrollCamera } from '@/hooks/useScrollCamera'

/** Desktop camera: scroll-driven path through the 5 stops. */
export function CameraRig() {
  useScrollCamera()
  return null
}
