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
import { t } from "i18next";
import useHomeStore from "../../app/homeStore";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showProfile, setShowProfile] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [userCurrency, setUserCurrency] = useState("SAR - Saudi Riyal");
  const [userCountry, setUserCountry] = useState("SA");
  const [userTimezone, setUserTimezone] = useState("");
  const [activeTab, setActiveTab] = useState("nav-home"); // Track active tab

  const {
    category,
    products,
    bestSellingData,
    fetchHomeData,
    trendingProduct
  } = useHomeStore();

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

  // Function to update timezone with country information
  const updateTimeZone = async (timezone, countryName) => {
    const deviceId = getDeviceId();
    try {
      const response = await callMiddleWare({
        method: 'PUT',
        endpoint: 'user/updateTimeZone',
        data: {
          deviceId: deviceId,
          time_zone: timezone,
          deviceOS: 'web',
          country: countryName,
        }
      });
      localStorage.setItem("country", countryName)

      if (response?.data?.success) {
        console.log('Timezone updated successfully:', { timezone, countryName });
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

  // Function to get user's country and set appropriate currency
  const detectUserCountryAndCurrency = async () => {
    try {
      const response = await fetch("https://ipapi.co/json/");
      const data = await response.json();

      const countryCode = data.country_code;
      const countryName = data.country_name;
      const timezone = data.timezone;

      setUserCountry(countryName);

      // Allowed countries ONLY
      const currencyMap = {
        "Saudi Arabia": "SAR - Saudi Riyal",
        "United States": "USD - US Dollar",
        "United Arab Emirates": "AED - UAE Dirham",
        "Qatar": "QAR - Qatari Riyal",
      };

      // If country not in map → default to US
      const detectedCurrency =
        currencyMap[countryName] || "USD - US Dollar";

      const detectedCountry =
        currencyMap[countryName] ? countryName : "United States";

      setUserCurrency(detectedCurrency);
      setUserCountry(detectedCountry);

      localStorage.setItem("userCurrency", detectedCurrency);
      localStorage.setItem("userCountry", detectedCountry);

      const finalTimezone = timezone || getUserTimezone();
      setUserTimezone(finalTimezone);

      // Only dispatch mapped country or US fallback
      if (finalTimezone && detectedCountry) {
        dispatch(setCurrency(detectedCountry));
        await updateTimeZone(finalTimezone, detectedCountry);
      }

      return { countryName: detectedCountry, timezone: finalTimezone };

    } catch (error) {
      console.error("Error detecting country:", error);

      const savedCurrency =
        localStorage.getItem("userCurrency") || "USD - US Dollar";

      const savedCountry =
        localStorage.getItem("userCountry") || "United States";

      const fallbackTimezone = getUserTimezone();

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
    toast.success(`Currency changed to ${newCurrency}`);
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
      return <p>{t('No products available in this category')}</p>;
    }

    return (
      <div className="row menuproductflex justify-content-center">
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
                  alt={product?.name_en}
                />
              </div>
              <div className="searchproductname">{product?.name_en}</div>
            </Link>
          </div>
        ))}
      </div>
    );
  };

  // Function to render all products
  const renderAllProducts = (limit = 8) => {
    if (!products || !Array.isArray(products)) {
      return <p>{t('No products available')}</p>;
    }

    const productsToShow = products.slice(0, limit);
    console.log(productsToShow)
    return (
      <div className="row menuproductflex justify-content-center">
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
                  alt={product?.name_en}
                />
              </div>
              <div className="searchproductname">{product?.name_en}</div>
            </Link>
          </div>
        ))}
      </div>
    );
  };

  // Function to render categories
  const renderCategories = () => {
    if (!category || !Array.isArray(category)) {
      return <p>{t('No categories available')}</p>;
    }

    return (
      <div className="row menuproductflex justify-content-center">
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
                  alt={cat.name_en}
                />
              </div>
              <div className="searchproductname">{cat.name_en}</div>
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
    localStorage.clear();
    sessionStorage.clear();
    toast.success("Logout successful");
    document.getElementById("close").click();
    navigate("/Authentication");
  };

  // Handle navigation for protected routes
  const handleProtectedNavigation = (path) => {
    navigate(path);
  };

  return (
    <>
      {/* Top Bar */}
      <div className="topbar">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6">
              <div className="infobox">{t('Timeless Elegance for Every Occasion')}</div>
            </div>
            <div className="col-md-6 text-end d-md-block d-none">
              <div className="topbarselect">
                <div className="row justify-content-end">
                  <div className="col-auto pe-1">
                    <select className="custom-select">
                      <option>English</option>
                      <option>العربية</option>
                    </select>
                  </div>
                  <div className="col-auto">
                    <select
                      className="custom-select"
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
          <div className="row justify-content-between align-items-center">
            {/* Logo */}
            <div className="col-auto">
              <Link to="/" className="logohead">
                <img src="/assets/img/logo.png" alt="logo" />
              </Link>
            </div>

            {/* Search */}
            <Search setShowProfile={setShowProfile} setShowMenu={setShowMenu} />

            {/* Icons */}
            <div className="col-auto">
              <div className="row">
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
                        navigate('/*')
                      }
                    }}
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
                  >
                    <img src="/assets/img/profile.png" alt="Profile" />
                  </a>

                  <div className={`profilemenuss ${showProfile ? "active" : ""}`}>
                    <div className="container px-3">
                      <div className="profilemenuinner">
                        {
                          profile && (
                            <>
                              <Link to="/MyProfile" className="profilemenubox" onClick={() => setShowProfile(false)}>
                                <span><img src="/assets/img/profileicon1.png" alt="Profile" /></span>
                                {t('My Profile')}
                              </Link>
                              <Link className="profilemenubox" to="/MyCoupons" onClick={() => setShowProfile(false)}>
                                <span><img src="/assets/img/profileicon3.png" alt="Coupons" /></span>
                                {t('My Coupons')}
                              </Link>
                              <Link className="profilemenubox" to="/MyWallet" onClick={() => setShowProfile(false)}>
                                <span><img src="/assets/img/walleticon.png" alt="Loyalty Points" style={{width:'40px',height:'40px'}}/></span>
                                {t('My Wallet')}
                              </Link>
                              <Link className="profilemenubox" to="/SavedAddress" onClick={() => setShowProfile(false)}>
                                <span><img src="/assets/img/profileicon5.png" alt="Address" /></span>
                                {t('Saved Address')}
                              </Link>
                            </>
                          )
                        }
                        <Link className="profilemenubox" to="/MyOrders" onClick={() => setShowProfile(false)}>
                          <span><img src="/assets/img/profileicon2.png" alt="Orders" /></span>
                          {t('My Orders')}
                        </Link>

                        <Link className="profilemenubox" to="/Career" onClick={() => setShowProfile(false)}>
                          <span><img src="/assets/img/profileicon6.png" alt="Career" /></span>
                          {t('Career')}
                        </Link>
                        <Link className="profilemenubox" to="/HelpSupport" onClick={() => setShowProfile(false)}>
                          <span><img src="/assets/img/profileicon7.png" alt="Support" /></span>
                          {t('Help & Support')}
                        </Link>
                        {
                          !profile && (
                            <Link className="profilemenubox" to="/Authentication" onClick={() => setShowProfile(false)}>
                              <span><img src="/assets/img/profile.png" alt="Login" style={{ width: '23px', height: '23px' }} /></span>
                              {t('Login / Signup')}
                            </Link>
                          )
                        }
                        {
                          profile && (
                            <a className="profilemenubox" data-bs-toggle="modal" data-bs-target="#logout">
                              <span><img src="/assets/img/profileicon8.png" alt="Logout" /></span>
                              {t('Logout')}
                            </a>
                          )
                        }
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

                  <div className={`mainmenu ${showMenu ? "active" : ""}`}>
                    {/* Desktop Menu */}
                    <div className="container">
                      <nav>
                        <div className="nav nav-tabs" id="nav-tab" role="tablist">
                          <button
                            className={`nav-link ${activeTab === "nav-home" ? "active" : ""}`}
                            id="nav-home-tab"
                            onClick={() => handleTabChange("nav-home")}
                            type="button"
                          >
                            Best Sellers
                          </button>
                          <button
                            className={`nav-link ${activeTab === "nav-profile" ? "active" : ""}`}
                            id="nav-profile-tab"
                            onClick={() => handleTabChange("nav-profile")}
                            type="button"
                          >
                            All Products
                          </button>
                          <button
                            className={`nav-link ${activeTab === "nav-contact" ? "active" : ""}`}
                            id="nav-contact-tab"
                            onClick={() => handleTabChange("nav-contact")}
                            type="button"
                          >
                            All Categories
                          </button>
                        </div>
                      </nav>
                      <div className="tab-content" id="nav-tabContent">
                        {/* Best Sellers Tab */}
                        <div className={`tab-pane fade ${activeTab === "nav-home" ? "show active" : ""}`} id="nav-home" role="tabpanel">
                          <div className="row pt-5 pb-4 px-2 justify-content-center">
                            <div className="col-md-12">
                              {bestSellingData && bestSellingData.length > 0 ? (
                                <div className="row menuproductflex justify-content-center">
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
                                            alt={product?.name_en}
                                          />
                                        </div>
                                        <div className="searchproductname">{product?.name_en}</div>
                                      </Link>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p>{t('No best selling products available')}</p>
                              )}
                            </div>
                            <div className="col-md-12 text-center">
                              <Link className="viewall" to="/Product" onClick={() => setShowMenu(false)}>
                                View All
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
                                View All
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
                            {/* <div className="col-md-12 text-center">
                              <Link className="viewall" to="/" onClick={() => setShowMenu(false)}>
                                View All Categories
                              </Link>
                            </div> */}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Mobile Menu */}
                    <div className="container px-3 d-lg-none d-md-block d-block">
                      <div className="profilemenuinner">
                        <Link to="/MyProfile" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon1.png" alt="Profile" /></span>
                          {t('My Profile')}
                        </Link>
                        <Link to="/MyOrders" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon2.png" alt="Orders" /></span>
                          My Orders
                        </Link>
                        <Link to="/MyCoupons" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon3.png" alt="Coupons" /></span>
                          My Coupons
                        </Link>
                        <Link to="/MyWallet" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/walleticon.png" alt="Loyalty Points" /></span>
                          My Wallet
                        </Link>
                        <Link to="/SavedAddress" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon5.png" alt="Address" /></span>
                          Saved Address
                        </Link>
                        <Link to="/Career" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon6.png" alt="Career" /></span>
                          Career
                        </Link>
                        <Link to="/HelpSupport" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon7.png" alt="Support" /></span>
                          Help & Support
                        </Link>
                        <a
                          className="profilemenubox"
                          href="#!"
                          data-bs-toggle="modal"
                          data-bs-target="#logout"
                        >
                          <span><img src="/assets/img/profileicon8.png" alt="Logout" /></span>
                          Logout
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
                    <h2>{t('Logout Confirmation')}</h2>
                    <p>{t('Are you sure you want to log out? Logging out will end your current session.')}</p>
                  </div>
                </div>
                <div className="col-md-12 mt-4">
                  <div className="row">
                    <div className="col-md-6 mb-md-0 mb-2">
                      <a className="authbtns1" data-bs-dismiss="modal" id="close">NOT NOW</a>
                    </div>
                    <div className="col-md-6">
                      <a className="authbtns2 mt-md-0 mt-2" onClick={handleLogout} style={{ cursor: 'pointer' }}>LOGOUT</a>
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