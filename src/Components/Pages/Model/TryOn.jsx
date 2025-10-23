import React, { useEffect, useState } from 'react';
import Header from '../../Common/HomeComponents/Header';
import { Link, useParams } from 'react-router-dom';
import Footer from '../../Common/HomeComponents/Footer';
import { callMiddleWare } from '../../httpServices/webHttpServices';
import Swal from 'sweetalert2';
import { t } from "i18next";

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

 const COLOUR_MAP = {
    Red: '#FF0000',
    Green: '#008000',
    Blue: '#0000FF',
    Yellow: '#FFFF00',
    Orange: '#FFA500',
    Purple: '#800080',
    Pink: '#FFC0CB',
    Brown: '#A52A2A',
    Black: '#000000',
    White: '#FFFFFF',
    Gray: '#808080',
    Grey: '#808080',
    LightGray: '#D3D3D3',
    LightGrey: '#D3D3D3',
    DarkGray: '#A9A9A9',
    DarkGrey: '#A9A9A9',
    Cyan: '#00FFFF',
    Magenta: '#FF00FF',
    Maroon: '#800000',
    Navy: '#000080',
    Teal: '#008080',
    Lime: '#00FF00',
    Olive: '#808000',
    Beige: '#F5F5DC',
    Ivory: '#FFFFF0',
    Coral: '#FF7F50',
    Salmon: '#FA8072',
    Gold: '#FFD700',
    Silver: '#C0C0C0',
    Bronze: '#CD7F32',
    Mint: '#98FF98',
    Turquoise: '#40E0D0',
    Indigo: '#4B0082',
    Lavender: '#E6E6FA',
    Peach: '#FFE5B4',
    Khaki: '#F0E68C',
    Chocolate: '#D2691E',
    Crimson: '#DC143C',
    Plum: '#DDA0DD',
    'Sky Blue': '#87CEEB',
    Aquamarine: '#7FFFD4',
    Azure: '#F0FFFF',
    SlateGray: '#708090',
    'Light Blue': '#ADD8E6',
    'Dark Blue': '#00008B',
    'Light Green': '#90EE90',
    'Dark Green': '#006400',
    'Light Pink': '#FFB6C1',
    'Hot Pink': '#FF69B4',
    Copper: '#B87333',
    'Dark Beige': '#D8B89E',
    'Dark Fuchsia': '#8C006A',
    'Dark Olive': '#556B2F',
    Kiwi: '#8EE53F',
    Kurkumi: '#F4A300',
    Linen: '#FAF0E6',
    Melon: '#FDBCB4',
    'Of White': '#F8F8FF',
    Petroli: '#1D4459',
    'Rose Gold': '#B76E79',
    Simo: '#9E7B77',
    Tiffany: '#0ABAB5',
    Tutti: '#A2D5C6',
    Vinous: '#9E1B32',
  };


  // Fetch product details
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

  // Handle color select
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

  // Get variant ID for selected color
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

  // Handle image upload & preview
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const preview = URL.createObjectURL(file);
    setPreviewUrl(preview);
    setUploadedImage(file);
  };

  // Handle Generate (send image binary + variantId to API)
// Handle Generate (send image binary + variantId to API)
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

    // Check the specific response structure you provided
    if (response.error === false && response.results?.result?.url) {
      // Success case - update the selected image with generated image URL
      const generatedImageUrl = response.results.result.url;
      setSelectedImage(generatedImageUrl);
      
      // Optional: Clear the preview since we now have the generated image
      setPreviewUrl(null);
      
      Swal.fire('Success!', 'Try-on image generated successfully.', 'success');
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

                <button
                  className="authbtns2 mt-3"
                  onClick={handleGenerate}
                  disabled={isGenerating}
                >
                  {isGenerating ? 'Generating...' : 'GENERATE'}
                </button>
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
      ) : selectedImage ? (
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
