import React, { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, GraduationCap, Coffee, ArrowUpRight } from 'lucide-react';
import UploadZone from './components/UploadZone';
import ResultDisplay from './components/ResultDisplay';
import './App.css';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileSelected = (file) => {
    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError(null);
    analyzeImage(file);
  };

  const analyzeImage = async (file) => {
    setIsAnalyzing(true);
    setResult(null);
    
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await axios.post('http://localhost:5000/api/predict', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(response.data);
    } catch (err) {
      console.error("Error analyzing image:", err);
      setError(err.response?.data?.error || err.message || "Failed to analyze the image.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetAnalysis = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="app-container">
      {/* Decorative Focus Circle */}
      <div className="focus-circle"></div>

      {/* Floating Decorative Tags */}
      <div className="floating-tag t1">
        <span>Agricultural Education</span>
        <div className="tag-icon-circle"><GraduationCap size={14} /></div>
      </div>
      <div className="floating-tag t2">
        <div className="tag-icon-circle"><Coffee size={14} /></div>
        <span>Traditional Culinary</span>
      </div>

      <div className="hero-section">
        <motion.h1 
          className="title"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Rice Farming<br />
          Agrotourism<br />
          Destination
        </motion.h1>
        <motion.div 
          className="badge-btn"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <div className="badge-icon"><Leaf size={16} /></div>
          Agro Paddy
        </motion.div>
      </div>

      <main className="main-content">
        <AnimatePresence mode="wait">
          {!selectedFile && !isAnalyzing && !result && (
            <motion.div 
              className="upload-wrapper"
              key="upload"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.5 }}
            >
              <UploadZone onFileSelected={handleFileSelected} />
              {error && <div className="text-red-500 mt-4 text-sm text-center">{error}</div>}
            </motion.div>
          )}

          {isAnalyzing && (
            <motion.div 
              className="result-card"
              key="loading"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
            >
              <div className="preview-container">
                <img src={imagePreview} alt="Analyzing" className="preview-image" style={{ filter: 'blur(2px)' }} />
              </div>
              <div className="text-center py-6">
                <h3 className="result-class" style={{ fontSize: '1.5rem', color: '#666' }}>Analyzing...</h3>
              </div>
            </motion.div>
          )}

          {result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
            >
              <ResultDisplay 
                result={result} 
                imagePreview={imagePreview} 
                onReset={resetAnalysis}
                isMock={result.is_mock}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
