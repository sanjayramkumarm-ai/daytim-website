import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import Clock from "./Clock";

type Props = { scroll: MutableRefObject<{ p: number; part: number }>; small: boolean; still: boolean };
const around = (n: number) => Array.from({ length: n }, (_, i) => (i / n) * Math.PI * 2);

export default function TimeCore({ scroll, small, still }: Props) {
  const root = useRef<THREE.Group>(null!);
  const spin = useRef<THREE.Group>(null!);
  const shells = useRef<THREE.Group>(null!);
  const nodes = useRef<THREE.Group>(null!);
  const { camera, viewport } = useThree();
  useEffect(() => { if (!still) camera.position.z = 13; }, [camera, still]);
  const dust = useMemo(() => {
    const a = new Float32Array(1200);
    for (let i = 0; i < 400; i++) new THREE.Vector3().randomDirection().multiplyScalar(0.6 + Math.random() * 1.9).toArray(a, i * 3);
    return a;
  }, []);
  const shadow = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    f.addColorStop(0, "rgba(40,48,60,.35)");
    f.addColorStop(1, "rgba(40,48,60,0)");
    g.fillStyle = f;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);

  useFrame(({ clock, pointer, camera }, dt) => {
    const t = still ? 0 : clock.elapsedTime;
    const { p, part } = scroll.current;
    const r = root.current;
    const h = still ? 0 : Math.min(window.scrollY / window.innerHeight, 1);
    if (!still) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.7 + Math.sin(h * Math.PI) * 2.5, 2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.y * 0.45 + Math.sin(h * Math.PI) * 1.2, 2, dt);
      camera.lookAt(0, 0, 0);
    }
    const home = viewport.width * 0.22;
    r.position.set(small ? 0 : THREE.MathUtils.lerp(home, 1.8, p), small ? 1.25 : 0.1, 0);
    r.scale.setScalar(small ? 0.55 : Math.min(1.1, viewport.width / 10));
    r.rotation.y = THREE.MathUtils.damp(r.rotation.y, pointer.x * 0.45 + h * 1.4 + p * Math.PI, 3, dt);
    r.rotation.x = THREE.MathUtils.damp(r.rotation.x, 0.1 - pointer.y * 0.2, 3, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, 9 - p * 2.4, 2, dt);
    spin.current.children.forEach((c, i) => {
      const d = i % 2 ? -1 : 1;
      c.rotation.set(1.2 * i + t * 0.12 * d, 0.7 * i + t * 0.09, t * (0.2 + i * 0.05) * d);
    });
    shells.current.rotation.y = t * 0.15;
    nodes.current.rotation.y = -t * 0.2;
    nodes.current.children.forEach((c, i) => c.scale.setScalar(THREE.MathUtils.damp(c.scale.x, i === part ? 2 : 1, 5, dt)));
  });

  const silver = <meshStandardMaterial color="#b9bfc7" metalness={1} roughness={0.2} />;
  const steel = <meshStandardMaterial color="#4b525c" metalness={1} roughness={0.35} />;
  const gold = <meshStandardMaterial color="#c7b28e" metalness={1} roughness={0.25} />;
  const glass = <meshPhysicalMaterial color="#dbe6f2" transparent opacity={0.14} roughness={0.03} clearcoat={1} metalness={0.2} side={THREE.DoubleSide} depthWrite={false} />;

  return (
    <group ref={root}>
      <mesh><sphereGeometry args={[2.25, 64, 64]} />{glass}</mesh>
      <group ref={shells}>
        {[0, Math.PI].map((a) => (
          <mesh key={a} rotation={[0, a, 0.4]}><sphereGeometry args={[1.95, 48, 48, 0, 2.2, 0.5, 2.1]} />{glass}</mesh>
        ))}
      </group>
      <group ref={spin}>
        {[1.75, 1.45, 1.15, 0.9].map((radius, i) => (
          <group key={radius}>
            <mesh><torusGeometry args={[radius, 0.05, 20, 128]} />{i === 2 ? gold : silver}</mesh>
            <mesh><torusGeometry args={[radius - 0.09, 0.012, 8, 128]} />{steel}</mesh>
            {around(i % 2 ? 12 : 36).map((a) => (
              <mesh key={a} position={[Math.cos(a) * (radius + 0.08), Math.sin(a) * (radius + 0.08), 0]} rotation={[0, 0, a]}>
                <boxGeometry args={[0.09, 0.05, 0.1]} />{i % 2 ? steel : silver}
              </mesh>
            ))}
          </group>
        ))}
      </group>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, s * 2.18, 0]}>
          <mesh><cylinderGeometry args={[0.55, 0.55, 0.18, 48]} />{steel}</mesh>
          <mesh position={[0, -s * 0.16, 0]}><cylinderGeometry args={[0.36, 0.36, 0.14, 48]} />{silver}</mesh>
          <mesh position={[0, -s * 0.85, 0]}><cylinderGeometry args={[0.035, 0.035, 1.3, 16]} />{silver}</mesh>
          <mesh position={[0, -s * 1.45, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.24, 0.06, 16, 48]} />{gold}</mesh>
        </group>
      ))}
      <group ref={nodes}>
        {around(5).map((a) => (
          <mesh key={a} position={[Math.cos(a) * 1.32, Math.sin(a * 2) * 0.3, Math.sin(a) * 1.32]}><octahedronGeometry args={[0.13]} />{silver}</mesh>
        ))}
      </group>
      <Clock still={still} />
      <pointLight intensity={8} color="#e8f0ff" />
      <points>
        <bufferGeometry drawRange={{ start: 0, count: small ? 150 : 400 }}><bufferAttribute attach="attributes-position" args={[dust, 3]} /></bufferGeometry>
        <pointsMaterial color="#8b939e" size={0.022} />
      </points>
      <mesh position={[0, -2.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.5, 5.5]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}