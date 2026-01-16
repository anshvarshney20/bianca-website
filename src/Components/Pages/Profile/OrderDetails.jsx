import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import Footer from "../../Common/HomeComponents/Footer";
import ProfileSidebar from "../../Common/HomeComponents/ProfileSidebar";
import Header from "../../Common/HomeComponents/Header";
import OrderCancel from "./OrderCancel";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useDispatch } from "react-redux";
import { setOrderDetails } from "../../app/serviceSlices/commonSlice";
import { t } from "i18next";
import moment from "moment/moment";

const OrderDetails = () => {
  const { productId, orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelOrder, setCancelOrder] = useState(false);
  const dispatch = useDispatch();
  const getOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: `/products/getOrderDetails`,
        data: {
          orderId,
          productId,
        },
      });
      setOrder(response?.results?.order || null);
    } catch (error) {
      console.log(error.message);
    } finally {
      setLoading(false);
    }
  };

  console.log(order);
  useEffect(() => {
    getOrderDetails();
  }, []);

  if (loading || !order) {
    return (
      <>
        <Header />
        <div className="container py-5">
          <Skeleton height={40} width={200} className="mb-4" />
          <Skeleton height={200} className="mb-4" />
          <Skeleton count={6} height={30} className="mb-2" />
        </div>
        <Footer />
      </>
    );
  }

  const {
    products,
    tracking,
    address,
    amount,
    discount,
    paidAmount,
    couponDiscount,
    transaction,
  } = order;

  return (
    <>
      <Header />
      <div className="myprofilepage py-lg-5 py-md-4 py-4">
        <div className="container">
          <div className="row">
            <ProfileSidebar />
            {cancelOrder ? (
              <OrderCancel />
            ) : (
              <div className="col-auto profilerightcol">
                <div className="profilerightpart ordersbg">
                  <div className="row mb-md-4 mb-3 align-items-center">
                    <div className="col">
                      <div className="profileheadings">
                        <h2>{t("order_details.order_details")}</h2>
                      </div>
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="orderboxmain">
                    <div className="orderboxbotom mb-3">
                      <div className="orderdetailsmain d-flex">
                        <div className="orderimgg">
                          <img
                            src={
                              products?.variantId?.images?.[0]?.url ||
                              "assets/img/product1.jpg"
                            }
                            alt={products?.productId?.name_en}
                          />
                        </div>
                        <div className="orderdetailsright ms-3">
                          <span>{products?.productId?.brandId?.name_en}</span>
                          <div className="productnaam">
                            {products?.productId?.name_en}
                          </div>
                          <div className="pricecart">
                            ${products?.variantId?.totalPrice}
                          </div>
                          <div className="d-flex align-items-center">
                            {products?.variantId?.combination?.map(
                              (comb, idx) => (
                                <div key={idx} className="btmdetails me-2">
                                  {comb.attributeId?.name_en}:{" "}
                                  {comb.valueId?.name_en}
                                </div>
                              )
                            )}
                            <div className="btmdetails">|</div>
                            <div className="btmdetails">
                              {t("order_details.qty")}: {products?.quantity}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* Tracking */}
                    <div className="samedesignborder mb-3">
                      {tracking?.map((step, idx) => (
                        <div
                          key={idx}
                          className={`trackorderbox ${
                            step.date ? "active" : ""
                          }`}
                        >
                          <div className="orderstatus">{t(step.message)}</div>
                          <div className="ordertiming">
                            {step.date
                              ? new Date(step.date).toLocaleString()
                              : t("order_details.pending")}
                          </div>
                        </div>
                      ))}
                    </div>
                    {/* Cancel Order */}
                    <div className="cancelorderbtns mt-3">
                      {order?.status !== "Delivered" &&
                        order?.status !== "Returned" &&
                        order?.status !== "Return Requested" &&
                        order?.status !== "Refunded" &&
                        order?.products?.isCancelled == false && (
                          <div className="cancelorderbtns mb-3">
                            <a
                              className="cancelorderbtns mt-3"
                              onClick={() => {
                                setCancelOrder(true);
                                dispatch(setOrderDetails(order));
                              }}
                            >
                              <img
                                src="/assets/img/cancelorder.png"
                                alt={t("order_details.cancel_alt")}
                              />{" "}
                              {t("order_details.cancel_order")}
                            </a>
                          </div>
                        )}
                    </div>
                 {order?.products?.isCancelled && (
                    <div className="couponhead mb-2">
                      {order?.products?.cancelStatus == 'Pending'
                        ? t("order_details.cancellation_request_pending")
                        : order?.products?.cancelStatus == 'Rejected'
                        ? t("order_details.cancellation_rejected")
                        : t("order_details.cancellation_approved")}
                    </div>
                 )}

                 
                 {order?.products?.isReturned && (
  <div
    style={{
      marginInline: 15,
      borderRadius: 12,
    }}
  >
    <p style={{ fontSize: "16px", fontWeight: "500" }}>
      {order?.products?.returnStatus === "Pending"
        ? t("order_details.return_request_pending")
        : order?.products?.returnStatus === "Rejected"
        ? t("order_details.return_rejected")
        : t("order_details.return_approved")}
    </p>

    {order?.products?.rejectReason && (
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          marginTop: 6,
        }}
      >
        <p style={{ margin: 0 }}>{order?.products?.rejectReason}</p>
      </div>
    )}

    {order?.products?.returnStatus === "Rejected" && (
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          marginTop: 10,
        }}
      >
        <p style={{ fontFamily: "GothamBook, sans-serif", margin: 0 }}>
          {t("order_details.contact_support")}
        </p>
        <button
          style={{
            background: "none",
            border: "none",
            color: "green",
            cursor: "pointer",
            fontFamily: "GothamBook, sans-serif",
            marginInline: 4,
          }}
        >
          {t("order_details.whatsapp")}
        </button>
      </div>
    )}
  </div>
)}

                    {/* Delivery Address */}
                    <div className="samedesignborder mb-3 mt-3">
                      <div className="ordersummary">
                        <div className="couponhead mb-2">{t("order_details.delivery_address")}</div>
                        <div className="deliverto">
                          {address?.name}{" "}
                          <span>
                            {address?.countryCode} {address?.phoneNumber}
                          </span>
                        </div>
                        <div className="delivertoaddress mt-1">
                          {address?.address}, {address?.city},{" "}
                          {address?.zipCode}
                        </div>
                      </div>
                    </div>
                    {/* Price Details */}
                    <div className="samedesignborder mb-3">
                      <div className="ordersummary">
                        <div className="couponhead mb-2">{t("order_details.price_details")}</div>
                        <div className="ordersummryinner">
                          <div className="ordersummrytxt">
                            <strong>{t("order_details.subtotal")}</strong>
                            <span>${amount}</span>
                          </div>
                          <div className="ordersummrytxt">
                            <strong>{t("order_details.discount")}</strong>
                            <span>- ${discount.toFixed(2)}</span>
                          </div>
                          {couponDiscount > 0 && (
                            <div className="ordersummrytxt">
                              <strong>{t("order_details.coupon_discount")}</strong>
                              <span>- ${couponDiscount.toFixed(2)}</span>
                            </div>
                          )}
                        </div>
                        <div className="ordersummrytotal">
                          <strong>{t("order_details.grand_total")}</strong>
                          <strong>${paidAmount.toFixed(2)}</strong>
                        </div>
                      </div>
                    </div>
                    {/* Payment */}
                    <div className="samedesignborder mb-3">
                      <div className="ordersummary">
                        <div className="couponhead mb-2">{t("order_details.payment")}</div>
                        <div className="paymenthod">
                          {t("order_details.transaction_id")}: {order?.transactionId}
                        </div>
                        <div className="paymenthod">
                          {t("order_details.paid_amount")}: ${transaction?.amount}
                        </div>
                        <div className="paymenthod">
                          {t("order_details.date")}:{" "}
                          {moment(transaction?.createdAt).format('MMM Do YYYY, hh:mm A')}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default OrderDetails;