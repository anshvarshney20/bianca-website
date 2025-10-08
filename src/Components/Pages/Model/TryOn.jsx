import React from 'react'
import Header from '../../Common/HomeComponents/Header'
import { Link } from 'react-router-dom'
import Footer from '../../Common/HomeComponents/Footer'

const TryOn = () => {
    return (
        <>
            <Header />
            <div className="py-3">
                <div className="container">
                    <nav className="breadcrumb">
                        <Link to="/">Home</Link>
                        <span>/</span>
                        <a>Product</a>
                        <span>/</span>
                        <span className="active">
                            {/* {loading
                ? "Loading..."
                : productData?.product?.categoryId?.[0]?.name_en || "Product"} */}
                        </span>
                    </nav>
                </div>
            </div>

            <div className="tryonpage pb-5">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-5 tryonleftcol pt-lg-4 mb-lg-0 mb-md-4 mb-4">
                            <div className="tryonselectcolor border-bottom pb-4 mb-4">
                                <div className="row">
                                    <div className="col-md-12 mb-3">
                                        <div className="tryoninnerhead">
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
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="tryonselectcolor border-bottom">
                                <div className="row">
                                    <div className="col-md-12 mb-1">
                                        <div className="tryoninnerhead">
                                            Upload Image
                                        </div>
                                    </div>
                                    <div className="col-md-12 mb-4">
                                        <div className="uploadform">
                                            <label htmlFor>Upload your Image to try on</label>
                                            <div className="uploadboxmain">
                                                <input type="file" className="d-none" id="uploadfile" />
                                                <label htmlFor="uploadfile">
                                                    <div className="text-center">
                                                        <img src="/assets/img/upload1.png" alt />
                                                        <span className>Upload Your Image</span>
                                                    </div>
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-12">
                                        <a className="authbtns2" href="#">GENERATE</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-7 tryonrightcol">
                            <div className="genrateimg">
                                <div className="genrateimginer">
                                    <img src="/assets/img/productmainimg.jpg" alt />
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

export default TryOn
