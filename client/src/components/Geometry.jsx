import { Canvas, useFrame } from '@react-three/fiber';
import { useRef, useState, useEffect } from 'react';
function Shape({ kind, animate }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (animate && ref.current) {
      ref.current.rotation.y += dt * 0.25;
      ref.current.rotation.x += dt * 0.12;
    }
  });
  return (
    <mesh ref={ref} rotation={[0.4, 0.3, 0]}>
      {kind === 'sphere' ? (
        <icosahedronGeometry args={[1.6, 2]} />
      ) : kind === 'torus' ? (
        <torusGeometry args={[1.25, 0.45, 12, 48]} />
      ) : (
        <torusKnotGeometry args={[1, 0.32, 96, 12]} />
      )}
      <meshBasicMaterial color="#648cf5" wireframe />
    </mesh>
  );
}
export default function Geometry({ animate = true, kind = 'knot' }) {
  const ref = useRef();
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(!document.hidden);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    observer.observe(ref.current);
    const change = () => setActive(!document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', change);
    };
  }, []);
  return (
    <div ref={ref} className="h-60 min-w-0 md:h-80" aria-hidden="true">
      {visible && (
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 5] }}
          frameloop={animate && active ? 'always' : 'demand'}
          fallback={
            <span className="grid place-items-center text-8xl text-blue-700 dark:text-blue-300">
              ∑
            </span>
          }
        >
          <Shape kind={kind} animate={animate && active} />
        </Canvas>
      )}
    </div>
  );
}
