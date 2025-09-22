import React, { useEffect, useState } from 'react'
import Header from '../../Common/HomeComponents/Header'
import ProfileSidebar from '../../Common/HomeComponents/ProfileSidebar'
import Footer from '../../Common/HomeComponents/Footer'
import { useParams } from 'react-router-dom'
import { callMiddleWare } from '../../httpServices/webHttpServices'

const CarreerDetails = () => {
    const { id } = useParams()
    const [job, setJob] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const getJobDetails = async (id) => {
        try {
            setLoading(true)
            const response = await callMiddleWare({
                method: 'GET',
                endpoint: `analytics/getJobDetails`,
                id
            })
            setJob(response.results.job)
        } catch (error) {
            setError("Failed to load job details. Please try again later.")
            console.error("Error fetching job details:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (id) {
            getJobDetails(id)
        }
    }, [id])

    // Function to render skeleton loading UI
    const renderSkeleton = () => {
        return (
            <div className="profilerightpart">
                <div className="row mb-4 align-items-center">
                    <div className="col">
                        <div className="profileheadings">
                            <div className="skeleton-text skeleton-heading"></div>
                            <div className="skeleton-text skeleton-paragraph"></div>
                        </div>
                    </div>
                    <div className="col-md-auto mt-md-0 mt-2 proflebtns">
                        <div className="skeleton-button"></div>
                    </div>
                </div>
                <div className="row">
                    <div className="col-md-12 mb-3">
                        <div className="careersbox position-relative d-block px-4 py-4 skeleton-container">
                            <div className="skeleton-text skeleton-title"></div>
                            <div className="skeleton-text skeleton-subtitle"></div>
                            <div className="skeleton-text skeleton-paragraph border-bottom pb-2"></div>
                            <div className="jobdescription border-bottom py-3">
                                <div className="skeleton-text skeleton-subheading"></div>
                                <div className="skeleton-text skeleton-paragraph mt-1"></div>
                                <div className="skeleton-text skeleton-paragraph"></div>
                                <div className="skeleton-text skeleton-paragraph"></div>
                            </div>
                            <div className="jobdescription border-bottom py-3">
                                <div className="skeleton-text skeleton-subheading"></div>
                                <div className="skeleton-text skeleton-paragraph mt-1"></div>
                            </div>
                            <div className="row pt-3">
                                {[1, 2, 3].map(item => (
                                    <div className="col-md-6 mb-3" key={item}>
                                        <div className="jobdescription">
                                            <div className="skeleton-text skeleton-subheading"></div>
                                            <div className="skeleton-text skeleton-small mt-1"></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    // Function to render actual job details
    const renderJobDetails = () => {
        if (error) {
            return (
                <div className="profilerightpart">
                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>
                </div>
            )
        }

        if (!job) {
            return (
                <div className="profilerightpart">
                    <div className="alert alert-info" role="alert">
                        Job details not found.
                    </div>
                </div>
            )
        }

        return (
            <div className="profilerightpart">
                <div className="row mb-4 align-items-center">
                    <div className="col">
                        <div className="profileheadings">
                            <h2>Careers</h2>
                            <p>Unlock endless opportunities to learn, grow, and build a successful career.</p>
                        </div>
                    </div>
                    <div className="col-md-auto mt-md-0 mt-2 proflebtns">
                        <a className="authbtns1 px-5" data-bs-toggle="modal" data-bs-target="#applyjob" href="javascript:void(0)">APPLY</a>
                    </div>
                </div>
                <div className="row">
                    <div className="col-md-12 mb-3">
                        <div className="careersbox position-relative d-block px-4 py-4">
                            <div className="carreerpost">{job.profile_en}</div>
                            <div className="location">Location: <span>{job.location}</span></div>
                            <div className="jobpara mt-1 border-bottom pb-2">
                                We are looking for a talented {job.profile_en} to join our team in {job.location}. 
                                The ideal candidate will have experience in {job.jobRequirements_en} and be ready to contribute to our dynamic work environment.
                            </div>
                            <div className="jobdescription border-bottom py-3">
                                <span>Job Description</span>
                                <div className="jobpara mt-1">
                                    We are seeking a highly motivated and dedicated {job.profile_en} to join our team and contribute to the growth and success of our organization. 
                                    The ideal candidate will be responsible for handling daily tasks, managing projects efficiently, and collaborating with cross-functional teams to achieve company goals. 
                                    This role requires excellent problem-solving abilities, strong communication skills, and a proactive approach to challenges. 
                                    The candidate will also be expected to maintain high levels of accuracy, meet deadlines, and ensure quality in every aspect of their work. 
                                    By joining our team, you will have the opportunity to enhance your skills, take on new challenges, and grow within a supportive and dynamic environment where your contributions will make a real impact on our success.
                                </div>
                            </div>
                            <div className="jobdescription border-bottom py-3">
                                <span>Requirements</span>
                                <div className="jobpara mt-1">
                                    - {job.yearsOfExperience[0]}-{job.yearsOfExperience[1]} years of experience in {job.jobRequirements_en}<br />
                                    - Strong knowledge of fashion trends and market analysis<br />
                                    - Excellent negotiation and communication skills<br />
                                    - Ability to work in a {job.mode} work environment<br />
                                    - {job.availability === "immediate" ? "Immediate" : "Notice period"} availability
                                </div>
                            </div>
                            <div className="row pt-3">
                                <div className="col-md-6 mb-3">
                                    <div className="jobdescription">
                                        <span>Experience</span>
                                        <div className="jobpara mt-1">{job.yearsOfExperience[0]} - {job.yearsOfExperience[1]} years</div>
                                    </div>
                                </div>
                                <div className="col-md-6 mb-3">
                                    <div className="jobdescription">
                                        <span>Availability</span>
                                        <div className="jobpara mt-1">{job.availability === "notice" ? "Notice Period" : "Immediate"}</div>
                                    </div>
                                </div>
                                <div className="col-md-6 mb-3">
                                    <div className="jobdescription">
                                        <span>Work Mode</span>
                                        <div className="jobpara mt-1">{job.mode.charAt(0).toUpperCase() + job.mode.slice(1)}</div>
                                    </div>
                                </div>
                                <div className="col-md-6 mb-3">
                                    <div className="jobdescription">
                                        <span>Salary</span>
                                        <div className="jobpara mt-1">${job.salary}K/year</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <>
            <Header />
            <div className="myprofilepage py-lg-5 py-md-4 py-4">
                <div className="container">
                    <div className="row">
                        <ProfileSidebar />
                        <div className="col-auto profilerightcol">
                            {loading ? renderSkeleton() : renderJobDetails()}
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
            
            <style jsx>{`
                .skeleton-container {
                    background: #f8f9fa;
                }
                .skeleton-text {
                    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                    background-size: 200% 100%;
                    animation: loading 1.5s infinite;
                    border-radius: 4px;
                    height: 1em;
                    margin-bottom: 0.5rem;
                }
                .skeleton-heading {
                    height: 2rem;
                    width: 40%;
                    margin-bottom: 1rem;
                }
                .skeleton-title {
                    height: 2rem;
                    width: 60%;
                    margin-bottom: 1rem;
                }
                .skeleton-subtitle {
                    height: 1.5rem;
                    width: 40%;
                    margin-bottom: 1rem;
                }
                .skeleton-subheading {
                    height: 1.5rem;
                    width: 30%;
                    margin-bottom: 1rem;
                }
                .skeleton-paragraph {
                    height: 1rem;
                    width: 100%;
                }
                .skeleton-small {
                    height: 1rem;
                    width: 30%;
                }
                .skeleton-button {
                    height: 3rem;
                    width: 120px;
                    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                    background-size: 200% 100%;
                    animation: loading 1.5s infinite;
                    border-radius: 4px;
                }
                @keyframes loading {
                    0% {
                        background-position: 200% 0;
                    }
                    100% {
                        background-position: -200% 0;
                    }
                }
            `}</style>

        <div className="modal fade addtocartmodal needhelpmodal" id="applyjob" tabIndex={-1} aria-labelledby="exampleModalLabel" aria-hidden="true">
  <div className="modal-dialog modal-dialog-centered">
    <div className="modal-content">
      <div className="modal-body position-relative">
        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" />
        <div className="row">
          <div className="col-md-12 mb-4">
            <div className="modalhead text-center">
              <h2>Add Details</h2>
              <p>Submit your updated resume and required details to complete your  job application quickly and easily.</p>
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
                <label className="labelinput" htmlFor>Mobile Number</label>
                <div className="row">
                  <div className="col-auto pe-0">
                    <div className="countrycode">
                      <select name="country_code" className="form-select" id="country_code">
                        <option value={+91}>+91</option>
                        <option value={+966}>+966</option>
                        <option value={+971} selected>+971</option>
                        <option value={+1}>+1</option>
                        <option value={+44}>+44</option>
                        <option value={+61}>+61</option>
                        <option value={+81}>+81</option>
                        <option value={+49}>+49</option>
                        <option value={+33}>+33</option>
                        <option value={+39}>+39</option>
                      </select>
                    </div>
                  </div>
                  <div className="col">
                    <div className="position-relative">
                      <input type="text" className="form-control" placeholder="Enter here" />
                      <img className="inputicon" src="/assets/img/phone.png" alt />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-6 form-group mb-3">
                <label className="labelinput" htmlFor>Email Id*</label>
                <div className="position-relative">
                  <input type="text" className="form-control px-3" placeholder="Email Id" />
                </div>
              </div>
              <div className="col-md-6 form-group mb-3">
                <label className="labelinput" htmlFor>Nationality</label>
                <div className="position-relative">
                  <select className="form-select px-3">
                    <option value>Select</option>
                    <option value="afghan">Afghan</option>
                    <option value="albanian">Albanian</option>
                    <option value="algerian">Algerian</option>
                    <option value="american">American</option>
                    <option value="argentinian">Argentinian</option>
                    <option value="australian">Australian</option>
                    <option value="austrian">Austrian</option>
                    <option value="bangladeshi">Bangladeshi</option>
                    <option value="belgian">Belgian</option>
                    <option value="brazilian">Brazilian</option>
                    <option value="british">British</option>
                    <option value="canadian">Canadian</option>
                    <option value="chinese">Chinese</option>
                    <option value="egyptian">Egyptian</option>
                    <option value="french">French</option>
                    <option value="german">German</option>
                    <option value="greek">Greek</option>
                    <option value="indian">Indian</option>
                    <option value="indonesian">Indonesian</option>
                    <option value="iranian">Iranian</option>
                    <option value="iraqi">Iraqi</option>
                    <option value="irish">Irish</option>
                    <option value="italian">Italian</option>
                    <option value="japanese">Japanese</option>
                    <option value="jordanian">Jordanian</option>
                    <option value="kenyan">Kenyan</option>
                    <option value="kuwaiti">Kuwaiti</option>
                    <option value="lebanese">Lebanese</option>
                    <option value="malaysian">Malaysian</option>
                    <option value="mexican">Mexican</option>
                    <option value="moroccan">Moroccan</option>
                    <option value="nepali">Nepali</option>
                    <option value="newzealander">New Zealander</option>
                    <option value="nigerian">Nigerian</option>
                    <option value="pakistani">Pakistani</option>
                    <option value="palestinian">Palestinian</option>
                    <option value="philippine">Philippine</option>
                    <option value="polish">Polish</option>
                    <option value="portuguese">Portuguese</option>
                    <option value="qatari">Qatari</option>
                    <option value="romanian">Romanian</option>
                    <option value="russian">Russian</option>
                    <option value="saudi">Saudi</option>
                    <option value="singaporean">Singaporean</option>
                    <option value="southafrican">South African</option>
                    <option value="southkorean">South Korean</option>
                    <option value="spanish">Spanish</option>
                    <option value="srilankan">Sri Lankan</option>
                    <option value="sudanese">Sudanese</option>
                    <option value="syrian">Syrian</option>
                    <option value="thai">Thai</option>
                    <option value="turkish">Turkish</option>
                    <option value="ukrainian">Ukrainian</option>
                    <option value="emirati">Emirati</option>
                    <option value="vietnamese">Vietnamese</option>
                    <option value="yemeni">Yemeni</option>
                  </select>
                </div>
              </div>
              <div className="col-md-12 form-group mb-4">
                <label className="labelinput" htmlFor>Address*</label>
                <div className="position-relative">
                  <input type="text" className="form-control px-3" placeholder="House no. Building, Street" />
                </div>
              </div>
              <div className="col-md-12 form-group mb-4">
                <label className="labelinput" htmlFor>Upload Image</label>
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

export default CarreerDetails