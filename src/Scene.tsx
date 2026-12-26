import { useEffect, type ComponentProps } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import TimeCore from "./TimeCore";

function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const gen = new THREE.PMREMGenerator(gl);
    const env = gen.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    return () => { scene.environment = null; env.dispose(); gen.dispose(); };
  }, [gl, scene]);
  return null;
}

export default function Scene({ live, ...core }: ComponentProps<typeof TimeCore> & { live: boolean }) {
  return (
    <Canvas camera={{ position: [0, 0, 9], fov: 40 }} dpr={[1, core.small ? 1.15 : 1.75]} frameloop={live ? "always" : "never"}
      eventSource={document.getElementById("root")!} eventPrefix="client"
      fallback={<p style={{ padding: 100 }}>3D is not available on this device.</p>}>
      <color attach="background" args={["#f4f5f6"]} />
      <Studio />
      <directionalLight position={[4, 5, 5]} intensity={1.5} />
      <directionalLight position={[-5, 1, -3]} intensity={1.2} color="#ffd9a8" />
      <TimeCore {...core} />
    </Canvas>
  );
}