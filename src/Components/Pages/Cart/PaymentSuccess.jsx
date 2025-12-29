import React, { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { t } from "i18next";
import { persistor } from "../../app/store";
import { useDispatch, useSelector } from "react-redux";
import { setAppliedCoupon } from "../../app/serviceSlices/commonSlice";

const PaymentSuccess = ({ payment }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch()
  const { isUserLoggedIn } = useSelector((state) => ({
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
  }));

  useEffect(() => {
    window.history.pushState(null, "", window.location.href);

    const handlePopState = () => {
      window.history.pushState(null, "", window.location.href);
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [navigate]);

  const queryParams = new URLSearchParams(location.search);
  const type = queryParams.get("type");
  const paymentId = queryParams.get("paymentId");
  const Id = queryParams.get("Id");
  const handleProceed = () => {

  };
  if (type === "web") {
    return (
      <div className="paymentstatus padding">
        <div className="container py-md-5">
          <div className="row justify-content-center">
            <div className="col-md-6">
              <div className="paymentstatusmain text-center">
                <img src="/assets/img/paymentdone.png" alt={t("Order Confirmed")} />
                <h2>{t("Order Confirmed")}</h2>
                <p>
                  {t("Your order has been successfully confirmed! Our team is preparing it for dispatch. You can track your order anytime from your dashboard.")}
                </p>

                {payment?.order?.orderId && (
                  <div className="text-muted small mt-2">
                    <strong>{t("Order ID")}:</strong> {payment?.order?.orderId}
                  </div>
                )}

                {payment?.order?.orderId && (
                  <div className="row mt-4 justify-content-center">
                    <div className="col-md-auto">
                      <Link
                        onClick={() => {
                          if (!isUserLoggedIn) {
                            persistor.purge();
                            localStorage.clear();
                            sessionStorage.clear();
                            dispatch(setAppliedCoupon(null));
                            window.location.href = `/MyOrders`;
                          } else {
                            dispatch(setAppliedCoupon(null));
                            window.location.href = `/MyOrders`;
                          }
                        }
                        }
                        className="authbtns1 px-5 w-auto successButton"
                      >
                        {t("View Orders")}
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } else {
    return (
      <div className="paymentstatus padding">
        <div className="container py-md-5">
          <div className="row justify-content-center">
            <div className="col-md-6">
              <div className="paymentstatusmain text-center">
                <img src="/assets/img/paymentdone.png" alt={t("Payment Success")} />
                <h2>{t("Payment Success")}</h2>
                <p>
                  {t(
                    "Your payment has been successfully confirmed, and our team is now preparing it for timely processing and delivery."
                  )}
                </p>

                {paymentId && (
                  <div className="text-muted small mt-2">
                    <strong>{t("Payment ID")}:</strong> {paymentId}
                  </div>
                )}

                <div className="d-flex justify-content-center mt-4">
                  <button className="authbtns1 px-5 successButton">
                    {t("Proceed Now")}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    );
  }

};

export default PaymentSuccess;