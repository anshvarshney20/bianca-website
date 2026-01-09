import { t } from 'i18next'
import React from 'react'
import { Link } from 'react-router-dom'

const Footer = () => {
  return (
<>
 <div className="footermain">
    <div className="container">
      <div className="row">
        <div className="col-lg-3 col-md-12">
          <div className="footerabout">
            <h2>{t('Subscribe Our News letter')}</h2>
            <p>{t('Stay up to date with Bianca Nera’s latest collection.')}</p>
            <div className="emailbox position-relative mb-3">
              <input type="text" placeholder="Enter Email" className="form-control" />
              <button className="btnsubmit"><img src="/assets/img/footerarrow.png" alt /></button>
            </div>
            <div className="socialicons d-flex align-items-center">
              <a className="footericons me-3" href="javascript:;">
                <img src="/assets/img/instagram.png" alt />
              </a>
              <a className="footericons me-3" href="javascript:;">
                <img src="/assets/img/twitter.png" alt />
              </a>
              <a className="footericons me-3" href="javascript:;">
                <img src="/assets/img/facebook.png" alt />
              </a>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-4 mb-lg-0 mt-md-4 mt-4 d-lg-flex justify-content-center">
          <div className="footerbox">
            <h2>{t('Information')}</h2>
            <ul>
              <li>
                <Link to={`/Content/${"AboutUs"}`}>{t('About Us')}</Link>
              </li>
              <li>
                <Link to={`/Content/${"TermsAndConditions"}`}>{t('Terms & Conditions')}</Link>
              </li>
              <li>
                <Link  to={`/Content/${"PrivacyPolicy"}`}>{t('Privacy Policy')}</Link>
              </li>
              <li>
                <Link to="/Career">{t('Career')}</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="col-lg-3 col-md-4 mb-lg-0 mt-md-4 mt-4 d-lg-flex justify-content-center">
          <div className="footerbox">
            <h2>{t('Customer Service')}</h2>
            <ul>
              <li>
                <a href="#">{t('Shipping & Delivery')}</a>
              </li>
              <li>
                <a href="#">{t('Exchange & Returns')}</a>
              </li>
              <li>
                <a href="#">{t('Payment Methods')}</a>
              </li> 
            </ul>
          </div>
        </div>
        <div className="col-lg-3 col-md-4 mb-lg-0 mt-md-4 mt-4 d-lg-flex justify-content-center">
          <div className="footerbox">
            <h2>{t('Contact information')}</h2>
            <div className="row align-items-center mb-3">
              <div className="col-md-auto mb-md-0 mb-2">
                <a className="footericons" href="javascript:;">
                  <img src="/assets/img/call.png" alt />
                </a>
              </div>
              <div className="col ps-md-0" dir='ltr'>
                <a className="infofooter" href>{t('Call')} : +965 9800 6633</a>
              </div>
            </div>
            <div className="row align-items-center mb-md-3">
              <div className="col-md-auto mb-md-0 mb-2">
                <a className="footericons" href="javascript:;">
                  <img src="/assets/img/mail.png" alt />
                </a>
              </div>
              <div className="col ps-md-0">
                <a className="infofooter" href>Info@bianca-nera.com</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div className="copyright">
    <div className="container">
      <p>{t('All Rights Reserved - Copyright 2024 TM Fashion Group Company for General Trading')}</p>
    </div>
  </div>
</>
  )
}

export default Footer
