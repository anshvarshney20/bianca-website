import React, { useState, useRef, useEffect, useCallback } from 'react';
import socket from "../../../socket-config";
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { addCart, getCart, wishCart, wishListCart } from '../../app/serviceSlices/commonSlice';
import toast from 'react-hot-toast';
import { callMiddleWare } from '../../httpServices/webHttpServices';
import { t } from "i18next";

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [wishlistStatus, setWishlistStatus] = useState({});
  const dispatch = useDispatch();
  const [isChatId,setChatId] = useState(null)
  const { profile, isUserLoggedIn } = useSelector((state) => ({
    profile: state?.commonSlice?.profile?.chatId,
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn
  }));
  console.log(isUserLoggedIn)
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
const country = localStorage.getItem('country')
console.log(country)
  const messagesEndRef = useRef(null);
  const chatMessagesRef = useRef(null);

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

  const handleAddToCart = async (product, variant) => {
    if (!variant || !variant._id) {
      toast.error("Please select a variant");
      return;
    }

    try {
      const cartItem = {
        productId: product?._id,
        variantId: variant._id,
        quantity: 1,
      };

      await dispatch(addCart(cartItem));
      dispatch(getCart());
      // toast.success("Product added to cart successfully!");
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error(error?.message || "Something went wrong");
    }
  };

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

  useEffect(()=>{
    getCounts()
  },[])
  // Add to wishlist handler
  const addToWishlist = async (product, variant) => {
    if (!variant || !variant._id) {
      toast.error("Invalid variant");
      return;
    }

    try {
      if (isUserLoggedIn) {
        // Optimistic UI update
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
          // Rollback if API fails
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
        // Navigate to login - you might need to import useNavigate from react-router-dom
        window.location.href = "/login";
      }
    } catch (error) {
      console.error(error?.message);
      toast.error("Failed to update wishlist");
    }
  };

  // Format price display
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  };

  // Evee-style Product Card Component
  const EveeProductCard = ({ product }) => {
    const variant = product.variant || {};
    const hasDiscount = variant.discountPrice > 0;
    const finalPrice = hasDiscount ? variant.discountPrice : variant.price;
    console.log(product)
    return (
      <Link to={`/Product/${product._id}`} className="text-decoration-none text-dark">
        <div className="product-card-evee">
          <div className="product-image-container">
            <img
              src={product.variant?.images?.[0]?.url || '/assets/img/placeholder-product.jpg'}
              alt={product.name_en}
              className="product-image"
              onError={(e) => {
                e.target.src = '/assets/img/placeholder-product.jpg';
              }}
            />

            {/* +1 More badge - you can customize this logic */}
            {/* {product.images?.length > 1 && (
              <div className="more-badge">
                +{product.images.length - 1} more
              </div>
            )} */}
            <a class="favicon" onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addToWishlist(product, variant);
            }} ><img src={wishlistStatus[variant._id] ? "/assets/img/liked.png" : "/assets/img/heart.png"} alt="" /></a>
          </div>

          <div className="product-info">
            <h4 className="product-name">{product.name_en}</h4>
            <p className="product-brand">{product.brandId?.name_en}</p>
            <div className="colorboxes d-flex align-items-center mb-2">
              {(product?.allCombinations)
                ?.filter((c) => c?.attributeId?.name_en === "Colour")
                ?.slice(0, 3) // show only first 3
                ?.map((c) => (
                  <div
                    key={c._id}
                    className="cb_cmn"
                    title={c?.valueId?.name_en}
                    style={{
                      backgroundColor:
                        COLOUR_MAP[c?.valueId?.name_en] || "#CCCCCC", // fallback grey
                      border: "1px solid #ddd",
                    }}
                  />
                ))}

              {/* Show +X more if exceeds 3 */}
              {(
                product?.allCombinations
              )?.filter((c) => c?.attributeId?.name_en === "Colour")
                .length > 3 && (
                  <span className="ms-2">
                    +
                    {(
                      product?.allCombinations
                    )?.filter((c) => c?.attributeId?.name_en === "Colour")
                      .length - 3}{" "}
                    more
                  </span>
                )}
            </div>
            <div className="product-pricing">
              {hasDiscount ? (
                <>
                  <span className="original-price">${formatPrice(variant.price)}</span>
                  <span className="discount-price">${formatPrice(finalPrice)}</span>
                  <span className="discount-percent">
                    -{Math.round((1 - variant.discountPrice / variant.price) * 100)}%
                  </span>
                </>
              ) : (
                <span className="current-price">${formatPrice(finalPrice)}</span>
              )}
            </div>

            <button className="addtocart" onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleAddToCart(product, variant)
            }}>
              <img src="/assets/img/bag.png" alt="bag" />
              ADD TO CART
            </button>
          </div>
        </div>
      </Link>
    );
  };

  // Parse bot message and render appropriate content
  const renderBotMessage = (message) => {
    if (!message) return null;

    try {
      // Check if message contains product data
      if (message.productIds && message.productIds.length > 0) {
        return (
          <div className="products-recommendation">
            <p>{message.message || "Here are some products you might like:"}</p>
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
            <p>{message.message || "Browse by category:"}</p>

            {message.categoryIds.map((category, index) => (
              // <div key={category._id || index} className="category-card">
              //   <div className="category-image">
              //     <img 
              //       src={category.image} 
              //       alt={category.name_en}
              //       onError={(e) => {
              //         e.target.src = '/assets/img/placeholder-category.jpg';
              //       }}
              //     />
              //   </div>
              //   <h4 className="category-name">{category.name_en}</h4>
              // </div>
              <div class="col-lg-4 col-md-6 mb-4 w-100">
                <Link to={`/Category/${category.name_en}`} class="bannercategorybox">
                  <img src={category.image}
                    alt={category.name_en} />
                  <div class="categoryname">
                    {category.name_en}
                  </div>
                </Link>
              </div>
            ))}
          </div>
        );
      }

      // Check if message contains brand data
      if (message.brandIds && message.brandIds.length > 0) {
        return (
          <div className="brands-recommendation">
            <h4>{message.message || "Shop by brand:"}</h4>
            <div className="brands-grid">
              {message.brandIds.map((brand, index) => (
                <div key={brand._id || index} className="brand-card">
                  <div className="brand-logo">
                    <img
                      src={brand.logo}
                      alt={brand.name_en}
                      onError={(e) => {
                        e.target.src = '/assets/img/placeholder-brand.jpg';
                      }}
                    />
                  </div>
                  <h4 className="brand-name">{brand.name_en}</h4>
                </div>
              ))}
            </div>
          </div>
        );
      }

      // Regular text message
      return <div className="message-text">{message.message}</div>;

    } catch (error) {
      console.error('Error rendering bot message:', error);
      return <div className="message-text">{message.message || "I can't help you for this."}</div>;
    }
  };

  // Add message to chat - FIXED VERSION
  const addMessage = useCallback((message, sender, data = null) => {
    setMessages(prev => {
      const newMessage = {
        text: message,
        sender,
        data,
        timestamp: new Date().toISOString(),
        id: Date.now() + Math.random() // Add unique ID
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

  // Send message to bot - FIXED VERSION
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
        country:country
        // sentBy: "User"
      };

      console.log('Sending message:', payload);
      socket.emit('sendMessage', payload);

    } catch (error) {
      console.error('Error sending message:', error);
      setIsTyping(false);
      setIsLoading(false);
      addMessage("Sorry, I encountered an error. Please try again.", 'bot');
    } finally {
      //  setIsTyping(false);
      setIsLoading(false);
    }
  }, [inputValue, profile, addMessage, isTyping]);

  // Handle socket messages - FIXED VERSION
  useEffect(() => {
    let isMounted = true;

    const handleBotResponse = (response) => {
      if (!isMounted) return;

      console.log('Bot response received:', response);

      setIsTyping(false);
      setIsLoading(false);

      if (response && response.sentBy === 'Bot') {
        addMessage(response.message, 'bot', {
          productIds: response.productIds,
          categoryIds: response.categoryIds,
          brandIds: response.brandIds
        });
      }

      setIsTyping(false);
    };
    console.log(isTyping)
    const handleMessageList = (messageList) => {
      if (!isMounted) return;

      console.log('Message list received:', messageList);

      if (Array.isArray(messageList)) {
        const formattedMessages = messageList.map(msg => ({
          text: msg.message,
          sender: msg.sentBy.toLowerCase(),
          data: {
            productIds: msg.productIds,
            categoryIds: msg.categoryIds,
            brandIds: msg.brandIds
          },
          timestamp: msg.createdAt,
          id: msg._id || Date.now() + Math.random()
        }));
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
      socket.emit('getMessageList', { chatId: profile,country:country });
    }

    // Cleanup function
    return () => {
      isMounted = false;
      socket.off('botResponse', handleBotResponse);
      socket.off('messageList', handleMessageList);
      socket.off('error', handleSocketError);
      socket.off('connect_error', handleSocketError);
    };
  }, [profile, addMessage]);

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

  // Quick suggestions
  const quickSuggestions = [
    'Show me dresses',
    'What are your best sellers?',
    'Show me accessories',
    'New arrivals',
    // 'Evening wear',
    // 'Casual collection'
  ];

  return (
    <div className="chatbot-container">
      {/* Chat Toggle Button */}
      {
        isOpen ? null : (
          <button className={`chat-toggle ${isOpen ? 'active' : ''}`} onClick={toggleChat}>
            <img src="/assets/img/chatbotIcon.png" alt="Chat with us" />
            {messages.length > 0 && <span className="notification-dot"></span>}
          </button>)
      }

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
            <h3>Fashion Assistant</h3>
            <div className="bot-status">
              <span className="status-dot"></span>
              <span>Online</span>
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
              <h4>👋 Welcome to Fashion Store!</h4>
              <p>I'm your personal shopping assistant. How can I help you find the perfect style today?</p>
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
                <span className="typing-text text-white">Bot Assistant is typing...</span>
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
              placeholder="Ask For Products..."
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