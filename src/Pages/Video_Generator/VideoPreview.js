import React, { useEffect } from "react";
import { Box, Button, Typography, Card, CardContent, Chip, Grow, LinearProgress, Fade } from "@mui/material";
import { CloudUpload } from "@mui/icons-material";
import { Link } from 'react-router-dom';
import VideoProgressOverlay from './VideoProgressOverlay';

const VideoPreview = ({ videoUrl, prompt, uniqueId, getFullVideoUrl, videoProgress, stepsCompleted = [], totalTime }) => {
  useEffect(() => {
    if (videoUrl) {
      const videoElement = document.getElementById("generated-video");
      if (videoElement) videoElement.load();
    }
  }, [videoUrl]);

  return (
    <Card elevation={6} sx={{ overflow: "hidden", borderRadius: 4, border: `1px solid rgba(98, 0, 234, 0.3)` }}>
      <Box
        position="relative"
        sx={{
          backgroundColor: "#000",
          borderRadius: "12px",
          overflow: "hidden",
          maxHeight: '300px',
          "&::before": {
            content: '""',
            display: "block",
            paddingTop: "56.25%",
          },
        }}
      >
        <Box position="absolute" top={0} left={0} right={0} bottom={0} display="flex" alignItems="center" justifyContent="center">
          {videoUrl ? (
            <video
              id="generated-video"
              controls
              width="100%"
              height="100%"
              key={uniqueId}
              style={{ objectFit: "contain", maxHeight: "100%", maxWidth: "100%", backgroundColor: "#000", margin: "auto" }}
              controlsList="download"
              preload="metadata"
            >
              <source src={getFullVideoUrl(videoUrl)} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          ) : (
            <Fade in timeout={500}>
              <Typography color="white" fontSize={16} sx={{ animation: "pulse 2s infinite" }}>
                Waiting for video to be generated...
              </Typography>
            </Fade>
          )}
        </Box>

        {videoProgress && (
          <Box position="absolute" bottom={0} left={0} right={0}>
            <VideoProgressOverlay progress={videoProgress} minimal />
          </Box>
        )}
      </Box>

      <CardContent>
        <Typography variant="h5" gutterBottom fontWeight="bold">
          Generated Video
        </Typography>
        <Typography variant="body1" color="textSecondary" gutterBottom>
          {prompt ? `Your video has been created based on: "${prompt}"` : "Selected from video library"}
        </Typography>

        {videoProgress && (
          <Box my={2}>
            <Typography variant="body2" color="textSecondary">
              <strong>Status:</strong> {videoProgress.step} — {videoProgress.message}
            </Typography>
            {typeof videoProgress.percent === 'number' && (
              <Box mt={1}>
                <LinearProgress variant="determinate" value={videoProgress.percent} />
                <Typography variant="caption" color="textSecondary">
                  {Math.round(videoProgress.percent)}%
                </Typography>
              </Box>
            )}
            {totalTime && (
              <Typography variant="body2" color="textSecondary">
                <strong>Total Time:</strong> {(totalTime / 1000).toFixed(1)}s
              </Typography>
            )}
            {stepsCompleted.length > 0 && (
              <Box mt={1} display="flex" flexWrap="wrap" gap={1}>
                {stepsCompleted.map((step, idx) => (
                  <Grow in timeout={400 + idx * 200} key={idx}>
                    <Chip label={step} color="success" size="small" />
                  </Grow>
                ))}
              </Box>
            )}
          </Box>
        )}

        {videoUrl && (
          <Box mt={2} display="flex" gap={2}>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<CloudUpload />}
              href={getFullVideoUrl(videoUrl)}
              target="_blank"
              download
              sx={{ textTransform: "none" }}
            >
              Download Video
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              onClick={() => {
                const videoElement = document.getElementById("generated-video");
                if (videoElement) {
                  videoElement.currentTime = 0;
                  videoElement.load();
                  videoElement.play();
                }
              }}
              sx={{ textTransform: "none" }}
            >
              Reload Video
            </Button>
            
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default VideoPreview;
