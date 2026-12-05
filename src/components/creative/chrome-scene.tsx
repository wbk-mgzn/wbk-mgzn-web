'use client';

import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  PerformanceMonitor,
} from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import {
  DoubleSide,
  Group,
  MathUtils,
  MeshPhysicalMaterial,
  Vector2,
} from 'three';
import { foldedRibbon } from './chrome-geometry';

class CanvasBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Sculpture({
  onFrame,
  onFailure,
}: {
  onFrame: () => void;
  onFailure: () => void;
}) {
  const group = useRef<Group>(null);
  const firstFrame = useRef(true);
  const interaction = useRef({ x: 0, y: 0, impulse: 0, scroll: 0 });
  const point = useRef(new Vector2());
  const time = useRef(0);
  const { gl, viewport } = useThree();
  const [shapes] = useState(() => [foldedRibbon(), foldedRibbon(true)]);
  const uniforms = useRef({ clock: { value: 0 }, ripple: { value: 0 } });
  const material = useMemo(() => {
    const chrome = new MeshPhysicalMaterial({
      color: 0xcacacf,
      metalness: 1,
      roughness: 0.19,
      side: DoubleSide,
      envMapIntensity: 1.7,
    });
    chrome.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.current.clock;
      shader.uniforms.uImpulse = uniforms.current.ripple;
      shader.vertexShader =
        'uniform float uTime; uniform float uImpulse;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        float wave = sin(position.x * 3.8 + position.y * 2.7 + uTime * 0.9);
        float fold = cos(position.y * 4.2 - position.z * 3.5 - uTime * 0.7);
        transformed += normal * (wave * fold * 0.045 + wave * uImpulse * 0.028);`,
        );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor += 0.045 * (0.5 + 0.5 * sin(vViewPosition.y * 17.0 + vViewPosition.x * 4.0));`,
      );
    };
    return chrome;
  }, []);

  useEffect(() => {
    const canvas = gl.domElement;
    const stage = canvas.closest<HTMLElement>('.digital-opening');
    if (!stage) return;
    const pointer = (event: PointerEvent) => {
      const bounds = stage.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
      interaction.current.impulse = Math.min(
        1.7,
        Math.hypot(point.current.x - x, point.current.y - y) * 11,
      );
      point.current.set(x, y);
      interaction.current.x = x;
      interaction.current.y = y;
    };
    const reset = () => {
      interaction.current.x = 0;
      interaction.current.y = 0;
    };
    const scroll = () => {
      interaction.current.scroll = MathUtils.clamp(
        window.scrollY / stage.clientHeight,
        0,
        1,
      );
    };
    stage.addEventListener('pointermove', pointer, { passive: true });
    stage.addEventListener('pointerdown', pointer, { passive: true });
    stage.addEventListener('pointerleave', reset);
    stage.addEventListener('pointercancel', reset);
    window.addEventListener('scroll', scroll, { passive: true });
    canvas.addEventListener('webglcontextlost', onFailure);
    scroll();
    return () => {
      stage.removeEventListener('pointermove', pointer);
      stage.removeEventListener('pointerdown', pointer);
      stage.removeEventListener('pointerleave', reset);
      stage.removeEventListener('pointercancel', reset);
      window.removeEventListener('scroll', scroll);
      canvas.removeEventListener('webglcontextlost', onFailure);
    };
  }, [gl, onFailure]);

  useEffect(
    () => () => {
      shapes.forEach((shape) => shape.dispose());
      material.dispose();
    },
    [material, shapes],
  );

  useFrame((_, delta) => {
    const object = group.current;
    if (!object) return;
    if (firstFrame.current) {
      firstFrame.current = false;
      onFrame();
    }
    const dt = Math.min(delta, 0.04);
    time.current += dt;
    const { clock, ripple } = uniforms.current;
    clock.value = time.current;
    const target = interaction.current;
    ripple.value = MathUtils.damp(ripple.value, target.impulse, 6, dt);
    target.impulse = MathUtils.damp(target.impulse, 0, 3, dt);
    object.rotation.x = MathUtils.damp(
      object.rotation.x,
      -0.24 + target.y * 0.23 + target.scroll * 0.55,
      5,
      dt,
    );
    object.rotation.y = MathUtils.damp(
      object.rotation.y,
      -0.27 + target.x * 0.29 + Math.sin(time.current * 0.38) * 0.15,
      5,
      dt,
    );
    object.rotation.z =
      -0.38 + Math.sin(time.current * 0.41) * 0.07 - target.scroll * 0.38;
    object.position.y =
      Math.sin(time.current * 0.68) * 0.08 - target.scroll * 0.55;
    const scale =
      Math.min(viewport.width / 4.45, viewport.height / 4.07) *
      (1 - 0.24 * target.scroll);
    object.scale.setScalar(scale);
  });

  return (
    <group ref={group} dispose={null}>
      {shapes.map((geometry) => (
        <mesh key={geometry.uuid} geometry={geometry} material={material} />
      ))}
    </group>
  );
}

export default function ChromeScene({
  active,
  onFrame,
  onFailure,
}: {
  active: boolean;
  onFrame: () => void;
  onFailure: () => void;
}) {
  const [high, setHigh] = useState(
    () => matchMedia('(min-width: 950px) and (pointer: fine)').matches,
  );
  const [software, setSoftware] = useState(false);
  return (
    <CanvasBoundary onFailure={onFailure}>
      <Canvas
        className="chrome-canvas"
        camera={{ position: [0, 0, 6], fov: 36 }}
        dpr={software ? 0.72 : high ? [1, 1.5] : 1}
        frameloop={active ? 'always' : 'never'}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          const context = gl.getContext();
          const info = context.getExtension('WEBGL_debug_renderer_info');
          const renderer = info
            ? context.getParameter(info.UNMASKED_RENDERER_WEBGL)
            : '';
          if (/swiftshader|llvmpipe|software/i.test(String(renderer))) {
            setSoftware(true);
            setHigh(false);
          }
        }}
      >
        <PerformanceMonitor
          onDecline={() => setHigh(false)}
          flipflops={1}
          onFallback={() => setHigh(false)}
        />
        <Environment resolution={128} frames={1}>
          <Lightformer
            intensity={4}
            color="#fafafa"
            position={[0, 3, 4]}
            scale={[8, 2, 1]}
            rotation={[0.55, 0, 0.3]}
          />
          <Lightformer
            intensity={2.2}
            color="#e8e8ea"
            position={[-4, 0, 1]}
            scale={[2, 7, 1]}
            rotation={[0, -Math.PI / 2, 0.2]}
          />
          <Lightformer
            intensity={3}
            color="#fafafa"
            position={[3, 1, -3]}
            scale={[5, 1.4, 1]}
            rotation={[0, Math.PI * 0.71, 0.3]}
          />
          <Lightformer
            intensity={1.2}
            color="#c8c8cc"
            position={[1, -3, 2]}
            scale={[5, 0.65, 1]}
            rotation={[-0.65, 0, -0.32]}
          />
        </Environment>
        <Sculpture onFrame={onFrame} onFailure={onFailure} />
        {high && (
          <EffectComposer multisampling={0}>
            <Bloom
              luminanceThreshold={1.15}
              luminanceSmoothing={0.35}
              intensity={0.26}
              mipmapBlur
            />
          </EffectComposer>
        )}
      </Canvas>
    </CanvasBoundary>
  );
}
