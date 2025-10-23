import React, { useEffect, useState } from "react";
import Footer from "../../Common/HomeComponents/Footer";
import Header from "../../Common/HomeComponents/Header";
import ProfileSidebar from "../../Common/HomeComponents/ProfileSidebar";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import toast from "react-hot-toast";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { t } from "i18next";

const HelpAndSupport = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    subject: "",
    message: "",
    priority: "Low",
  });
  const [submitting, setSubmitting] = useState(false);

  const getSupport = async () => {
    try {
      setLoading(true);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "user/getSupportList",
        data: {
          search: "",
          page: 1,
          pageSize: 10,
          startDate: "",
          endDate: "",
        },
      });
      if (response?.results?.supportRequests) {
        setTickets(response.results.supportRequests);
      }
    } catch (error) {
      toast.error("Failed to fetch support tickets");
    } finally {
      setLoading(false);
    }
  };

  const createSupport = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const response = await callMiddleWare({
        method: "POST",
        endpoint: "user/createSupportTicket",
        data: {
          ...formData,
          countryCode: "+" + formData.phoneNumber.slice(0, formData.phoneNumber.indexOf(formData.phoneNumber.replace(/\D/g, ''))),
        },
      });

      if (response?.error === false) {
        toast.success("Support ticket created successfully");
        setFormData({
          fullName: "",
          email: "",
          phoneNumber: "",
          subject: "",
          message: "",
          priority: "Low",
        });
        getSupport(); // refresh tickets
      } else {
        toast.error(response?.message || "Failed to create ticket");
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    getSupport();
  }, []);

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
                      <h2>Help & Support</h2>
                      <p>Get Assistance and Find Answers to Your Queries</p>
                    </div>
                  </div>
                  <div className="col-md-auto mt-md-0 mt-2 proflebtns d-md-flex align-items-center">
                    <a
                      className="WhatsAppbtn me-md-3 px-3 d-flex align-items-center gap-2"
                      href="https://wa.me/96597698498?text=Hello%20there!%20I%20would%20like%20to%20know%20more%20about%20your%20services."
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img
                        src="/assets/img/whatsappIcon.png"
                        alt="WhatsApp"
                        style={{ width: "20px", height: "20px" }}
                      />
                      <span>WHATSAPP</span>
                    </a>


                    <a
                      className="authbtns1 px-3 mt-md-0 mt-2"
                      data-bs-toggle="modal"
                      data-bs-target="#needhelp"
                      href="javascript:void(0)"
                    >
                      NEED HELP
                    </a>
                  </div>
                </div>

                <div className="row">
                  {loading ? (
                    Array.from({ length: 2 }).map((_, idx) => (
                      <div className="col-md-6 mb-4" key={idx}>
                        <div className="helpsupportbox p-3">
                          <div className="skeleton h-5 w-1/2 mb-3"></div>
                          <div className="skeleton h-4 w-full mb-2"></div>
                          <div className="skeleton h-4 w-3/4"></div>
                        </div>
                      </div>
                    ))
                  ) : tickets.length > 0 ? (
                    tickets.map((ticket) => (
                      <div className="col-md-6 mb-4" key={ticket._id}>
                        <div className="helpsupportbox">
                          <div className="helpsupporttop d-flex justify-content-between align-items-center">
                            <h2>{ticket.subject || "No Subject"}</h2>
                            <div
                              className={`hlpbadge ${ticket.status === "Completed"
                                  ? "completedbadge"
                                  : "pendingbadge"
                                }`}
                            >
                              {ticket.status}
                            </div>
                          </div>
                          <div className="helpsupport_p">{ticket.message}</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted">No support tickets found</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />

      {/* Need Help Modal */}
      <div
        className="modal fade addtocartmodal needhelpmodal"
        id="needhelp"
        tabIndex={-1}
        aria-labelledby="exampleModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body position-relative">
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              />
              <div className="row">
                <div className="col-md-12 mb-4">
                  <div className="modalhead text-center">
                    <h2>Add Details</h2>
                    <p>Get Assistance and Find Answers to Your Queries</p>
                  </div>
                </div>
                <div className="col-md-12 mb-3">
                  <form className="authform row mx-0" onSubmit={createSupport}>
                    <div className="col-md-6 form-group mb-3">
                      <label className="labelinput">Full Name*</label>
                      <input
                        type="text"
                        className="form-control px-3"
                        placeholder="Enter name"
                        value={formData.fullName}
                        onChange={(e) =>
                          setFormData({ ...formData, fullName: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-md-6 form-group mb-3">
                      <label className="labelinput">Email Id*</label>
                      <input
                        type="email"
                        className="form-control px-3"
                        placeholder="Email Id"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput">{t('Phone Number')}*</label>
                      <PhoneInput
                        country={"in"}
                        value={formData.phoneNumber}
                        onChange={(phone) =>
                          setFormData({ ...formData, phoneNumber: phone })
                        }
                        inputStyle={{ width: "100%" }}
                        placeholder="Enter phone number"
                        enableSearch
                        required
                      />
                    </div>

                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput">{t('Subject')}</label>
                      <input
                        type="text"
                        className="form-control px-3"
                        placeholder="Subject"
                        value={formData.subject}
                        onChange={(e) =>
                          setFormData({ ...formData, subject: e.target.value })
                        }
                      />
                    </div>

                    <div className="col-md-12 form-group mb-4">
                      <label className="labelinput">{t('Message')}</label>
                      <textarea
                        className="form-control px-3 py-2"
                        placeholder="Type here..."
                        style={{ height: 86 }}
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-md-12 mb-0">
                      <div className="row justify-content-end">
                        <div className="col-md-3 mb-md-0 mb-2">
                          <button
                            type="button"
                            className="authbtns1 w-100"
                            data-bs-dismiss="modal"
                          >
                            {t('CANCEL')}
                          </button>
                        </div>
                        <div className="col-md-3">
                          <button
                            type="submit"
                            className="authbtns2 w-100"
                            disabled={submitting}
                            data-bs-dismiss="modal"
                          >
                            {submitting ? "Submitting..." : "SUBMIT"}
                          </button>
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
  );
};

export default HelpAndSupport;
