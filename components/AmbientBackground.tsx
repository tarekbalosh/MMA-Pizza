'use client';

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';

// An optimized instanced mesh component for floating particles
function FloatingParticles({ count = 80 }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  // Keep track of target rotation based on mouse for inertia
  const targetRotation = useRef({ x: 0, y: 0 });
  const currentRotation = useRef({ x: 0, y: 0 });

  // Generate random positions, rotations, and scales for the instances
  const [{ positions, rotations, scales }] = useState(() => {
    const pos = new Float32Array(count * 3);
    const rot = new Float32Array(count * 3);
    const scl = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      // Position: Spread them around the camera view
      pos[i * 3 + 0] = (Math.random() - 0.5) * 30; // x
      pos[i * 3 + 1] = (Math.random() - 0.5) * 30; // y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 15 - 5; // z (slightly behind to middle)

      // Rotation
      rot[i * 3 + 0] = Math.random() * Math.PI;
      rot[i * 3 + 1] = Math.random() * Math.PI;
      rot[i * 3 + 2] = Math.random() * Math.PI;

      // Scale (varying sizes for depth illusion)
      const scale = 0.1 + Math.random() * 0.4;
      scl[i * 3 + 0] = scale;
      scl[i * 3 + 1] = scale;
      scl[i * 3 + 2] = scale;
    }
    return { positions: pos, rotations: rot, scales: scl };
  });

  // Set the initial matrices
  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    
    for (let i = 0; i < count; i++) {
      dummy.position.set(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
      dummy.rotation.set(rotations[i * 3], rotations[i * 3 + 1], rotations[i * 3 + 2]);
      dummy.scale.set(scales[i * 3], scales[i * 3 + 1], scales[i * 3 + 2]);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [count, positions, rotations, scales]);

  // Handle mouse movement for parallax
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize mouse coordinates from -1 to 1
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      targetRotation.current.x = y * 0.1;
      targetRotation.current.y = x * 0.1;
    };
    
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Smooth damp towards the mouse rotation
    currentRotation.current.x += (targetRotation.current.x - currentRotation.current.x) * delta * 2;
    currentRotation.current.y += (targetRotation.current.y - currentRotation.current.y) * delta * 2;
    
    // Apply slight floating animation to the entire group
    meshRef.current.rotation.x = currentRotation.current.x + Math.sin(state.clock.elapsedTime * 0.2) * 0.05;
    meshRef.current.rotation.y = currentRotation.current.y + Math.cos(state.clock.elapsedTime * 0.15) * 0.05;
    
    // Slowly rotate the whole mesh container for ambient motion
    meshRef.current.rotation.z += delta * 0.02;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      {/* Soft rounded geometry (Icosahedron) */}
      <icosahedronGeometry args={[1, 2]} />
      {/* Premium subtle material */}
      <meshStandardMaterial 
        color="#A52A2A" 
        transparent 
        opacity={0.12} 
        roughness={0.8}
        metalness={0.2}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

export default function AmbientBackground() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none w-full h-full">
      <Canvas 
        camera={{ position: [0, 0, 10], fov: 45 }}
        dpr={typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        className="w-full h-full"
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} color="#FFF" />
        <directionalLight position={[-10, -10, -5]} intensity={0.5} color="#A52A2A" />
        
        {/* Adds soft environmental reflections */}
        <Environment preset="city" />

        <FloatingParticles count={60} />
      </Canvas>
    </div>
  );
}
