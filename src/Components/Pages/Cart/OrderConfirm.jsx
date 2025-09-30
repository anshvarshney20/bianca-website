import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { setScreenState } from '../../app/serviceSlices/commonSlice'
import { useDispatch } from 'react-redux'

const OrderConfirm = () => {
    const dispatch = useDispatch()
    const location = useLocation()
    console.log(location)
  return (
<>
<div className="payemntstatus padding">
  <div className="container py-md-5">
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="payemntstatusmain">
          <img src="/assets/img/paymentdone.png" alt />
          <h2>Order Confirmed</h2>
          <p>Your order has been successfully confirmed, and our team is now preparing it with utmost care to ensure timely processing and delivery right to your doorstep</p>
          <div className="row mt-4 justify-content-center">
            <div className="col-md-auto">
              <Link to="/" className="authbtns1 px-5 w-auto" onClick={()=>dispatch(setScreenState(''))}>CONTINUE SHOPPING</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>


</>
  )
}

export default OrderConfirm
