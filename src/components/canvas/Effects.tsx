import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode, type BloomEffect } from 'postprocessing'
import { MathUtils } from 'three'
import { DAY, NIGHT, lightingState } from '@/lib/lighting'
import { useAppStore } from '@/store/useAppStore'

/**
 * Bloom, stronger at night so screens / LED strip / neon glow. ACES tone
 * mapping only in realistic style — the canvas itself is `flat`
 * (NoToneMapping), which keeps the toon style crisp. The hover outline is an
 * inverted hull (see Hotspots.tsx), not a composer pass.
 */
export function Effects() {
  const style = useAppStore((s) => s.style)
  // @react-three/postprocessing types the forwarded ref as the class, but at
  // runtime it holds the effect instance.
  const bloomRef = useRef<typeof BloomEffect>(null)

  useFrame(() => {
    const bloom = bloomRef.current as unknown as BloomEffect | null
    if (bloom) {
      bloom.intensity = MathUtils.lerp(DAY.bloomIntensity, NIGHT.bloomIntensity, lightingState.nightT)
    }
  })

  return (
    <EffectComposer multisampling={4}>
      {/* Ambient occlusion grounds objects against walls and floor */}
      <N8AO aoRadius={0.4} intensity={2.5} distanceFalloff={0.6} halfRes />
      <Bloom
        ref={bloomRef}
        intensity={DAY.bloomIntensity}
        luminanceThreshold={1.05}
        luminanceSmoothing={0.25}
        mipmapBlur
      />
      <Vignette offset={0.26} darkness={0.42} />
      {style === 'realistic' ? <ToneMapping mode={ToneMappingMode.ACES_FILMIC} /> : <></>}
    </EffectComposer>
  )
}
