import React, { useEffect, useState } from 'react';
import Header from '../../Common/HomeComponents/Header';
import { Link, useParams } from 'react-router-dom';
import Footer from '../../Common/HomeComponents/Footer';
import { callMiddleWare } from '../../httpServices/webHttpServices';

const TryOn = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [productData, setProductData] = useState(null);
  const [error, setError] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  const getProductDetails = async () => {
    try {
      setLoading(true);
      const response = await callMiddleWare({
        method: "GET",
        endpoint: "products/getProductDetails",
        id,
      });

      if (response.error) {
        throw new Error(response.message || "Failed to fetch product details");
      }

      setProductData(response.results);

      // Set initial color & image
      if (response.results.variants && response.results.variants.length > 0) {
        const firstVariant = response.results.variants[0];
        const colorCombination = findColorCombination(firstVariant);
        if (colorCombination?.valueId?._id) {
          setSelectedColor(colorCombination.valueId._id);
        }

        if (firstVariant.images && firstVariant.images.length > 0) {
          setSelectedImage(firstVariant.images[0].url);
        }
      }

    } catch (error) {
      console.error(error?.message);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Find color attribute in variant combination
  const findColorCombination = (variant) => {
    if (!variant.combination) return null;

    return variant.combination.find(combo => {
      const attributeName = combo.attributeId?.name_en?.toLowerCase() || '';
      return attributeName.includes('colour') ||
        attributeName.includes('color') ||
        attributeName.includes('clr') ||
        attributeName === 'colour' ||
        attributeName === 'color';
    });
  };

  // Handle color change
  const handleColorSelect = (colorId, variant) => {
    setSelectedColor(colorId);
    if (variant.images && variant.images.length > 0) {
      setSelectedImage(variant.images[0].url);
    }
  };

  // Extract unique colors from variants
  const getUniqueColors = () => {
    if (!productData?.variants) return [];

    const colorsMap = new Map();
    productData.variants.forEach((variant) => {
      const colorCombo = findColorCombination(variant);
      if (colorCombo?.valueId) {
        const colorId = colorCombo.valueId._id;
        const colorName = colorCombo.valueId.name_en;
        if (!colorsMap.has(colorId)) {
          colorsMap.set(colorId, {
            colorId: colorId,
            colorName: colorName,
            variant: variant,
          });
        }
      }
    });

    return Array.from(colorsMap.values());
  };

  // Convert color name to hex value
  const getColorValue = (colorName) => {
    if (!colorName) return '#CCCCCC';

    const colorMap = {
      'red': '#FF0000',
      'green': '#008000',
      'blue': '#0000FF',
      'yellow': '#FFFF00',
      'orange': '#FFA500',
      'purple': '#800080',
      'pink': '#FFC0CB',
      'brown': '#A52A2A',
      'black': '#000000',
      'white': '#FFFFFF',
      'gray': '#808080',
      'grey': '#808080',
      'gold': '#FFD700',
      'silver': '#C0C0C0',
      'cyan': '#00FFFF',
      'magenta': '#FF00FF',
      'maroon': '#800000',
      'navy': '#000080',
      'teal': '#008080',
      'lime': '#00FF00',
      'olive': '#808000',

      // ✅ Custom shades
      'sky blue': '#87CEEB',
      'turquoise': '#40E0D0',
      'light blue': '#ADD8E6',
      'dark blue': '#00008B',
      'cream': '#FFFDD0',
      'beige': '#F5F5DC',
    };

    const normalized = colorName.toLowerCase().trim();
    if (colorMap[normalized]) return colorMap[normalized];

    if (normalized.includes('sky')) return '#87CEEB';
    if (normalized.includes('turquoise')) return '#40E0D0';
    if (normalized.includes('blue')) return '#0000FF';
    if (normalized.includes('green')) return '#008000';
    if (normalized.includes('red')) return '#FF0000';
    if (normalized.includes('black')) return '#000000';
    if (normalized.includes('white')) return '#FFFFFF';
    if (normalized.includes('gold')) return '#FFD700';
    if (normalized.includes('silver')) return '#C0C0C0';

    return '#CCCCCC';
  };

  useEffect(() => {
    getProductDetails();
  }, [id]);

  if (loading) {
    return (
      <>
        <Header />
        <div className="container text-center py-5">
          <div>Loading product details...</div>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div className="container text-center py-5">
          <div className="text-danger">Error: {error}</div>
          <Link to="/" className="authbtns2 mt-3 d-inline-block">Go Back Home</Link>
        </div>
        <Footer />
      </>
    );
  }

  if (!productData?.product) {
    return (
      <>
        <Header />
        <div className="container text-center py-5">
          <div>Product not found</div>
          <Link to="/" className="authbtns2 mt-3 d-inline-block">Go Back Home</Link>
        </div>
        <Footer />
      </>
    );
  }

  const uniqueColors = getUniqueColors();
  const { product } = productData;

  return (
    <>
      <Header />

      {/* Breadcrumb */}
      <div className="py-3">
        <div className="container">
          <nav className="breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <a>Product</a>
            <span>/</span>
            <span className="active">
              {product?.categoryId?.[0]?.name_en || "Product"}
            </span>
          </nav>
        </div>
      </div>

      {/* Main Try-On Section */}
      <div className="tryonpage pb-5">
        <div className="container">
          <div className="row">
            {/* Left Column */}
            <div className="col-lg-5 tryonleftcol pt-lg-4 mb-lg-0 mb-md-4 mb-4">
              {/* Color Selection */}
              <div className="tryonselectcolor border-bottom pb-4 mb-4">
                <div className="row">
                  <div className="col-md-12 mb-3">
                    <div className="tryoninnerhead">Select Color</div>
                  </div>
                  <div className="col-md-12">
                    <div className="row flex-nowrap px-2">
                      {uniqueColors.length > 0 ? (
                        uniqueColors.map((color) => (
                          <div key={color.colorId} className="col-auto px-1 text-center">
                            <button
                              className={`cartcolor ${selectedColor === color.colorId ? 'active' : ''}`}
                              onClick={() => handleColorSelect(color.colorId, color.variant)}
                              style={{
                                backgroundColor: getColorValue(color.colorName),
                                border: selectedColor === color.colorId ? '2px solid #000' : '1px solid #ddd',
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                cursor: 'pointer',
                                display: 'block',
                                margin: '0 auto'
                              }}
                              title={color.colorName}
                            />
                            <small>{color.colorName}</small>
                          </div>
                        ))
                      ) : (
                        <div className="col-12">
                          <p className="text-muted">No colors available</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Upload Section */}
              <div className="tryonselectcolor border-bottom">
                <div className="row">
                  <div className="col-md-12 mb-1">
                    <div className="tryoninnerhead">Upload Image</div>
                  </div>
                  <div className="col-md-12 mb-4">
                    <div className="uploadform">
                      <label>Upload your Image to try on</label>
                      <div className="uploadboxmain">
                        <input type="file" className="d-none" id="uploadfile" />
                        <label htmlFor="uploadfile">
                          <div className="text-center">
                            <img src="/assets/img/upload1.png" alt="Upload" />
                            <span>Upload Your Image</span>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-12">
                    <button className="authbtns2">GENERATE</button>
                  </div>
                </div>
              </div>

              {/* Product Info */}
              <div className="product-info mt-4">
                <h3>{product.name_en}</h3>
                <p className="text-muted">{product.description_en}</p>
                {product.brandId && (
                  <p className="brand-info">
                    <strong>Brand:</strong> {product.brandId.name_en}
                  </p>
                )}
                {productData.variants && productData.variants.length > 0 && (
                  <div className="price-info">
                    <strong>Price: </strong>${productData.variants[0].price?.toFixed(2) || 'N/A'}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column */}
            <div className="col-lg-7 tryonrightcol">
              <div className="genrateimg">
                <div className="genrateimginer">
                  {selectedImage ? (
                    <img
                      src={selectedImage}
                      alt={product.name_en}
                      style={{
                        width: '100%',
                        height: 'auto',
                        maxHeight: '500px',
                        objectFit: 'contain'
                      }}
                    />
                  ) : (
                    <img src="/assets/img/productmainimg.jpg" alt="Default product" />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default TryOn;
