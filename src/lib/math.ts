import { MathUtils, Vector3 } from 'three'

/** Frame-rate independent damp of a Vector3 toward a target. */
export function damp3(current: Vector3, target: Vector3, lambda: number, delta: number): void {
  current.x = MathUtils.damp(current.x, target.x, lambda, delta)
  current.y = MathUtils.damp(current.y, target.y, lambda, delta)
  current.z = MathUtils.damp(current.z, target.z, lambda, delta)
}

export function smoothstep01(t: number): number {
  const x = MathUtils.clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}
