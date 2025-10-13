import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import {
  getCart,
  getProfile,
  logoutProfile,
  setScreenState,
} from "../../app/serviceSlices/commonSlice";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import Search from "./Search";
import { getDeviceId } from "../../httpServices/deviceId";
import { persistor } from "../../app/store";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showProfile, setShowProfile] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [userCurrency, setUserCurrency] = useState("SAR - Saudi Riyal");
  const [userCountry, setUserCountry] = useState("SA");
  const [userTimezone, setUserTimezone] = useState("");

  const { cart, profile, isUserLoggedIn, wishList } = useSelector((state) => ({
    cart: state?.commonSlice?.cartState,
    profile: state?.commonSlice?.profile,
    isLoading: state?.getCartSlices?.isLoading,
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
    wishList: state?.commonSlice?.wishState?.wishList?.length || 0,
  }));
  console.log(isUserLoggedIn)
  // Function to update timezone with country information
  const updateTimeZone = async (timezone, countryName) => {
    const deviceId = getDeviceId(); // ✅ get deviceId automatically
    try {
      const response = await callMiddleWare({
        method: 'PUT',
        endpoint: 'user/updateTimeZone',
        data: {
          deviceId: deviceId,
          time_zone: timezone,
          deviceOS: 'web',
          country: countryName, // ✅ Pass full country name
        }
      });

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
      return "Asia/Riyadh"; // Default fallback
    }
  };

  // Function to get user's country and set appropriate currency
  const detectUserCountryAndCurrency = async () => {
    try {
      const response = await fetch('https://ipapi.co/json/');
      const data = await response.json();

      const countryCode = data.country_code;
      const countryName = data.country_name; // ✅ Full name
      const timezone = data.timezone;

      setUserCountry(countryName); // ✅ store full name instead of code

      const currencyMap = {
        'Saudi Arabia': 'SAR - Saudi Riyal',
        'United States': 'USD - US Dollar',
        'United Arab Emirates': 'AED - UAE Dirham',
        'Qatar': 'QAR - Qatari Riyal',
        // 'United Kingdom': 'GBP - British Pound',
        // 'European Union': 'EUR - Euro',
        // 'Canada': 'CAD - Canadian Dollar',
        // 'Australia': 'AUD - Australian Dollar',
        // 'India': 'INR - Indian Rupee',
        // 'Japan': 'JPY - Japanese Yen',
        // 'China': 'CNY - Chinese Yuan',
        // 'South Korea': 'KRW - South Korean Won',
        // 'Singapore': 'SGD - Singapore Dollar',
        // 'Bahrain': 'BHD - Bahraini Dinar',

        // 'Kuwait': 'KWD - Kuwaiti Dinar',
        // 'Oman': 'OMR - Omani Rial',
      };

      const detectedCurrency = currencyMap[countryName] || 'USD - US Dollar';
      setUserCurrency(detectedCurrency);

      localStorage.setItem('userCurrency', detectedCurrency);
      localStorage.setItem('userCountry', countryName); // ✅ Save full name

      const finalTimezone = timezone || getUserTimezone();
      setUserTimezone(finalTimezone);
      console.log(finalTimezone);

      // ✅ Pass full name here
      if (finalTimezone && countryName) {
        await updateTimeZone(finalTimezone, countryName);
      }

      return { countryName, timezone: finalTimezone };

    } catch (error) {
      console.error('Error detecting country:', error);
      const savedCurrency = localStorage.getItem('userCurrency') || 'SAR - Saudi Riyal';
      const savedCountry = localStorage.getItem('userCountry') || 'Saudi Arabia';
      const fallbackTimezone = getUserTimezone();

      setUserCurrency(savedCurrency);
      setUserCountry(savedCountry);
      setUserTimezone(fallbackTimezone);

      if (fallbackTimezone && savedCountry) {
        await updateTimeZone(fallbackTimezone, savedCountry);
      }

      return { countryName: savedCountry, timezone: fallbackTimezone };
    }
  };


  // Function to handle currency change
  const handleCurrencyChange = (event) => {
    const newCurrency = event.target.value;
    setUserCurrency(newCurrency);
    localStorage.setItem('userCurrency', newCurrency);

    // You can dispatch an action here to update currency in your Redux store
    // dispatch(updateCurrency(newCurrency));

    toast.success(`Currency changed to ${newCurrency}`);
  };

  // Function to get all available currencies
  const getAvailableCurrencies = () => {
    return [
      'SAR - Saudi Riyal',
      'USD - US Dollar',
      'AED - UAE Dirham',
      'QAR - Qatari Riyal',
      // 'EUR - Euro',
      // 'GBP - British Pound',
      // 'CAD - Canadian Dollar',
      // 'AUD - Australian Dollar',
      // 'INR - Indian Rupee',
      // 'JPY - Japanese Yen',
      // 'CNY - Chinese Yuan',
      // 'KRW - South Korean Won',
      // 'SGD - Singapore Dollar',
      // 'BHD - Bahraini Dinar',

      // 'KWD - Kuwaiti Dinar',
      // 'OMR - Omani Rial'
    ];
  };

  // Detect country and currency on component mount
  useEffect(() => {
    detectUserCountryAndCurrency();
  }, []);

  // Toggle functions
  const toggleProfile = () => {
    setShowProfile((prev) => {
      if (!prev) setShowMenu(false); // close menu if opening profile
      return !prev;
    });
  };

  const toggleMenu = () => {
    setShowMenu((prev) => {
      if (!prev) setShowProfile(false); // close profile if opening menu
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
              <div className="infobox">Timeless Elegance for Every Occasion</div>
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
                      handleProtectedNavigation("/MyWishlists");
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
                <div className="col-auto pe-0 d-lg-block d-md-none d-none">
                  <a
                    className="headericons profiletoggle"
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      // if (profile) {
                      toggleProfile();
                      // } else {
                      //   navigate('/Authentication');
                      // }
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
                                My Profile
                              </Link>
                              <Link className="profilemenubox" to="/MyCoupons" onClick={() => setShowProfile(false)}>
                                <span><img src="/assets/img/profileicon3.png" alt="Coupons" /></span>
                                My Coupons
                              </Link>
                              <Link className="profilemenubox" to="/MyLoyaltyPoints" onClick={() => setShowProfile(false)}>
                                <span><img src="/assets/img/profileicon4.png" alt="Loyalty Points" /></span>
                                My Loyalty Points
                              </Link>
                              <Link className="profilemenubox" to="/SavedAddress" onClick={() => setShowProfile(false)}>
                                <span><img src="/assets/img/profileicon5.png" alt="Address" /></span>
                                Saved Address
                              </Link>
                            </>
                          )
                        }
                        <Link className="profilemenubox" to="/MyOrders" onClick={() => setShowProfile(false)}>
                          <span><img src="/assets/img/profileicon2.png" alt="Orders" /></span>
                          My Orders
                        </Link>

                        <Link className="profilemenubox" to="/Career" onClick={() => setShowProfile(false)}>
                          <span><img src="/assets/img/profileicon6.png" alt="Career" /></span>
                          Career
                        </Link>
                        <Link className="profilemenubox" to="/HelpSupport" onClick={() => setShowProfile(false)}>
                          <span><img src="/assets/img/profileicon7.png" alt="Support" /></span>
                          Help & Support
                        </Link>
                        {
                          !profile && (
                            <Link className="profilemenubox" to="/Authentication" onClick={() => setShowProfile(false)}>
                              <span><img src="/assets/img/profile.png" alt="Login" style={{ width: '23px', height: '23px' }} /></span>
                              Login / Signup
                            </Link>
                          )
                        }
                        {
                          profile && (
                            <a className="profilemenubox" data-bs-toggle="modal" data-bs-target="#logout">
                              <span><img src="/assets/img/profileicon8.png" alt="Logout" /></span>
                              Logout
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
                    if (profile) {
                      toggleMenu();
                    } else {
                      navigate('/Authentication');
                    }
                  }} href="#" style={{ cursor: 'pointer' }}>
                    <img src="/assets/img/barss.png" alt="Menu" />
                  </a>

                  <div className={`mainmenu ${showMenu ? "active" : ""}`}>
                    {/* Desktop Menu */}
                    <div className="container d-lg-block d-md-none d-none">
                      <nav>
                        <div className="nav nav-tabs" id="nav-tab" role="tablist">
                          <button className="nav-link active" id="nav-home-tab" data-bs-toggle="tab" data-bs-target="#nav-home" type="button" role="tab" aria-controls="nav-home" aria-selected="true">Best Sellers</button>
                          <button className="nav-link" id="nav-profile-tab" data-bs-toggle="tab" data-bs-target="#nav-profile" type="button" role="tab" aria-controls="nav-profile" aria-selected="false">All Products</button>
                          <button className="nav-link" id="nav-contact-tab" data-bs-toggle="tab" data-bs-target="#nav-contact" type="button" role="tab" aria-controls="nav-contact" aria-selected="false">All Categories</button>
                        </div>
                      </nav>
                      <div className="tab-content" id="nav-tabContent">
                        {/* Tab panes content would go here */}
                        <div className="tab-pane fade show active" id="nav-home" role="tabpanel" aria-labelledby="nav-home-tab">
                          <div className="row pt-5 pb-4 px-2 justify-content-center">
                            <div className="col-md-12 text-center">
                              <p>Best Sellers content would appear here</p>
                            </div>
                          </div>
                        </div>
                        <div className="tab-pane fade" id="nav-profile" role="tabpanel" aria-labelledby="nav-profile-tab">
                          <div className="row pt-5 pb-4 px-2 justify-content-center">
                            <div className="col-md-12 text-center">
                              <p>All Products content would appear here</p>
                            </div>
                          </div>
                        </div>
                        <div className="tab-pane fade" id="nav-contact" role="tabpanel" aria-labelledby="nav-contact-tab">
                          <div className="row pt-5 pb-4 px-2 justify-content-center">
                            <div className="col-md-12 text-center">
                              <p>All Categories content would appear here</p>
                            </div>
                          </div>
                        </div>
                        <div className="tab-pane fade" id="nav-Instagram" role="tabpanel" aria-labelledby="nav-Instagram-tab">
                          <div className="row pt-5 pb-4 px-2 justify-content-center">
                            <div className="col-md-12 text-center">
                              <p>Instagram Collection content would appear here</p>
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
                          My Profile
                        </Link>
                        <Link to="/MyOrders" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon2.png" alt="Orders" /></span>
                          My Orders
                        </Link>
                        <Link to="/MyCoupons" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon3.png" alt="Coupons" /></span>
                          My Coupons
                        </Link>
                        <Link to="/MyLoyaltyPoints" className="profilemenubox" onClick={() => setShowMenu(false)}>
                          <span><img src="/assets/img/profileicon4.png" alt="Loyalty Points" /></span>
                          My Loyalty Points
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
                    <h2>Logout Confirmation</h2>
                    <p>Are you sure you want to log out? Logging out will end your current session.</p>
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