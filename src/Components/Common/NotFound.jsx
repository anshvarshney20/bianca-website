import React from 'react'
import Header from './HomeComponents/Header'
import Footer from './HomeComponents/Footer'
import { Link } from 'react-router-dom'
import { t } from "i18next";

const NotFound = () => {
  return (
    <>
      <Header/>
      
      <div className="authpages padding">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-4 px-md-5">
              <div className="loginbox">
                <img src="/assets/img/login.png" alt={t("not_found.login_image_alt")} /> 
                <h2>{t("not_found.login_first")}</h2>
                <p>{t("not_found.login_required_message")}</p>
                <Link 
                  to="/Authentication" 
                  className="authbtns1" 
                  onClick={()=>localStorage.setItem('redirect','wishlist')}
                >
                  {t("not_found.login_button")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Footer/>
    </>
  )
}

export default NotFound