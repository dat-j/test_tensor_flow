import { useRef, useEffect } from 'react';
import Webcam from 'react-webcam';

const WebcamFeed = ({ webcamRef, landmarks, isHandOpen }) => {
  const canvasRef = useRef(null);

  // Draw hand landmarks on canvas overlay
  useEffect(() => {
    if (!canvasRef.current || !landmarks || landmarks.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Clear previous drawings
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw connections between landmarks
    const connections = [
      [0, 1], [1, 2], [2, 3], [3, 4],     // Thumb
      [0, 5], [5, 6], [6, 7], [7, 8],     // Index
      [0, 9], [9, 10], [10, 11], [11, 12], // Middle
      [0, 13], [13, 14], [14, 15], [15, 16], // Ring
      [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
      [5, 9], [9, 13], [13, 17]            // Palm
    ];

    ctx.strokeStyle = isHandOpen ? '#22d3ee' : '#ff6b9d';
    ctx.lineWidth = 2;
    
    connections.forEach(([start, end]) => {
      const startPoint = landmarks[start];
      const endPoint = landmarks[end];
      
      if (startPoint && endPoint) {
        ctx.beginPath();
        ctx.moveTo(startPoint.x * canvas.width, startPoint.y * canvas.height);
        ctx.lineTo(endPoint.x * canvas.width, endPoint.y * canvas.height);
        ctx.stroke();
      }
    });

    // Draw landmark points
    landmarks.forEach((landmark, index) => {
      const x = landmark.x * canvas.width;
      const y = landmark.y * canvas.height;
      
      // Fingertips are larger
      const isFingertip = [4, 8, 12, 16, 20].includes(index);
      const radius = isFingertip ? 6 : 4;
      
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
      ctx.fillStyle = isFingertip ? '#fff' : (isHandOpen ? '#22d3ee' : '#ff6b9d');
      ctx.fill();
      
      if (isFingertip) {
        ctx.strokeStyle = isHandOpen ? '#22d3ee' : '#ff6b9d';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
  }, [landmarks, isHandOpen]);

  return (
    <div className="webcam-container">
      <Webcam
        ref={webcamRef}
        audio={false}
        width={320}
        height={240}
        screenshotFormat="image/jpeg"
        videoConstraints={{
          width: 320,
          height: 240,
          facingMode: 'user'
        }}
        mirrored={true}
        className="webcam-video"
      />
      <canvas 
        ref={canvasRef} 
        width={320} 
        height={240}
        className="webcam-overlay"
      />
      <div className={`gesture-indicator ${isHandOpen ? 'open' : 'closed'}`}>
        {isHandOpen ? '✋ Open' : '✊ Closed'}
      </div>
    </div>
  );
};

export default WebcamFeed;
