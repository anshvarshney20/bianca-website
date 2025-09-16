import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import {
  getCart,
  getProfile,
  logoutProfile,
} from "../../app/serviceSlices/commonSlice";
import { callMiddleWare } from "../../httpServices/webHttpServices";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [openFilters, setOpenFilters] = useState({});
  const [loadingPopular, setLoadingPopular] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [popularProducts, setPopularProducts] = useState([]);
const [searchHistory,setSearchHistory] = useState([]);
  const { cart, profile, isUserLoggedIn, wishList } = useSelector((state) => ({
    cart: state?.commonSlice?.cartState,
    profile: state?.commonSlice?.profile,
    isLoading: state?.getCartSlices?.isLoading,
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
    wishList: state?.commonSlice?.wishState?.wishList?.length || 0,
  }));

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
 const toggleSearch = () => {
  setShowSearch(true);
  setShowMenu(false);   // close menu when search is opened
  setShowProfile(false); // close profile when search is opened
};
  const closeSearch = () => {
    setShowSearch(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const toggleFilter = (id) => {
    setOpenFilters((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLogout = () => {
    setShowProfile(false);
    setShowMenu(false);

    dispatch(logoutProfile());
    toast.success("Logout successful");
        document.getElementById("close").click();

  };

  // Debounced search
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchQuery.trim() !== "") {
        searchProduct(searchQuery);
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const searchProduct = async (query) => {
    try {
      setLoading(true);
      const payload = { search: query, page: 1, pageSize: 20 };
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getProducts",
        data: payload,
      });

      if (response?.results?.products) {
        setSearchResults(response.results.products);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchResults([]);
      toast.error("Failed to search products");
    } finally {
      setLoading(false);
    }
  };

  const getPopularProducts = async () => {
    try {
      setLoadingPopular(true);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getbestSellingProducts",
        data: { page: 1, pageSize: 20 }
      });

      setPopularProducts(response?.results?.products || []);
    } catch (error) {
      console.error("Error fetching popular products:", error);
      setPopularProducts([]);
      toast.error("Failed to load popular products");
    } finally {
      setLoadingPopular(false);
    }
  };
const getRecentSearchHistory = async () => {
    try {
      setLoadingPopular(true);
      const response = await callMiddleWare({
        method: "GET",
        endpoint: "products/getSearchHistory",
      });

      setSearchHistory(response?.results?.history || []);
    } catch (error) {
      console.error("Error fetching popular products:", error);
      searchHistory([]);
      toast.error("Failed to load popular products");
    } finally {
      setLoadingPopular(false);
    }
  };
  useEffect(() => {
    getPopularProducts();
    getRecentSearchHistory()
  }, []);

  // Skeleton loader component
  const ProductSkeleton = () => (
    <div className="col-lg-3 col-md-6 mb-3">
      <div className="searchproduct">
        <div className="searchproductimgg skeleton-box" style={{ height: '200px' }}></div>
        <div className="searchproductname skeleton-box" style={{ height: '20px', marginTop: '10px' }}></div>
      </div>
    </div>
  );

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
                    <select className="custom-select">
                      <option>SAR - Saudi Riyal</option>
                      <option>USD - US Dollar</option>
                      <option>AED - UAE Dirham</option>
                      <option>EUR - Euro</option>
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
            <div className="col-md-6 searchcol">
              <div className="searchmain">
                <form onSubmit={(e) => e.preventDefault()}>
                  <div className="headersearchinput">
                    <input
                      type="text"
                      className="form-control"
                      onFocus={toggleSearch}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search for products, brands and more"
                    />
                  </div>
                </form>
                
                <div className={`showsearchbox ${showSearch ? "active" : ""}`}>
                  <div className="container">
                    <div className="searchtop">
                      <input
                        type="text"
                        className="form-control"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="What are you looking for?"
                      />
                      <a onClick={closeSearch} style={{cursor: 'pointer'}}>Cancel</a>
                    </div>
                    <div className="row py-4">
                      <div className="col-md-4 mb-md-0 mb-4">
                    
                        <div className="searchcategory">
                          <h2>Your Recent Searches</h2>
                          
                          <ul>
{
  searchHistory?.slice(0,9).map((item) => ( 
                                <li><a href="#">{item?.search}</a></li>
  ))}

                          </ul>
                          
                        </div>
                        
                      </div>
                      <div className="col-md-8">
                        <div className="row">
                          <div className="col-md-12 mb-3 d-flex align-items-center justify-content-between">
                            <div className="searchhead">
                              {searchQuery ? "Search Results" : "Popular Products"}
                            </div>
                            <a className="viewall" href="#">View All</a>
                          </div>
                          <div className="col-md-12">
                            <div className="row">
                              {/* Show skeleton loading when loading */}
                              {(loadingPopular && !searchQuery) || (loading && searchQuery) ? (
                                <>
                                  {[...Array(4)].map((_, index) => (
                                    <ProductSkeleton key={index} />
                                  ))}
                                </>
                              ) : (
                                <>
                                  {/* Show search results when searching, otherwise show popular products */}
                                  {(searchQuery ? searchResults : popularProducts).map((item) => (
                                    <div
                                      key={item._id}
                                      className="col-lg-3 col-md-6 mb-3"
                                    >
                                      <Link
                                        className="searchproduct"
                                        to={`/product/${item._id}`}
                                        onClick={closeSearch}
                                      >
                                        <div className="searchproductimgg">
                                          <img
                                            src={item?.images?.[0]?.url || "/assets/img/noimage.png"}
                                            alt={item.name_en}
                                            onError={(e) => {
                                              e.target.src = "/assets/img/noimage.png";
                                            }}
                                          />
                                        </div>
                                        <div className="searchproductname">
                                          {item?.name_en}
                                        </div>
                                      </Link>
                                    </div>
                                  ))}
                                  
                                  {/* Show empty state if no results */}
                                  {(searchQuery ? searchResults : popularProducts).length === 0 && (
                                    <div className="col-md-12 text-center">
                                      <p>No products found</p>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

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
                      if (profile) {
                        toggleProfile();
                      } else {
                        navigate('/Authentication');
                      }
                    }}
                  >
                    <img src="/assets/img/profile.png" alt="Profile" />
                  </a>

                  <div className={`profilemenuss ${showProfile ? "active" : ""}`}>
                    <div className="container px-3">
                      <div className="profilemenuinner">
                        <Link to="/MyProfile" className="profilemenubox" onClick={() => setShowProfile(false)}>
                          <span><img src="/assets/img/profileicon1.png" alt="Profile" /></span>
                          My Profile
                        </Link>
                        <Link className="profilemenubox" to="/MyOrders" onClick={() => setShowProfile(false)}>
                          <span><img src="/assets/img/profileicon2.png" alt="Orders" /></span>
                          My Orders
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
                        <Link className="profilemenubox" to="/Career" onClick={() => setShowProfile(false)}>
                          <span><img src="/assets/img/profileicon6.png" alt="Career" /></span>
                          Career
                        </Link>
                        <Link className="profilemenubox" to="/HelpSupport" onClick={() => setShowProfile(false)}>
                          <span><img src="/assets/img/profileicon7.png" alt="Support" /></span>
                          Help & Support
                        </Link>
                        <a className="profilemenubox" data-bs-toggle="modal" data-bs-target="#logout">
                          <span><img src="/assets/img/profileicon8.png" alt="Logout" /></span>
                          Logout
                        </a>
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
                  }} href="#" style={{cursor: 'pointer'}}>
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
                          <button className="nav-link" id="nav-Instagram-tab" data-bs-toggle="tab" data-bs-target="#nav-Instagram" type="button" role="tab" aria-controls="nav-Instagram" aria-selected="false">Instagram Collection</button>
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
                      <a className="authbtns2 mt-md-0 mt-2" onClick={handleLogout} style={{cursor: 'pointer'}}>LOGOUT</a>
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