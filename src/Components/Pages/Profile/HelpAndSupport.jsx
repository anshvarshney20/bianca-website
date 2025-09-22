import React from 'react'
import Footer from '../../Common/HomeComponents/Footer'
import Header from '../../Common/HomeComponents/Header'
import ProfileSidebar from '../../Common/HomeComponents/ProfileSidebar'

const HelpAndSupport = () => {
  return (
    <>
      <Header />
      <div className="myprofilepage py-lg-5 py-md-4 py-4">
        <div className="container">
          <div className="row">
            <ProfileSidebar />
            <div className="col-auto profilerightcol">
              <div className="profilerightpart">
                <div className="row mb-4 align-items-center">
                  <div className="col">
                    <div className="profileheadings">
                      <h2>Help &amp; Support</h2>
                      <p>Get Assistance and Find Answers to Your Queries</p>
                    </div>
                  </div>
                  <div className="col-md-auto mt-md-0 mt-2 proflebtns d-md-flex align-items-center">
                    <a className="WhatsAppbtn me-md-3 px-3" href="javascript:void(0)">WHATSAPP</a>
                    <a className="authbtns1 px-3 mt-md-0 mt-2" data-bs-toggle="modal" data-bs-target="#needhelp" href="javascript:void(0)">NEED HELP</a>
                  </div>
                </div>
                <div className="row">
              
                  <div className="col-md-6 mb-4">
                    <div className="helpsupportbox">
                      <div className="helpsupporttop d-flex justify-content-between align-items-center">
                        <h2>Transaction Issues</h2>
                        <div className="hlpbadge pendingbadge">
                          Pending
                        </div>
                      </div>
                      <div className="helpsupport_p">
                        I placed my order three days ago, but it hasn’t been delivered yet. I need an update on the delivery status as soon as possible
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 mb-4">
                    <div className="helpsupportbox">
                      <div className="helpsupporttop d-flex justify-content-between align-items-center">
                        <h2>Transaction Issues</h2>
                        <div className="hlpbadge completedbadge">
                          Completed
                        </div>
                      </div>
                      <div className="helpsupport_p">
                        I placed my order three days ago, but it hasn’t been delivered yet. I need an update on the delivery status as soon as possible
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

      <div className="modal fade addtocartmodal needhelpmodal" id="needhelp" tabIndex={-1} aria-labelledby="exampleModalLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body position-relative">
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" />
              <div className="row">
                <div className="col-md-12 mb-4">
                  <div className="modalhead text-center">
                    <h2>Add Details</h2>
                    <p>Get Assistance and Find Answers to Your Queries</p>
                  </div>
                </div>
                <div className="col-md-12 mb-3">
                  <form className="authform row mx-0" action="#">
                    <div className="col-md-6 form-group mb-3">
                      <label className="labelinput" htmlFor>Full Name*</label>
                      <div className="position-relative">
                        <input type="text" className="form-control px-3" placeholder="Enter name" />
                      </div>
                    </div>
                    <div className="col-md-6 form-group mb-3">
                      <label className="labelinput" htmlFor>Email Id*</label>
                      <div className="position-relative">
                        <input type="text" className="form-control px-3" placeholder="Email Id" />
                      </div>
                    </div>
                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput" htmlFor>Subject</label>
                      <div className="position-relative">
                        <select className="form-select px-3">
                          <option value>Select Subject</option>
                          <option value="order">Order Related</option>
                          <option value="payment">Payment Issue</option>
                          <option value="delivery">Delivery Status</option>
                          <option value="returns">Returns &amp; Refunds</option>
                          <option value="general">General Query</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-12 form-group mb-4">
                      <label className="labelinput" htmlFor>Message</label>
                      <textarea name className="form-control px-3 py-2" id placeholder="Type here..." style={{ height: 86 }} defaultValue={""} />
                    </div>
                    <div className="col-md-12 mb-0">
                      <div className="row justify-content-end">
                        <div className="col-md-3 mb-md-0 mb-2">
                          <a className="authbtns1" href="#" data-bs-dismiss="modal">CANCEL</a>
                        </div>
                        <div className="col-md-3">
                          <a className="authbtns2" href="#" data-bs-dismiss="modal">SUBMIT</a>
                        </div>
                      </div>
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

export default HelpAndSupport
