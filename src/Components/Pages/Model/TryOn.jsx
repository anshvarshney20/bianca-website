import React, { useEffect, useState } from 'react';
import Header from '../../Common/HomeComponents/Header';
import { Link, useParams } from 'react-router-dom';
import Footer from '../../Common/HomeComponents/Footer';
import { callMiddleWare } from '../../httpServices/webHttpServices';
import Swal from 'sweetalert2';
import { t } from "i18next";
import { COLOUR_MAP } from '../Products/color';

const TryOn = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [productData, setProductData] = useState(null);
  const [error, setError] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [generationId, setGenerationId] = useState(null);
  const [generationResult, setGenerationResult] = useState(null);

  // ... (COLOUR_MAP remains the same)


  // Fetch product details (unchanged)
  const getProductDetails = async () => {
    try {
      setLoading(true);
      const response = await callMiddleWare({
        method: 'GET',
        endpoint: 'products/getProductDetails',
        id,
      });

      if (response.error) throw new Error(response.message || 'Failed to fetch product details');

      setProductData(response.results);

      // set default color
      const colorAttribute = response.results.attributes?.find(
        (attr) => attr.name_en === 'Colour' || attr.name_en === 'Color'
      );
      if (colorAttribute && colorAttribute.values?.length > 0) {
        const firstColor = colorAttribute.values[0];
        setSelectedColor(firstColor._id);

        const variantWithColor = response.results.product.variants.find((variant) =>
          variant.combination?.some((comb) => comb.valueId._id === firstColor._id)
        );

        if (variantWithColor?.images?.length > 0) {
          setSelectedImage(variantWithColor.images[0].url);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle color select (unchanged)
  const handleColorSelect = (colorId) => {
    setSelectedColor(colorId);
    if (!productData?.product?.variants) return;

    const variant = productData.product.variants.find((v) =>
      v.combination?.some(
        (comb) =>
          comb.valueId &&
          comb.valueId._id === colorId &&
          (comb.attributeId.name_en === 'Colour' || comb.attributeId.name_en === 'Color')
      )
    );

    if (variant?.images?.length > 0) {
      setSelectedImage(variant.images[0].url);
    }
  };

  // Get variant ID for selected color (unchanged)
  const getVariantIdForColor = () => {
    if (!productData?.product?.variants || !selectedColor) return null;

    const variant = productData.product.variants.find((v) =>
      v.combination?.some(
        (comb) =>
          comb.valueId &&
          comb.valueId._id === selectedColor &&
          (comb.attributeId.name_en === 'Colour' || comb.attributeId.name_en === 'Color')
      )
    );

    return variant?._id || null;
  };

  // Handle image upload & preview (unchanged)
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const preview = URL.createObjectURL(file);
    setPreviewUrl(preview);
    setUploadedImage(file);
    setGenerationResult(null);
    setGenerationId(null);
    
    // Reset selected image to product image
    const colorAttribute = productData?.attributes?.find(
      (attr) => attr.name_en === 'Colour' || attr.name_en === 'Color'
    );
    if (colorAttribute && selectedColor) {
      const variant = productData.product.variants.find((v) =>
        v.combination?.some(
          (comb) =>
            comb.valueId &&
            comb.valueId._id === selectedColor &&
            (comb.attributeId.name_en === 'Colour' || comb.attributeId.name_en === 'Color')
        )
      );
      if (variant?.images?.length > 0) {
        setSelectedImage(variant.images[0].url);
      }
    }
  };

  // Handle Generate
  const handleGenerate = async () => {
    if (!uploadedImage) {
      Swal.fire('Please upload an image first!', '', 'warning');
      return;
    }

    const variantId = getVariantIdForColor();
    if (!variantId) {
      Swal.fire('No variant found for selected color!', '', 'error');
      return;
    }

    try {
      setIsGenerating(true);

      const formData = new FormData();
      formData.append('model_image', uploadedImage);
      formData.append('variantId', variantId);

      const response = await callMiddleWare({
        method: 'POST',
        endpoint: 'model/generate',
        data: formData,
        isFormData: true,
      });

      // Check for API-level errors
      if (response.error) {
        throw new Error(response.message || 'Failed to generate image');
      }

      // Check the specific response structure
      if (response.error === false && response.results?.result) {
        const result = response.results.result;
        setGenerationId(result.id);
        setGenerationResult(result);
        
        if (result.resultImagePath) {
          // Success case - has resultImagePath
          setSelectedImage(result.resultImagePath);
          setPreviewUrl(null);
          Swal.fire('Success!', 'Try-on image generated successfully.', 'success');
        } else {
          // Failed case - resultImagePath is null
          Swal.fire(
            'Generation Failed',
            result.errorMessage || 'Failed to generate image. Please try refreshing.',
            'error'
          );
        }
      } else {
        throw new Error('Invalid response format from generation API');
      }

    } catch (err) {
      console.error('Generation error:', err);
      Swal.fire('Error', err.message || 'Failed to generate try-on image', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle Refresh - check status with generationId in request body
  const handleRefresh = async () => {
    if (!generationId) {
      Swal.fire('No generation ID found', 'Please generate first', 'warning');
      return;
    }

    try {
      setIsCheckingStatus(true);
      
      // Call status check endpoint with generationId in the body
      const response = await callMiddleWare({
        method: 'POST',
        endpoint: 'model/checkStatus',
        data: { "jobId":generationId }, // Pass generationId in the request body
      });

      if (response.error) {
        throw new Error(response.message || 'Failed to check status');
      }

      if (response.error === false && response.results?.result) {
        const result = response.results.result;
        setGenerationResult(result);
        
        if (result.resultImagePath) {
          // Success case - now has resultImagePath
          setSelectedImage(result.resultImagePath);
          Swal.fire('Success!', 'Try-on image is now ready.', 'success');
        } else if (result.status === 'FAILED') {
          Swal.fire(
            'Still Failed',
            result.errorMessage || 'Generation still failed. Please try generating again.',
            'error'
          );
        } else if (result.status === 'PROCESSING' || result.status === 'IN_PROGRESS') {
          Swal.fire(
            'Still Processing',
            'Image is still being generated. Please wait a moment and try again.',
            'info'
          );
        } else if (result.status === 'PENDING') {
          Swal.fire(
            'Pending',
            'Image generation is in queue. Please wait...',
            'info'
          );
        }
      } else {
        throw new Error('Invalid response format from status API');
      }
    } catch (err) {
      console.error('Refresh error:', err);
      Swal.fire('Error', err.message || 'Failed to check status', 'error');
    } finally {
      setIsCheckingStatus(false);
    }
  };

  // Auto-check status periodically if generation is still processing
  useEffect(() => {
    let intervalId;
    
    if (generationId && generationResult && !generationResult.resultImagePath) {
      // If generation is still processing, check status every 5 seconds
      intervalId = setInterval(() => {
        if (!isCheckingStatus && !isGenerating) {
          handleRefresh();
        }
      }, 5000); // Check every 5 seconds
    }
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [generationId, generationResult, isCheckingStatus, isGenerating]);

  useEffect(() => {
    getProductDetails();
  }, [id]);

  if (loading)
    return (
      <>
        <Header />
        <div className="container text-center py-5">{t('Loading product details...')}</div>
        <Footer />
      </>
    );

  if (error)
    return (
      <>
        <Header />
        <div className="container text-center py-5 text-danger">
          {t('Error')}: {error}
          <Link to="/" className="authbtns2 mt-3 d-inline-block">
            {t('Go Back Home')}
          </Link>
        </div>
        <Footer />
      </>
    );

  const { product } = productData || {};
  const colorAttribute = productData?.attributes?.find(
    (attr) => attr.name_en === 'Colour' || attr.name_en === 'Color'
  );

  // Check if we need to show refresh button
  const showRefreshButton = generationId && generationResult && !generationResult.resultImagePath;

  return (
    <>
      <Header />

      <div className="py-3">
        <div className="container">
          <nav className="breadcrumb">
            <Link to="/">{t('Home')}</Link>
            <span>/</span>
            <Link to="/Product">{t('Product')}</Link>
            <span>/</span>
            <span className="active">{product?.categoryId?.[0]?.name_en || 'Product'}</span>
          </nav>
        </div>
      </div>

      <div className="tryonpage pb-5">
        <div className="container">
          <div className="row">
            {/* Left Section */}
            <div className="col-lg-5 tryonleftcol pt-lg-4 mb-4">
              {/* Color Selection */}
              <div className="tryonselectcolor border-bottom pb-4 mb-4">
                <div className="tryoninnerhead mb-3">{t('Select Color')}</div>
                {colorAttribute?.values?.length > 0 ? (
                  <div className="d-flex gap-3 flex-wrap">
                    {colorAttribute.values.map((color) => (
                      <div key={color._id} className="text-center" style={{ minWidth: '70px' }}>
                        <button
                          className={`cartcolor ${selectedColor === color._id ? 'active' : ''}`}
                          onClick={() => handleColorSelect(color._id)}
                          style={{
                            backgroundColor: COLOUR_MAP[color.name_en] || '#CCCCCC',
                            border: selectedColor === color._id ? '3px solid #000' : '2px solid #ddd',
                            width: '50px',
                            height: '50px',
                            borderRadius: '50%',
                            cursor: 'pointer',
                            display: 'block',
                            margin: '0 auto 8px',
                          }}
                          title={color.name_en}
                        />
                        <small>{color.name_en}</small>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted">{t('No colors available')}</p>
                )}
              </div>

              {/* Upload Section */}
              <div className="tryonselectcolor border-bottom">
                <div className="tryoninnerhead mb-2">{t('Upload Image')}</div>
                <label>{t('Upload your image to try on')}</label>
                <div className="uploadboxmain text-center">
                  <input
                    type="file"
                    accept="image/*"
                    className="d-none"
                    id="uploadfile"
                    onChange={handleImageUpload}
                  />
                  <label htmlFor="uploadfile">
                    <div className="text-center">
                      <img src="/assets/img/upload1.png" alt="Upload" />
                      <span>{t('Upload Your Image')}</span>
                    </div>
                  </label>
                </div>

                {/* Preview Image Below Upload */}
                {previewUrl && (
                  <div className="mt-3 text-center">
                    <div>{t('Preview')}:</div>
                    <img
                      src={previewUrl}
                      alt="Preview"
                      style={{
                        width: '100%',
                        maxWidth: '250px',
                        height: 'auto',
                        borderRadius: '8px',
                        marginTop: '8px',
                      }}
                    />
                  </div>
                )}

                {/* Action Buttons */}
                <div className="d-flex gap-2 mt-3">
                  <button
                    className="authbtns2 flex-grow-1"
                    onClick={handleGenerate}
                    disabled={isGenerating || !uploadedImage}
                  >
                    {isGenerating ? 'Generating...' : 'GENERATE'}
                  </button>
                  
                  {/* Show refresh button when resultImagePath is null */}
                  {showRefreshButton && (
                    <button
                      className="authbtns2"
                      onClick={handleRefresh}
                      disabled={isCheckingStatus || isGenerating}
                      style={{ minWidth: '120px' }}
                    >
                      <i className="fas fa-sync-alt me-2"></i>
                      {isCheckingStatus ? 'Checking...' : 'CHECK STATUS'}
                    </button>
                  )}
                </div>

                {/* Generation Status Message */}
                {generationResult && (
                  <div className="mt-3">
                    {generationResult.resultImagePath ? (
                      <div className="text-success">
                        <i className="fas fa-check-circle me-2"></i>
                        Image generated successfully!
                      </div>
                    ) : (
                      <div className="text-warning">
                        <i className="fas fa-hourglass-half me-2"></i>
                        {generationResult.status === 'PROCESSING' || generationResult.status === 'IN_PROGRESS' ? (
                          <span>Processing... {isCheckingStatus && 'Checking status...'}</span>
                        ) : generationResult.status === 'FAILED' ? (
                          <span className="text-danger">
                            Generation failed. {generationResult.errorMessage || 'Please try again.'}
                          </span>
                        ) : (
                          <span>Status: {generationResult.status || 'Unknown'}</span>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="product-info mt-4">
                <h3>{product.name_en}</h3>
                <p className="text-muted">{product.description_en}</p>
                {product.brandId && (
                  <p className="brand-info">
                    <strong>{t('Brand')}:</strong> {product.brandId.name_en}
                  </p>
                )}
                {product.variants?.length > 0 && (
                  <div className="price-info">
                    <strong>{t('Price')}: </strong>${product.variants[0].price?.toFixed(2) || 'N/A'}
                  </div>
                )}
              </div>
            </div>

            {/* Right Section */}
            <div className="col-lg-7 tryonrightcol">
              <div className="genrateimg">
                <div className="genrateimginer">
                  {isGenerating ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">{t('Generating...')}</span>
                      </div>
                      <p className="mt-2">{t('Generating your try-on image...')}</p>
                    </div>
                  ) : isCheckingStatus ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-info" role="status">
                        <span className="visually-hidden">{t('Checking status...')}</span>
                      </div>
                      <p className="mt-2">{t('Checking generation status...')}</p>
                    </div>
                  ) : showRefreshButton ? (
                    <div className="text-center py-5">
                      {generationResult?.status === 'PROCESSING' || generationResult?.status === 'IN_PROGRESS' ? (
                        <>
                          <div className="text-info mb-3">
                            <i className="fas fa-cog fa-spin fa-3x"></i>
                          </div>
                          <h4>Processing</h4>
                          <p className="text-muted">Your image is being generated. This may take a few moments.</p>
                          <p className="small text-muted">Auto-checking status every 5 seconds...</p>
                        </>
                      ) : (
                        <>
                          <div className="text-warning mb-3">
                            <i className="fas fa-exclamation-triangle fa-3x"></i>
                          </div>
                          <h4>Generation {generationResult?.status || 'Failed'}</h4>
                          <p className="text-muted">
                            {generationResult?.errorMessage || 'The image generation failed or is still processing.'}
                          </p>
                          
                          {/* Show uploaded image preview if available */}
                          {previewUrl && (
                            <div className="mb-4">
                              <p className="mb-2">Your uploaded image:</p>
                              <img
                                src={previewUrl}
                                alt="Uploaded"
                                style={{
                                  width: '200px',
                                  height: 'auto',
                                  borderRadius: '8px',
                                  margin: '0 auto',
                                }}
                              />
                            </div>
                          )}
                          
                          <div className="d-flex gap-2 justify-content-center">
                            <button
                              className="authbtns2"
                              onClick={handleRefresh}
                              disabled={isCheckingStatus}
                            >
                              <i className="fas fa-sync-alt me-2"></i>
                              Check Status
                            </button>
                            <button
                              className="authbtns2"
                              onClick={handleGenerate}
                              disabled={isGenerating}
                            >
                              <i className="fas fa-redo me-2"></i>
                              Try Again
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ) : selectedImage ? (
                    <div>
                      <img
                        src={selectedImage}
                        alt={product?.name_en || "Generated try-on"}
                        style={{
                          width: '100%',
                          height: 'auto',
                          maxHeight: '500px',
                          objectFit: 'contain',
                          borderRadius: '8px',
                        }}
                        onError={(e) => {
                          console.error('Failed to load image:', selectedImage);
                          e.target.src = '/assets/img/productmainimg.jpg';
                        }}
                      />
                      {generationResult?.resultImagePath && (
                        <div className="text-center mt-3">
                          <div className="text-success">
                            <i className="fas fa-check-circle me-2"></i>
                            Successfully Generated
                          </div>
                          <button 
                            className="btn btn-sm btn-outline-primary mt-2"
                            onClick={() => {
                              // Download the image
                              const link = document.createElement('a');
                              link.href = selectedImage;
                              link.download = `try-on-${product?.name_en || 'result'}.jpg`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                            }}
                          >
                            <i className="fas fa-download me-1"></i> Download
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-5">
                      <img 
                        src="/assets/img/productmainimg.jpg" 
                        alt="Default product" 
                        style={{
                          width: '100%',
                          height: 'auto',
                          maxHeight: '500px',
                          objectFit: 'contain',
                          opacity: 0.5
                        }}
                      />
                      <p className="mt-2 text-muted">{t('Upload an image and generate to see try-on result')}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
      <style>
        {`
          .cartcolor.active {
            border: 3px solid #000 !important;
            transform: scale(1.1);
          }
        `}
      </style>
    </>
  );
};

export default TryOn;