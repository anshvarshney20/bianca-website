import React, { useEffect } from 'react'
import { useLocation } from 'react-router-dom';

const OrderCancel = () => {
      const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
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
          <div className="orderboxbotom mb-3">
            <a href="javascript:;" className="orderdetailsmain">
              <div className="orderimgg">
                <img src="assets/img/product1.jpg" alt />
              </div>
              <div className="orderdetailsright">
                <span>Scarpe</span>
                <div className="productnaam">Couture BA 146584</div>
                <div className="pricecart">
                  $ 160.72
                </div>
                <div className="d-flex align-items-center">
                  <div className="btmdetails">
                    Size: 40
                  </div>
                  <div className="btmdetails">
                    |
                  </div>
                  <div className="btmdetails">
                    Qty:  01
                  </div>
                </div>
              </div>
            </a>
          </div>
          <div className="samedesignborder mb-3">
            <div className="cancilationhead">
              <h3>Reason for cancellation</h3>
              <p>Please select the correct reason for cancellation. Your feedback helps us improve our service.</p>
            </div>
            <form className="authform row" action="#">
              <div className="col-md-12 form-group mb-3">
                <label className="labelinput mb-3" htmlFor>Select Reason</label>
                <div className="radiobtns payementradio mb-3">
                  <input type="radio" defaultChecked className="d-none" id="reason1" name="cancel_reason" />
                  <label htmlFor="reason1">
                    Found a better price elsewhere
                  </label>
                </div>
                <div className="radiobtns payementradio mb-3">
                  <input type="radio" className="d-none" id="reason2" name="cancel_reason" />
                  <label htmlFor="reason2">
                    Delivery is taking too long
                  </label>
                </div>
                <div className="radiobtns payementradio mb-3">
                  <input type="radio" className="d-none" id="reason3" name="cancel_reason" />
                  <label htmlFor="reason3">
                    Placed a duplicate order
                  </label>
                </div>
                <div className="radiobtns payementradio mb-3">
                  <input type="radio" className="d-none" id="reason4" name="cancel_reason" />
                  <label htmlFor="reason4">
                    Changed my mind about the purchase
                  </label>
                </div>
                <div className="radiobtns payementradio mb-3">
                  <input type="radio" className="d-none" id="reason5" name="cancel_reason" />
                  <label htmlFor="reason5">
                    Incorrect item ordered
                  </label>
                </div>
                <div className="radiobtns payementradio mb-3">
                  <input type="radio" className="d-none" id="reason6" name="cancel_reason" />
                  <label htmlFor="reason6">
                    Product not needed anymore
                  </label>
                </div>
                <textarea name="comments" className="form-control px-3 py-3" style={{height: 150}} placeholder="Additional Comments" defaultValue={""} />
              </div>  
              <div className="col-md-12 form-group">
                <a className="authbtns2" data-bs-toggle="modal" data-bs-target="#RequestSent" href="#">REQUEST CANCELLATION</a>
              </div>
            </form> 
          </div> 
        </div>
      </div> 
    </div>
  </div> 
</div>

    </>
  )
}

export default OrderCancel
