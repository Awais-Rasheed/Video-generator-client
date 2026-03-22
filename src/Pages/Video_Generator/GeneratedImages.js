import React, { useState } from "react";

const GeneratedImages = ({ images, videoProgress }) => {
  const [selectedImage, setSelectedImage] = useState(null);

  return (
    <div style={{ textAlign: "center", padding: 20 }}>
      <h3 style={{ color: "white", marginBottom: 20 }}>
        Generated Images ({images.length})
        {images.length > 0 && (
          <span style={{ fontSize: 14, color: '#4CAF50', marginLeft: 10 }}>
            ✅ Receiving data
          </span>
        )}
        {videoProgress && (
          <div style={{ fontSize: 12, color: '#FFC107', marginTop: 5 }}>
            {videoProgress.step}: {videoProgress.message}
          </div>
        )}
      </h3>

      {images.length === 0 ? (
        <div style={{ 
          color: "white", 
          padding: 20, 
          border: "2px dashed #666", 
          borderRadius: 8,
          backgroundColor: "rgba(255,255,255,0.1)"
        }}>
          <p>No images generated yet.</p>
          <p style={{ fontSize: 14, opacity: 0.8 }}>
            Images will appear here when video generation starts
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {images.map((img, idx) => {
            const imageUrl = img.imageUrl || img.url;
            const cleanUrl = imageUrl.replace(/^\/+/, '').replace(/^public\//, '');
            const fullImageUrl = `http://localhost:5000/${cleanUrl}`;

            return (
              <div key={idx} style={{
                padding: 16,
                backgroundColor: "rgba(255,255,255,0.05)",
                borderRadius: 12,
                border: img.exists === false ? "2px solid #f44336" : "2px solid #4CAF50",
                cursor: 'pointer',
                transition: 'transform 0.2s ease'
              }}
                onClick={() => setSelectedImage(fullImageUrl)}
              >
                <img
                  src={fullImageUrl}
                  alt={`Generated ${idx + 1}`}
                  style={{ 
                    width: "100%", 
                    maxWidth: 300,
                    borderRadius: 8,
                    border: "1px solid #333",
                    transition: 'transform 0.3s ease'
                  }}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Zoom overlay */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
            cursor: 'zoom-out'
          }}
        >
          <img
            src={selectedImage}
            alt="Zoomed"
            style={{
              maxWidth: '90vw',
              maxHeight: '90vh',
              borderRadius: 12,
              boxShadow: '0 0 30px rgba(0,0,0,0.5)',
              transition: 'transform 0.3s ease'
            }}
          />
        </div>
      )}
    </div>
  );
};

export default GeneratedImages;
