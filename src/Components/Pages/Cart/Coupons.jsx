import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setScreenState } from "../../app/serviceSlices/commonSlice";
import { callMiddleWare } from "../../httpServices/webHttpServices";

const Coupons = ({ selectedAddress, makeDefaultAddress,setCoupleApplicable }) => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appliedCoupon, setAppliedCoupon] = useState(null); // track which coupon is applied
  const dispatch = useDispatch();
  const { cartState, screenState } = useSelector((state) => ({
    cartState: state?.commonSlice?.cartState,
    screenState: state?.commonSlice?.screenState || "Cart",
  }));

  const subtotal = cartState?.carts?.price;
  const discounts = cartState?.carts?.discountPrice;
  const tax = cartState?.carts?.taxPrice;
  const grandTotal = subtotal - discounts + tax;

  const formatPrice = (n) => (Number(n) ? Number(n).toFixed(2) : "0.00");

  const getAllCoupons = async () => {
    try {
      setLoading(true);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "/products/getCoupons",
        data: { page: 1, pageSize: 100 },
      });
      setCoupons(response?.results?.coupons || []);
    } catch (error) {
      console.log(error?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyCoupon = (couponId) => {
    setAppliedCoupon(couponId);
    // 🔹 here you can also dispatch redux action to apply coupon in backend
  };
const handleToggleCoupon = (couponId) => {
  if (appliedCoupon === couponId) {
    // Unapply if already applied
    setAppliedCoupon(null);
    setCoupleApplicable(null); // notify parent
  } else {
    // Apply this coupon
    setAppliedCoupon(couponId);
    setCoupleApplicable(couponId); // notify parent
  }
};

  useEffect(() => {
    getAllCoupons();
  }, []);

  return (
    <>
      <div className="col-lg-5">
        <div className="samedesignborder mb-3">
          <div className="row">
            <div className="col-md-12 mb-3 d-flex align-items-center justify-content-between">
              <div className="couponhead">Select Coupons</div>
              <a
                className="allcoupon"
                data-bs-toggle="modal"
                data-bs-target="#coupon"
                href="#"
              >
                All Coupons <img src="assets/img/couponarrow.png" alt="" />
              </a>
            </div>
            <div className="col-md-12">
              <a className="couponbtns row align-items-center" href="#">
                <div className="col d-flex align-items-center">
                  <img src="assets/img/coupon.png" alt="" />
                  <span>Apply Coupons</span>
                </div>
                <div className="col-auto">
                  <img src="assets/img/arroww.png" alt="" />
                </div>
              </a>
            </div>
          </div>
        </div>

        <div className="samedesignborder mb-3">
          <div className="ordersummary">
            <div className="couponhead mb-3">Price Details</div>
            <div className="ordersummryinner">
              <div className="ordersummrytxt">
                <strong>Subtotal</strong>
                <span>{formatPrice(subtotal)} $ </span>
              </div>
              <div className="ordersummrytxt">
                <strong>Discounts</strong>
                <span>-{formatPrice(discounts)} $</span>
              </div>
              <div className="ordersummrytxt">
                <strong>Tax</strong>
                <span>{formatPrice(tax)} $</span>
              </div>
            </div>
            <div className="ordersummrytotal">
              <strong>Grand Total</strong>
              <strong>${formatPrice(grandTotal)}</strong>
            </div>
          </div>
        </div>

        {screenState === "Cart" && (
          <div className="mt-4">
            <a
              className="authbtns2 w-100"
              onClick={() => dispatch(setScreenState("Address"))}
            >
              Continue to Checkout
            </a>
          </div>
        )}

        {selectedAddress && (
          <div className="mt-4">
            <a
              className="authbtns2 w-100"
              onClick={() => makeDefaultAddress(selectedAddress._id)}
            >
              Continue to Checkout
            </a>
          </div>
        )}
      </div>

      {/* Coupons Modal */}
      <div
        className="modal fade addtocartmodal allcoupons"
        id="coupon"
        tabIndex={-1}
        aria-labelledby="exampleModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body position-relative">
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              />
              <div className="row">
                <div className="col-md-12 mb-4">
                  <div className="modalhead text-center">
                    <h2>All Coupons</h2>
                    <p>
                      Update your saved address details and save changes to keep
                      your profile up to date.
                    </p>
                  </div>
                </div>
                <div className="col-md-12 mb-3">
                  <div className="row">
                    {loading ? (
                      // Skeleton loader
                      [...Array(4)].map((_, idx) => (
                        <div className="col-md-6 mb-3" key={idx}>
                          <div className="mycouponmain p-3 skeleton">
                            <div className="skeleton-box mb-2" style={{ height: "20px", width: "70%" }}></div>
                            <div className="skeleton-box" style={{ height: "14px", width: "100%" }}></div>
                          </div>
                        </div>
                      ))
                    ) : coupons.length > 0 ? (
                      coupons.map((coupon) => (
  <div className="col-md-6 mb-3" key={coupon._id}>
    <div
      className={`mycouponmain ${
        appliedCoupon === coupon._id ? "applied" : ""
      }`}
    >
      <div className="row border-bottom mb-2 pb-3 align-items-center mx-0">
        <div className="col-auto ps-0">
          <div className="Couponsicon">
            <img src="assets/img/profileicon3.png" alt="" />
          </div>
        </div>
        <div className="col ps-0">
          <div className="coupontitle">{coupon?.name}</div>
        </div>
        <div className="col-md-auto mt-md-0 mt-3 pe-md-0">
          <a
            className="couponapplybtn"
            style={{ cursor: "pointer" }}
            onClick={() => handleToggleCoupon(coupon._id)}
          >
            {appliedCoupon === coupon._id ? "Unapply" : "Apply"}
          </a>
        </div>
      </div>
      <div className="Couponsdetails">{coupon?.description_en}</div>
    </div>
  </div>
))
                    ) : (
                      <div className="col-12">
                        <p className="text-center">No Coupons Available</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Skeleton CSS */}
      <style>
        {`
          .skeleton {
            background: #f2f2f2;
            border-radius: 8px;
            animation: pulse 1.5s infinite;
          }
          .skeleton-box {
            background: #e0e0e0;
            border-radius: 4px;
          }
          @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.4; }
            100% { opacity: 1; }
          }
        `}
      </style>
    </>
  );
};

export default Coupons;
