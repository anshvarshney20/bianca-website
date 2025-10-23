import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { logoutProfile } from "../../app/serviceSlices/commonSlice";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { persistor } from "../../app/store";
import { t } from "i18next";

const ProfileSidebar = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const handleLogout = () => {
    dispatch(logoutProfile());
    persistor.purge();
    localStorage.clear();
    sessionStorage.clear();
    toast.success("Logout successful");
    navigate("/Authentication");
  };
 const { isUserLoggedIn } = useSelector((state) => ({

    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
  }));
  return (
    <>
      <div className="col-auto profileleftcol">
        <div className="mainsidebar">
          {
            isUserLoggedIn && (
            <>
              <NavLink to="/MyProfile">
            <span>
              <img src="/assets/img/sidebaricon1.png" alt="profile" />
            </span>
            My Profile
          </NavLink>
     

          <NavLink to="/MyCoupons">
            <span>
              <img src="/assets/img/sidebaricon3.png" alt="coupons" />
            </span>
            My Coupons
          </NavLink>

          <NavLink to="/MyLoyaltyPoints">
            <span>
              <img src="/assets/img/sidebaricon4.png" alt="loyalty" />
            </span>
            My Loyalty Points
          </NavLink>

          <NavLink to="/SavedAddress">
            <span>
              <img src="/assets/img/sidebaricon5.png" alt="address" />
            </span>
            My Saved Address
          </NavLink>

          <NavLink to="/Career">
            <span>
              <img src="/assets/img/sidebaricon6.png" alt="career" />
            </span>
            Career
          </NavLink>

          <NavLink to="/Settings">
            <span>
              <img src="/assets/img/sidebaricon7.png" alt="settings" />
            </span>
            Settings
          </NavLink>
          </>
            )
          }
     
<NavLink to="/MyOrders">
            <span>
              <img src="/assets/img/sidebaricon2.png" alt="orders" />
            </span>
            My Orders
          </NavLink>
          <NavLink to="/Content/AboutUs">
            <span>
              <img src="/assets/img/sidebaricon8.png" alt="about" />
            </span>
            About Us
          </NavLink>

          <NavLink to="/Content/TermsAndConditions">
            <span>
              <img src="/assets/img/sidebaricon9.png" alt="terms" />
            </span>
            Terms & Conditions
          </NavLink>

          <NavLink to="/Content/PrivacyPolicy">
            <span>
              <img src="/assets/img/sidebaricon10.png" alt="privacy" />
            </span>
            Privacy Policy
          </NavLink>

          <NavLink to="/HelpSupport">
            <span>
              <img src="/assets/img/sidebaricon11.png" alt="help" />
            </span>
            Help & Support
          </NavLink>
 {
            isUserLoggedIn && (
          <a href="javascript:;" data-bs-toggle="modal" data-bs-target="#logout">
            <span>
              <img src="/assets/img/sidebaricon12.png" alt="logout" />
            </span>
            Logout
          </a>
            )}
        </div>
      </div>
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
    </>
  );
};

export default ProfileSidebar;
