import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import toast, { Toaster } from "react-hot-toast";
import { useDispatch, useSelector } from 'react-redux';
import {
  getCart,
  getProfile,
  logoutProfile,
} from "../../app/serviceSlices/commonSlice";

const Header = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [showSearch, setShowSearch] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [openFilters, setOpenFilters] = useState({}); // track multiple filter toggles
  const { cart, profile, isUserLoggedIn, wishList } = useSelector((state) => ({
    cart: state?.commonSlice?.cartState,
    profile: state?.commonSlice?.profile,
    isLoading: state?.getCartSlices?.isLoading,
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
    wishList: state?.commonSlice?.wishState?.wishList?.length
  }));
  // Toggle functions
  console.log(wishList)

  const toggleProfile = () => setShowProfile(!showProfile);
  const toggleMenu = () => setShowMenu(!showMenu);
  const toggleSearch = () => setShowSearch(true);
  const closeSearch = () => setShowSearch(false);

  const toggleFilter = (id) => {
    setOpenFilters((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  const handleLogout = () => {
    document.getElementById("close").click()
    // Close the modal (Bootstrap takes care of it via data-bs-dismiss)
    setShowProfile(false); // directly close the profile menu
    setShowMenu(false)
    dispatch(logoutProfile());
    toast.success("Logout successful");
  };


  return (
    <>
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
      <header className="headermain">
        <div className="container">
          <div className="row justify-content-between align-items-center">
            <div className="col-auto">
              <Link to="/" className="logohead">
                <img src="/assets/img/logo.png" alt />
              </Link>
            </div>
            <div className="col-md-6 searchcol">
              <div className="searchmain">
                <form action="#">
                  <div className="headersearchinput">
                    <input type="text" className="form-control" onFocus={toggleSearch} name id placeholder="Search for products, brands and more" />
                  </div>
                </form>
                <div className={`showsearchbox ${showSearch ? "active" : ""}`}>
                  <div className="container">
                    <div className="searchtop">
                      <input type="text" className="form-control" name id placeholder="what are you looking for?" /> <a onClick={closeSearch}>Cancel</a>
                    </div>
                    <div className="row py-4">
                      <div className="col-md-4 mb-md-0 mb-4">
                        <div className="searchcategory mb-4">
                          <h2>Trending Now</h2>
                          <ul>
                            <li><a href="#">Evening Gown</a></li>
                            <li><a href="#">Ready to Wear</a></li>
                            <li><a href="#">Dress</a></li>
                            <li><a href="#">Accessories</a></li>
                          </ul>
                        </div>
                        <div className="searchcategory">
                          <h2>Your Recent Searches</h2>
                          <ul>
                            <li><a href="#">Dress</a></li>
                            <li><a href="#">Bridal Dress</a></li>
                          </ul>
                        </div>
                      </div>
                      <div className="col-md-8">
                        <div className="row">
                          <div className="col-md-12 mb-3 d-flex align-items-center justify-content-between">
                            <div className="searchhead">Popular Products </div>
                            <a className="viewall" href="#">View All</a>
                          </div>
                          <div className="col-md-12">
                            <div className="row">
                              <div className="col-lg-3 col-md-6 mb-lg-0 mb-md-3 mb-3">
                                <a className="searchproduct" href="javascript:;">
                                  <div className="searchproductimgg">
                                    <img src="/assets/img/searchproduct1.png" alt />
                                  </div>
                                  <div className="searchproductname">PRET CR 8084</div>
                                </a>
                              </div>
                              <div className="col-lg-3 col-md-6 mb-lg-0 mb-md-3 mb-3">
                                <a className="searchproduct" href="javascript:;">
                                  <div className="searchproductimgg">
                                    <img src="/assets/img/searchproduct2.png" alt />
                                  </div>
                                  <div className="searchproductname">PRET CR 8084</div>
                                </a>
                              </div>
                              <div className="col-lg-3 col-md-6 mb-lg-0 mb-md-3 mb-3">
                                <a className="searchproduct" href="javascript:;">
                                  <div className="searchproductimgg">
                                    <img src="/assets/img/searchproduct3.png" alt />
                                  </div>
                                  <div className="searchproductname">PRET CR 8084</div>
                                </a>
                              </div>
                              <div className="col-lg-3 col-md-6 mb-lg-0 mb-md-3 mb-3">
                                <a className="searchproduct" href="javascript:;">
                                  <div className="searchproductimgg">
                                    <img src="/assets/img/searchproduct4.png" alt />
                                  </div>
                                  <div className="searchproductname">PRET CR 8084</div>
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-auto">
              <div className="row">
                <div className="col-auto pe-0">
                  <a
                    className="headericons"
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (profile) {
                        navigate("/MyWishlists");
                      } else {
                        navigate('*');
                      }
                    }}
                  >
                    <span>{wishList || 0}</span>
                    <img src="/assets/img/fav.png" alt="" />
                  </a>
                </div>

                <div className="col-auto pe-0">
                  <a
                    className="headericons"
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (profile) {
                        navigate("/Cart");
                      } else {
                        navigate("*");
                      }
                    }}
                  >
                    <span>                      {cart?.carts?.products?.length || 0}</span>
                    <img src="/assets/img/cart.png" alt="" />
                  </a>
                </div>

                <div className="col-auto pe-0 d-lg-block d-md-none d-none">
                  <a
                    className="headericons profiletoggle"
                    href="#"
                    onClick={(e) => {
                      e.preventDefault(); // stops page jump
                      if (profile) {
                        toggleProfile();
                      } else {
                        navigate('/Authentication');
                      }
                    }}
                  >
                    <img src="/assets/img/profile.png" alt="" />
                  </a>

                  <div className={`profilemenuss ${showProfile ? "active" : ""}`}>
                    <div className="container px-3">
                      <div className="profilemenuinner">
                        <Link to="/MyProfile" className="profilemenubox">
                          <span><img src="/assets/img/profileicon1.png" alt /></span>
                          My Profile
                        </Link>
                        <a className="profilemenubox" href="my-orders.html">
                          <span><img src="/assets/img/profileicon2.png" alt /></span>
                          My Order
                        </a>
                        <a className="profilemenubox" href="my-coupons.html">
                          <span><img src="/assets/img/profileicon3.png" alt /></span>
                          My Coupons
                        </a>
                        <a className="profilemenubox" href="my-loyalty-points.html">
                          <span><img src="/assets/img/profileicon4.png" alt /></span>
                          My Loyalty Points
                        </a>
                        <a className="profilemenubox" href="saved-address.html">
                          <span><img src="/assets/img/profileicon5.png" alt /></span>
                          Saved Adress
                        </a>
                        <a className="profilemenubox" href="career.html">
                          <span><img src="/assets/img/profileicon6.png" alt /></span>
                          Carrer
                        </a>
                        <a className="profilemenubox" href="help-support.html">
                          <span><img src="/assets/img/profileicon7.png" alt /></span>
                          Help &amp; Support
                        </a>
                        <a className="profilemenubox" data-bs-toggle="modal" data-bs-target="#logout">
                          <span><img src="/assets/img/profileicon8.png" alt /></span>
                          Logout
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-auto">
                  <a className="headericons barsbtn" onClick={(e) => {
                      e.preventDefault();
                      if (profile) {
                        toggleMenu()
                      } else {
                        navigate("*");
                      }
                    }} href="#">
                    <img src="/assets/img/barss.png" alt />
                  </a>

                  <div className={`mainmenu ${showMenu ? "active" : ""}`}>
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
                        <div className="tab-pane fade show active" id="nav-home" role="tabpanel" aria-labelledby="nav-home-tab">
                          <div className="row pt-5 pb-4 px-2 justify-content-center">
                            <div className="col-md-12">
                              <div className="row menuproductflex justify-content-center">
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/searchproduct1.png" alt />
                                    </div>
                                    <div className="searchproductname">PRET CR 8084</div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/searchproduct2.png" alt />
                                    </div>
                                    <div className="searchproductname">PRET CR 8084</div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/searchproduct3.png" alt />
                                    </div>
                                    <div className="searchproductname">PRET CR 8084</div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/searchproduct4.png" alt />
                                    </div>
                                    <div className="searchproductname">PRET CR 8084</div>
                                  </a>
                                </div>
                              </div>
                            </div>
                            <div className="col-md-12 text-center">
                              <a className="viewall" href="best-sellers.html">View All</a>
                            </div>
                          </div>
                        </div>
                        <div className="tab-pane fade" id="nav-profile" role="tabpanel" aria-labelledby="nav-profile-tab">
                          <div className="row pt-5 pb-4 px-2 justify-content-center">
                            <div className="col-md-12">
                              <div className="row menuproductflex justify-content-center">
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/searchproduct1.png" alt />
                                    </div>
                                    <div className="searchproductname">PRET CR 8084</div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/searchproduct2.png" alt />
                                    </div>
                                    <div className="searchproductname">PRET CR 8084</div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/searchproduct3.png" alt />
                                    </div>
                                    <div className="searchproductname">PRET CR 8084</div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/searchproduct4.png" alt />
                                    </div>
                                    <div className="searchproductname">PRET CR 8084</div>
                                  </a>
                                </div>
                              </div>
                            </div>
                            <div className="col-md-12 text-center">
                              <a className="viewall" href="all-products.html">View All</a>
                            </div>
                          </div>
                        </div>
                        <div className="tab-pane fade" id="nav-contact" role="tabpanel" aria-labelledby="nav-contact-tab">
                          <div className="row pt-5 pb-4 px-2 justify-content-center">
                            <div className="col-md-12">
                              <div className="row menuproductflex justify-content-center">
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/category1.png" alt />
                                    </div>
                                    <div className="searchproductname">Evening </div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/category2.png" alt />
                                    </div>
                                    <div className="searchproductname">Ready to Wear</div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/category3.png" alt />
                                    </div>
                                    <div className="searchproductname">Shoes</div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/category4.png" alt />
                                    </div>
                                    <div className="searchproductname">Bags</div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/category5.png" alt />
                                    </div>
                                    <div className="searchproductname">Causal</div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/category2.png" alt />
                                    </div>
                                    <div className="searchproductname">Accessories</div>
                                  </a>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="tab-pane fade" id="nav-Instagram" role="tabpanel" aria-labelledby="nav-Instagram-tab">
                          <div className="row pt-5 pb-4 px-2 justify-content-center">
                            <div className="col-md-12">
                              <div className="row menuproductflex justify-content-center">
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/searchproduct1.png" alt />
                                    </div>
                                    <div className="searchproductname">PRET CR 8084</div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/searchproduct2.png" alt />
                                    </div>
                                    <div className="searchproductname">PRET CR 8084</div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/searchproduct3.png" alt />
                                    </div>
                                    <div className="searchproductname">PRET CR 8084</div>
                                  </a>
                                </div>
                                <div className="col-md-3 mb-4">
                                  <a className="searchproduct" href="javascript:;">
                                    <div className="searchproductimgg">
                                      <img src="/assets/img/searchproduct4.png" alt />
                                    </div>
                                    <div className="searchproductname">PRET CR 8084</div>
                                  </a>
                                </div>
                              </div>
                            </div>
                            <div className="col-md-12 text-center">
                              <a className="viewall" href="#">View All</a>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="container px-3 d-lg-none d-md-block d-block">
                      <div className="profilemenuinner">
                        <Link to="/MyProfile" className="profilemenubox">
                          <span><img src="/assets/img/profileicon1.png" alt="" /></span>
                          My Profile
                        </Link>
                        <Link to="/MyOrders" className="profilemenubox">
                          <span><img src="/assets/img/profileicon2.png" alt="" /></span>
                          My Orders
                        </Link>
                        <Link to="/MyCoupons" className="profilemenubox">
                          <span><img src="/assets/img/profileicon3.png" alt="" /></span>
                          My Coupons
                        </Link>
                        <Link to="/MyLoyaltyPoints" className="profilemenubox">
                          <span><img src="/assets/img/profileicon4.png" alt="" /></span>
                          My Loyalty Points
                        </Link>
                        <Link to="/SavedAddress" className="profilemenubox">
                          <span><img src="/assets/img/profileicon5.png" alt="" /></span>
                          Saved Address
                        </Link>
                        <Link to="/Career" className="profilemenubox">
                          <span><img src="/assets/img/profileicon6.png" alt="" /></span>
                          Career
                        </Link>
                        <Link to="/HelpSupport" className="profilemenubox">
                          <span><img src="/assets/img/profileicon7.png" alt="" /></span>
                          Help &amp; Support
                        </Link>
                        <a
                          className="profilemenubox"
                          href="javascript:;"
                          data-bs-toggle="modal"
                          data-bs-target="#logout"
                        >
                          <span><img src="/assets/img/profileicon8.png" alt="" /></span>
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

      <div className="modal fade commanmodal" id="logout" tabIndex={-1} aria-labelledby="exampleModalLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body position-relative">
              <div className="row">
                <div className="col-md-12">
                  <div className="commanmodaltop">
                    <img src="assets/img/logout.png" alt />
                    <h2>Logout Confirmation</h2>
                    <p>Are you sure you want to log out? Logging out will end your current session.</p>
                  </div>
                </div>
                <div className="col-md-12 mt-4">
                  <div className="row">
                    <div className="col-md-6 mb-md-0 mb-2">
                      <a className="authbtns1" data-bs-dismiss="modal" href="javaript:;" id='close'>NOT NOW</a>
                    </div>
                    <div className="col-md-6">
                      <a className="authbtns2 mt-md-0 mt-2" onClick={handleLogout}>LOGOUT</a>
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
  )
}

export default Header
