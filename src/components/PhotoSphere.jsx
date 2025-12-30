import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSpring, animated } from '@react-spring/three';
import * as THREE from 'three';

// Generate positions on a sphere surface using fibonacci spiral
const generateSpherePositions = (count, radius) => {
  const positions = [];
  const goldenRatio = (1 + Math.sqrt(5)) / 2;
  
  for (let i = 0; i < count; i++) {
    const theta = 2 * Math.PI * i / goldenRatio;
    const phi = Math.acos(1 - 2 * (i + 0.5) / count);
    
    positions.push({
      x: radius * Math.sin(phi) * Math.cos(theta),
      y: radius * Math.sin(phi) * Math.sin(theta),
      z: radius * Math.cos(phi),
      originalTheta: theta,
      originalPhi: phi
    });
  }
  
  return positions;
};

// Individual photo card component
const PhotoCard = ({ position, targetPosition, imageUrl, index, isExpanded }) => {
  const meshRef = useRef();
  
  // Spring animation for smooth transitions
  const { pos, scale, rotation } = useSpring({
    pos: isExpanded ? 
      [targetPosition.x * 2.5, targetPosition.y * 2.5, targetPosition.z * 2.5] : 
      [position.x, position.y, position.z],
    scale: isExpanded ? 1.2 : 0.8,
    rotation: isExpanded ? [0, 0, 0] : [position.originalPhi * 0.5, position.originalTheta * 0.5, 0],
    config: { mass: 1, tension: 120, friction: 14 }
  });

  // Create gradient texture for card background
  const gradientTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    // Create beautiful gradient
    const gradient = ctx.createLinearGradient(0, 0, 256, 256);
    const hue = (index * 30) % 360;
    gradient.addColorStop(0, `hsl(${hue}, 70%, 60%)`);
    gradient.addColorStop(1, `hsl(${(hue + 60) % 360}, 80%, 40%)`);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    
    // Add some decorative elements
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.arc(180, 80, 60, 0, Math.PI * 2);
    ctx.fill();
    
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }, [index]);

  // Slow rotation when collapsed
  useFrame((state) => {
    if (meshRef.current && !isExpanded) {
      meshRef.current.rotation.y += 0.002;
    }
  });

  return (
    <animated.mesh
      ref={meshRef}
      position={pos}
      scale={scale}
      rotation={rotation}
    >
      <boxGeometry args={[0.8, 0.8, 0.05]} />
      <meshStandardMaterial 
        map={gradientTexture}
        metalness={0.3}
        roughness={0.4}
        emissive={new THREE.Color(`hsl(${(index * 30) % 360}, 50%, 20%)`)}
        emissiveIntensity={0.2}
      />
    </animated.mesh>
  );
};

// Main PhotoSphere component
const PhotoSphere = ({ isExpanded = false, imageCount = 12 }) => {
  const groupRef = useRef();
  
  // Generate sphere positions for all photos
  const positions = useMemo(() => {
    return generateSpherePositions(imageCount, 2);
  }, [imageCount]);

  // Slow rotation of entire sphere when collapsed
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += isExpanded ? 0.001 : 0.005;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {positions.map((pos, index) => (
        <PhotoCard
          key={index}
          index={index}
          position={pos}
          targetPosition={pos}
          isExpanded={isExpanded}
        />
      ))}
      
      {/* Center glow sphere */}
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial
          color="#6366f1"
          emissive="#6366f1"
          emissiveIntensity={isExpanded ? 0.5 : 1}
          transparent
          opacity={isExpanded ? 0.3 : 0.8}
        />
      </mesh>
    </group>
  );
};

export default PhotoSphere;
