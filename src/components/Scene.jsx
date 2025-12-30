import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Environment } from '@react-three/drei';
import PhotoSphere from './PhotoSphere';
import HandCursor from './HandCursor';

const Scene = ({ isExpanded, handPosition }) => {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 60 }}
      style={{ 
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'transparent'
      }}
    >
      {/* Ambient lighting */}
      <ambientLight intensity={0.4} />
      
      {/* Main directional light */}
      <directionalLight 
        position={[10, 10, 5]} 
        intensity={1} 
        castShadow 
      />
      
      {/* Colored point lights for atmosphere */}
      <pointLight position={[-5, 5, -5]} color="#ff6b9d" intensity={0.5} />
      <pointLight position={[5, -5, 5]} color="#6366f1" intensity={0.5} />
      <pointLight position={[0, 5, 5]} color="#22d3ee" intensity={0.3} />
      
      {/* Starfield background */}
      <Stars 
        radius={100} 
        depth={50} 
        count={5000} 
        factor={4} 
        saturation={0} 
        fade 
        speed={1}
      />
      
      {/* Photo Sphere */}
      <PhotoSphere isExpanded={isExpanded} imageCount={16} />
      
      {/* Hand cursor in 3D */}
      <HandCursor handPosition={handPosition} isExpanded={isExpanded} />
      
      {/* Camera controls (disabled during gesture interaction) */}
      <OrbitControls 
        enableZoom={false}
        enablePan={false}
        autoRotate={!isExpanded}
        autoRotateSpeed={0.5}
        maxPolarAngle={Math.PI * 0.75}
        minPolarAngle={Math.PI * 0.25}
      />
    </Canvas>
  );
};

export default Scene;
