import React from 'react'
import Header from '../../Common/HomeComponents/Header'
import ProfileSidebar from '../../Common/HomeComponents/ProfileSidebar'
import Footer from '../../Common/HomeComponents/Footer'

const MyCoupons = () => {
  return (
<>
  <Header />
            <div className="myprofilepage py-lg-5 py-md-4 py-4">
                <div className="container">
                    <div className="row">
                        <ProfileSidebar />
               <div className="col-auto profilerightcol">
  <div className="profilerightpart">
    <div className="row mb-md-4 mb-2 align-items-center">
      <div className="col">
        <div className="profileheadings">
          <h2>My Coupons</h2> 
        </div>
      </div>
      <div className="col-md-auto mt-md-0 mt-2 proflebtns">
        <div className="row">
          <div className="col-md-auto">
            <form className="profileheadsearch" action="#">
              <input type="search" className="form-control" placeholder="Search for products, brands and more" />
            </form>
          </div>
          <div className="col-md-auto mt-md-0 mt-2">
            <div className="dropdown filterdropdown">
              <button className type="button" id="dropdownMenuButton1" data-bs-toggle="dropdown" aria-expanded="false">
                <img src="assets/img/filtyer.png" alt /> Filter
              </button>
              <ul className="dropdown-menu" aria-labelledby="dropdownMenuButton1">
                <li><a className="dropdown-item" href="#">Action</a></li>
                <li><a className="dropdown-item" href="#">Another action</a></li>
                <li><a className="dropdown-item" href="#">Something else here</a></li>
              </ul>
            </div>
          </div>
        </div> 
      </div>
    </div>
    <div className="row">
      {/* Buy 1 Get 1 Free */}
      <div className="col-md-6 mb-4 d-flex align-items-stretch">
        <div className="mycouponmain">
          <div className="row border-bottom mb-2 pb-3 align-items-center mx-0">
            <div className="col-auto ps-0">
              <div className="Couponsicon">
                <img src="assets/img/profileicon3.png" alt />
              </div>
            </div>
            <div className="col ps-0">
              <div className="coupontitle">Buy 1 Get 1 Free!</div>
            </div>
            <div className="col-md-auto mt-md-0 mt-3 pe-md-0">
              <a className="couponcopybtn" href="javascript:;">Copy</a>
            </div>
          </div>
          <div className="Couponsdetails">Shop now and save big on your Wishlist products. Limited time offer!</div>
        </div>
      </div>
      {/* 20% Off First Order */}
      <div className="col-md-6 mb-4 d-flex align-items-stretch">
        <div className="mycouponmain">
          <div className="row border-bottom mb-2 pb-3 align-items-center mx-0">
            <div className="col-auto ps-0">
              <div className="Couponsicon">
                <img src="assets/img/profileicon3.png" alt />
              </div>
            </div>
            <div className="col ps-0">
              <div className="coupontitle">20% Off Your First Order!</div>
            </div>
            <div className="col-md-auto mt-md-0 mt-3 pe-md-0">
              <a className="couponcopybtn" href="javascript:;">Copy</a>
            </div>
          </div>
          <div className="Couponsdetails">Sign up today and receive a discount on your first purchase. Don’t miss out!</div>
        </div>
      </div>
      {/* Exclusive Members Only */}
      <div className="col-md-6 mb-4 d-flex align-items-stretch">
        <div className="mycouponmain">
          <div className="row border-bottom mb-2 pb-3 align-items-center mx-0">
            <div className="col-auto ps-0">
              <div className="Couponsicon">
                <img src="assets/img/profileicon3.png" alt />
              </div>
            </div>
            <div className="col ps-0">
              <div className="coupontitle">Exclusive Members Only Sale!</div>
            </div>
            <div className="col-md-auto mt-md-0 mt-3 pe-md-0">
              <a className="couponcopybtn" href="javascript:;">Copy</a>
            </div>
          </div>
          <div className="Couponsdetails">Become a member and get access to exclusive discounts and promotions.</div>
        </div>
      </div>
      {/* Refer & Get $10 Off */}
      <div className="col-md-6 mb-4 d-flex align-items-stretch">
        <div className="mycouponmain">
          <div className="row border-bottom mb-2 pb-3 align-items-center mx-0">
            <div className="col-auto ps-0">
              <div className="Couponsicon">
                <img src="assets/img/profileicon3.png" alt />
              </div>
            </div>
            <div className="col ps-0">
              <div className="coupontitle">Refer a Friend and Get $10 Off!</div>
            </div>
            <div className="col-md-auto mt-md-0 mt-3 pe-md-0">
              <a className="couponcopybtn" href="javascript:;">Copy</a>
            </div>
          </div>
          <div className="Couponsdetails">Invite your friends and enjoy rewards for both you and them!</div>
        </div>
      </div>
      {/* Free Shipping */}
      <div className="col-md-6 mb-4 d-flex align-items-stretch">
        <div className="mycouponmain">
          <div className="row border-bottom mb-2 pb-3 align-items-center mx-0">
            <div className="col-auto ps-0">
              <div className="Couponsicon">
                <img src="assets/img/profileicon3.png" alt />
              </div>
            </div>
            <div className="col ps-0">
              <div className="coupontitle">Free Shipping on Orders Over $50!</div>
            </div>
            <div className="col-md-auto mt-md-0 mt-3 pe-md-0">
              <a className="couponcopybtn" href="javascript:;">Copy</a>
            </div>
          </div>
          <div className="Couponsdetails">Enjoy free shipping on all orders over $50. Perfect time to stock up!</div>
        </div>
      </div>
      {/* Flash Sale */}
      <div className="col-md-6 mb-4 d-flex align-items-stretch">
        <div className="mycouponmain">
          <div className="row border-bottom mb-2 pb-3 align-items-center mx-0">
            <div className="col-auto ps-0">
              <div className="Couponsicon">
                <img src="assets/img/profileicon3.png" alt />
              </div>
            </div>
            <div className="col ps-0">
              <div className="coupontitle">Flash Sale: 50% Off</div>
            </div>
            <div className="col-md-auto mt-md-0 mt-3 pe-md-0">
              <a className="couponcopybtn" href="javascript:;">Copy</a>
            </div>
          </div>
          <div className="Couponsdetails">Hurry, our flash sale is on! Get 50% off on select items for a limited time.</div>
        </div>
      </div>
      {/* New Arrivals */}
      <div className="col-md-6 mb-4 d-flex align-items-stretch">
        <div className="mycouponmain">
          <div className="row border-bottom mb-2 pb-3 align-items-center mx-0">
            <div className="col-auto ps-0">
              <div className="Couponsicon">
                <img src="assets/img/profileicon3.png" alt />
              </div>
            </div>
            <div className="col ps-0">
              <div className="coupontitle">New Arrivals: Check Out W</div>
            </div>
            <div className="col-md-auto mt-md-0 mt-3 pe-md-0">
              <a className="couponcopybtn" href="javascript:;">Copy</a>
            </div>
          </div>
          <div className="Couponsdetails">Explore our latest arrivals and find your new favorites before they’re gone!</div>
        </div>
      </div>
      {/* Seasonal Clearance */}
      <div className="col-md-6 mb-4 d-flex align-items-stretch">
        <div className="mycouponmain">
          <div className="row border-bottom mb-2 pb-3 align-items-center mx-0">
            <div className="col-auto ps-0">
              <div className="Couponsicon">
                <img src="assets/img/profileicon3.png" alt />
              </div>
            </div>
            <div className="col ps-0">
              <div className="coupontitle">Seasonal Clearance: Up to 70% Off!</div>
            </div>
            <div className="col-md-auto mt-md-0 mt-3 pe-md-0">
              <a className="couponcopybtn" href="javascript:;">Copy</a>
            </div>
          </div>
          <div className="Couponsdetails">Don’t miss our seasonal clearance sale with massive discounts on last season’s stock.</div>
        </div>
      </div>
      {/* Loyalty Rewards */}
      <div className="col-md-6 mb-4 d-flex align-items-stretch">
        <div className="mycouponmain">
          <div className="row border-bottom mb-2 pb-3 align-items-center mx-0">
            <div className="col-auto ps-0">
              <div className="Couponsicon">
                <img src="assets/img/profileicon3.png" alt />
              </div>
            </div>
            <div className="col ps-0">
              <div className="coupontitle">Loyalty Rewards: Earn Points</div>
            </div>
            <div className="col-md-auto mt-md-0 mt-3 pe-md-0">
              <a className="couponcopybtn" href="javascript:;">Copy</a>
            </div>
          </div>
          <div className="Couponsdetails">Sign up for our loyalty program and earn points for every dollar spent, redeemable for discounts!</div>
        </div>
      </div>
    </div>
  </div>  
</div>


                    </div>
                </div>
            </div>
            <Footer />
</>
  )
}

export default MyCoupons
