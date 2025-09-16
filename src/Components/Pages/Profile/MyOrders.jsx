import React from 'react'
import ProfileSidebar from '../../Common/HomeComponents/ProfileSidebar'
import Header from '../../Common/HomeComponents/Header'
import Footer from '../../Common/HomeComponents/Footer'

const MyOrders = () => {
    return (
        <>
            <Header />
            <div className="myprofilepage py-lg-5 py-md-4 py-4">
                <div className="container">
                    <div className="row">
                        <ProfileSidebar />
                        <div className="col-auto profilerightcol">
                            <div className="profilerightpart ordersbg">
                                <div className="row mb-4 align-items-center">
                                    <div className="col">
                                        <div className="profileheadings">
                                            <h2>All Orders</h2>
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
                                    <div className="col-md-12 mb-3">
                                        <div className="orderboxmain">
                                            <div className="orderboxtop mb-3">
                                                <div className="ordetboxtopimg">
                                                    <img src="assets/img/outoudelivery.png" alt />
                                                </div>
                                                <div className="orderupdate order_1">
                                                    <h2>Out for delivery</h2>
                                                    <span>Assigned to our delivery agent</span>
                                                </div>
                                            </div>
                                            <div className="orderboxbotom">
                                                <a href="order-details.html" className="orderdetailsmain">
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
                                                <div className="cancelorderbtns mt-3">
                                                    <a href="cancel-order.html">Cancel Order</a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-12 mb-3">
                                        <div className="orderboxmain">
                                            <div className="orderboxtop mb-3">
                                                <div className="ordetboxtopimg">
                                                    <img src="assets/img/outoudelivery.png" alt />
                                                </div>
                                                <div className="orderupdate order_1">
                                                    <h2>Delivered</h2>
                                                    <span>on Mon, 20 July</span>
                                                </div>
                                            </div>
                                            <div className="orderboxbotom">
                                                <a href="return-orders.html" className="orderdetailsmain">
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
                                                <div className="bottomnote mt-2">
                                                    Return window closed on Mon 31, July
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-12 mb-3">
                                        <div className="orderboxmain">
                                            <div className="orderboxtop mb-3">
                                                <div className="ordetboxtopimg">
                                                    <img src="assets/img/returned.png" alt />
                                                </div>
                                                <div className="orderupdate order_2">
                                                    <h2>Returned</h2>
                                                    <span>on Mon, 20 July</span>
                                                </div>
                                            </div>
                                            <div className="orderboxbotom">
                                                <a href="order-details.html" className="orderdetailsmain">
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
                                                <div className="bottomnote mt-2">
                                                    Your refund of $200.00 for return has been processed successfully on Mon, 15
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-12 mb-3">
                                        <div className="orderboxmain">
                                            <div className="orderboxtop mb-3">
                                                <div className="ordetboxtopimg">
                                                    <img src="assets/img/cancelled.png" alt />
                                                </div>
                                                <div className="orderupdate order_2">
                                                    <h2>Cancelled</h2>
                                                    <span>on Mon, 20 July</span>
                                                </div>
                                            </div>
                                            <div className="orderboxbotom">
                                                <a href="order-details.html" className="orderdetailsmain">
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
                                                <div className="bottomnote mt-2">
                                                    Your refund of $200.00 for return has been processed successfully on Mon, 15
                                                </div>
                                            </div>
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

export default MyOrders
