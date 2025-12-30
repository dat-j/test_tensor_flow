import { useRef, useState, useEffect } from 'react';
import Scene from './components/Scene';
import WebcamFeed from './components/WebcamFeed';
import useHandDetection from './hooks/useHandDetection';
import './App.css';

function App() {
  const webcamRef = useRef(null);
  const [isVideoReady, setIsVideoReady] = useState(false);

  // Wait for webcam to be ready
  useEffect(() => {
    const checkVideo = setInterval(() => {
      if (webcamRef.current?.video?.readyState >= 2) {
        setIsVideoReady(true);
        clearInterval(checkVideo);
      }
    }, 100);

    return () => clearInterval(checkVideo);
  }, []);

  // Use hand detection hook
  const { isReady, isHandOpen, handPosition, landmarks } = useHandDetection(
    isVideoReady ? { current: webcamRef.current?.video } : { current: null }
  );

  return (
    <div className="app">
      {/* Background gradient */}
      <div className="background" />
      
      {/* 3D Scene */}
      <Scene isExpanded={isHandOpen} handPosition={handPosition} />
      
      {/* Webcam feed with overlay */}
      <WebcamFeed 
        webcamRef={webcamRef}
        landmarks={landmarks}
        isHandOpen={isHandOpen}
      />
      
      {/* Status indicator */}
      <div className="status-bar">
        <div className={`status-indicator ${isReady ? 'ready' : 'loading'}`}>
          <span className="status-dot" />
          {isReady ? 'Hand Tracking Active' : 'Initializing...'}
        </div>
      </div>
      
      {/* Instructions */}
      <div className="instructions">
        <h1>Hand Gesture Gallery</h1>
        <p>
          <span className="icon">✋</span> Open your hand to expand the sphere
        </p>
        <p>
          <span className="icon">✊</span> Close your hand to contract
        </p>
      </div>

      {/* Decorative elements */}
      <div className="glow glow-1" />
      <div className="glow glow-2" />
      <div className="glow glow-3" />
    </div>
  );
}

export default App;
