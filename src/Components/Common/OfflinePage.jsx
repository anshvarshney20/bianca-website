import React, { useState, useEffect } from 'react';
import { t } from "i18next";

const OfflinePage = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleRetry = () => {
    setRetrying(true);
    setTimeout(() => {
      setRetrying(false);
      if (navigator.onLine) {
        window.location.reload();
      }
    }, 2000);
  };

  if (isOnline) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-success">
        <div className="text-center text-white">
          <div className="mb-4">
            <div className="spinner-border text-white" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
          <h3>Connection Restored!</h3>
          <p>Redirecting you back...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 position-relative overflow-hidden">
      {/* Animated Background */}
      <div 
        className="position-absolute w-100 h-100" 
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          zIndex: -2
        }}
      />
      
      {/* Floating Animation Elements */}
      <div className="position-absolute w-100 h-100" style={{ zIndex: -1 }}>
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="position-absolute rounded-circle opacity-25"
            style={{
              width: `${Math.random() * 100 + 50}px`,
              height: `${Math.random() * 100 + 50}px`,
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center px-4">
        <div className="row justify-content-center w-100">
          <div className="col-12 col-md-8 col-lg-6 col-xl-5">
            <div 
              className="card border-0 shadow-lg offline-card"
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRadius: '24px'
              }}
            >
              <div className="card-body text-center p-5">
                {/* WiFi Icon Animation */}
                <div className="mb-4">
                  <div 
                    className="d-inline-block position-relative offline-icon"
                  >
                    <svg 
                      width="80" 
                      height="80" 
                      viewBox="0 0 24 24" 
                      fill="none"
                      className="text-danger"
                    >
                      <path 
                        d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.07 2.93 1 9z" 
                        fill="currentColor"
                        opacity="0.2"
                      />
                      <path 
                        d="M5 13l2 2c2.76-2.76 7.24-2.76 10 0l2-2c-4.18-4.18-10.82-4.18-15 0z" 
                        fill="currentColor"
                        opacity="0.4"
                      />
                      <path 
                        d="M9 17l2 2c.83-.83 2.17-.83 3 0l2-2c-1.65-1.65-4.35-1.65-6 0z" 
                        fill="currentColor"
                        opacity="0.6"
                      />
                      <circle cx="12" cy="21" r="1" fill="currentColor"/>
                      <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  </div>
                </div>

                {/* Main Heading */}
                <h1 
                  className="display-5 fw-bold mb-3 offline-title"
                >
                  You're Offline
                </h1>

                {/* Subtitle */}
                <p className="text-muted mb-4 fs-5">
                  It looks like you've lost your internet connection. Don't worry, we'll help you get back online!
                </p>

                {/* Status Cards */}
                <div className="row g-3 mb-4">
                  <div className="col-6">
                    <div 
                      className="p-3 rounded-3"
                      style={{ backgroundColor: 'rgba(220, 53, 69, 0.1)' }}
                    >
                      <div className="text-danger fw-semibold">Connection</div>
                      <div className="small text-muted">Offline</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div 
                      className="p-3 rounded-3"
                      style={{ backgroundColor: 'rgba(108, 117, 125, 0.1)' }}
                    >
                      <div className="text-secondary fw-semibold">Status</div>
                      <div className="small text-muted">Waiting</div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="d-grid gap-2 mb-4">
                  <button 
                    className="btn btn-primary btn-lg rounded-pill position-relative offline-retry-btn"
                    onClick={handleRetry}
                    disabled={retrying}
                  >
                    {retrying ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </span>
                        Checking Connection...
                      </>
                    ) : (
                      'Try Again'
                    )}
                  </button>
                </div>

                {/* Help Section */}
                <div 
                  className="p-4 rounded-3 text-start"
                  style={{ backgroundColor: 'rgba(108, 117, 125, 0.05)' }}
                >
                  <h6 className="fw-bold mb-3 text-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="me-2">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                      <path d="M12 16v-4" stroke="currentColor" strokeWidth="2"/>
                      <path d="M12 8h.01" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    Troubleshooting Tips
                  </h6>
                  <ul className="list-unstyled mb-0">
                    <li className="mb-2 d-flex align-items-center">
                      <span className="badge bg-primary rounded-pill me-3">1</span>
                      <span className="small">Check your WiFi or mobile data connection</span>
                    </li>
                    <li className="mb-2 d-flex align-items-center">
                      <span className="badge bg-primary rounded-pill me-3">2</span>
                      <span className="small">Try moving to a location with better signal</span>
                    </li>
                    <li className="mb-2 d-flex align-items-center">
                      <span className="badge bg-primary rounded-pill me-3">3</span>
                      <span className="small">Restart your router or reconnect to WiFi</span>
                    </li>
                    <li className="d-flex align-items-center">
                      <span className="badge bg-primary rounded-pill me-3">4</span>
                      <span className="small">Contact your internet service provider if issues persist</span>
                    </li>
                  </ul>
                </div>

                {/* Footer */}
                <div className="mt-4 pt-3 border-top">
                  <small className="text-muted">
                    This page will automatically refresh when your connection is restored
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-20px) rotate(180deg);
          }
        }

        .offline-icon {
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.05);
            opacity: 0.8;
          }
        }

        .offline-title {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .offline-retry-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
          border: none !important;
          transition: all 0.3s ease !important;
        }

        .offline-retry-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4) !important;
        }

        .offline-card {
          transition: all 0.3s ease;
        }

        .offline-card:hover {
          transform: translateY(-5px);
        }
      `}</style>
    </div>
  );
};

export default OfflinePage;