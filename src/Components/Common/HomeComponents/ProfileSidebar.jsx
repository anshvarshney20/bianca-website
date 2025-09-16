import React from "react";
import { NavLink } from "react-router-dom";

const ProfileSidebar = () => {
  return (
    <div className="col-auto profileleftcol">
      <div className="mainsidebar">
        <NavLink to="/MyProfile">
          <span>
            <img src="/assets/img/sidebaricon1.png" alt="profile" />
          </span>
          My Profile
        </NavLink>

        <NavLink to="/MyOrders">
          <span>
            <img src="/assets/img/sidebaricon2.png" alt="orders" />
          </span>
          My Orders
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

        <a href="javascript:;" data-bs-toggle="modal" data-bs-target="#Logout">
          <span>
            <img src="/assets/img/sidebaricon12.png" alt="logout" />
          </span>
          Logout
        </a>
      </div>
    </div>
  );
};

export default ProfileSidebar;
