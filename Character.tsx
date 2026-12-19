import React, { useMemo } from 'react';
import * as THREE from 'three';

export interface CharProps {
  position?: [number, number, number];
  rotationY?: number;
  mood?: 'tired' | 'shocked' | 'running' | 'determined' | 'proud';
  t: number;
}

function drawCharacterCanvas(mood: string, t: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 768;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, c.width, c.height);

  const bob = Math.sin(t * (mood === 'running' ? 14 : 3.2)) * (mood === 'running' ? 14 : 6);
  const cx = 256;
  const headY = 190 + bob;

  // Noodle legs
  g.strokeStyle = '#160C0E';
  g.lineWidth = 22;
  g.lineCap = 'round';
  const legSwing = mood === 'running' ? Math.sin(t * 14) * 55 : 0;
  g.beginPath();
  g.moveTo(cx - 32, 480 + bob);
  g.quadraticCurveTo(cx - 48 + legSwing * 0.5, 590, cx - 38 + legSwing, 700);
  g.stroke();

  g.beginPath();
  g.moveTo(cx + 32, 480 + bob);
  g.quadraticCurveTo(cx + 48 - legSwing * 0.5, 590, cx + 38 - legSwing, 700);
  g.stroke();

  // Body (rounded hoodie silhouette - flat paint)
  g.fillStyle = '#E63946'; // Hero red hoodie marker
  g.strokeStyle = '#160C0E';
  g.lineWidth = 14;
  g.beginPath();
  g.roundRect(cx - 68, 295 + bob, 136, 200, 56);
  g.fill();
  g.stroke();

  // Noodle arms
  const armSwing = mood === 'running' ? -Math.sin(t * 14) * 50 : Math.sin(t * 2.5) * 10;
  g.strokeStyle = '#160C0E';
  g.lineWidth = 20;
  g.beginPath();
  g.moveTo(cx - 64, 340 + bob);
  if (mood === 'proud') {
    g.quadraticCurveTo(cx - 130, 290 + bob, cx - 120, 210 + bob);
  } else {
    g.quadraticCurveTo(cx - 115, 400 + bob, cx - 95 + armSwing, 470 + bob);
  }
  g.stroke();

  g.beginPath();
  g.moveTo(cx + 64, 340 + bob);
  if (mood === 'proud') {
    g.quadraticCurveTo(cx + 130, 290 + bob, cx + 120, 210 + bob);
  } else {
    g.quadraticCurveTo(cx + 115, 400 + bob, cx + 95 - armSwing, 470 + bob);
  }
  g.stroke();

  // Head (wide bean / squircle flat paint)
  g.save();
  g.translate(cx, headY);
  g.rotate(mood === 'tired' ? -0.08 : mood === 'determined' ? 0.05 : 0.03);
  g.fillStyle = '#FCF9F4';
  g.strokeStyle = '#160C0E';
  g.lineWidth = 14;
  g.beginPath();
  g.roundRect(-86, -78, 172, 156, 68);
  g.fill();
  g.stroke();

  // Eyes & Brows
  g.fillStyle = '#160C0E';
  if (mood === 'tired') {
    // Half-lidded tired eyes
    g.beginPath();
    g.arc(-30, -4, 12, 0, Math.PI);
    g.arc(30, -4, 12, 0, Math.PI);
    g.fill();
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(-48, -10); g.lineTo(-12, -10);
    g.moveTo(12, -10); g.lineTo(48, -10);
    g.stroke();
  } else if (mood === 'shocked') {
    g.beginPath();
    g.arc(-30, -10, 14, 0, Math.PI * 2);
    g.arc(30, -10, 14, 0, Math.PI * 2);
    g.fill();
  } else {
    g.beginPath();
    g.arc(-30, -8, 11, 0, Math.PI * 2);
    g.arc(30, -8, 11, 0, Math.PI * 2);
    g.fill();
  }

  // Mouth
  g.strokeStyle = '#160C0E';
  g.lineWidth = 9;
  g.beginPath();
  if (mood === 'tired') {
    g.moveTo(-22, 34); g.quadraticCurveTo(0, 24, 22, 34);
  } else if (mood === 'shocked') {
    g.ellipse(0, 32, 14, 20, 0, 0, Math.PI * 2);
  } else if (mood === 'proud' || mood === 'determined') {
    g.moveTo(-24, 26); g.quadraticCurveTo(0, 48, 26, 24);
  } else {
    g.moveTo(-18, 30); g.lineTo(18, 30);
  }
  g.stroke();
  g.restore();

  return c;
}

export const FlatCharacter: React.FC<CharProps> = ({ position = [0, 0, 0], rotationY = 0, mood = 'tired', t }) => {
  const tex = useMemo(() => {
    const canvas = drawCharacterCanvas(mood, t);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }, [mood, Math.floor(t * 30)]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Contact shadow pool */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.55, 24]} />
        <meshBasicMaterial color="#090710" transparent opacity={0.45} />
      </mesh>
      {/* Flat-paint character card */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <planeGeometry args={[1.8, 2.7]} />
        <meshStandardMaterial map={tex} transparent alphaTest={0.1} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};
