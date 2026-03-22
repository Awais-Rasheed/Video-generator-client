import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Home from './Pages/Home/Home';
import Generator from './Pages/Text_generator/Generator';
import ImageGenerator from './Pages/Image_generator/ImageGenerator';
import ImageAnalyzer from './Pages/Image_analyzer/ImageAnalyzer';
import LandingPage from './Pages/LandingPage/LandingPage';
import VideoGenerator from './Pages/Video_Generator/VideoGenerator';
// import Login from './Pages/Login/Login';
// import Signup from './Pages/Signup/Signup';
import PrivateRoute from './Components/PrivateRoute'; 
import VideoHistory from './Pages/VideoHistory';

export default function App_Routes() {
  return (
    <Routes>
      <Route path='/' element={<LandingPage />} />
      {/* <Route path='/login' element={<Login />} />
      <Route path='/signup' element={<Signup />} /> */}
      

      {/* 🔐 Protected Routes */}
      <Route path='/home' element={<PrivateRoute><Home /></PrivateRoute>} />
      <Route path="/generator" element={<PrivateRoute><Generator /></PrivateRoute>} />
      <Route path="/image_generator" element={<PrivateRoute><ImageGenerator /></PrivateRoute>} />
      <Route path="/analyzer" element={<PrivateRoute><ImageAnalyzer /></PrivateRoute>} />
      <Route path='/video' element={<PrivateRoute><VideoGenerator /></PrivateRoute>} />
      <Route path='/history' element={<PrivateRoute><VideoHistory /></PrivateRoute>} />
    </Routes>
  );
}
