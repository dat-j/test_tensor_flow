import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSpring, animated } from '@react-spring/three';
import * as THREE from 'three';

const HandCursor = ({ handPosition, isExpanded }) => {
  const meshRef = useRef();
  const ringRef = useRef();
  
  // Convert 2D hand position to 3D space
  const x = (handPosition.x - 0.5) * 10;
  const y = -(handPosition.y - 0.5) * 8;
  const z = 4;

  // Spring animation for smooth cursor movement
  const { position, scale, color } = useSpring({
    position: [x, y, z],
    scale: isExpanded ? 1.5 : 1,
    color: isExpanded ? '#22d3ee' : '#ff6b9d',
    config: { mass: 0.5, tension: 280, friction: 20 }
  });

  // Animate the cursor ring
  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += 0.02;
      ringRef.current.rotation.x = Math.sin(state.clock.elapsedTime) * 0.3;
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
    }
  });

  return (
    <animated.group position={position} scale={scale}>
      {/* Main cursor sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <animated.meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.8}
          transparent
          opacity={0.9}
        />
      </mesh>
      
      {/* Outer ring */}
      <mesh ref={ringRef}>
        <torusGeometry args={[0.3, 0.03, 8, 32]} />
        <animated.meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
          transparent
          opacity={0.6}
        />
      </mesh>
      
      {/* Glow effect */}
      <mesh>
        <sphereGeometry args={[0.4, 16, 16]} />
        <animated.meshBasicMaterial
          color={color}
          transparent
          opacity={0.15}
        />
      </mesh>
    </animated.group>
  );
};

export default HandCursor;
