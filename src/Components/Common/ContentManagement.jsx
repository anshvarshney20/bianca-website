import React from 'react'
import Header from './HomeComponents/Header'
import Footer from './HomeComponents/Footer'
import ProfileSidebar from './HomeComponents/ProfileSidebar'
import { useSelector } from 'react-redux'

const ContentManagement = () => {
    const { cart, profile, isUserLoggedIn } = useSelector((state) => ({
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
  }));
  return (
   <>
   <Header/>
  <div className="myprofilepage py-lg-5 py-md-4 py-4">
  <div className="container">
    <div className="row">
      {isUserLoggedIn ? <ProfileSidebar/> : ''}
      
      <div className={isUserLoggedIn ? "col-auto profilerightcol" : "col-auto profilerightcol w-100"}>
        <div className="profilerightpart">
          <div className="row conatentpages"> 
            <div className="col-md-12">
              <h1>Privacy Policy</h1>
              <p>Welcome to Bianca Nera (“Bianca Nera”, “we”, “our”, “us”)!</p>
              <p>These Terms of Service (“Terms”, “Terms of Service”) govern your use of our website located at www.bianca-nera.com (together or individually “Service”) operated by Bianca Nera Group. Our Privacy Policy governs your use of our service and explains how we collect, safeguard and disclose information that results from your use of our web pages.</p>
              <p>Your agreement with us includes these Terms and our Privacy Policy (“Agreements”). You acknowledge that you have read and understood Agreements, and agree to be bound of them.</p>
              <p>If you do not agree, then you may not use the service, but please let us know by emailing at <a href="mailto:info@bianca-nera.com">info@bianca-nera.com</a> so we can try to find a solution. These terms apply to all visitors, users and others who wish to access or use our website.</p>
              <h2>Intellectual Property Rights</h2>
              <p>All items of content on the website such as source code, databases, functionality, software, design, audio, videos, text, sounds, music, photographs, graphics, trademarks, service marks and logos are the intellectual property of Bianca Nera Group.</p>
              <p>Therefore, no part of the site and no content or marks may be copied, reproduced, aggregated, republished, uploaded, posted, publicly displayed, encoded, translated, transmitted, distributed, sold, licensed, or otherwise exploited for any commercial purpose whatsoever, without our express prior written permission.</p>
              <h2>User Registration</h2>
              <p>To log in or register with our site, you may be required to enter your username and password and other information. Please ensure that the information you provide (including your social media accounts) remain safe and confidential at your own responsibility.</p>
              <p>We reserve the right to remove, reclaim any account or username that is deemed to be inappropriate.</p>
              <p>By using our service, you agree to subscribe to newsletters, marketing or promotional materials and other information we may send. However, you may opt out of receiving any, or all of these communications from us by following the unsubscribe link or by emailing us at <a href="mailto:info@bianca-nera.com">info@bianca-nera.com</a>.</p>
              <h2>Products</h2>
              <p>All product details displayed on this site such as colors, features and other specifications are listed as much accurate as possible. However, actual colors and product details shown on your electronic display while exhibiting the stock may slightly differ.</p>
              <p>Bianca Nera reserves the right to discontinue products at any time or update their prices at any time for any reason. Plus, all products in our ecommerce website are subject to availability in stock.</p>
            </div>  
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

   <Footer/>
   </>
  )
}

export default ContentManagement
