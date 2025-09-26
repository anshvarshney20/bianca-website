import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import toast from "react-hot-toast";

const OrderCancel = () => {
  const { pathname } = useLocation();
  const { orderDetails } = useSelector((state) => ({
    orderDetails: state?.commonSlice?.orderDetails,
  }));

  const [selectedReason, setSelectedReason] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  if (!orderDetails) {
    return <p>Loading order details...</p>;
  }

  const product = orderDetails?.products;
  const variant = product?.variantId;
  const productImage = variant?.images?.[0]?.url || "/assets/img/no-image.png";
  const productName = product?.productId?.name_en || "Unknown Product";
  const brandName = product?.productId?.brandId?.name_en || "";
  const price = product?.price || 0;
  const qty = product?.quantity || 1;

  const sizeAttr = variant?.combination?.find(
    (c) => c.attributeId?.name_en === "Size"
  );
  const colorAttr = variant?.combination?.find(
    (c) => c.attributeId?.name_en === "Colour"
  );

  const removeOrder = async (e) => {
    e.preventDefault();

    if (!selectedReason) {
      toast.error("Please select a cancellation reason.");
      return;
    }

    try {
      setLoading(true);
     const response =  await callMiddleWare({
        method: "PATCH",
        endpoint: "products/cancelOrder",
        data: {
          orderId: orderDetails?._id,
          productId: product?.productId?._id,
          reason: selectedReason,
          comment: comment,
        },
      });
      if(!response?.error){
              document.getElementById('cnlOrder').click()
     toast.success("Order cancelled successfully!");

      }
 
    } catch (error) {
      console.error("Cancel order error:", error);
      toast.error("Failed to cancel order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <div className="col-auto profilerightcol">
      <div className="profilerightpart ordersbg">
        <div className="row mb-md-4 mb-3 align-items-center">
          <div className="col">
            <div className="profileheadings">
              <h2>Cancel Order</h2>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-md-12 mb-3">
            <div className="orderboxmain">
              {/* Product Info */}
              <div className="orderboxbotom mb-3">
                <div className="orderdetailsmain d-flex">
                  <div className="orderimgg">
                    <img src={productImage} alt={productName} />
                  </div>
                  <div className="orderdetailsright">
                    <span>{brandName}</span>
                    <div className="productnaam">{productName}</div>
                    <div className="pricecart">₹ {price}</div>
                    <div className="d-flex align-items-center gap-2">
                      {sizeAttr && (
                        <div className="btmdetails">
                          Size: {sizeAttr?.valueId?.name_en}
                        </div>
                      )}
                      {colorAttr && (
                        <div className="btmdetails">
                          | Colour: {colorAttr?.valueId?.name_en}
                        </div>
                      )}
                      <div className="btmdetails">| Qty: {qty}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cancellation Form */}
              <div className="samedesignborder mb-3">
                <div className="cancilationhead">
                  <h3>Reason for cancellation</h3>
                  <p>
                    Please select the correct reason for cancellation. Your
                    feedback helps us improve our service.
                  </p>
                </div>
                <form className="authform row" onSubmit={removeOrder}>
                  <div className="col-md-12 form-group mb-3">
                    <label className="labelinput mb-3">Select Reason</label>

                    {[
                      "Found a better price elsewhere",
                      "Delivery is taking too long",
                      "Placed a duplicate order",
                      "Changed my mind about the purchase",
                      "Incorrect item ordered",
                      "Product not needed anymore",
                    ].map((reason, idx) => (
                      <div
                        className="radiobtns payementradio mb-3"
                        key={idx}
                      >
                        <input
                          type="radio"
                          className="d-none"
                          id={`reason${idx + 1}`}
                          name="cancel_reason"
                          value={reason}
                          checked={selectedReason === reason}
                          onChange={(e) => setSelectedReason(e.target.value)}
                        />
                        <label htmlFor={`reason${idx + 1}`}>{reason}</label>
                      </div>
                    ))}

                    <textarea
                      name="comments"
                      className="form-control px-3 py-3"
                      style={{ height: 150 }}
                      placeholder="Additional Comments"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                  </div>
                                      <a
                      className="authbtns2 d-none"
                      data-bs-toggle="modal"
                      id="cnlOrder"
                      data-bs-target="#RequestSent"
                      href="#"
                    >
                      REQUEST CANCELLATION
                    </a>

                  <div className="col-md-12 form-group">
                    <button
                      type="submit"
                      className="authbtns2"
                      disabled={loading}
                    >
                      {loading ? "Processing..." : "REQUEST CANCELLATION"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

      <div className="modal fade commanmodal" id="RequestSent" tabIndex={-1} aria-labelledby="exampleModalLabel" aria-hidden="true">
  <div className="modal-dialog modal-dialog-centered">
    <div className="modal-content"> 
      <div className="modal-body position-relative">  
        <div className="row">
          <div className="col-md-12">
            <div className="commanmodaltop">
              <img src="/assets/img/RequestSent.png" alt />
              <h2>Request Sent!</h2>
              <p>We’ve received your cancellation request. You’ll be notified once the process is completed.</p>
            </div>
          </div>
          <div className="col-md-12 mt-4">
            <div className="row"> 
              <div className="col-md-12">
                <a className="authbtns1" href="#" data-bs-dismiss="modal">OKAY</a>
              </div>
            </div>
          </div>
        </div>
      </div> 
    </div>
  </div>
</div>

   </>
  );
};

export default OrderCancel;

