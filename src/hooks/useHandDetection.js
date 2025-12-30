import { useEffect, useRef, useState, useCallback } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

export const useHandDetection = (videoRef) => {
  const [handLandmarker, setHandLandmarker] = useState(null);
  const [isReady, setIsReady] = useState(false);
  const [isHandOpen, setIsHandOpen] = useState(false);
  const [handPosition, setHandPosition] = useState({ x: 0.5, y: 0.5 });
  const [landmarks, setLandmarks] = useState([]);
  const animationFrameRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);

  // Initialize MediaPipe HandLandmarker
  useEffect(() => {
    const initializeHandLandmarker = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 2,
        });

        setHandLandmarker(landmarker);
        setIsReady(true);
        console.log("HandLandmarker initialized successfully");
      } catch (error) {
        console.error("Error initializing HandLandmarker:", error);
      }
    };

    initializeHandLandmarker();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Calculate if hand is open based on finger distances
  const calculateHandOpenness = useCallback((landmarks) => {
    if (!landmarks || landmarks.length === 0) return false;

    // Landmark indices for MediaPipe Hand model
    const WRIST = 0;
    const THUMB_TIP = 4;
    const INDEX_TIP = 8;
    const MIDDLE_TIP = 12;
    const RING_TIP = 16;
    const PINKY_TIP = 20;

    const fingerTips = [THUMB_TIP, INDEX_TIP, MIDDLE_TIP, RING_TIP, PINKY_TIP];
    const wrist = landmarks[WRIST];

    // Calculate average distance from wrist to fingertips
    let totalDistance = 0;
    fingerTips.forEach((tipIndex) => {
      const tip = landmarks[tipIndex];
      const distance = Math.sqrt(
        Math.pow(tip.x - wrist.x, 2) +
          Math.pow(tip.y - wrist.y, 2) +
          Math.pow(tip.z - wrist.z, 2)
      );
      totalDistance += distance;
    });

    const averageDistance = totalDistance / fingerTips.length;

    // Threshold for determining if hand is open (adjust as needed)
    const OPEN_THRESHOLD = 0.25;
    return averageDistance > OPEN_THRESHOLD;
  }, []);

  // Calculate palm center for cursor position
  const calculatePalmCenter = useCallback((landmarks) => {
    if (!landmarks || landmarks.length === 0) return { x: 0.5, y: 0.5 };

    // Use wrist and middle finger base as reference for palm center
    const WRIST = 0;
    const MIDDLE_BASE = 9;

    const wrist = landmarks[WRIST];
    const middleBase = landmarks[MIDDLE_BASE];

    return {
      x: (wrist.x + middleBase.x) / 2,
      y: (wrist.y + middleBase.y) / 2,
    };
  }, []);

  // Main detection loop
  const detect = useCallback(() => {
    if (!handLandmarker || !videoRef.current) {
      animationFrameRef.current = requestAnimationFrame(detect);
      return;
    }

    const video = videoRef.current;

    if (
      video.readyState >= 2 &&
      video.currentTime !== lastVideoTimeRef.current
    ) {
      lastVideoTimeRef.current = video.currentTime;

      try {
        const results = handLandmarker.detectForVideo(video, performance.now());

        if (results.landmarks && results.landmarks.length > 0) {
          const handLandmarks = results.landmarks[0];
          setLandmarks(handLandmarks);

          // Calculate hand openness
          const isOpen = calculateHandOpenness(handLandmarks);
          setIsHandOpen(isOpen);

          // Calculate palm center for cursor
          const palmCenter = calculatePalmCenter(handLandmarks);
          setHandPosition(palmCenter);
        } else {
          setLandmarks([]);
        }
      } catch (error) {
        console.error("Detection error:", error);
      }
    }

    animationFrameRef.current = requestAnimationFrame(detect);
  }, [handLandmarker, videoRef, calculateHandOpenness, calculatePalmCenter]);

  // Start detection when ready
  useEffect(() => {
    if (isReady && handLandmarker) {
      detect();
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isReady, handLandmarker, detect]);

  return {
    isReady,
    isHandOpen,
    handPosition,
    landmarks,
  };
};

export default useHandDetection;
