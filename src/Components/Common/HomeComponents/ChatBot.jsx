import React, { useState, useRef, useEffect, useCallback } from 'react';
import socket from "../../../socket-config";
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { addCart, getCart, wishCart, wishListCart } from '../../app/serviceSlices/commonSlice';
import toast from 'react-hot-toast';
import { callMiddleWare } from '../../httpServices/webHttpServices';
import { t } from "i18next";
import { generateNewSession } from '../../httpServices/sessionId';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [wishlistStatus, setWishlistStatus] = useState({});
  const [loadingCartItems, setLoadingCartItems] = useState({});
  const [loadingWishlistItems, setLoadingWishlistItems] = useState({});
  const [loadingBuyNowItems, setLoadingBuyNowItems] = useState({});
  const [selectedVariants, setSelectedVariants] = useState({});
  
  const dispatch = useDispatch();
  const [isChatId, setChatId] = useState(null);
  
  const { profile, isUserLoggedIn, currency } = useSelector((state) => ({
    profile: state?.commonSlice?.profile?.chatId,
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
    currency: state?.commonSlice?.currency
  }));

  const COLOUR_MAP = {
    Red: "#FF0000",
    Green: "#008000",
    Blue: "#0000FF",
    Yellow: "#FFFF00",
    Orange: "#FFA500",
    Purple: "#800080",
    Pink: "#FFC0CB",
    Brown: "#A52A2A",
    Black: "#000000",
    White: "#FFFFFF",
    Gray: "#808080",
    Grey: "#808080",
    LightGray: "#D3D3D3",
    LightGrey: "#D3D3D3",
    DarkGray: "#A9A9A9",
    DarkGrey: "#A9A9A9",
    Cyan: "#00FFFF",
    Magenta: "#FF00FF",
    Maroon: "#800000",
    Navy: "#000080",
    Teal: "#008080",
    Lime: "#00FF00",
    Olive: "#808000",
    Beige: "#F5F5DC",
    Ivory: "#FFFFF0",
    Coral: "#FF7F50",
    Salmon: "#FA8072",
    Gold: "#FFD700",
    Silver: "#C0C0C0",
    Bronze: "#CD7F32",
    Mint: "#98FF98",
    Turquoise: "#40E0D0",
    Indigo: "#4B0082",
    Lavender: "#E6E6FA",
    Peach: "#FFE5B4",
    Khaki: "#F0E68C",
    Chocolate: "#D2691E",
    Crimson: "#DC143C",
    Plum: "#DDA0DD",
    "Sky Blue": "#87CEEB",
    Aquamarine: "#7FFFD4",
    Azure: "#F0FFFF",
    SlateGray: "#708090",
    "Light Blue": "#ADD8E6",
    "Dark Blue": "#00008B",
    "Light Green": "#90EE90",
    "Dark Green": "#006400",
    "Light Pink": "#FFB6C1",
    "Hot Pink": "#FF69B4",
    Copper: "#B87333",
    "Dark Beige": "#D8B89E",
    "Dark Fuchsia": "#8C006A",
    "Dark Olive": "#556B2F",
    Kiwi: "#8EE53F",
    Kurkumi: "#F4A300",
    Linen: "#FAF0E6",
    Melon: "#FDBCB4",
    "Of White": "#F8F8FF",
    Petroli: "#1D4459",
    "Rose Gold": "#B76E79",
    Simo: "#9E7B77",
    Tiffany: "#0ABAB5",
    Tutti: "#A2D5C6",
    Vinous: "#9E1B32",
  };

  const country = localStorage.getItem('country');
  const messagesEndRef = useRef(null);
  const chatMessagesRef = useRef(null);

  // Get available colors from variants
  const getAvailableColors = (product) => {
    const variants = product?.variants || [];
    if (!variants || variants.length === 0) return [];

    const colors = variants.map(variant => {
      const colorCombination = variant.combination?.find(
        comb => comb.attributeId?.name_en === "Color"
      );
      return colorCombination ? {
        name: colorCombination.valueId?.name_en,
        valueId: colorCombination.valueId?._id,
        combination: colorCombination
      } : null;
    }).filter(Boolean);

    return [...new Map(colors.map(item => [item.name, item])).values()];
  };

  // Get available sizes for selected color
  const getAvailableSizes = (product, selectedColor) => {
    const variants = product?.variants || [];
    if (!variants || variants.length === 0) return [];

    if (!selectedColor) {
      const allSizes = variants.map(variant => {
        const sizeCombination = variant.combination?.find(
          comb => comb.attributeId?.name_en === "Size"
        );
        return sizeCombination ? {
          name: sizeCombination.valueId?.name_en,
          valueId: sizeCombination.valueId?._id,
          variant: variant,
          combination: sizeCombination
        } : null;
      }).filter(Boolean);

      return [...new Map(allSizes.map(item => [item.name, item])).values()];
    }

    const sizes = variants
      .filter(variant => {
        const colorCombination = variant.combination?.find(
          comb => comb.attributeId?.name_en === "Color"
        );
        return colorCombination?.valueId?.name_en === selectedColor;
      })
      .map(variant => {
        const sizeCombination = variant.combination?.find(
          comb => comb.attributeId?.name_en === "Size"
        );
        return sizeCombination ? {
          name: sizeCombination.valueId?.name_en,
          valueId: sizeCombination.valueId?._id,
          variant: variant,
          combination: sizeCombination
        } : null;
      })
      .filter(Boolean);

    return [...new Map(sizes.map(item => [item.name, item])).values()];
  };

  // Get first available variant based on selections
  const getFirstAvailableVariant = (product, selectedColor, selectedSize) => {
    const variants = product?.variants || [];
    if (!variants || variants.length === 0) return null;

    if (selectedColor && selectedSize) {
      const exactVariant = variants.find(variant => {
        const hasColor = variant.combination?.some(
          comb => comb.attributeId?.name_en === "Color" && comb.valueId?.name_en === selectedColor
        );
        const hasSize = variant.combination?.some(
          comb => comb.attributeId?.name_en === "Size" && comb.valueId?.name_en === selectedSize
        );
        return hasColor && hasSize;
      });
      if (exactVariant) return exactVariant;
    }

    if (selectedColor) {
      const colorVariant = variants.find(variant => {
        const hasColor = variant.combination?.some(
          comb => comb.attributeId?.name_en === "Color" && comb.valueId?.name_en === selectedColor
        );
        return hasColor;
      });
      if (colorVariant) return colorVariant;
    }

    if (selectedSize) {
      const sizeVariant = variants.find(variant => {
        const hasSize = variant.combination?.some(
          comb => comb.attributeId?.name_en === "Size" && comb.valueId?.name_en === selectedSize
        );
        return hasSize;
      });
      if (sizeVariant) return sizeVariant;
    }

    return variants.length > 0 ? variants[0] : null;
  };

  // Handle color selection
  const handleColorSelect = (productId, color, product) => {
    const availableSizes = getAvailableSizes(product, color);
    const selectedVariant = getFirstAvailableVariant(product, color, null);

    setSelectedVariants(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        selectedColor: color,
        selectedSize: availableSizes.length > 0 ? availableSizes[0].name : null,
        selectedVariant: selectedVariant
      }
    }));
  };

  // Handle size selection
  const handleSizeSelect = (productId, size, product, selectedColor) => {
    const selectedVariant = getFirstAvailableVariant(product, selectedColor, size);

    setSelectedVariants(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        selectedSize: size,
        selectedVariant: selectedVariant
      }
    }));
  };

  // Handle Add to Cart
  const handleAddtoCart = async (product, variant = null) => {
    const productId = product?._id;
    const selectedVariant = selectedVariants[productId];
    let finalVariant = variant || selectedVariant?.selectedVariant;

    if (!finalVariant && product?.variants && product.variants.length > 0) {
      finalVariant = product.variants[0];
    }

    if (!finalVariant || !finalVariant._id) {
      toast.error(t("No variants available for this product"));
      return;
    }

    const itemId = finalVariant._id;

    try {
      setLoadingCartItems((prev) => ({ ...prev, [itemId]: true }));

      const cartItem = {
        productId: productId,
        variantId: finalVariant._id,
        quantity: 1
      };

      await dispatch(addCart(cartItem));
              document.querySelector(".modal").classList.remove("show");
        document.querySelector(".modal-backdrop").remove();

      dispatch(getCart());
      // toast.success(t("Product added to cart successfully!"));
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error(error?.message || t("Something went wrong"));
    } finally {
      setLoadingCartItems((prev) => ({ ...prev, [itemId]: false }));
    }
  };

  // Handle Buy Now
  const handleBuyNow = async (product, variant = null) => {
    const productId = product?._id;
    const selectedVariant = selectedVariants[productId];
    let finalVariant = variant || selectedVariant?.selectedVariant;

    if (!finalVariant && product?.variants && product.variants.length > 0) {
      finalVariant = product.variants[0];
    }

    if (!finalVariant || !finalVariant._id) {
      toast.error(t("No variants available for this product"));
      return;
    }

    const itemId = finalVariant._id;

    try {
      setLoadingBuyNowItems((prev) => ({ ...prev, [itemId]: true }));

      const cartItem = {
        productId: productId,
        variantId: finalVariant._id,
        quantity: 1
      };

      await dispatch(addCart(cartItem));
      dispatch(getCart());
      
      // Navigate to cart page
      window.location.href = "/Cart";
    } catch (error) {
      console.error("Buy Now error:", error);
      toast.error(error?.message || t("Something went wrong"));
    } finally {
      setLoadingBuyNowItems((prev) => ({ ...prev, [itemId]: false }));
    }
  };

  // Check if product has variants
  const hasAvailableVariants = (product) => {
    return product?.variants && product.variants.length > 0;
  };

  // Add to wishlist handler
  const addToWishlist = async (product, variant) => {
    if (!variant || !variant._id) {
      toast.error("Invalid variant");
      return;
    }

    const itemId = variant._id;

    try {
      if (isUserLoggedIn) {
        setLoadingWishlistItems((prev) => ({ ...prev, [itemId]: true }));

        setWishlistStatus((prev) => ({
          ...prev,
          [variant._id]: !prev[variant._id],
        }));

        const result = await dispatch(
          wishCart({
            productId: product?._id,
            variantId: variant._id,
          })
        );
        dispatch(wishListCart());

        if (result?.error) {
          setWishlistStatus((prev) => ({
            ...prev,
            [variant._id]: !prev[variant._id],
          }));
          toast.error(result?.message || "Failed to update wishlist");
        } else {
          toast.success(
            wishlistStatus[variant._id]
              ? "Removed from Wishlist"
              : "Added to Wishlist"
          );
        }
      } else {
        window.location.href = "/login";
      }
    } catch (error) {
      console.error(error?.message);
      toast.error("Failed to update wishlist");
    } finally {
      setLoadingWishlistItems((prev) => ({ ...prev, [itemId]: false }));
    }
  };

  // Format price display
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  // Small Loader Components
  const SmallLoader = () => (
    <div className="small-loader">
      <div className="spinner"></div>
    </div>
  );

  const SmallWishlistLoader = () => (
    <div className="small-loader wishlist-loader">
      <div className="spinner"></div>
    </div>
  );

  // Get counts for chat ID
  const getCounts = async () => {
    try {
      const response = await callMiddleWare({
        method: 'PATCH',
        endpoint: 'products/getCounts',
      })
      setChatId(response?.results?.chatId)
    } catch (error) {
      console.log(error?.message)
    }
  }

  useEffect(() => {
    getCounts()
  }, []);

  // Evee-style Product Card Component with Modal
  const EveeProductCard = ({ product }) => {
    // Use product.variant if available (from new response format), otherwise fallback to first variant
    const variant = product.variant || (product.variants && product.variants[0]) || {};
    const hasDiscount = variant.discountPrice > 0;
    const finalPrice = hasDiscount ? variant.discountPrice : variant.price;
    const productId = product._id;
    const variantId = variant._id || null; // Get variantId for navigation
    
    // Initialize selected variant if product has a variant property and no selection exists
    useEffect(() => {
      if (product.variant && product.variant._id && !selectedVariants[productId]) {
        const colorCombination = product.variant.combination?.find(
          comb => comb.attributeId?.name_en === "Color"
        );
        const sizeCombination = product.variant.combination?.find(
          comb => comb.attributeId?.name_en === "Size"
        );
        
        setSelectedVariants(prev => ({
          ...prev,
          [productId]: {
            selectedColor: colorCombination?.valueId?.name_en || null,
            selectedSize: sizeCombination?.valueId?.name_en || null,
            selectedVariant: product.variant
          }
        }));
      }
    }, [productId, product.variant]);
    
    const selectedVariant = selectedVariants[productId] || {};
    const availableColors = getAvailableColors(product);
    const availableSizes = getAvailableSizes(product, selectedVariant.selectedColor);
    const hasVariants = hasAvailableVariants(product);

    const isAddingToCart = loadingCartItems[selectedVariant.selectedVariant?._id] || loadingCartItems[variant?._id] || false;
    const isWishlistLoading = loadingWishlistItems[variant?._id] || false;
    const isBuyNowLoading = loadingBuyNowItems[selectedVariant.selectedVariant?._id] || loadingBuyNowItems[variant?._id] || false;

    return (
      <>
        <div className="product-card-evee">
          <div className="product-image-container">
            <img
              src={variant?.images?.[0]?.url || '/assets/img/placeholder-product.jpg'}
              alt={product.name_en}
              className="product-image"
              onError={(e) => {
                e.target.src = '/assets/img/placeholder-product.jpg';
              }}
            />

            <a className="favicon" onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addToWishlist(product, variant);
            }}>
              {isWishlistLoading ? (
                <SmallWishlistLoader />
              ) : (
                <img src={wishlistStatus[variant._id] ? "/assets/img/liked.png" : "/assets/img/heart.png"} alt="wishlist" />
              )}
            </a>
          </div>

          <div className="product-info">
            <Link 
              to={variantId ? `/Product/${product._id}?variantId=${variantId}` : `/Product/${product._id}`} 
              className="text-decoration-none text-dark"
            >
              <h4 className="product-name">{product.name_en}</h4>
              <p className="product-brand">{product.brandId?.name_en}</p>
              
              <div className="colorboxes d-flex align-items-center mb-2">
                {availableColors.slice(0, 3).map((color, index) => (
                  <div
                    key={index}
                    className="cb_cmn"
                    title={t(color.name)}
                    style={{
                      backgroundColor: COLOUR_MAP[color.name] || "#CCCCCC",
                      border: "1px solid #ddd",
                    }}
                  />
                ))}

                {availableColors.length > 3 && (
                  <span className="ms-2">
                    +{availableColors.length - 3} {t("more")}
                  </span>
                )}
              </div>

              <div className="product-pricing mb-2">
                {hasDiscount ? (
                  <>
                    <span className="text-decoration-line-through me-2">
                      {currency === "Saudi Arabia" ? t("SAR") :
                       currency === "Qatar" ? t("QAR") :
                       currency === "United Arab Emirates" ? t("AED") :
                       currency === "United States" ? t("$") : t("$")}
                      {formatPrice(variant.price)}
                    </span>
                    <span className="fw-bold text-danger">
                      {currency === "Saudi Arabia" ? t("SAR") :
                       currency === "Qatar" ? t("QAR") :
                       currency === "United Arab Emirates" ? t("AED") :
                       currency === "United States" ? t("$") : t("$")}
                      {formatPrice(finalPrice)}
                    </span>
                  </>
                ) : (
                  <span>
                    {currency === "Saudi Arabia" ? t("SAR") :
                     currency === "Qatar" ? t("QAR") :
                     currency === "United Arab Emirates" ? t("AED") :
                     currency === "United States" ? t("$") : t("$")}
                    {formatPrice(finalPrice)}
                  </span>
                )}
              </div>
            </Link>

            <button 
              className="addtocart" 
              // onClick={(e) => {
              //   e.preventDefault();
              //   e.stopPropagation();
              //   // Open modal for products with variants, direct add for products without variants
              //   if (hasVariants) {
              //     const modalId = `addtocard-${productId}`;
              //     const modalElement = document.getElementById(modalId);
              //     if (modalElement) {
              //       const modal = new window.bootstrap.Modal(modalElement);
              //       modal.show();
              //     }
              //   } else {
              //     handleAddtoCart(product, variant);
              //   }
              // }}
              data-bs-toggle={hasVariants ? "modal" : ""}
              data-bs-target={hasVariants ? `#addtocard-${productId}` : ""}
            >
              {isAddingToCart ? (
                <SmallLoader />
              ) : (
                <>
                  <img src="/assets/img/bag.png" alt="bag" />
                  {variant?.isAddedInCart ? t("ADDED TO CART") : t("ADD TO CART")}
                </>
              )}
            </button>
          </div>
        </div>

        {/* DYNAMIC MODAL - Same as in Products component */}
        {hasVariants && (
          <div
            className="modal fade addtocartmodal"
            id={`addtocard-${productId}`}
            tabIndex={-1}
            aria-labelledby="exampleModalLabel"
            aria-hidden="true"
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-body position-relative">
                  <button
                    type="button"
                    className="btn-close"
                    data-bs-dismiss="modal"
                    aria-label="Close"
                    onClick={()=>{
                              document.querySelector(".modal").classList.remove("show");
        document.querySelector(".modal-backdrop").remove();

                    }}
                  ></button>
                  <div className="row">
                    <div className="col-md-10 mb-4">
                      <div className="modalhead">
                        <h2>{t('Choose Below Option')}</h2>
                        <p>
                          {t('Choose your desired colors and the perfect size.')}
                        </p>
                      </div>
                    </div>

                    {/* Select Color */}
                    <div className="col-md-12 mb-3 border-bottom pb-3">
                      <div className="cartoptionhead">
                        {t('Select Color')} {availableColors.length > 0 && ""}
                      </div>
                      <div className="row flex-nowrap px-2">
                        {availableColors.length > 0 ? (
                          availableColors.map((color, idx) => (
                            <div className="col-auto px-1" key={idx}>
                              <button
                                type="button"
                                className={`cartcolor ${selectedVariant.selectedColor === color.name ? 'selected' : ''}`}
                                title={color.name}
                                onClick={() => handleColorSelect(productId, color.name, product)}
                                style={{
                                  backgroundColor: COLOUR_MAP[color.name] || "#CCCCCC",
                                  border: selectedVariant.selectedColor === color.name ? "2px solid #000" : "1px solid #ddd",
                                  width: 30,
                                  height: 30,
                                  borderRadius: "50%",
                                  cursor: "pointer"
                                }}
                              />
                            </div>
                          ))
                        ) : (
                          null
                        )}
                      </div>
                      {selectedVariant.selectedColor && (
                        <div className="mt-2 text-success">
                          {t('Selected')}: {selectedVariant.selectedColor}
                        </div>
                      )}
                    </div>

                    {/* Select Size */}
                    <div className="col-md-12 mb-3">
                      <div className="cartoptionhead">
                        {t('Select Size')} {availableSizes.length > 0 && ""}
                      </div>
                      <div className="row flex-nowrap px-2">
                        {availableSizes.length > 0 ? (
                          availableSizes.map((size, idx) => (
                            <div className="col-auto px-1" key={idx}>
                              <button
                                type="button"
                                className={`selectsizee ${selectedVariant.selectedSize === size.name ? 'selected' : ''}`}
                                onClick={() => handleSizeSelect(productId, size.name, product, selectedVariant.selectedColor)}
                                style={{
                                  minWidth: 40,
                                  height: 34,
                                  lineHeight: "34px",
                                  textAlign: "center",
                                  borderRadius: 8,
                                  border: selectedVariant.selectedSize === size.name ? "2px solid #000" : "1px solid #ddd",
                                  background: selectedVariant.selectedSize === size.name ? "#f0f0f0" : "#fff",
                                  cursor: "pointer"
                                }}
                              >
                                {size.name}
                              </button>
                            </div>
                          ))
                        ) : (
                          null
                        )}
                      </div>
                      {selectedVariant.selectedSize && (
                        <div className="mt-2 text-success">
                          {t('Selected')}: {selectedVariant.selectedSize}
                        </div>
                      )}
                    </div>

                    {/* Footer Buttons */}
                    <div className="col-md-12 mb-4">
                      <div className="row">
                        <div className="col-md-6 mb-2">
                          <button
                            type="button"
                            onClick={() => handleAddtoCart(product)}
                            className="authbtns1"
                            data-bs-dismiss="modal"
                            disabled={isAddingToCart}
                          >
                            {isAddingToCart ? (
                              <SmallLoader />
                            ) : (
                              "ADD TO CART"
                            )}
                          </button>
                        </div>
                        <div className="col-md-6">
                          <button
                            type="button"
                            className="authbtns2"
                            onClick={() => handleBuyNow(product)}
                            data-bs-dismiss="modal"
                            disabled={!hasVariants || isBuyNowLoading}
                          >
                            {isBuyNowLoading ? (
                              <SmallLoader />
                            ) : (
                              "BUY NOW"
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {!hasVariants && (
                      <div className="col-md-12 mb-3">
                        <div className="alert alert-warning text-center">
                          {t('No variants available for this product')}
                        </div>
                      </div>
                    )}

                    <div className="col-md-12 mb-2 text-center">
                      <div className="needhelp">
                        {t('Need Help?')} <a className=""
                          href="https://wa.me/96597698498?text=Hello%20there!%20I%20would%20like%20to%20know%20more%20about%20your%20services."
                          target="_blank"
                          rel="noreferrer">{t('WhatsApp')}</a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  };

  // Toggle chat window
  const toggleChat = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  // Scroll to bottom of chat
  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  // Add message to chat
  const addMessage = useCallback((message, sender, data = null) => {
    setMessages(prev => {
      const newMessage = {
        text: message,
        sender,
        data,
        timestamp: new Date().toISOString(),
        id: Date.now() + Math.random()
      };

      // Prevent duplicates
      const messageExists = prev.some(msg =>
        msg.text === newMessage.text &&
        msg.sender === newMessage.sender &&
        Math.abs(new Date(msg.timestamp) - new Date(newMessage.timestamp)) < 1000
      );

      return messageExists ? prev : [...prev, newMessage];
    });
  }, []);

  // Send message to bot
  const sendMessage = useCallback(async () => {
    const message = inputValue.trim();
    if (!message || isTyping) return;

    // Add user message immediately
    addMessage(message, 'user');
    setInputValue('');
    setIsTyping(true);
    setIsLoading(true);

    try {
      // Emit message via socket
      const payload = {
        chatId: profile || isChatId,
        message: message,
        country: country,
        sessionID: generateNewSession()
      };

      console.log('Sending message:', payload);
      socket.emit('sendMessage', payload);

    } catch (error) {
      console.error('Error sending message:', error);
      setIsTyping(false);
      setIsLoading(false);
      addMessage("Sorry, I encountered an error. Please try again.", 'bot');
    } finally {
      setIsLoading(false);
    }
  }, [inputValue, profile, isChatId, country, addMessage, isTyping]);

  // Handle socket messages
  useEffect(() => {
    let isMounted = true;

    const handleBotResponse = (response) => {
      if (!isMounted) return;

      console.log('Bot response received:', response);

      setIsTyping(false);
      setIsLoading(false);

      // Handle new response format where message is nested
      if (response && response.message) {
        const msg = response.message;
        if (msg.sentBy === 'Bot') {
          addMessage(msg.message, 'bot', {
            productIds: msg.productIds,
            categoryIds: msg.categoryIds,
            brandIds: msg.brandIds
          });
        }
      } else if (response && response.sentBy === 'Bot') {
        // Handle old format for backward compatibility
        addMessage(response.message, 'bot', {
          productIds: response.productIds,
          categoryIds: response.categoryIds,
          brandIds: response.brandIds
        });
      }

      setIsTyping(false);
    };

    const handleMessageList = (messageList) => {
      if (!isMounted) return;

      console.log('Message list received:', messageList);

      if (Array.isArray(messageList)) {
        const formattedMessages = messageList.map(msg => {
          // Handle new format where message might be nested
          const messageData = msg.message || msg;
          return {
            text: messageData.message || messageData.text,
            sender: (messageData.sentBy || msg.sentBy || 'user').toLowerCase(),
            data: {
              productIds: messageData.productIds || msg.productIds,
              categoryIds: messageData.categoryIds || msg.categoryIds,
              brandIds: messageData.brandIds || msg.brandIds
            },
            timestamp: messageData.createdAt || msg.createdAt,
            id: messageData._id || msg._id || Date.now() + Math.random()
          };
        });
        setMessages(formattedMessages);
        setIsTyping(false)
      }
    };

    const handleSocketError = (error) => {
      console.error('Socket error:', error);
      if (!isMounted) return;
      setIsTyping(false);
      setIsLoading(false);
    };

    // Socket event listeners
    socket.on('botResponse', handleBotResponse);
    socket.on('messageList', handleMessageList);
    socket.on('error', handleSocketError);
    socket.on('connect_error', handleSocketError);

    // Get message history when component mounts or profile changes
    if (profile) {
      console.log('Getting message list for profile:', profile);
      socket.emit('getMessageList', { chatId: profile, country: country });
    }

    // Cleanup function
    return () => {
      isMounted = false;
      socket.off('botResponse', handleBotResponse);
      socket.off('messageList', handleMessageList);
      socket.off('error', handleSocketError);
      socket.off('connect_error', handleSocketError);
    };
  }, [profile, country, addMessage]);

  // Auto-scroll when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  // Handle input key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Parse bot message and render appropriate content
  const renderBotMessage = (message) => {
    if (!message) return null;

    try {
      // Check if message contains product data
      if (message.productIds && message.productIds.length > 0) {
        return (
          <div className="products-recommendation">
            <p>{message.message || message.text || "Here are some products you might like:"}</p>
            <div className="products-grid-evee">
              {message.productIds.map((product, index) => (
                <EveeProductCard key={product._id || index} product={product} />
              ))}
            </div>
          </div>
        );
      }

      // Check if message contains category data
      if (message.categoryIds && message.categoryIds.length > 0) {
        return (
          <div className="categories-recommendation">
            <p>{message.message || message.text || "Browse by category:"}</p>
            <div className="row">
              {message.categoryIds.map((category, index) => (
                <div className="col-lg-4 col-md-6 mb-4 w-100" key={category._id || index}>
                  <Link to={`/category/${category._id}`} className="bannercategorybox">
                    <img src={category.image} alt={category.name_en} />
                    <div className="categoryname">
                      {category.name_en}
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        );
      }

      // Check if message contains brand data
      if (message.brandIds && message.brandIds.length > 0) {
        return (
          <div className="brands-recommendation">
            <p>{message.message || message.text || "Shop by brand:"}</p>
            <div className="brands-grid row g-4">
              {message.brandIds.map((brand, index) => (
               
                <Link  to={`/Designer/${brand?._id}`} key={brand._id || index} className="brand-card col-6">
                  <div className="brand-logo">
                    <img
                      src={brand.logo}
                      className='w-100 object-fit-contain h-100'
                      alt={brand.name_en}
                   
                      onError={(e) => {
                        e.target.src = '/assets/img/placeholder-brand.jpg';
                      }}
                    />
                  </div>
                  <p className="brand-name text-white mt-2" style={{fontSize:'10px'}}>{brand.name_en}</p>
                </Link>
                
              ))}
            </div>
          </div>
        );
      }

      // Regular text message
      return <div className="message-text">{message.message || message.text}</div>;

    } catch (error) {
      console.error('Error rendering bot message:', error);
      return <div className="message-text">{message.message || message.text || "I can't help you for this."}</div>;
    }
  };

  // Quick suggestions
  const quickSuggestions = [
    'All Brands',
    'All Categories',
    'Search for Suits',
    'What is the Return policy',
  ];
useEffect(() => {
    const handleMessage = msgs => {
      console.log('msgs', msgs);
      if (msgs) {
        // Handle new response format where message is nested
        const msg = msgs?.message || msgs;
        const formattedMessages = {
          text: msg.message || msg.text,
          sender: (msg.sentBy || 'user').toLowerCase(),
          data: {
            productIds: msg.productIds,
            categoryIds: msg.categoryIds,
            brandIds: msg.brandIds
          },
          timestamp: msg.createdAt,
          id: msg._id || Date.now() + Math.random()
        }
        setMessages(prev => [...prev, formattedMessages]);
        setIsTyping(false)
      }
    };
    socket.on('messageResponse', handleMessage);
    return () => {
      socket.off('messageResponse', handleMessage);
    };
  }, []);
  return (
    <div className="chatbot-container">
      {/* Chat Toggle Button */}
      {!isOpen && (
        <button className={`chat-toggle ${isOpen ? 'active' : ''}`} onClick={toggleChat}>
          <img src="/assets/img/chatbotIcon.png" alt="Chat with us" />
          {messages.length > 0 && <span className="notification-dot"></span>}
        </button>
      )}

      {/* Chat Window */}
      <div className={`chat-window ${isOpen ? 'active' : ''}`}>
        {/* Chat Header */}
        <div className="chat-header">
          <div className="bot-avatar">
            <img src="/assets/img/chatbotIcon.png" alt="Chat with us" style={{
              width: '30px',
              height: '30px',
            }} />
          </div>
          <div className="bot-info">
            <h3>{t('Fashion Assistant')}</h3>
            <div className="bot-status">
              <span className="status-dot"></span>
              <span>{t('Online')}</span>
            </div>
          </div>
          <button className="close-chat" onClick={toggleChat} style={{
            borderRadius: '100%',
            marginLeft: '77px'
          }}>
            ×
          </button>
        </div>

        {/* Chat Messages */}
        <div className="chat-messages" ref={chatMessagesRef}>
          {messages.length === 0 && (
            <div className="welcome-message">
              <h4>👋 {t('Welcome to Fashion Store!')}</h4>
              <p>{t('Im your personal shopping assistant. How can I help you find the perfect style today?')}</p>
              <div className="suggestions">
                {quickSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    className="suggestion-chip text-white"
                    onClick={() => {
                      setInputValue(suggestion);
                      setTimeout(sendMessage, 100);
                    }}
                    type="button"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.sender}`}>
              {msg.sender === 'bot' && (
                <div className="bot-avatar">
                  <img src="/assets/img/chatbotIcon.png" style={{
                    width: '30px',
                    height: '30px',
                  }} alt="Chat with us" />
                </div>
              )}
              <div className="message-content ">
                {msg.sender === 'bot' ? renderBotMessage({ ...msg, message: msg.text, ...msg.data }) : msg.text}
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="typing-indicator active">
              <div className="bot-avatar">
                <img src="/assets/img/chatbotIcon.png" style={{
                  width: '30px',
                  height: '30px',
                }} alt="Chat with us" />
              </div>
              <div className="typing-content">
                <div className="typing-dots">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
                <span className="typing-text text-white">{t('Bot Assistant is typing...')}</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef}></div>
        </div>

        {/* Chat Input */}
        <div className="chat-input-container">
          <div className="chat-input">
            <textarea
              className="input-field text-white"
              placeholder={t("Ask For Products...")}
              rows={1}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
              style={{ height: 'auto' }}
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
              }}
            />
            <button
              className="send-btn"
              onClick={sendMessage}
              disabled={!inputValue.trim() || isLoading}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>  
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;