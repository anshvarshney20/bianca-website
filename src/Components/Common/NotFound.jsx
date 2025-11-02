import React from 'react'
import Header from './HomeComponents/Header'
import Footer from './HomeComponents/Footer'
import { Link } from 'react-router-dom'
import { t } from "i18next";

const NotFound = () => {
  return (
    <>
<Header/>

<div class="authpages padding">
         <div class="container">
            <div class="row justify-content-center">
               <div class="col-lg-4 px-md-5">
                  <div class="loginbox">
                     <img src="/assets/img/login.png" alt="" /> 
                     <h2>Login First</h2>
                     <p>You must login or register to add items to your Wishlist.</p>
                     <Link to="/Authentication" class="authbtns1" onClick={()=>localStorage.setItem('redirect','wishlist')}>LOGIN</Link>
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
