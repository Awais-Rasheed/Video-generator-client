import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSignup = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/signup', { email, password });
      localStorage.setItem('token', res.data.token);
      navigate('/home');
    } catch (err) {
      alert(err.response?.data?.message || 'Signup failed');
    }
  };

  return (
    <Box minHeight="100vh" display="flex" justifyContent="center" alignItems="center" bgcolor="#800080">
      <Paper elevation={8} sx={{ p: 4, width: 400, bgcolor: 'white', borderRadius: 4 }}>
        <Typography variant="h5" mb={3} color="primary" fontWeight="bold">Sign Up</Typography>
        <TextField label="Email" variant="outlined" fullWidth margin="normal" value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField label="Password" type="password" variant="outlined" fullWidth margin="normal" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button fullWidth sx={{ mt: 3, bgcolor: 'yellow', color: 'black', fontWeight: 'bold' }} onClick={handleSignup}>Sign Up</Button>
        <Button fullWidth sx={{ mt: 2, color: 'purple' }} onClick={() => navigate('/')}>Already have an account? Login</Button>
      </Paper>
    </Box>
  );
};

export default Signup;
