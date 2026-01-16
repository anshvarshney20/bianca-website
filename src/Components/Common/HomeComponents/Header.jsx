import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import {
  getCart,
  getProfile,
  logoutProfile,
  setCurrency,
  setScreenState,
} from "../../app/serviceSlices/commonSlice";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import Search from "./Search";
import { getDeviceId } from "../../httpServices/deviceId";
import { persistor } from "../../app/store";
import { useTranslation } from "react-i18next";
import i18n from "../../../i18n";
import useHomeStore from "../../app/homeStore";
// import "./Header.css";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t, i18n: i18nInstance } = useTranslation();

  const [showProfile, setShowProfile] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [userCurrency, setUserCurrency] = useState("SAR - Saudi Riyal");
  const [userCountry, setUserCountry] = useState("SA");
  const [userTimezone, setUserTimezone] = useState("");
  const [activeTab, setActiveTab] = useState("nav-home");
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language || "en-US");
  const [isRTL, setIsRTL] = useState(i18n.language === "ar");
console.log(currentLanguage)
  const {
    category,
    products,
    bestSellingData,
    fetchHomeData,
    trendingProduct
  } = useHomeStore();

  // Initialize language and direction
  useEffect(() => {
    const savedLang = localStorage.getItem("i18nextLng") || "en";
    setCurrentLanguage(savedLang);
    setIsRTL(savedLang === "ar");
    
    // Set HTML attributes
    document.documentElement.lang = savedLang;
    document.documentElement.dir = savedLang === "ar" ? "rtl" : "ltr";
    
    // Add RTL class to body if needed
    if (savedLang === "ar") {
      document.body.classList.add("rtl");
    } else {
      document.body.classList.remove("rtl");
    }
  }, []);

  // Handle language change
  useEffect(() => {
    const handleLanguageChange = (lng) => {
      setCurrentLanguage(lng);
      setIsRTL(lng === "ar");
      
      // Update HTML attributes
      document.documentElement.lang = lng;
      document.documentElement.dir = lng === "ar" ? "rtl" : "ltr";
      
      // Update body class
      if (lng === "ar") {
        document.body.classList.add("rtl");
      } else {
        document.body.classList.remove("rtl");
      }
      
      // Force a re-render by updating state
      window.dispatchEvent(new Event('languageChanged'));
    };

    i18nInstance.on('languageChanged', handleLanguageChange);
    
    return () => {
      i18nInstance.off('languageChanged', handleLanguageChange);
    };
  }, [i18nInstance]);

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

  const { cart, profile, isUserLoggedIn, wishList } = useSelector((state) => ({
    cart: state?.commonSlice?.cartState,
    profile: state?.commonSlice?.profile,
    isLoading: state?.getCartSlices?.isLoading,
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
    wishList: state?.commonSlice?.wishState?.wishList?.length || 0,
  }));

  // Function to change language
  const changeLanguage = async (lng) => {
    try {
      // Show loading toast
      const loadingToast = toast.loading(
        lng === "ar" 
          ? "جاري تغيير اللغة..." 
          : "Changing language..."
      );
      
      // Update i18next
      await i18n.changeLanguage(lng);
      
      // Save to localStorage
      localStorage.setItem("i18nextLng", lng);
      
      // Update backend
      const deviceId = getDeviceId();
      await callMiddleWare({
        method: 'PUT',
        endpoint: 'user/changeLanguage',
        data: {
          deviceId: deviceId || "",
          language: lng =="ar"? "Arabic":"English"
        }
      });
      
      // Update success toast
      toast.dismiss(loadingToast);
      toast.success(
        lng === "ar" 
          ? "تم تغيير اللغة إلى العربية" 
          : "Language changed to English"
      );
      
      // Refresh the page to apply RTL/LTR changes completely
      setTimeout(() => {
        window.location.reload();
      }, 500);
      
    } catch (error) {
      console.error("Error changing language:", error);
      toast.error(
        currentLanguage === "ar" 
          ? "حدث خطأ أثناء تغيير اللغة" 
          : "Error changing language"
      );
    }
  };

  // Function to handle language selection change
  const handleLanguageChange = (event) => {
    const selectedLanguage = event.target.value;
    changeLanguage(selectedLanguage);
  };

  // Function to update timezone using timezone API
  const updateTimeZone = async (timezone, countryName) => {
    const deviceId = getDeviceId();

    // Check if country is already set in localStorage
    const storedCountry = localStorage.getItem("country");

    // If country is already set and matches, don't call API unless timezone is provided
    if (storedCountry === countryName && !timezone) {
      console.log('Country already set, skipping API call');
      return;
    }

    try {
      // If no timezone provided, get it from timezone API based on country
      let finalTimezone = timezone;
      if (!finalTimezone && countryName) {
        try {
          const timezoneResponse = await fetch("http://worldtimeapi.org/api/ip");
          const timezoneData = await timezoneResponse.json();
          finalTimezone = timezoneData.timezone;
        } catch (timezoneError) {
          console.warn('Could not fetch timezone from API, using browser timezone');
          finalTimezone = getUserTimezone();
        }
      }

      const response = await callMiddleWare({
        method: 'PUT',
        endpoint: 'user/updateTimeZone',
        data: {
          deviceId: deviceId,
          time_zone: finalTimezone,
          deviceOS: 'web',
          country: countryName, // Only pass country as requested
        }
      });

      localStorage.setItem("country", countryName);
      localStorage.setItem("userTimezone", finalTimezone);

      if (response?.data?.success) {
        console.log('Timezone updated successfully:', { timezone: finalTimezone, countryName });
      }
    } catch (error) {
      console.error('Error updating timezone:', error);
    }
  };

  // Function to get user's timezone
  const getUserTimezone = () => {
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setUserTimezone(timezone);
      return timezone;
    } catch (error) {
      console.error('Error getting timezone:', error);
      return "Asia/Riyadh";
    }
  };

  // Function to get user's country and set appropriate currency using timezone API
  const detectUserCountryAndCurrency = async () => {
    try {
      // Check if timezone is already stored locally
      const storedTimezone = localStorage.getItem("userTimezone");
      const storedCountry = localStorage.getItem("userCountry");
      const storedCurrency = localStorage.getItem("userCurrency");

      if (storedTimezone && storedCountry && storedCurrency) {
        // Use stored values if available
        setUserCurrency(storedCurrency);
        setUserCountry(storedCountry);
        setUserTimezone(storedTimezone);
        dispatch(setCurrency(storedCountry));
        console.log('Using stored timezone and country data');
        return { countryName: storedCountry, timezone: storedTimezone };
      }

      // Use World Time API to get timezone information
      const response = await fetch("http://worldtimeapi.org/api/ip");
      const data = await response.json();

      const timezone = data.timezone;
      const countryCode = data.abbreviation; // Get country code from timezone data

      // Map timezone to country
      const timezoneToCountryMap = {
        "Asia/Riyadh": "Saudi Arabia",
        "Asia/Dubai": "United Arab Emirates",
        "Asia/Qatar": "Qatar",
        "America/New_York": "United States",
        "America/Los_Angeles": "United States",
        "Europe/London": "United Kingdom",
        "Asia/Kuwait": "Kuwait",
        "Asia/Muscat": "Oman"
      };

      // Extract country from timezone or use fallback
      let detectedCountry = "United States"; // Default fallback

      // Check if timezone directly maps to a country
      if (timezoneToCountryMap[timezone]) {
        detectedCountry = timezoneToCountryMap[timezone];
      } else {
        // Try to infer country from timezone string
        if (timezone.includes("Riyadh")) detectedCountry = "Saudi Arabia";
        else if (timezone.includes("Dubai")) detectedCountry = "United Arab Emirates";
        else if (timezone.includes("Qatar")) detectedCountry = "Qatar";
        else if (timezone.includes("America")) detectedCountry = "United States";
        else if (timezone.includes("Europe")) detectedCountry = "United Kingdom";
        else if (timezone.includes("Kuwait")) detectedCountry = "Kuwait";
        else if (timezone.includes("Muscat")) detectedCountry = "Oman";
      }

      setUserCountry(detectedCountry);

      // Allowed countries ONLY
      const currencyMap = {
        "Saudi Arabia": "SAR - Saudi Riyal",
        "United States": "USD - US Dollar",
        "United Arab Emirates": "AED - UAE Dirham",
        "Qatar": "QAR - Qatari Riyal",
        "Kuwait": "KWD - Kuwaiti Dinar",
        "Oman": "OMR - Omani Rial",
        "United Kingdom": "GBP - British Pound"
      };

      // If country not in map → default to US
      const detectedCurrency =
        currencyMap[detectedCountry] || "USD - US Dollar";

      setUserCurrency(detectedCurrency);

      localStorage.setItem("userCurrency", detectedCurrency);
      localStorage.setItem("userCountry", detectedCountry);

      setUserTimezone(timezone);

      // Only dispatch mapped country or US fallback
      if (timezone && detectedCountry) {
        dispatch(setCurrency(detectedCountry));
        await updateTimeZone(timezone, detectedCountry);
      }

      return { countryName: detectedCountry, timezone: timezone };

    } catch (error) {
      console.error("Error detecting country via timezone API:", error);

      // Fallback to browser timezone detection
      const fallbackTimezone = getUserTimezone();
      let fallbackCountry = "United States";

      // Map fallback timezone to country
      if (fallbackTimezone.includes("Riyadh")) fallbackCountry = "Saudi Arabia";
      else if (fallbackTimezone.includes("Dubai")) fallbackCountry = "United Arab Emirates";
      else if (fallbackTimezone.includes("Qatar")) fallbackCountry = "Qatar";
      else if (fallbackTimezone.includes("America")) fallbackCountry = "United States";

      const currencyMap = {
        "Saudi Arabia": "SAR - Saudi Riyal",
        "United States": "USD - US Dollar",
        "United Arab Emirates": "AED - UAE Dirham",
        "Qatar": "QAR - Qatari Riyal",
      };

      const savedCurrency =
        localStorage.getItem("userCurrency") || currencyMap[fallbackCountry] || "USD - US Dollar";

      const savedCountry =
        localStorage.getItem("userCountry") || fallbackCountry;

      setUserCurrency(savedCurrency);
      setUserCountry(savedCountry);
      setUserTimezone(fallbackTimezone);

      await updateTimeZone(fallbackTimezone, savedCountry);

      return { countryName: savedCountry, timezone: fallbackTimezone };
    }
  };

  // Function to handle currency change
  const handleCurrencyChange = (event) => {
    const newCurrency = event.target.value;
    setUserCurrency(newCurrency);
    localStorage.setItem('userCurrency', newCurrency);

    // Find the country corresponding to the selected currency
    const currencyToCountryMap = {
      "SAR - Saudi Riyal": "Saudi Arabia",
      "USD - US Dollar": "United States",
      "AED - UAE Dirham": "United Arab Emirates",
      "QAR - Qatari Riyal": "Qatar",
      "KWD - Kuwaiti Dinar": "Kuwait",
      "OMR - Omani Rial": "Oman"
    };

    const selectedCountry = currencyToCountryMap[newCurrency];

    // Store the selected country in localStorage
    localStorage.setItem("userCountry", selectedCountry);

    // Update timezone with only the selected country (timezone API will handle timezone detection)
    if (selectedCountry) {
      updateTimeZone("", selectedCountry); // Pass empty string for timezone, only country needed
    }

    // Dispatch custom event to notify other components of currency change
    window.dispatchEvent(new CustomEvent('currencyChanged'));

    toast.success(
      currentLanguage === "ar"
        ? `تم تغيير العملة إلى ${newCurrency}`
        : `Currency changed to ${newCurrency}`
    );
  };

  // Function to get all available currencies
  const getAvailableCurrencies = () => {
    return [
      'SAR - Saudi Riyal',
      'USD - US Dollar',
      'AED - UAE Dirham',
      'QAR - Qatari Riyal',
      'KWD - Kuwaiti Dinar',
      'OMR - Omani Rial'
    ];
  };

  // Function to handle tab change
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  // Function to get products by category
  const getProductsByCategory = (categoryId) => {
    if (!products || !Array.isArray(products)) return [];
    return products.filter(product => product.category_id === categoryId);
  };

  // Function to render products for a specific category
  const renderCategoryProducts = (categoryId, limit = 8) => {
    const categoryProducts = getProductsByCategory(categoryId);
    const productsToShow = categoryProducts.slice(0, limit);

    if (productsToShow.length === 0) {
      return <p>{t('products.noCategoryProducts')}</p>;
    }

    return (
      <div className={`row menuproductflex justify-content-center ${isRTL ? 'rtl-grid' : ''}`}>
        {productsToShow.map((product) => (
          <div key={product.id} className="col-md-3 mb-4">
            <Link
              to={`/product/${product.id}`}
              className="searchproduct"
              onClick={() => setShowMenu(false)}
            >
              <div className="searchproductimgg">
                <img
                  src={product?.variant?.images?.[0]?.url || "/assets/img/placeholder.jpg"}
                  alt={currentLanguage === "ar" ? product?.name_ar : product?.name_en}
                />
              </div>
              <div className="searchproductname">
                {currentLanguage === "ar" ? product?.name_ar : product?.name_en}
              </div>
            </Link>
          </div>
        ))}
      </div>
    );
  };

  // Function to render all products
  const renderAllProducts = (limit = 8) => {
    if (!products || !Array.isArray(products)) {
      return <p>{t('products.noProducts')}</p>;
    }

    const productsToShow = products.slice(0, limit);
    
    return (
      <div className={`row menuproductflex justify-content-center ${isRTL ? 'rtl-grid' : ''}`}>
        {trendingProduct.map((product) => (
          <div key={product.id} className="col-md-3 mb-4">
            <Link
              to={`/product/${product.id}`}
              className="searchproduct"
              onClick={() => setShowMenu(false)}
            >
              <div className="searchproductimgg">
                <img
                  src={product?.variant?.images?.[0]?.url || "/assets/img/placeholder.jpg"}
                  alt={currentLanguage === "ar" ? product?.name_ar : product?.name_en}
                />
              </div>
              <div className="searchproductname">
                {currentLanguage === "ar" ? product?.name_ar : product?.name_en}
              </div>
            </Link>
          </div>
        ))}
      </div>
    );
  };

  // Function to render categories
  const renderCategories = () => {
    if (!category || !Array.isArray(category)) {
      return <p>{t('products.noCategories')}</p>;
    }

    return (
      <div className={`row menuproductflex justify-content-center ${isRTL ? 'rtl-grid' : ''}`}>
        {category.map((cat) => (
          <div key={cat.id} className="col-md-3 mb-4">
            <Link
              to={`/category/${cat.id}`}
              className="searchproduct"
              onClick={() => setShowMenu(false)}
            >
              <div className="searchproductimgg">
                <img
                  src={cat.image || "/assets/img/placeholder.jpg"}
                  alt={currentLanguage === "ar" ? cat.name_ar : cat.name_en}
                />
              </div>
              <div className="searchproductname">
                {currentLanguage === "ar" ? cat.name_ar : cat.name_en}
              </div>
            </Link>
          </div>
        ))}
      </div>
    );
  };

  // Detect country and currency on component mount
  useEffect(() => {
    detectUserCountryAndCurrency();
  }, []);

  // Toggle functions
  const toggleProfile = () => {
    setShowProfile((prev) => {
      if (!prev) setShowMenu(false);
      return !prev;
    });
  };

  const toggleMenu = () => {
    setShowMenu((prev) => {
      if (!prev) setShowProfile(false);
      return !prev;
    });
  };

  const handleLogout = () => {
    setShowProfile(false);
    setShowMenu(false);
    dispatch(logoutProfile());
    persistor.purge();

    // Clear all storage
    localStorage.clear();
    sessionStorage.clear();

    // Explicitly set language to English
    localStorage.setItem("i18nextLng", "en");

    toast.success("Logout successful");
    document.getElementById("close").click();
    navigate("/Authentication");
    window.location.reload();
  };

  // Handle navigation for protected routes
  const handleProtectedNavigation = (path) => {
    navigate(path);
  };

  // Get language display name
  const getLanguageDisplayName = (lang) => {
    const languages = {
      en: "English",
      ar: "العربية"
    };
    return languages[lang] || lang;
  };

  return (
    <>
      {/* Top Bar */}
      <div className="topbar" dir="ltr">
        <div className="container">
          <div className={`row align-items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div className="col-md-6">
              <div className="infobox">{t('header.topbarMessage')}</div>
            </div>
            <div className={`col-md-6 ${isRTL ? 'text-end' : 'text-end'} d-md-block d-none`}>
              <div className="topbarselect">
                <div className={`row ${isRTL ? 'justify-content-end' : 'justify-content-end'}`}>
                  <div className="col-auto pe-1">
                    <select 
                      className={`custom-select ${isRTL ? 'text-right' : ''}`}
                      value={currentLanguage}
                      onChange={handleLanguageChange}
                    >
                      <option value="en">English</option>
                      <option value="ar">العربية</option>
                    </select>
                  </div>
                  <div className="col-auto">
                    <select
                      className={`custom-select ${isRTL ? 'text-right' : ''}`}
                      value={userCurrency}
                      onChange={handleCurrencyChange}
                    >
                      {getAvailableCurrencies().map((currency) => (
                        <option key={currency} value={currency}>
                          {currency}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="headermain">
        <div className="container">
          <div className={`row justify-content-between align-items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
            {/* Logo */}
            <div className="col-auto">
              <Link to="/" className="logohead">
                <img src="/assets/img/logo.png" alt="logo" />
              </Link>
            </div>

            {/* Search */}
            <Search 
              setShowProfile={setShowProfile} 
              setShowMenu={setShowMenu} 
              placeholder={t('header.searchPlaceholder')}
            />

            {/* Icons */}
            <div className="col-auto">
              <div className={`row ${isRTL ? 'flex-row-reverse' : ''}`}>
                {/* Wishlist */}
                <div className="col-auto pe-0">
                  <a
                    className="headericons"
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (isUserLoggedIn) {
                        handleProtectedNavigation("/MyWishlists");
                      } else {
                        navigate('/Authentication');
                      }
                    }}
                    title={t('header.wishlist')}
                  >
                    <span>{wishList}</span>
                    <img src="/assets/img/fav.png" alt="Wishlist" />
                  </a>
                </div>

                {/* Cart */}
                <div className="col-auto pe-0">
                  <a
                    className="headericons"
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      dispatch(setScreenState('Cart'));
                      handleProtectedNavigation("/Cart");
                    }}
                    title={t('header.viewCart')}
                  >
                    <span>{cart?.carts?.products?.length || 0}</span>
                    <img src="/assets/img/cart.png" alt="Cart" />
                  </a>
                </div>

                {/* Profile - Desktop */}
                <div className="col-auto pe-0">
                  <a
                    className="headericons profiletoggle"
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      toggleProfile();
                    }}
                    title={t('header.myProfile')}
                  >
                    <img src="/assets/img/profile.png" alt="Profile" />
                  </a>

                  <div className={`profilemenuss ${showProfile ? "active" : ""} ${isRTL ? 'rtl-menu' : ''}`}>
                    <div className="container px-3">
                      <div className="profilemenuinner">
                        {profile && (
                          <>
                            <Link to="/MyProfile" className="profilemenubox" onClick={() => setShowProfile(false)}>
                              <span><img src="/assets/img/profileicon1.png" alt="Profile" /></span>
                              {t('header.myProfile')}
                            </Link>
                            <Link className="profilemenubox" to="/MyCoupons" onClick={() => setShowProfile(false)}>
                              <span><img src="/assets/img/profileicon3.png" alt="Coupons" /></span>
                              {t('header.myCoupons')}
                            </Link>
                            <Link className="profilemenubox" to="/MyLoyaltyPoints" onClick={() => setShowProfile(false)}>
                              <span><img src="/assets/img/walletIcon.png" alt="Loyalty Points" style={{ width: '40px', height: '40px' }} /></span>
                              {t('header.myWallet')}
                            </Link>
                            <Link className="profilemenubox" to="/SavedAddress" onClick={() => setShowProfile(false)}>
                              <span><img src="/assets/img/profileicon5.png" alt="Address" /></span>
                              {t('header.savedAddress')}
                            </Link>
                          </>
                        )}
                        <Link className="profilemenubox" to="/MyOrders" onClick={() => setShowProfile(false)}>
                          <span><img src="/assets/img/profileicon2.png" alt="Orders" /></span>
                          {t('header.myOrders')}
                        </Link>

                        <Link className="profilemenubox" to="/Career" onClick={() => setShowProfile(false)}>
                          <span><img src="/assets/img/profileicon6.png" alt="Career" /></span>
                          {t('header.career')}
                        </Link>
                        <Link className="profilemenubox" to="/HelpSupport" onClick={() => setShowProfile(false)}>
                          <span><img src="/assets/img/profileicon7.png" alt="Support" /></span>
                          {t('header.helpSupport')}
                        </Link>
                        {!profile && (
                          <Link className="profilemenubox" to="/Authentication" onClick={() => setShowProfile(false)}>
                            <span><img src="/assets/img/profile.png" alt="Login" style={{ width: '23px', height: '23px' }} /></span>
                            {t('header.loginSignup')}
                          </Link>
                        )}
                        {profile && (
                          <a className="profilemenubox" data-bs-toggle="modal" data-bs-target="#logout">
                            <span><img src="/assets/img/profileicon8.png" alt="Logout" /></span>
                            {t('header.logout')}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Menu Toggle */}
                <div className="col-auto">
                  <a className="headericons barsbtn" onClick={(e) => {
                    e.preventDefault();
                    toggleMenu();
                  }} href="#" style={{ cursor: 'pointer' }}>
                    <img src="/assets/img/barss.png" alt="Menu" />
                  </a>

                  <div className={`mainmenu ${showMenu ? "active" : ""} ${isRTL ? 'rtl-menu' : ''}`}>
                    {/* Desktop Menu */}
                    <div className="container">
                      <nav>
                        <div className="nav nav-tabs" id="nav-tab" role="tablist">
                          <button
                            className={`nav-link ${activeTab === "nav-home" ? "active" : ""} ${isRTL ? 'text-right' : ''}`}
                            id="nav-home-tab"
                            onClick={() => handleTabChange("nav-home")}
                            type="button"
                          >
                            {t('menu.bestSellers')}
                          </button>
                          <button
                            className={`nav-link ${activeTab === "nav-profile" ? "active" : ""} ${isRTL ? 'text-right' : ''}`}
                            id="nav-profile-tab"
                            onClick={() => handleTabChange("nav-profile")}
                            type="button"
                          >
                            {t('menu.allProducts')}
                          </button>
                          <button
                            className={`nav-link ${activeTab === "nav-contact" ? "active" : ""} ${isRTL ? 'text-right' : ''}`}
                            id="nav-contact-tab"
                            onClick={() => handleTabChange("nav-contact")}
                            type="button"
                          >
                            {t('menu.allCategories')}
                          </button>
                        </div>
                      </nav>
                      <div className="tab-content" id="nav-tabContent">
                        {/* Best Sellers Tab */}
                        <div className={`tab-pane fade ${activeTab === "nav-home" ? "show active" : ""}`} id="nav-home" role="tabpanel">
                          <div className="row pt-5 pb-4 px-2 justify-content-center">
                            <div className="col-md-12">
                              {bestSellingData && bestSellingData.length > 0 ? (
                                <div className={`row menuproductflex justify-content-center ${isRTL ? 'rtl-grid' : ''}`}>
                                  {bestSellingData.map((product) => (
                                    <div key={product.id} className="col-md-3 mb-4">
                                      <Link
                                        to={`/product/${product._id}`}
                                        className="searchproduct"
                                        onClick={() => setShowMenu(false)}
                                      >
                                        <div className="searchproductimgg">
                                          <img
                                            src={product?.variant?.images?.[0]?.url || "/assets/img/placeholder.jpg"}
                                            alt={currentLanguage === "ar" ? product?.name_ar : product?.name_en}
                                          />
                                        </div>
                                        <div className="searchproductname">
                                          {currentLanguage === "ar" ? product?.name_ar : product?.name_en}
                                        </div>
                                      </Link>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className={`text-center ${isRTL ? 'text-right' : ''}`}>{t('products.noBestSelling')}</p>
                              )}
                            </div>
                            <div className="col-md-12 text-center">
                              <Link className="viewall" to="/Product" onClick={() => setShowMenu(false)}>
                                {t('menu.viewAll')}
                              </Link>
                            </div>
                          </div>
                        </div>

                        {/* All Products Tab */}
                        <div className={`tab-pane fade ${activeTab === "nav-profile" ? "show active" : ""}`} id="nav-profile" role="tabpanel">
                          <div className="row pt-5 pb-4 px-2 justify-content-center">
                            <div className="col-md-12">
                              {renderAllProducts()}
                            </div>
                            <div className="col-md-12 text-center">
                              <Link className="viewall" to="/Product" onClick={() => setShowMenu(false)}>
                                {t('menu.viewAll')}
                              </Link>
                            </div>
                          </div>
                        </div>

                        {/* All Categories Tab */}
                        <div className={`tab-pane fade ${activeTab === "nav-contact" ? "show active" : ""}`} id="nav-contact" role="tabpanel">
                          <div className="row pt-5 pb-4 px-2 justify-content-center">
                            <div className="col-md-12">
                              {renderCategories()}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Mobile Menu */}
                    <div className="container px-3 d-lg-none d-md-block d-block">
                      <div className="profilemenuinner">
                        <Link to="/MyProfile" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon1.png" alt="Profile" /></span>
                          {t('header.myProfile')}
                        </Link>
                        <Link to="/MyOrders" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon2.png" alt="Orders" /></span>
                          {t('header.myOrders')}
                        </Link>
                        <Link to="/MyCoupons" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon3.png" alt="Coupons" /></span>
                          {t('header.myCoupons')}
                        </Link>
                        <Link to="/MyWallet" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/walletIcon.png" alt="Loyalty Points" /></span>
                          {t('header.myWallet')}
                        </Link>
                        <Link to="/SavedAddress" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon5.png" alt="Address" /></span>
                          {t('header.savedAddress')}
                        </Link>
                        <Link to="/Career" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon6.png" alt="Career" /></span>
                          {t('header.career')}
                        </Link>
                        <Link to="/HelpSupport" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon7.png" alt="Support" /></span>
                          {t('header.helpSupport')}
                        </Link>
                        <a
                          className="profilemenubox"
                          href="#!"
                          data-bs-toggle="modal"
                          data-bs-target="#logout"
                        >
                          <span><img src="/assets/img/profileicon8.png" alt="Logout" /></span>
                          {t('header.logout')}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Logout Modal */}
      <div className="modal fade commanmodal" id="logout" tabIndex={-1} aria-labelledby="exampleModalLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body position-relative">
              <div className="row">
                <div className="col-md-12">
                  <div className="commanmodaltop">
                    <img src="/assets/img/logout.png" alt="Logout" />
                    <h2 className={isRTL ? 'text-right' : ''}>{t('header.logoutConfirmation')}</h2>
                    <p className={isRTL ? 'text-right' : ''}>{t('header.logoutMessage')}</p>
                  </div>
                </div>
                <div className="col-md-12 mt-4">
                  <div className={`row ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <div className="col-md-6 mb-md-0 mb-2">
                      <a className="authbtns1" data-bs-dismiss="modal" id="close">
                        {t('header.notNow')}
                      </a>
                    </div>
                    <div className="col-md-6">
                      <a className="authbtns2 mt-md-0 mt-2" onClick={handleLogout} style={{ cursor: 'pointer' }}>
                        {t('header.logoutBtn')}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Toaster position="bottom-center" reverseOrder={false} />
    </>
  );
};

export default Header;