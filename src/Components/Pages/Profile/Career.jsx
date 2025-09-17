import React from 'react'
import Header from '../../Common/HomeComponents/Header'
import ProfileSidebar from '../../Common/HomeComponents/ProfileSidebar'
import Footer from '../../Common/HomeComponents/Footer'

const Career = () => {
  return (
<>
  <Header />
            <div className="myprofilepage py-lg-5 py-md-4 py-4">
                <div className="container">
                    <div className="row">
                        <ProfileSidebar />
   <div className="col-auto profilerightcol">
  <div className="profilerightpart">
    <div className="row mb-md-4 mb-2 align-items-center">
      <div className="col">
        <div className="profileheadings">
          <h2>Careers</h2>
          <p>Unlock endless opportunities to learn, grow, and build a successful.</p>
        </div>
      </div>
    </div>
    <div className="row">
      <div className="careerstabs">
        <nav>
          <div className="nav nav-tabs" id="nav-tab" role="tablist">
            <button className="nav-link active" id="nav-home1-tab" data-bs-toggle="tab" data-bs-target="#nav-home1" type="button" role="tab" aria-controls="nav-home1" aria-selected="true">Available Jobs</button>
            <button className="nav-link" id="nav-profile1-tab" data-bs-toggle="tab" data-bs-target="#nav-profile1" type="button" role="tab" aria-controls="nav-profile1" aria-selected="false">My Job Request</button> 
          </div>
        </nav>
        <div className="tab-content mt-4" id="nav-tabContent">
          <div className="tab-pane fade show active" id="nav-home1" role="tabpanel" aria-labelledby="nav-home1-tab">
            <div className="row">
              {/* Senior Product Designer */}
              <div className="col-md-6 mb-3">
                <a href="career-details.html" className="careersbox position-relative d-block">
                  <div className="carreerpost">Senior Product Designer</div>
                  <div className="location">Location: <span>Qatar</span></div>
                  <div className="d-flex mt-3">
                    <div className="jobtype">Full time</div>
                    <div className="jobtype">Remote</div>
                  </div>
                </a>
              </div>
              {/* Senior Product Designer with Expires Soon */}
              <div className="col-md-6 mb-3">
                <a href="career-details.html" className="careersbox position-relative d-block">
                  <div className="carreerpost">Senior Product Designer</div>
                  <div className="location">Location: <span>Qatar</span></div>
                  <div className="d-flex mt-3">
                    <div className="jobtype">Full time</div>
                    <div className="jobtype">Remote</div>
                  </div>
                  <span className="badge bg-warning text-dark position-absolute"><img src="assets/img/info.png" alt /> Expires Soon</span>
                </a>
              </div>
              {/* Junior UX Researcher */}
              <div className="col-md-6 mb-3">
                <a href="career-details.html" className="careersbox position-relative d-block">
                  <div className="carreerpost">Junior UX Researcher</div>
                  <div className="location">Location: <span>Canada</span></div>
                  <div className="d-flex mt-3">
                    <div className="jobtype">Part time</div>
                    <div className="jobtype">On-site</div>
                  </div>
                </a>
              </div>
              {/* Lead UI Developer */}
              <div className="col-md-6 mb-3">
                <a href="career-details.html" className="careersbox position-relative d-block">
                  <div className="carreerpost">Lead UI Developer</div>
                  <div className="location">Location: <span>Germany</span></div>
                  <div className="d-flex mt-3">
                    <div className="jobtype">Full time</div>
                    <div className="jobtype">Hybrid</div>
                  </div>
                </a>
              </div>
              {/* Graphic Designer with Expires Soon */}
              <div className="col-md-6 mb-3">
                <a href="career-details.html" className="careersbox position-relative d-block">
                  <div className="carreerpost">Graphic Designer</div>
                  <div className="location">Location: <span>USA</span></div>
                  <div className="d-flex mt-3">
                    <div className="jobtype">Contract</div>
                    <div className="jobtype">Remote</div>
                  </div>
                  <span className="badge bg-warning text-dark position-absolute"><img src="assets/img/info.png" alt />Expires Soon</span>
                </a>
              </div>
              {/* Senior Product Manager with Applied */}
              <div className="col-md-6 mb-3">
                <a href="career-details.html" className="careersbox position-relative d-block">
                  <div className="carreerpost">Senior Product Manager</div>
                  <div className="location">Location: <span>Australia</span></div>
                  <div className="d-flex mt-3">
                    <div className="jobtype">Full time</div>
                    <div className="jobtype">On-site</div>
                  </div>
                  <span className="badge bg-success position-absolute"><img src="assets/img/tickkk.png" alt /> Applied</span>
                </a>
              </div>
              {/* UX/UI Designer */}
              <div className="col-md-6 mb-3">
                <a href="career-details.html" className="careersbox position-relative d-block">
                  <div className="carreerpost">UX/UI Designer</div>
                  <div className="location">Location: <span>UK</span></div>
                  <div className="d-flex mt-3">
                    <div className="jobtype">Freelance</div>
                    <div className="jobtype">Remote</div>
                  </div>
                </a>
              </div>
              {/* Data Analyst */}
              <div className="col-md-6 mb-3">
                <a href="career-details.html" className="careersbox position-relative d-block">
                  <div className="carreerpost">Data Analyst</div>
                  <div className="location">Location: <span>Singapore</span></div>
                  <div className="d-flex mt-3">
                    <div className="jobtype">Full time</div>
                    <div className="jobtype">On-site</div>
                  </div>
                </a>
              </div>
            </div>
          </div>
          <div className="tab-pane fade" id="nav-profile1" role="tabpanel" aria-labelledby="nav-profile1-tab">
            <div className="row">
              <div className="col-md-6 mb-3">
                <a href="#" className="careersbox position-relative d-block">
                  <div className="requestacceptet">Accepted</div>
                  <div className="carreerpost">Senior Product Manager</div>
                  <div className="location">Applied: <span>20 July, 2025</span></div>
                </a>
              </div>
              <div className="col-md-6 mb-3">
                <a href="#" className="careersbox position-relative d-block">
                  <div className="requestacceptet">Accepted</div>
                  <div className="carreerpost">Senior Product Manager</div>
                  <div className="location">Applied: <span>20 July, 2025</span></div>
                </a>
              </div>
              <div className="col-md-6 mb-3">
                <a href="#" className="careersbox position-relative d-block">
                  <div className="requestacceptet">Accepted</div>
                  <div className="carreerpost">Junior Product Designer</div>
                  <div className="location">Applied: <span>20 July, 2025</span></div>
                </a>
              </div>
              <div className="col-md-6 mb-3">
                <a href="#" className="careersbox position-relative d-block">
                  <div className="requestacceptet">Interviewing</div>
                  <div className="carreerpost">Mid-level UX Designer</div>
                  <div className="location">Applied: <span>20 July, 2025</span></div>
                </a>
              </div>
              {/* Lead UX Researcher */}
              <div className="col-md-6 mb-3">
                <a href="#" className="careersbox position-relative d-block">
                  <div className="requestacceptet">Accepted</div>
                  <div className="carreerpost">Lead UX Researcher</div>
                  <div className="location">Applied: <span>20 July, 2025</span></div>
                </a>
              </div>
              {/* Product Marketing Specialist */}
              <div className="col-md-6 mb-3">
                <a href="#" className="careersbox position-relative d-block">
                  <div className="requestacceptet">Accepted</div>
                  <div className="carreerpost">Product Marketing Specialist</div>
                  <div className="location">Applied: <span>20 July, 2025</span></div>
                </a>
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
            <Footer />
</>
  )
}

export default Career
