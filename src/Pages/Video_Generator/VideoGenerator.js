import { useState, useEffect } from "react";
import axios from "axios";
// import { Container, Grid, Paper } from "@mui/material";
// import { Container, Grid, Paper, Typography, Box, Divider } from "@mui/material";
import PromptInput from "./PromptInput";
import GeneratedContent from "./GeneratedContent";
import VideoPreview from "./VideoPreview";
import GeneratedImages from './GeneratedImages'; // Adjust path as needed
// import VideoProgressOverlay from './VideoProgressOverlay'; // adjust path as needed
import './VideoGenerator.css';
import { useAuth0 } from '@auth0/auth0-react';
import {jwtDecode} from 'jwt-decode';

// Enhanced SSE Debugger with more detailed information
const SSEDebugger = ({ sseStatus, generatedImages, sseMessages, videoProgress }) => (
  <div style={{ 
    position: 'fixed', 
    top: 10, 
    right: 10, 
    background: 'rgba(0,0,0,0.9)', 
    color: 'white', 
    padding: 15, 
    borderRadius: 8,
    fontSize: 11,
    zIndex: 1000,
    maxWidth: 350,
    maxHeight: 500,
    overflow: 'auto',
    fontFamily: 'monospace'
  }}>
    
    {videoProgress && (
      <div style={{ marginBottom: 8 }}>
        <strong>Video Progress:</strong> {videoProgress.step} ({videoProgress.percent}%)
      </div>
    )}
    
    </div>
);


const VideoGenerator = () => {
  // States
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [progress, setProgress] = useState(0);
  const [uniqueId, setUniqueId] = useState(Date.now());
  const [videoList, setVideoList] = useState([]);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [generatedText, setGeneratedText] = useState("");
  const [textLoading, setTextLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [generatedImages, setGeneratedImages] = useState([]);
  const [sseStatus, setSseStatus] = useState("Disconnected");
  const [sseMessages, setSseMessages] = useState([]);
  const [showDebugger, setShowDebugger] = useState(true);
  const [videoProgress, setVideoProgress] = useState(null);
  const [zoomEnabled, setZoomEnabled] = useState(true); 
  const [stepsCompleted, setStepsCompleted] = useState([]);
  const [videoStartTime, setVideoStartTime] = useState(null);
  const [totalTime, setTotalTime] = useState(null);

  
const { getAccessTokenSilently } = useAuth0();
  // Enhanced SSE connection with better error handling and support for new message types
  useEffect(() => {
    console.log("🔌 Attempting to establish SSE connection...");
    setSseStatus("Connecting...");
    
    const eventSource = new EventSource("http://localhost:5000/api/video/progress");
    let stepsCompleted = [];
    let startTime = null;
  
    eventSource.onopen = () => {
      console.log("✅ SSE connection opened");
      setSseStatus("Connected");
    };
  
    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        const { type, data } = parsed;
        console.log("📡 SSE:", { type, data });
  
        // Log recent messages
        setSseMessages(prev => [...prev.slice(-15), {
          timestamp: new Date().toLocaleTimeString(),
          type,
          data: JSON.stringify(data, null, 2)
        }]);
  
        const markStep = (label) => {
          if (!stepsCompleted.includes(label)) stepsCompleted.push(label);
        };
  
        switch (type) {
          case "connection_established":
            setSseStatus("Connected & Confirmed");
            break;
  
          case "process_started":
            startTime = Date.now();
            setGeneratedImages([]);
            markStep("Started");
            setVideoProgress({
              step: "Started",
              message: data.message,
              percent: 0,
              stepsCompleted
            });
            break;
  
          case "image_generated":
          case "image_processed":
            setGeneratedImages(prev => {
              const exists = prev.some(img => img.index === data.index);
              if (exists) return prev;
              return [...prev, data].sort((a, b) => a.index - b.index);
            });
            setVideoProgress(prev => ({
              ...prev,
              step: "Processing Images",
              message: data.message,
              percent: prev?.percent || 5,
              stepsCompleted
            }));
            break;
  
          case "all_images_processed":
            markStep("Images Complete");
            if (data.imageUrls) {
              setGeneratedImages(data.imageUrls.sort((a, b) => a.index - b.index));
            }
            setVideoProgress(prev => ({
              ...prev,
              step: "Images Complete",
              message: data.message,
              percent: 10,
              stepsCompleted
            }));
            break;
  
          case "audio_generation_start":
            markStep("Audio Generation");
            setVideoProgress(prev => ({
              ...prev,
              step: "Audio Generation",
              message: data.message,
              percent: 20,
              stepsCompleted
            }));
            break;
  
          case "audio_generated":
            setVideoProgress(prev => ({
              ...prev,
              step: "Audio Generation",
              message: data.message,
              percent: ((data.index + 1) / data.total) * 20 + 10,
              stepsCompleted
            }));
            break;
  
          case "segment_creation_start":
            markStep("Video Segments");
            setVideoProgress(prev => ({
              ...prev,
              step: "Video Segments",
              message: data.message,
              percent: 40,
              stepsCompleted
            }));
            break;
  
          case "segment_progress":
            setVideoProgress(prev => ({
              ...prev,
              step: "Segment Progress",
              message: data.message,
              percent: data.percent,
              stepsCompleted
            }));
            break;
  
          case "final_assembly_start":
            markStep("Final Assembly");
            setVideoProgress(prev => ({
              ...prev,
              step: "Final Assembly",
              message: data.message,
              percent: 90,
              stepsCompleted
            }));
            break;
  
          case "final_assembly_progress":
            setVideoProgress(prev => ({
              ...prev,
              step: "Final Assembly",
              message: data.message,
              percent: 90 + (data.percent * 0.1),
              stepsCompleted
            }));
            break;
  
          case "video_completed":
            markStep("Completed");
            const endTime = Date.now();
            const totalTime = ((endTime - startTime) / 1000).toFixed(1);
            if (data.imageUrls) {
              setGeneratedImages(data.imageUrls.sort((a, b) => a.index - b.index));
            }
            setVideoUrl(data.videoUrl);
            setVideoProgress({
              step: "Completed",
              message: data.message,
              percent: 100,
              totalTime,
              stepsCompleted
            });
            setTimeout(() => setVideoProgress(null), 6000);
            break;
  
          case "error":
            setVideoProgress({
              step: "Error",
              message: data.message,
              percent: 0,
              stepsCompleted
            });
            break;
  
          default:
            console.log("Unhandled SSE type:", type);
        }
  
      } catch (err) {
        console.error("❌ Parse error:", event.data, err);
      }
    };
  
    eventSource.onerror = (err) => {
      console.error("❌ SSE Error:", err);
      setSseStatus("Connection Error");
    };
  
    return () => {
      eventSource.close();
      setSseStatus("Disconnected");
    };
  }, []);
  
  // Fetch existing videos
  const fetchVideoList = async () => {
    setLoadingVideos(true);
    try {
      const response = await axios.get("http://localhost:5000/api/video/list");
      setVideoList(response.data.videos || []);
    } catch (error) {
      console.error("Error fetching video list:", error);
    } finally {
      setLoadingVideos(false);
    }
  };

  useEffect(() => {
    fetchVideoList();
  }, []);

  useEffect(() => {
    if (videoUrl) fetchVideoList();
  }, [videoUrl]);

  // Simulate progress animation
  const simulateProgress = () => {
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + Math.random() * 10;
        if (next >= 95) {
          clearInterval(interval);
          return 95;
        }
        return next;
      });
    }, 800);
    return interval;
  };

  // Enhanced video generation with better debugging
  const handleGenerateVideo = async () => {
    if (!prompt.trim()) return alert("Please enter a prompt!");
  
    console.log("🎬 Starting video generation with prompt:", prompt);
    setGeneratedImages([]);
    setVideoProgress(null);
    setLoading(true);
    setTextLoading(true);
    setImageLoading(true);
    setVideoUrl("");
    setGeneratedText("");
  
    const progressInterval = simulateProgress();
    const newId = Date.now();
    setUniqueId(newId);
  
    try {
      const token = await getAccessTokenSilently({
        audience: 'https://video-generator-api',
        scope: 'openid profile email'
      });
      console.log("🔍 Decoded token:", jwtDecode(token));

      const headers = { Authorization: `Bearer ${token}` };
  
      // ✅ Video generation
      console.log("📡 Making video generation API call...");
      const videoRes = await axios.post("http://localhost:5000/api/video/generate-video", { prompt, zoomEnabled }, { headers });
      console.log("✅ Video generation API response:", videoRes.data);
      if (videoRes.data?.videoUrl) {
        setVideoUrl(`${videoRes.data.videoUrl}?v=${newId}`);
      }
  
      // ✅ Text generation
      console.log("📡 Making text generation API call...");
      const textRes = await axios.post("http://localhost:5000/api/generate", { prompt }, { headers });
      console.log("✅ Text generation API response:", textRes.data);
      setGeneratedText(textRes.data.generatedContent || "");
  
      // ✅ Image generation (optional)
      // const imageRes = await axios.post("http://localhost:5000/api/image", { prompt }, { headers });
      // if (imageRes.data?.imageUrl) {
      //   setGeneratedImages([imageRes.data.imageUrl]);
      // }
  
    } catch (err) {
      console.error("❌ Generation failed:", err);
      console.error("❌ Error details:", err.response?.data || err.message);
      setVideoProgress({
        step: 'Error',
        message: 'Failed to start video generation',
        percent: 0
      });
    } finally {
      clearInterval(progressInterval);
      setLoading(false);
      setTextLoading(false);
    }
  };

  // Reset form fields
  const resetForm = () => {
    setPrompt("");
    setVideoUrl("");
    setGeneratedText("");
    setProgress(0);
    setGeneratedImages([]);
    setVideoProgress(null);
    console.log("🧹 Form reset completed");
  };

  useEffect(() => {
    if (videoUrl) {
      const videoElement = document.getElementById("generated-video");
      if (videoElement) videoElement.load();
    }
  }, [videoUrl]);

  const getFullVideoUrl = (path) => {
    if (!path) return "";
    const baseUrl = path.split("?")[0];
    return `http://localhost:5000${baseUrl}?v=${uniqueId}`;
  };

  return (
    <div className="parent">

      {/* Video Progress Indicator */}
      {/* <VideoProgressOverlay  progress={videoProgress} /> */}

      <div className="div1">
        <GeneratedContent
          generatedText={generatedText}
          progress={progress}
          loading={textLoading}
        />
      </div>

      <div className="div2">
        <VideoPreview
          videoUrl={videoUrl}
          prompt={prompt}
          uniqueId={uniqueId}
          getFullVideoUrl={getFullVideoUrl}
          videoProgress={videoProgress}
          stepsCompleted={stepsCompleted}
          totalTime={totalTime}
        />
      </div>

      <div className="div3">
        <PromptInput
          prompt={prompt}
          setPrompt={setPrompt}
          loading={loading}
          zoomEnabled={zoomEnabled}
          setZoomEnabled={setZoomEnabled}
          handleGenerateVideo={handleGenerateVideo}
          resetForm={resetForm}
          
        />
      </div>

      

      <div className="div5">
        <GeneratedImages images={generatedImages} videoProgress={videoProgress} />
      </div>
    </div>
  );
};

export default VideoGenerator;