import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { callMiddleWare } from '../../httpServices/webHttpServices'
import Footer from '../../Common/HomeComponents/Footer'
import ProfileSidebar from '../../Common/HomeComponents/ProfileSidebar'
import Header from '../../Common/HomeComponents/Header'
import OrderCancel from './OrderCancel'

const OrderDetails = () => {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
const [cancelOrder,setCancelOrder] = useState(false)
  const getOrderDetails = async () => {
    try {
      const response = await callMiddleWare({
        method: "GET",
        endpoint: `/products/getOrderDetails/${id}`,
      })
        setOrder(response?.results?.order?.[0])
    } catch (error) {
      console.log(error.message)
    }
  }

  useEffect(() => {
    getOrderDetails()
  }, [id])

  if (!order) {
    return (
      <>
        <Header />
        <div className="container py-5 text-center">Loading order details...</div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Header />
      <div className="myprofilepage py-lg-5 py-md-4 py-4">
        <div className="container">
          <div className="row">
            <ProfileSidebar />
            {
              cancelOrder ? (
<OrderCancel/>  
              ) : (
<div className="col-auto profilerightcol">
              <div className="profilerightpart ordersbg">
                <div className="row mb-md-4 mb-3 align-items-center">
                  <div className="col">
                    <div className="profileheadings">
                      <h2>Order Details</h2>
                    </div>
                  </div>
                </div>

                {/* Product Details */}
                {order.products.map((item) => (
                  <div key={item._id} className="orderboxmain mb-3">
                    <div className="orderboxbotom mb-3">
                      <div className="orderdetailsmain d-flex">
                        <div className="orderimgg">
                          <img
                            src={item.variantId?.images?.[0]?.url || "/assets/img/no-image.png"}
                            alt={item.productId?.name_en}
                          />
                        </div>
                        <div className="orderdetailsright">
                          <span>{item.productId?.brandId?.name_en}</span>
                          <div className="productnaam">{item.productId?.name_en}</div>
                          <div className="pricecart">
                            ${item.price} x {item.quantity} = ${item.price * item.quantity}
                          </div>
                          <div className="d-flex align-items-center">
                            {item.variantId?.combination?.map((c) => (
                              <div key={c._id} className="btmdetails me-2">
                                {c.attributeId?.name_en}: {c.valueId?.name_en}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Delivery Address */}
                <div className="samedesignborder mb-3">
                  <div className="ordersummary">
                    <div className="couponhead mb-2">Delivery Address</div>
                    <div className="deliverto">
                      {order.addressId?.name} <span>{order.addressId?.countryCode} {order.addressId?.phoneNumber}</span>
                    </div>
                    <div className="delivertoaddress mt-1">
                      {order.addressId?.address}, {order.addressId?.city}, {order.addressId?.zipCode}
                    </div>
                  </div>
                </div>

                {/* Price Details */}
                <div className="samedesignborder mb-3">
                  <div className="ordersummary">
                    <div className="couponhead mb-2">Price Details</div>
                    <div className="ordersummryinner">
                      <div className="ordersummrytxt">
                        <strong>Subtotal</strong>
                        <span>${order.amount}</span>
                      </div>
                      <div className="ordersummrytxt">
                        <strong>Discounts</strong>
                        <span>$0</span>
                      </div>
                      <div className="ordersummrytxt">
                        <strong>Platform Fee</strong>
                        <span>$0</span>
                      </div>
                    </div>
                    <div className="ordersummrytotal">
                      <strong>Grand Total</strong>
                      <strong>${order.amount}</strong>
                    </div>
                  </div>
                </div>

                {/* Payment Methods */}
                <div className="samedesignborder mb-3">
                  <div className="ordersummary">
                    <div className="couponhead mb-2">Payment Method</div>
                    <div className="paymenthod">
                      Transaction ID: {order.transaction?.transactionId || "N/A"}
                    </div>
                  </div>
                </div>

                {/* Cancel Order */}
                {!order.products.some((p) => p.isCancelled) && (
                  <div className="cancelorderbtns mb-3">
                    <a onClick={()=>setCancelOrder(true)} style={{cursor:'pointer'}}>
                      <img src="/assets/img/cancelorder.png" alt="cancel" /> Cancel Order
                    </a>
                  </div>
                )}

              </div>
            </div>
              )
            }
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}

export default OrderDetails
