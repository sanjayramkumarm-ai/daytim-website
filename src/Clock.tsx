import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const q = new THREE.Quaternion();
const turn = Math.PI * 2;

function Hand({ length, width, color, z }: { length: number; width: number; color: string; z: number }) {
  return (
    <mesh position={[0, length / 2 - 0.08, z]}>
      <boxGeometry args={[width, length, 0.02]} />
      <meshStandardMaterial color={color} metalness={0.8} roughness={0.3} />
    </mesh>
  );
}

export default function Clock({ still }: { still: boolean }) {
  const face = useRef<THREE.Group>(null!);
  const hands = useRef<(THREE.Group | null)[]>([]);
  const gears = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ camera }) => {
    face.current.quaternion.copy(face.current.parent!.getWorldQuaternion(q).invert().multiply(camera.quaternion));
    const d = new Date();
    const ms = d.getMilliseconds() / 1000;
    // a quick overshoot each second, like a real escapement
    const tick = still ? 0 : Math.min(ms * 6, 1);
    const s = d.getSeconds() - 1 + tick + Math.sin(tick * Math.PI) * 0.15;
    const m = d.getMinutes() + d.getSeconds() / 60;
    [((d.getHours() % 12) + m / 60) / 12, m / 60, s / 60].forEach((v, i) => {
      const hand = hands.current[i];
      if (hand) hand.rotation.z = -v * turn;
    });
    gears.current.forEach((g, i) => { if (g) g.rotation.z = (i ? -1 : 1) * s * (turn / 16); });
  });

  return (
    <group ref={face}>
      {[[-0.5, -0.45], [0.55, 0.4]].map(([x, y], i) => (
        <mesh key={i} ref={(g) => { gears.current[i] = g; }} position={[x, y, -0.12]}>
          <torusGeometry args={[0.26, 0.07, 4, 16]} />
          <meshStandardMaterial color="#c7b28e" metalness={1} roughness={0.3} flatShading />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.72, 0.72, 0.08, 64]} />
        <meshStandardMaterial color="#f7f4ee" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <torusGeometry args={[0.73, 0.05, 20, 96]} />
        <meshStandardMaterial color="#b9bfc7" metalness={1} roughness={0.15} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <group key={i} rotation={[0, 0, (i / 12) * turn]}>
          <mesh position={[0, 0.6, 0.05]}>
            <boxGeometry args={[i % 3 ? 0.02 : 0.045, i % 3 ? 0.07 : 0.12, 0.02]} />
            <meshStandardMaterial color="#1d2024" />
          </mesh>
        </group>
      ))}
      {([[0.42, 0.06, "#1d2024"], [0.6, 0.038, "#1d2024"], [0.68, 0.015, "#b8862f"]] as const).map(([l, w, c], i) => (
        <group key={i} ref={(g) => { hands.current[i] = g; }}>
          <Hand length={l} width={w} color={c} z={0.07 + i * 0.025} />
        </group>
      ))}
    </group>
  );
}