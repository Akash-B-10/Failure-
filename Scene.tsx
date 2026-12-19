import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { camAt, shotIndex, DURATION, clamp, lerp } from './cues';
import { FlatCharacter } from './Character';

const CameraRig: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();
  const c = camAt(t);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...c.p);
  cam.lookAt(...c.l);
  cam.fov = c.f;
  cam.updateProjectionMatrix();
  return null;
};

export const Scene: React.FC<{ t: number }> = ({ t }) => {
  const idx = shotIndex(t);
  const isGolden = idx === 4 || (idx === 3 && (t / DURATION) > 0.76);

  return (
    <>
      <CameraRig t={t} />
      <color attach="background" args={[isGolden ? '#FF9F68' : idx === 2 ? '#0B1021' : '#11162B']} />
      <fog attach="fog" args={[isGolden ? '#FF9F68' : '#11162B', 8, 28]} />

      {/* Locked Light Rig: 1 strong key light + soft ambient fill */}
      <ambientLight intensity={isGolden ? 0.65 : 0.35} color={isGolden ? '#FFE6CC' : '#7B93C9'} />
      <directionalLight
        position={isGolden ? [6, 9, 5] : [4, 7, 4]}
        intensity={isGolden ? 2.4 : 1.6}
        color={isGolden ? '#FFD27D' : '#A8C5FF'}
        castShadow
      />

      {/* SHOT 1: 2 AM Bedroom Scroll + Floating Highlight Cards */}
      {idx === 0 && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[30, 30]} />
            <meshStandardMaterial color="#181F3A" roughness={0.8} />
          </mesh>
          {/* Glowing phone screen light */}
          <pointLight position={[0, 1.3, 0.9]} intensity={2.2} distance={5} color="#4CC9F0" />
          <mesh position={[0, 1.15, 0.75]} rotation={[-0.3, 0, 0]}>
            <boxGeometry args={[0.35, 0.65, 0.04]} />
            <meshStandardMaterial color="#4CC9F0" emissive="#4CC9F0" emissiveIntensity={1.6} />
          </mesh>
          {/* Floating highlight cards orbiting overhead */}
          {[0, 1, 2, 3].map((k) => {
            const ang = t * 0.8 + (k * Math.PI) / 2;
            return (
              <mesh key={k} position={[Math.cos(ang) * 2.2, 2.7 + Math.sin(t * 2 + k) * 0.2, Math.sin(ang) * 2.2]} rotation={[0, -ang, 0]}>
                <boxGeometry args={[1.1, 0.7, 0.06]} />
                <meshStandardMaterial color="#FFD166" emissive="#F4A261" emissiveIntensity={0.45} roughness={0.3} />
              </mesh>
            );
          })}
          <FlatCharacter position={[0, 0, 0]} mood="tired" t={t} />
        </group>
      )}

      {/* SHOT 2: The Rigged Scale */}
      {idx === 1 && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[30, 30]} />
            <meshStandardMaterial color="#1B1F3B" roughness={0.7} />
          </mesh>
          {/* Giant Scale Pillar */}
          <mesh position={[0, 1.8, -1.5]} castShadow>
            <cylinderGeometry args={[0.18, 0.28, 3.6, 16]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Tilting Scale Beam */}
          <group position={[0, 3.4, -1.5]} rotation={[0, 0, -0.32 - Math.sin(t * 2) * 0.05]}>
            <mesh>
              <boxGeometry args={[4.8, 0.16, 0.16]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.7} roughness={0.25} />
            </mesh>
            {/* Heavy gold blocks (Strangers' highlight reels) */}
            <mesh position={[2.1, -0.8, 0]}>
              <boxGeometry args={[1.2, 1.2, 1.2]} />
              <meshStandardMaterial color="#FFD166" emissive="#E76F51" emissiveIntensity={0.35} />
            </mesh>
          </group>
          <FlatCharacter position={[-1.6, 0, 0.5]} mood="shocked" t={t} />
        </group>
      )}

      {/* SHOT 3: The Moving Finish Line */}
      {idx === 2 && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[12, 60]} />
            <meshStandardMaterial color="#16213E" roughness={0.6} />
          </mesh>
          {/* Neon track rails */}
          <mesh position={[-2.6, 0.08, 0]}>
            <boxGeometry args={[0.12, 0.12, 60]} />
            <meshStandardMaterial color="#F72585" emissive="#F72585" emissiveIntensity={1.5} />
          </mesh>
          <mesh position={[2.6, 0.08, 0]}>
            <boxGeometry args={[0.12, 0.12, 60]} />
            <meshStandardMaterial color="#4CC9F0" emissive="#4CC9F0" emissiveIntensity={1.5} />
          </mesh>
          {/* Finish line gate sliding away */}
          <group position={[0, 0, lerp(1.0, -14.0, clamp((t / DURATION - 0.42) / 0.26))]}>
            <mesh position={[-2.4, 1.6, 0]}>
              <boxGeometry args={[0.2, 3.2, 0.2]} />
              <meshStandardMaterial color="#06D6A0" emissive="#06D6A0" emissiveIntensity={1.4} />
            </mesh>
            <mesh position={[2.4, 1.6, 0]}>
              <boxGeometry args={[0.2, 3.2, 0.2]} />
              <meshStandardMaterial color="#06D6A0" emissive="#06D6A0" emissiveIntensity={1.4} />
            </mesh>
            <mesh position={[0, 3.0, 0]}>
              <boxGeometry args={[5.0, 0.45, 0.25]} />
              <meshStandardMaterial color="#06D6A0" emissive="#06D6A0" emissiveIntensity={1.4} />
            </mesh>
          </group>
          <FlatCharacter position={[0, 0, lerp(5.0, -4.5, clamp((t / DURATION - 0.42) / 0.26))]} mood="running" t={t} />
        </group>
      )}

      {/* SHOT 4: Pulling the Plug */}
      {idx === 3 && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[30, 30]} />
            <meshStandardMaterial color={isGolden ? '#E09F7D' : '#181F3A'} roughness={0.75} />
          </mesh>
          {/* Giant screen powering down */}
          <mesh position={[0, 2.2, -2.5]}>
            <boxGeometry args={[3.6, 2.2, 0.2]} />
            <meshStandardMaterial
              color={isGolden ? '#2B2D42' : '#4CC9F0'}
              emissive={isGolden ? '#000000' : '#4CC9F0'}
              emissiveIntensity={isGolden ? 0 : 1.1}
            />
          </mesh>
          <FlatCharacter position={[0, 0, 0.4]} mood="determined" t={t} />
        </group>
      )}

      {/* SHOT 5: Golden Hour Staircase (Beat Yesterday) */}
      {idx === 4 && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[40, 40]} />
            <meshStandardMaterial color="#E76F51" roughness={0.85} />
          </mesh>
          {/* Glowing ascending steps */}
          {[0, 1, 2, 3, 4].map((step) => (
            <mesh key={step} position={[0, step * 0.42 + 0.2, -step * 1.1]} receiveShadow castShadow>
              <boxGeometry args={[2.8, 0.42, 1.1]} />
              <meshStandardMaterial color="#FFE5B4" emissive="#F4A261" emissiveIntensity={0.25} roughness={0.4} />
            </mesh>
          ))}
          <FlatCharacter position={[0, 0.84, -2.2]} mood="proud" t={t} />
        </group>
      )}
    </>
  );
};
