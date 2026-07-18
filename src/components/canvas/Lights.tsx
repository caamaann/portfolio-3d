import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { AmbientLight, Color, DirectionalLight, MathUtils, PointLight } from 'three'
import { DAY, LAMP_POSITION, NIGHT, REALISTIC_LIGHT_SCALE, lightingState } from '@/lib/lighting'
import { roomRegistry } from '@/lib/roomRegistry'
import { useAppStore } from '@/store/useAppStore'

/**
 * Two lighting presets (day/night), damped over ~1s — never an instant swap.
 * Also scales the emissive materials registered by the active Room and
 * lerps the scene background color.
 */
export function Lights() {
  const ambientRef = useRef<AmbientLight>(null)
  const keyRef = useRef<DirectionalLight>(null)
  const fillRef = useRef<PointLight>(null)
  const lampRef = useRef<PointLight>(null)
  const scene = useThree((s) => s.scene)

  const colors = useMemo(
    () => ({
      dayAmbient: new Color(DAY.ambientColor),
      nightAmbient: new Color(NIGHT.ambientColor),
      dayKey: new Color(DAY.keyColor),
      nightKey: new Color(NIGHT.keyColor),
      dayFill: new Color(DAY.fillColor),
      nightFill: new Color(NIGHT.fillColor),
      lamp: new Color(DAY.lampColor),
      dayBg: new Color(DAY.backgroundColor),
      nightBg: new Color(NIGHT.backgroundColor),
      bg: new Color(DAY.backgroundColor),
    }),
    [],
  )

  useFrame((_, delta) => {
    const { mode, style } = useAppStore.getState()
    lightingState.nightT = MathUtils.damp(
      lightingState.nightT,
      mode === 'night' ? 1 : 0,
      4,
      delta,
    )
    const t = lightingState.nightT
    const scale = style === 'realistic' ? REALISTIC_LIGHT_SCALE : 1

    const ambient = ambientRef.current
    const key = keyRef.current
    const fill = fillRef.current
    const lamp = lampRef.current
    if (!ambient || !key || !fill || !lamp) return

    ambient.color.lerpColors(colors.dayAmbient, colors.nightAmbient, t)
    ambient.intensity = MathUtils.lerp(DAY.ambientIntensity, NIGHT.ambientIntensity, t) * scale

    key.color.lerpColors(colors.dayKey, colors.nightKey, t)
    key.intensity = MathUtils.lerp(DAY.keyIntensity, NIGHT.keyIntensity, t) * scale

    fill.color.lerpColors(colors.dayFill, colors.nightFill, t)
    fill.intensity = MathUtils.lerp(DAY.fillIntensity, NIGHT.fillIntensity, t) * scale

    lamp.intensity = MathUtils.lerp(DAY.lampIntensity, NIGHT.lampIntensity, t)

    colors.bg.lerpColors(colors.dayBg, colors.nightBg, t)
    scene.background = colors.bg
    scene.environmentIntensity = MathUtils.lerp(DAY.envIntensity, NIGHT.envIntensity, t)

    // Screens / LED strip / neon sign / lamp bulb glow stronger at night.
    for (const entry of roomRegistry.emissives) {
      const mul = MathUtils.lerp(DAY.emissiveMul, NIGHT.emissiveMul * entry.nightScale, t)
      entry.material.emissiveIntensity = entry.base * mul
    }
  })

  return (
    <>
      <ambientLight ref={ambientRef} intensity={DAY.ambientIntensity} />
      {/* Key light angled in through the window side */}
      <directionalLight
        ref={keyRef}
        castShadow
        position={[-2.5, 4, 2.5]}
        intensity={DAY.keyIntensity}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.02}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={5}
        shadow-camera-bottom={-3}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
      />
      {/* Fill from the open corner where the camera lives */}
      <pointLight
        ref={fillRef}
        position={[2.4, 2.3, 2.4]}
        intensity={DAY.fillIntensity}
        decay={1.2}
      />
      {/* Warm floor-lamp head, only visible at night */}
      <pointLight
        ref={lampRef}
        position={[...LAMP_POSITION]}
        color={DAY.lampColor}
        intensity={0}
        distance={7}
        decay={1.4}
      />
    </>
  )
}
