import React from "react";
import { useNavigate } from "react-router-dom";
import { t } from "i18next";

const OrderFailed = () => {
  const navigate = useNavigate();

  const handleGoToCart = () => {
    navigate("/Cart");
  };

  return (
    <>
      <div className="payemntstatus padding">
        <div className="container py-md-5">
          <div className="row justify-content-center">
            <div className="col-md-6">
              <div className="payemntstatusmain text-center">
                <img src="/assets/img/paymentfailed.png" alt="Payment Failed" />
                <h2 className="mt-3">{t('Payment Failed')}</h2>
                <p className="mt-2">
                  Payment failed! Unfortunately, we were unable to process your
                  transaction. Please check your payment details or try another
                  payment method.
                </p>

                <div className="row mt-4 justify-content-center">
                  <div className="col-md-auto mb-md-0 mb-2">
                    <button
                      className="authbtns2 px-5 w-auto failureButton"
                      onClick={handleGoToCart}
                    >
                      {t('RETRY PAYMENT')}
                    </button>
                  </div>
                  {/* <div className="col-md-auto">
                    <button
                      className="authbtns2 px-5 w-auto failureButton"
                      onClick={handleGoToCart}
                    >
                      BACK TO CART
                    </button>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderFailed;
