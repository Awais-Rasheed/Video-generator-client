import React from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  CircularProgress,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { Send, Refresh } from "@mui/icons-material";
import { Link } from "react-router-dom";

const PromptInput = ({
  prompt,
  setPrompt,
  loading,
  handleGenerateVideo,
  resetForm,
  zoomEnabled,
  setZoomEnabled,
}) => {
  <style>
    {`
          @keyframes blink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0; }
          }
        `}
  </style>;

  
  const [focused, setFocused] = React.useState(false);

  return (
    <Box>
      <Box mb={3}>
      <TextField
  fullWidth
  rows={4}
  multiline
  variant="outlined"
  label="Enter your text prompt"
  placeholder="Describe the video you want to generate..."
  value={prompt}
  onChange={(e) => setPrompt(e.target.value)}
  onFocus={() => setFocused(true)}
  onBlur={() => setFocused(false)}
  disabled={loading}
  sx={{
    "& .MuiInputLabel-root": { color: "#ffffff" },
    "& .MuiInputLabel-root.Mui-focused": { color: "#ffffff" },
    "& .MuiOutlinedInput-root": {
      "& fieldset": { borderColor: "#666" },
      "&:hover fieldset": { borderColor: "#999" },
      "&.Mui-focused fieldset": { borderColor: "#ffffff" },
      "& input, & textarea": { color: "#ffffff" },
    },
  }}
  InputProps={{
    style: { color: "#ffffff", position: "relative" },
    endAdornment: !prompt && !focused && (
      <span
        style={{
          color: "#ffffff",
          fontWeight: "bold",
          animation: "blink 1s step-end infinite",
          position: "absolute",
          left: 8,
          top: 14,
          fontSize: "1.2rem",
        }}
      >
        |
      </span>
    ),
  }}
/>

      </Box>

      <Box mb={3}>
        <FormControlLabel
          control={
            <Checkbox
              checked={zoomEnabled}
              onChange={(e) => setZoomEnabled(e.target.checked)}
              disabled={loading}
              sx={{ color: "#ffffff" }}
            />
          }
          label={
            <Typography sx={{ color: "#ffffff" }}>
              Enable Zoom Effect
            </Typography>
          }
        />
      </Box>

      <Box display="flex" justifyContent="center" mb={4} gap={2}>
        <Button
          variant="contained"
          color="primary"
          size="large"
          onClick={handleGenerateVideo}
          disabled={loading || !prompt.trim()}
          startIcon={loading ? null : <Send />}
          sx={{
            backgroundColor: "#ffffff",
            color: "#000000",
            "&:hover": { backgroundColor: "#cccccc" },
            "&.Mui-disabled": { backgroundColor: "#777", color: "#444" },
          }}
        >
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            "Generate Video"
          )}
        </Button>

        <Button
          variant="outlined"
          color="primary"
          size="large"
          onClick={resetForm}
          startIcon={<Refresh />}
          disabled={loading || (!prompt && !prompt.trim())}
          sx={{
            borderColor: "#ffffff",
            color: "#ffffff",
            "&:hover": { backgroundColor: "#555" },
            "&.Mui-disabled": { borderColor: "#777", color: "#444" },
          }}
        >
          Reset
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          sx={{ textTransform: "none" }}
          component={Link}
          to="/history"
        >
          Video History
        </Button>
      </Box>
    </Box>
  );
};

export default PromptInput;
