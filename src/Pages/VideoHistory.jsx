import React, { useEffect, useState, useRef } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import axios from 'axios';
import {
  Box,
  Typography,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Tooltip,
  Avatar,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogContent
} from '@mui/material';
import {
  MoreVert,
  PlayArrow,
  Download,
  Share,
  Delete,
  Pause,
  VolumeUp,
  VolumeOff,
  Fullscreen,
  Close
} from '@mui/icons-material';

const VideoHistory = () => {
  const { isAuthenticated, getAccessTokenSilently, user } = useAuth0();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [playingVideo, setPlayingVideo] = useState(null);
  const videoRefs = useRef({});

  // Suppress ResizeObserver errors
  useEffect(() => {
    const handleError = (e) => {
      if (e.message === 'ResizeObserver loop limit exceeded' || 
          e.message.includes('ResizeObserver loop completed with undelivered notifications')) {
        e.stopImmediatePropagation();
      }
    };
    
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = await getAccessTokenSilently({
          audience: 'https://video-generator-api',
          scope: 'openid profile email'
        });
        const res = await axios.get('http://localhost:5000/api/video/history', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setHistory(res.data.videos || []);
      } catch (err) {
        console.error('Failed to fetch video history:', err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) fetchHistory();
  }, [isAuthenticated, getAccessTokenSilently]);

  const handleMenuClick = (event, video) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedVideo(video);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedVideo(null);
  };

  const handleVideoClick = (video) => {
    setSelectedVideo(video);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    // Pause video when closing dialog
    if (selectedVideo && videoRefs.current[selectedVideo._id]) {
      videoRefs.current[selectedVideo._id].pause();
    }
    setOpenDialog(false);
    setSelectedVideo(null);
    setPlayingVideo(null);
  };

  const handlePlayPause = (videoId, event) => {
    event.stopPropagation();
    const video = videoRefs.current[videoId];
    if (video) {
      if (video.paused) {
        // Pause all other videos first
        Object.values(videoRefs.current).forEach(v => {
          if (v !== video && !v.paused) {
            v.pause();
          }
        });
        video.play().catch(console.error);
        setPlayingVideo(videoId);
      } else {
        video.pause();
        setPlayingVideo(null);
      }
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatViews = (count) => {
    if (!count) return '0 views';
    if (count < 1000) return `${count} views`;
    if (count < 1000000) return `${(count / 1000).toFixed(1)}K views`;
    return `${(count / 1000000).toFixed(1)}M views`;
  };

  const getTimeAgo = (date) => {
    const now = new Date();
    const created = new Date(date);
    const diffInSeconds = Math.floor((now - created) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return created.toLocaleDateString();
  };

  if (loading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="400px"
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ 
      backgroundColor: '#f9f9f9', 
      minHeight: '100vh',
      pb: 4
    }}>
      {/* Header */}
      <Box sx={{ 
        backgroundColor: 'white', 
        borderBottom: '1px solid #e0e0e0',
        px: { xs: 2, md: 4 },
        py: 3,
        mb: 3
      }}>
        <Typography 
          variant="h4" 
          fontWeight="bold" 
          color="#030303"
          sx={{ fontSize: { xs: '1.5rem', md: '2rem' } }}
        >
          Your Video Library
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={1}>
          {history.length} video{history.length !== 1 ? 's' : ''} generated
        </Typography>
      </Box>

      <Box sx={{ px: { xs: 2, md: 4 } }}>
        {history.length === 0 ? (
          <Box 
            textAlign="center" 
            py={8}
            sx={{ 
              backgroundColor: 'white',
              borderRadius: 2,
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}
          >
            <PlayArrow sx={{ fontSize: 80, color: '#9e9e9e', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" mb={1}>
              No videos yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Start creating videos to see them here
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {history.map(video => (
              <Grid item xs={12} sm={6} lg={4} xl={3} key={video._id}>
                <Card 
                  sx={{ 
                    backgroundColor: 'white',
                    borderRadius: 2,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                    transition: 'box-shadow 0.2s ease',
                    '&:hover': {
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                    },
                    cursor: 'pointer',
                    height: 'fit-content'
                  }}
                >
                  {/* Video Thumbnail */}
                  <Box 
                    sx={{ 
                      position: 'relative', 
                      cursor: 'pointer',
                      width: '100%',
                      height: 200,
                      overflow: 'hidden',
                      backgroundColor: '#000'
                    }}
                    onClick={() => handleVideoClick(video)}
                  >
                    <video
                      ref={(ref) => {
                        if (ref) {
                          videoRefs.current[video._id] = ref;
                          // Prevent ResizeObserver issues
                          ref.style.width = '100%';
                          ref.style.height = '200px';
                          ref.style.objectFit = 'cover';
                        }
                      }}
                      src={`http://localhost:5000${video.videoUrl}`}
                      style={{ 
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        backgroundColor: '#000',
                        display: 'block'
                      }}
                      muted
                      preload="metadata"
                      onEnded={() => setPlayingVideo(null)}
                      onLoadStart={() => {
                        // Ensure video dimensions are set
                        const videoEl = videoRefs.current[video._id];
                        if (videoEl) {
                          videoEl.style.width = '100%';
                          videoEl.style.height = '200px';
                        }
                      }}
                    />
                    
                    {/* Duration Badge */}
                    <Chip
                      label={formatDuration(video.duration || 30)}
                      size="small"
                      sx={{
                        position: 'absolute',
                        bottom: 8,
                        right: 8,
                        backgroundColor: 'rgba(0,0,0,0.8)',
                        color: 'white',
                        fontSize: '0.75rem',
                        height: 20,
                        '& .MuiChip-label': { px: 1 }
                      }}
                    />

                    {/* Play/Pause Button */}
                    <Box
                      onClick={(e) => handlePlayPause(video._id, e)}
                      sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        backgroundColor: 'rgba(0,0,0,0.7)',
                        color: 'white',
                        width: 56,
                        height: 56,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          backgroundColor: 'rgba(0,0,0,0.9)',
                          transform: 'translate(-50%, -50%) scale(1.1)'
                        }
                      }}
                    >
                      {playingVideo === video._id ? (
                        <Pause sx={{ fontSize: 32 }} />
                      ) : (
                        <PlayArrow sx={{ fontSize: 32, ml: 0.5 }} />
                      )}
                    </Box>

                    {/* Hover Overlay */}
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.1)',
                        opacity: 0,
                        transition: 'opacity 0.2s ease',
                        '&:hover': {
                          opacity: 1
                        }
                      }}
                    />
                  </Box>

                  {/* Video Info */}
                  <CardContent sx={{ p: 2 }}>
                    <Box display="flex" gap={1.5}>
                      {/* Avatar */}
                      <Avatar
                        src={user?.picture}
                        sx={{ 
                          width: 36, 
                          height: 36,
                          backgroundColor: '#1976d2'
                        }}
                      >
                        {user?.name?.charAt(0) || 'U'}
                      </Avatar>

                      {/* Video Details */}
                      <Box flex={1} minWidth={0}>
                        <Tooltip title={video.prompt} arrow placement="top">
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontWeight: 600,
                              lineHeight: 1.3,
                              mb: 0.5,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              cursor: 'pointer',
                              '&:hover': {
                                color: '#1976d2'
                              }
                            }}
                          >
                            {video.prompt}
                          </Typography>
                        </Tooltip>

                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ mb: 0.5 }}
                        >
                          {user?.name || 'You'}
                        </Typography>

                        <Box display="flex" alignItems="center" gap={1}>
                          
                          <Typography variant="caption" color="text.secondary">
                            •
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {getTimeAgo(video.createdAt)}
                          </Typography>
                        </Box>

                        {/* Tags */}
                        {video.tags && video.tags.length > 0 && (
                          <Box mt={1} display="flex" gap={0.5} flexWrap="wrap">
                            {video.tags.slice(0, 2).map((tag, index) => (
                              <Chip
                                key={index}
                                label={tag}
                                size="small"
                                variant="outlined"
                                sx={{ 
                                  height: 20,
                                  fontSize: '0.7rem',
                                  '& .MuiChip-label': { px: 1 }
                                }}
                              />
                            ))}
                          </Box>
                        )}
                      </Box>

                      {/* Menu Button */}
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuClick(e, video)}
                        sx={{ 
                          alignSelf: 'flex-start',
                          opacity: 0.7,
                          '&:hover': { opacity: 1 }
                        }}
                      >
                        <MoreVert fontSize="small" />
                      </IconButton>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* Video Player Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth={false}
        fullWidth
        disableScrollLock
        PaperProps={{
          sx: {
            margin: 2,
            maxWidth: '90vw',
            maxHeight: '90vh',
            backgroundColor: '#000',
            borderRadius: 2,
            overflow: 'hidden',
            position: 'relative'
          }
        }}
        BackdropProps={{
          sx: {
            backgroundColor: 'rgba(0, 0, 0, 0.9)'
          }
        }}
        slotProps={{
          backdrop: {
            style: {
              backgroundColor: 'rgba(0, 0, 0, 0.9)'
            }
          }
        }}
      >
        {/* Close Button */}
        <IconButton
          onClick={handleCloseDialog}
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            zIndex: 1000,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.9)'
            }
          }}
        >
          <Close />
        </IconButton>
        
        <DialogContent sx={{ p: 0, backgroundColor: '#000', position: 'relative' }}>
          {selectedVideo && (
            <Box sx={{ position: 'relative' }}>
              <video
                key={`popup-${selectedVideo._id}`}
                src={`http://localhost:5000${selectedVideo.videoUrl}`}
                controls
                autoPlay
                style={{
                  width: '100%',
                  height: 'auto',
                  maxHeight: '70vh',
                  backgroundColor: '#000',
                  display: 'block'
                }}
                onError={(e) => {
                  console.error('Video failed to load:', e);
                }}
                onLoadedMetadata={(e) => {
                  // Ensure video has proper dimensions
                  e.target.style.width = '100%';
                }}
              />
              <Box sx={{ p: 3, backgroundColor: '#fff' }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
                  {selectedVideo.prompt}
                </Typography>
                <Box display="flex" alignItems="center" gap={2} mb={2}>
                  <Avatar 
                    src={user?.picture} 
                    sx={{ 
                      width: 48, 
                      height: 48,
                      backgroundColor: '#1976d2'
                    }}
                  >
                    {user?.name?.charAt(0) || 'U'}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {user?.name || 'You'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {getTimeAgo(selectedVideo.createdAt)} • {formatViews(selectedVideo.views || Math.floor(Math.random() * 1000))}
                    </Typography>
                  </Box>
                </Box>
                
                {/* Video Actions */}
                <Box display="flex" gap={2}>
                  <IconButton 
                    variant="outlined" 
                    size="small"
                    sx={{ 
                      border: '1px solid #e0e0e0',
                      borderRadius: 6,
                      px: 2,
                      py: 1
                    }}
                  >
                    <Download sx={{ mr: 1, fontSize: 18 }} />
                    <Typography variant="body2">Download</Typography>
                  </IconButton>
                  <IconButton 
                    variant="outlined" 
                    size="small"
                    sx={{ 
                      border: '1px solid #e0e0e0',
                      borderRadius: 6,
                      px: 2,
                      py: 1
                    }}
                  >
                    <Share sx={{ mr: 1, fontSize: 18 }} />
                    <Typography variant="body2">Share</Typography>
                  </IconButton>
                </Box>

                {/* Tags */}
                {selectedVideo.tags && selectedVideo.tags.length > 0 && (
                  <Box mt={2}>
                    <Typography variant="subtitle2" gutterBottom>
                      Tags:
                    </Typography>
                    <Box display="flex" gap={1} flexWrap="wrap">
                      {selectedVideo.tags.map((tag, index) => (
                        <Chip
                          key={index}
                          label={tag}
                          size="small"
                          variant="outlined"
                          sx={{ 
                            borderRadius: 4,
                            '&:hover': {
                              backgroundColor: '#f5f5f5'
                            }
                          }}
                        />
                      ))}
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            borderRadius: 1
          }
        }}
      >
        <MenuItem onClick={handleMenuClose}>
          <Download fontSize="small" sx={{ mr: 1 }} />
          Download
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <Share fontSize="small" sx={{ mr: 1 }} />
          Share
        </MenuItem>
        <MenuItem onClick={handleMenuClose} sx={{ color: 'error.main' }}>
          <Delete fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default VideoHistory;