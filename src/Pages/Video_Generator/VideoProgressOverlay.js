// src/components/VideoProgressOverlay.jsx
import React from "react";
import { Box, LinearProgress, Typography, Card, CardContent } from "@mui/material";
import { CheckCircle, HourglassBottom } from "@mui/icons-material";

const VideoProgressOverlay = ({ progress }) => {
  if (!progress) return null;

  return (
    <Card
      elevation={8}
      sx={{
        position: "fixed",
        bottom: 20,
        left: 20,
        right: 20,
        zIndex: 1300,
        bgcolor: "#121212",
        color: "white",
        borderRadius: 3,
        boxShadow: 6,
      }}
    >
      <CardContent>
        <Box display="flex" alignItems="center" gap={2} mb={1}>
          <HourglassBottom fontSize="small" color="warning" />
          <Typography variant="subtitle1" fontWeight="bold">
            Video Generation Progress
          </Typography>
        </Box>

        <Typography variant="body2" mb={0.5}><strong>Step:</strong> {progress.step}</Typography>
        <Typography variant="body2" mb={1}><strong>Message:</strong> {progress.message}</Typography>

        {progress.percent !== undefined && (
          <Box>
            <LinearProgress
              variant="determinate"
              value={progress.percent}
              sx={{ height: 8, borderRadius: 5, backgroundColor: "#333" }}
              color="success"
            />
            <Typography variant="caption" sx={{ mt: 0.5, color: '#aaa' }}>
              {Math.round(progress.percent)}%
            </Typography>
          </Box>
        )}

        {progress.correspondingImage && (
          <Typography variant="caption" mt={1} sx={{ color: '#4CAF50' }}>
            🖼️ Processing: {progress.correspondingImage.url}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default VideoProgressOverlay;
