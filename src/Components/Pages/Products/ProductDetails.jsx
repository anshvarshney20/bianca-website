import React from 'react'
import Header from '../../Common/HomeComponents/Header'
import Footer from '../../Common/HomeComponents/Footer'

const ProductDetails = () => {
    return (
        <>
        <Header/>
            <div class="py-3">
         <div class="container">
            <nav class="breadcrumb">
               <a href="#">Home</a>
               <span>/</span>
               <a href="#">Product</a>
               <span>/</span>
               <span class="active">Bridal Dress</span>
            </nav>
         </div>
      </div>
            <div className="productdetailspage pt-lg-4 pb-lg-5">
                <div className="container">
                    <div className="row">
                        <div className="col-md-6 colleft">
                            <div className="productshow">
                                <div className="productmainimg">
                                    <img id="mainProductImage" src="/assets/img/productmainimg.jpg" alt />
                                    <a className="favicon" href="javascript:;"><img src="/assets/img/heart.png" alt /></a>
                                    <a className="tryonbtn" data-bs-toggle="modal" data-bs-target="#warning" href="javascript:;"><img src="/assets/img/tryon.png" alt /> Try on</a>
                                </div>
                                <div className="producthumbnail">
                                    <div className="thumbnailbox">
                                        <img src="/assets/img/thumbnailimg1.png" alt onclick="changeImage(this)" />
                                    </div>
                                    <div className="thumbnailbox">
                                        <img src="/assets/img/thumbnailimg2.png" alt onclick="changeImage(this)" />
                                    </div>
                                    <div className="thumbnailbox">
                                        <img src="/assets/img/thumbnailimg3.png" alt onclick="changeImage(this)" />
                                    </div>
                                    <div className="thumbnailbox">
                                        <img src="/assets/img/thumbnailimg4.png" alt onclick="changeImage(this)" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6 colright">
                            <div className="productright">
                                <div className="productdetilstop">
                                    <div className="row align-items-center">
                                        <div className="col">
                                            <div className="sku mb-1">SKU# :  4934563</div>
                                            <div className="prdtnamee mb-1">PRET CR 80843</div>
                                            <div className="prdtpriceee">654.36 $</div>
                                        </div>
                                        <div className="col-auto">
                                            <a href="javascript:;"><img src="/assets/img/upload.png" alt /></a>
                                        </div>
                                    </div>
                                </div>
                                <div className="productdetilmid mb-4">
                                    <div className="row mb-4">
                                        <div className="col-md-12 mb-0">
                                            <div className="row addtocartmodalmain">
                                                <div className="col-md-12 mb-3 border-bottom pb-3">
                                                    <div className="row">
                                                        <div className="col-md-12 mb-2">
                                                            <div className="cartoptionhead">
                                                                Select Color
                                                            </div>
                                                        </div>
                                                        <div className="col-md-12">
                                                            <div className="row flex-nowrap px-2">
                                                                <div className="col-auto px-1">
                                                                    <a className="cartcolor c_color1" href="javascript:;" />
                                                                </div>
                                                                <div className="col-auto px-1">
                                                                    <a className="cartcolor c_color2" href="javascript:;" />
                                                                </div>
                                                                <div className="col-auto px-1">
                                                                    <a className="cartcolor c_color3" href="javascript:;" />
                                                                </div>
                                                                <div className="col-auto px-1">
                                                                    <a className="cartcolor c_color4" href="javascript:;" />
                                                                </div>
                                                                <div className="col-auto px-1">
                                                                    <a className="cartcolor c_color5" href="javascript:;" />
                                                                </div>
                                                                <div className="col-auto px-1">
                                                                    <a className="cartcolor c_color1" href="javascript:;" />
                                                                </div>
                                                                <div className="col-auto px-1">
                                                                    <a className="cartcolor c_color2" href="javascript:;" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="col-md-12 mb-3">
                                                    <div className="row">
                                                        <div className="col-md-12 mb-2 d-flex align-items-center justify-content-between">
                                                            <div className="cartoptionhead">
                                                                Select Size
                                                            </div>
                                                            <a className="sizeguide" href="javascript:;" data-bs-toggle="modal" data-bs-target="#sizeguide">Size Guide</a>
                                                        </div>
                                                        <div className="col-md-12">
                                                            <div className="row flex-nowrap px-2">
                                                                <div className="col-auto px-1">
                                                                    <a className="selectsizee active" href="javascript:;">40</a>
                                                                </div>
                                                                <div className="col-auto px-1">
                                                                    <a className="selectsizee" href="javascript:;">42</a>
                                                                </div>
                                                                <div className="col-auto px-1">
                                                                    <a className="selectsizee" href="javascript:;">44</a>
                                                                </div>
                                                                <div className="col-auto px-1">
                                                                    <a className="selectsizee" href="javascript:;">46</a>
                                                                </div>
                                                                <div className="col-auto px-1">
                                                                    <a className="selectsizee" href="javascript:;">48</a>
                                                                </div>
                                                                <div className="col-auto px-1">
                                                                    <a className="selectsizee" href="javascript:;">50</a>
                                                                </div>
                                                                <div className="col-auto px-1">
                                                                    <a className="selectsizee" href="javascript:;">52</a>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-md-6 mb-md-0 mb-3">
                                            <a className="authbtns1" href="add-to-cart.html">BUY NOW</a>
                                        </div>
                                        <div className="col-md-6">
                                            <a className="authbtns2" href="add-to-cart.html">ADD TO CART</a>
                                        </div>
                                    </div>
                                </div>
                                <div className="productdetbottom">
                                    <div className="accordion" id="accordionExample">
                                        <div className="accordion-item mb-3">
                                            <h2 className="accordion-header" id="headingOne">
                                                <button className="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#collapseOne" aria-expanded="true" aria-controls="collapseOne">
                                                    Product Details
                                                </button>
                                            </h2>
                                            <div id="collapseOne" className="accordion-collapse collapse show" aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="d-flex justify-content-between pb-2">
                                                        <span>Category</span>
                                                        <span>Dress</span>
                                                    </div>
                                                    <div className="d-flex justify-content-between pb-2">
                                                        <span>Brand</span>
                                                        <span>General</span>
                                                    </div>
                                                    <div className="d-flex justify-content-between pb-0">
                                                        <span>Designer</span>
                                                        <span>bn_collection</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item mb-3">
                                            <h2 className="accordion-header" id="headingTwo">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseTwo" aria-expanded="false" aria-controls="collapseTwo">
                                                    Description
                                                </button>
                                            </h2>
                                            <div id="collapseTwo" className="accordion-collapse collapse" aria-labelledby="headingTwo" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <p>Turn heads with our Elegant Floral Maxi Dress, designed for comfort and style. Made from lightweight, breathable chiffon, this dress features a flattering V-neckline, flowy full-length skirt, and a tie-waist belt to accentuate your silhouette. The soft floral print adds a touch of charm, perfect for brunch, vacations, or evening events.Turn heads with our Elegant Floral Maxi Dress, designed for comfort and style. Made from lightweight, breathable chiffon, this dress features a flattering V-neckline, flowy full-length skirt, and a tie-waist belt to accentuate your silhouette. The soft floral print adds a touch of charm, perfect for brunch, vacations, or evening events.</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item mb-3">
                                            <h2 className="accordion-header" id="headingThree">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseThree" aria-expanded="false" aria-controls="collapseThree">
                                                    Delivery &amp; Return Timeline
                                                </button>
                                            </h2>
                                            <div id="collapseThree" className="accordion-collapse collapse" aria-labelledby="headingThree" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="d-flex justify-content-between pb-2">
                                                        <span>Delivery Time</span>
                                                        <span>5-10 business days</span>
                                                    </div>
                                                    <div className="d-flex justify-content-between pb-0">
                                                        <span>Return Policy </span>
                                                        <span>Returnable within 7 days</span>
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
            </div>

           
<Footer/>
        </>
    )
}

export default ProductDetails
