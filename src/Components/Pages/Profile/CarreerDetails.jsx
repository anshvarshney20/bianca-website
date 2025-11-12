import React, { useEffect, useState } from 'react'
import Header from '../../Common/HomeComponents/Header'
import ProfileSidebar from '../../Common/HomeComponents/ProfileSidebar'
import Footer from '../../Common/HomeComponents/Footer'
import { useParams } from 'react-router-dom'
import { callMiddleWare } from '../../httpServices/webHttpServices'
import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'
import toast from 'react-hot-toast'
import { t } from "i18next";

const CarreerDetails = () => {
    const { id } = useParams()
    const [job, setJob] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    // Form state
    const [formData, setFormData] = useState({
        fullName: '',
        phoneNumber: '',
        email: '',
        nationality: '',
        address: '',
        resume: null // Changed from 'image' to 'resume'
    })

    // Validation errors state
    const [formErrors, setFormErrors] = useState({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [filePreview, setFilePreview] = useState(null) // Changed from imagePreview
    const [fileName, setFileName] = useState('') // Added for file name display

    // Regex patterns for validation
    const validationPatterns = {
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        name: /^[a-zA-Z\s]{2,50}$/,
        address: /^.{10,200}$/
    }

    // Supported file types
    const supportedFileTypes = {
        images: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'],
        documents: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    }

    const getAllowedFileTypes = () => {
        return [...supportedFileTypes.images, ...supportedFileTypes.documents];
    }

    const getFileTypeDescription = () => {
        return "Supported formats: PDF, DOC, DOCX, JPG, PNG, GIF (Max size: 5MB)";
    }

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

    // Form validation function
    const validateForm = () => {
        const errors = {}

        // Full Name validation
        if (!formData.fullName.trim()) {
            errors.fullName = 'Full name is required'
        } else if (!validationPatterns.name.test(formData.fullName.trim())) {
            errors.fullName = 'Full name should contain only letters and be 2-50 characters long'
        }

        // Phone Number validation
        if (!formData.phoneNumber) {
            errors.phoneNumber = 'Phone number is required'
        } else if (formData.phoneNumber.length < 10) {
            errors.phoneNumber = 'Please enter a valid phone number'
        }

        // Email validation
        if (!formData.email.trim()) {
            errors.email = 'Email is required'
        } else if (!validationPatterns.email.test(formData.email.trim())) {
            errors.email = 'Please enter a valid email address'
        }

        // Nationality validation
        if (!formData.nationality) {
            errors.nationality = 'Nationality is required'
        }

        // Address validation
        if (!formData.address.trim()) {
            errors.address = 'Address is required'
        } else if (!validationPatterns.address.test(formData.address.trim())) {
            errors.address = 'Address should be 10-200 characters long'
        }

        // Resume validation (mandatory)
        if (!formData.resume) {
            errors.resume = 'Resume/CV is required'
        }

        return errors
    }

    // Handle input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))

        // Clear specific field error when user starts typing
        if (formErrors[name]) {
            setFormErrors(prev => ({
                ...prev,
                [name]: ''
            }))
        }
    }

    // Handle phone number change with country code
    const handlePhoneChange = (value, country) => {
        setFormData(prev => ({
            ...prev,
            phoneNumber: value.replace(country.dialCode, ''), // only the number part
            countryCode: country.dialCode                     // store country code separately
        }))

        if (formErrors.phoneNumber) {
            setFormErrors(prev => ({
                ...prev,
                phoneNumber: ''
            }))
        }
    }

    // Handle file upload - now supports both images and documents
    const handleFileUpload = (e) => {
        const file = e.target.files[0]

        if (file) {
            // Validate file type
            const allowedTypes = getAllowedFileTypes();
            if (!allowedTypes.includes(file.type)) {
                setFormErrors(prev => ({
                    ...prev,
                    resume: 'Please upload only PDF, DOC, DOCX, JPG, PNG, or GIF files'
                }))
                return
            }

            // Validate file size (5MB limit)
            if (file.size > 5 * 1024 * 1024) {
                setFormErrors(prev => ({
                    ...prev,
                    resume: 'File size should be less than 5MB'
                }))
                return
            }

            // Clear resume error
            setFormErrors(prev => ({
                ...prev,
                resume: ''
            }))

            // Set file
            setFormData(prev => ({
                ...prev,
                resume: file
            }))

            // Set file name for display
            setFileName(file.name)

            // Create preview for images only
            if (supportedFileTypes.images.includes(file.type)) {
                const reader = new FileReader()
                reader.onload = (e) => {
                    setFilePreview(e.target.result)
                }
                reader.readAsDataURL(file)
            } else {
                // For documents, show a document icon preview
                setFilePreview('/assets/img/document-icon.png') // You can add a document icon
            }
        }
    }

    // Remove uploaded file
    const removeFile = () => {
        setFormData(prev => ({
            ...prev,
            resume: null
        }))
        setFilePreview(null)
        setFileName('')
        document.getElementById('uploadfile').value = ''
    }

    // Get file icon based on type
    const getFileIcon = (fileType) => {
        if (supportedFileTypes.documents.includes(fileType)) {
            return '/assets/img/pdf-icon.png'; // Add PDF/document icon
        }
        return '/assets/img/image-icon.png'; // Add image icon
    }

    // Handle form submission
    const handleFormSubmit = async (e) => {
        e.preventDefault()

        const errors = validateForm()
        setFormErrors(errors)

        if (Object.keys(errors).length === 0) {
            setIsSubmitting(true)
            try {
                const submitData = new FormData()
                submitData.append('name', formData.fullName.trim())
                submitData.append('phone_number', formData.phoneNumber)
                submitData.append('country_code', formData.countryCode)
                submitData.append('email', formData.email.trim())
                submitData.append('country', formData.nationality)
                submitData.append('address', formData.address.trim())
                submitData.append('jobId', id)

                if (formData.resume) {
                    submitData.append('resume', formData.resume) // Changed from 'image' to 'resume'
                }

                const response = await callMiddleWare({
                    method: 'POST',
                    endpoint: 'analytics/applyJob',
                    data: submitData,
                })

                if (!response?.error) {
                    toast.success(response?.message)
                    getJobDetails(id)
                    document.getElementById('ccnnl').click()
                    // Reset form after successful submission
                    setFormData({
                        fullName: '',
                        phoneNumber: '',
                        email: '',
                        nationality: '',
                        address: '',
                        resume: null
                    })
                    setFilePreview(null)
                    setFileName('')
                }

            } catch (error) {
                console.error('Error submitting application:', error)
                toast.error('Failed to submit application. Please try again.')
            } finally {
                setIsSubmitting(false)
            }
        }
    }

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
                      {
                        job.isApplied ? (
                              <a className="authbtns1 active px-5" >Applied</a>
                        ):(
                              <a className="authbtns1 px-5" data-bs-toggle="modal" data-bs-target="#applyjob" href="javascript:void(0)">APPLY</a>
                        )
                      }
                    </div>
                </div>
                <div className="row">
                    <div className="col-md-12 mb-3">
                        <div className="careersbox position-relative d-block px-4 py-4">
                            <div className="carreerpost">{job.profile_en}</div>
                            <div className="location">Location: <span>{job.location}</span></div>
                            <div className="jobdescription border-bottom py-3">
                                <span>Job Description</span>
                                <div className="jobpara mt-1">
                                   {job.jobDescription_en}
                                </div>
                            </div>
                            <div className="jobdescription border-bottom py-3">
                                <span>Requirements</span>
                                <div className="jobpara mt-1">
                                    {job.jobRequirements_en}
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

                .form-error {
                    color: #dc3545;
                    font-size: 0.875rem;
                    margin-top: 0.25rem;
                }
                
                .form-control.error {
                    border-color: #dc3545;
                }
                
                .form-select.error {
                    border-color: #dc3545;
                }

                .file-preview-container {
                    position: relative;
                    display: flex;
                    align-items: center;
                    margin-top: 1rem;
                    padding: 1rem;
                    background: #f8f9fa;
                    border-radius: 8px;
                    border: 2px dashed #dee2e6;
                }

                .file-preview {
                    width: 60px;
                    height: 60px;
                    object-fit: contain;
                    margin-right: 1rem;
                }

                .file-info {
                    flex: 1;
                }

                .file-name {
                    font-weight: 600;
                    margin-bottom: 0.25rem;
                }

                .file-size {
                    font-size: 0.8rem;
                    color: #6c757d;
                }

                .remove-file-btn {
                    background: #dc3545;
                    color: white;
                    border: none;
                    border-radius: 50%;
                    width: 24px;
                    height: 24px;
                    font-size: 12px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .remove-file-btn:hover {
                    background: #c82333;
                }

                .upload-info {
                    font-size: 0.8rem;
                    color: #6c757d;
                    margin-top: 0.5rem;
                }

                .react-tel-input {
                    width: 100%;
                }

                .react-tel-input .form-control {
                    width: 100%;
                    height: calc(2.25rem + 2px);
                    padding: 0.375rem 0.75rem;
                    font-size: 1rem;
                    line-height: 1.5;
                    color: #495057;
                    background-color: #fff;
                    background-clip: padding-box;
                    border: 1px solid #ced4da;
                    border-radius: 0.25rem;
                }

                .react-tel-input .form-control:focus {
                    color: #495057;
                    background-color: #fff;
                    border-color: #80bdff;
                    outline: 0;
                    box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
                }

                .react-tel-input .form-control.error {
                    border-color: #dc3545;
                }
            `}</style>

            {/* Enhanced Modal with File Upload Support */}
            <div className="modal fade addtocartmodal needhelpmodal" id="applyjob" tabIndex={-1} aria-labelledby="exampleModalLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-body position-relative">
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" id='ccnnl' />
                            <div className="row">
                                <div className="col-md-12 mb-4">
                                    <div className="modalhead text-center">
                                        <h2>Add Details</h2>
                                        <p>Submit your updated resume and required details to complete your job application quickly and easily.</p>
                                    </div>
                                </div>
                                <div className="col-md-12 mb-3">
                                    <form className="authform row mx-0" onSubmit={handleFormSubmit}>
                                        {/* Full Name */}
                                        <div className="col-md-6 form-group mb-3">
                                            <label className="labelinput" htmlFor="fullName">Full Name*</label>
                                            <div className="position-relative">
                                                <input
                                                    type="text"
                                                    name="fullName"
                                                    className={`form-control px-3 ${formErrors.fullName ? 'error' : ''}`}
                                                    placeholder="Enter full name"
                                                    value={formData.fullName}
                                                    onChange={handleInputChange}
                                                />
                                                {formErrors.fullName && (
                                                    <div className="form-error">{formErrors.fullName}</div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Mobile Number with PhoneInput */}
                                        <div className="col-md-6 form-group mb-3">
                                            <label className="labelinput">Mobile Number*</label>
                                            <PhoneInput
                                                country={'us'}
                                                value={formData.countryCode + formData.phoneNumber}
                                                onChange={handlePhoneChange}
                                                inputClass={formErrors.phoneNumber ? 'error' : ''}
                                                containerClass="react-tel-input"
                                                enableSearch={true}
                                                disableSearchIcon={false}
                                            />

                                            {formErrors.phoneNumber && (
                                                <div className="form-error">{formErrors.phoneNumber}</div>
                                            )}
                                        </div>

                                        {/* Email */}
                                        <div className="col-md-6 form-group mb-3">
                                            <label className="labelinput" htmlFor="email">Email Id*</label>
                                            <div className="position-relative">
                                                <input
                                                    type="email"
                                                    name="email"
                                                    className={`form-control px-3 ${formErrors.email ? 'error' : ''}`}
                                                    placeholder="Enter email address"
                                                    value={formData.email}
                                                    onChange={handleInputChange}
                                                />
                                                {formErrors.email && (
                                                    <div className="form-error">{formErrors.email}</div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Nationality */}
                                        <div className="col-md-6 form-group mb-3">
                                            <label className="labelinput" htmlFor="nationality">Nationality*</label>
                                            <div className="position-relative">
                                                <select
                                                    name="nationality"
                                                    className={`form-select px-3 ${formErrors.nationality ? 'error' : ''}`}
                                                    value={formData.nationality}
                                                    onChange={handleInputChange}
                                                >
                                                    <option value="">Select Nationality</option>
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
                                                {formErrors.nationality && (
                                                    <div className="form-error">{formErrors.nationality}</div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Address */}
                                        <div className="col-md-12 form-group mb-4">
                                            <label className="labelinput" htmlFor="address">Address*</label>
                                            <div className="position-relative">
                                                <textarea
                                                    name="address"
                                                    className={`form-control px-3 ${formErrors.address ? 'error' : ''}`}
                                                    placeholder="House no. Building, Street, City, Country"
                                                    rows="3"
                                                    value={formData.address}
                                                    onChange={handleInputChange}
                                                />
                                                {formErrors.address && (
                                                    <div className="form-error">{formErrors.address}</div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Upload Resume/CV with Preview */}
                                        <div className="col-md-12 form-group mb-4">
                                            <label className="labelinput">Upload Resume/CV*</label>
                                            <div className="uploadboxmain">
                                                <input
                                                    type="file"
                                                    className="d-none"
                                                    id="uploadfile"
                                                    accept=".pdf,.doc,.docx,image/*"
                                                    onChange={handleFileUpload}
                                                />
                                                <label htmlFor="uploadfile">
                                                    <div className="text-center">
                                                        <img src="/assets/img/upload1.png" alt="Upload" />
                                                        <span>Upload Your Resume/CV</span>
                                                    </div>
                                                </label>
                                            </div>
                                            <div className="upload-info">
                                                {getFileTypeDescription()}
                                            </div>
                                            {formErrors.resume && (
                                                <div className="form-error">{formErrors.resume}</div>
                                            )}

                                            {/* File Preview */}
                                            {formData.resume && (
                                                <div className="file-preview-container">
                                                    <img 
                                                        src={filePreview} 
                                                        alt="Preview" 
                                                        className="file-preview" 
                                                        onError={(e) => {
                                                            e.target.src = '/assets/img/pdf.png'
                                                        }}
                                                    />
                                                    <div className="file-info">
                                                        <div className="file-name">{fileName}</div>
                                                        <div className="file-size">
                                                            {(formData.resume.size / 1024 / 1024).toFixed(2)} MB
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className="remove-file-btn"
                                                        onClick={removeFile}
                                                        title="Remove file"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {/* Submit Buttons */}
                                        <div className="col-md-12 mb-0">
                                            <div className="row justify-content-end">
                                                <div className="col-md-3 mb-md-0 mb-2">
                                                    <button
                                                        type="button"
                                                        id="ccncl"
                                                        className="authbtns1"
                                                        data-bs-dismiss="modal"
                                                        disabled={isSubmitting}
                                                    >
                                                        CANCEL
                                                    </button>
                                                </div>
                                                <div className="col-md-3">
                                                    <button
                                                        type="submit"
                                                        className="authbtns2"
                                                        disabled={isSubmitting}
                                                    >
                                                        {isSubmitting ? 'SUBMITTING...' : 'SUBMIT'}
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
    )
}

export default CarreerDetails