import React, { useEffect, useState } from 'react'
import Header from '../../Common/HomeComponents/Header'
import ProfileSidebar from '../../Common/HomeComponents/ProfileSidebar'
import Footer from '../../Common/HomeComponents/Footer'
import { useParams } from 'react-router-dom'
import { callMiddleWare } from '../../httpServices/webHttpServices'
import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'
import toast from 'react-hot-toast'
import { useTranslation } from "react-i18next";
import i18n from '../../../i18n'

const CarreerDetails = () => {
    const { t } = useTranslation();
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
        resume: null
    })

    // Validation errors state
    const [formErrors, setFormErrors] = useState({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [filePreview, setFilePreview] = useState(null)
    const [fileName, setFileName] = useState('')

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
        return t('career.supportedFormats');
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
            setError(t('career.failedToLoadJobDetails'))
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
            errors.fullName = t('career.errors.fullNameRequired')
        } else if (!validationPatterns.name.test(formData.fullName.trim())) {
            errors.fullName = t('career.errors.fullNameInvalid')
        }

        // Phone Number validation
        if (!formData.phoneNumber) {
            errors.phoneNumber = t('career.errors.phoneRequired')
        } else if (formData.phoneNumber.length < 10) {
            errors.phoneNumber = t('career.errors.phoneInvalid')
        }

        // Email validation
        if (!formData.email.trim()) {
            errors.email = t('career.errors.emailRequired')
        } else if (!validationPatterns.email.test(formData.email.trim())) {
            errors.email = t('career.errors.emailInvalid')
        }

        // Nationality validation
        if (!formData.nationality) {
            errors.nationality = t('career.errors.nationalityRequired')
        }

        // Address validation
        if (!formData.address.trim()) {
            errors.address = t('career.errors.addressRequired')
        } else if (!validationPatterns.address.test(formData.address.trim())) {
            errors.address = t('career.errors.addressInvalid')
        }

        // Resume validation (mandatory)
        if (!formData.resume) {
            errors.resume = t('career.errors.resumeRequired')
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
            phoneNumber: value.replace(country.dialCode, ''),
            countryCode: country.dialCode
        }))

        if (formErrors.phoneNumber) {
            setFormErrors(prev => ({
                ...prev,
                phoneNumber: ''
            }))
        }
    }

    // Handle file upload
    const handleFileUpload = (e) => {
        const file = e.target.files[0]

        if (file) {
            const allowedTypes = getAllowedFileTypes();
            if (!allowedTypes.includes(file.type)) {
                setFormErrors(prev => ({
                    ...prev,
                    resume: t('career.errors.invalidFileType')
                }))
                return
            }

            if (file.size > 5 * 1024 * 1024) {
                setFormErrors(prev => ({
                    ...prev,
                    resume: t('career.errors.fileSizeExceeded')
                }))
                return
            }

            setFormErrors(prev => ({
                ...prev,
                resume: ''
            }))

            setFormData(prev => ({
                ...prev,
                resume: file
            }))

            setFileName(file.name)

            if (supportedFileTypes.images.includes(file.type)) {
                const reader = new FileReader()
                reader.onload = (e) => {
                    setFilePreview(e.target.result)
                }
                reader.readAsDataURL(file)
            } else {
                setFilePreview('/assets/img/document-icon.png')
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
                    submitData.append('resume', formData.resume)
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
                toast.error(t('career.errors.submissionFailed'))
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
                        {t('career.jobNotFound')}
                    </div>
                </div>
            )
        }

        return (
            <div className="profilerightpart">
                <div className="row mb-4 align-items-center">
                    <div className="col">
                        <div className="profileheadings">
                            <h2>{t('career.title')}</h2>
                            <p>{t('career.subtitle')}</p>
                        </div>
                    </div>
                    <div className="col-md-auto mt-md-0 mt-2 proflebtns">
                      {
                        job.isApplied ? (
                              <a className="authbtns1 active px-5" >{t('career.applied')}</a>
                        ):(
                              <a className="authbtns1 px-5" data-bs-toggle="modal" data-bs-target="#applyjob" href="javascript:void(0)">{t('career.apply')}</a>
                        )
                      }
                    </div>
                </div>
                <div className="row">
                    <div className="col-md-12 mb-3">
                        <div className="careersbox position-relative d-block px-4 py-4">
                            <div className="carreerpost">{i18n.language === 'ar' ? job.profile_ar : job.profile_en}</div>
                            <div className="location">{t('career.location')}: <span>{job.location}</span></div>
                            <div className="jobdescription border-bottom py-3">
                                <span>{t('career.jobDescription')}</span>
                                <div className="jobpara mt-1">
                                   {i18n.language === 'ar' ? job.jobDescription_ar : job.jobDescription_en}
                                </div>
                            </div>
                            <div className="jobdescription border-bottom py-3">
                                <span>{t('career.requirements')}</span>
                                <div className="jobpara mt-1">
                                    {i18n.language === 'ar' ? job.jobRequirements_ar : job.jobRequirements_en}
                                </div>
                            </div>
                            <div className="row pt-3">
                                <div className="col-md-6 mb-3">
                                    <div className="jobdescription">
                                        <span>{t('career.experience')}</span>
                                        <div className="jobpara mt-1">{job.yearsOfExperience[0]} - {job.yearsOfExperience[1]} {t('career.years')}</div>
                                    </div>
                                </div>
                                <div className="col-md-6 mb-3">
                                    <div className="jobdescription">
                                        <span>{t('career.availability')}</span>
                                        <div className="jobpara mt-1">{job.availability === "notice" ? t('career.noticePeriod') : t('career.immediate')}</div>
                                    </div>
                                </div>
                                <div className="col-md-6 mb-3">
                                    <div className="jobdescription">
                                        <span>{t('career.workMode')}</span>
                                        <div className="jobpara mt-1">
                                            {job.mode === "remote" ? t('career.remote') : 
                                             job.mode === "office" ? t('career.office') : 
                                             t('career.hybrid')}
                                        </div>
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
                                        <h2>{t('career.addDetails')}</h2>
                                        <p>{t('career.modalDescription')}</p>
                                    </div>
                                </div>
                                <div className="col-md-12 mb-3">
                                    <form className="authform row mx-0" onSubmit={handleFormSubmit}>
                                        {/* Full Name */}
                                        <div className="col-md-6 form-group mb-3">
                                            <label className="labelinput" htmlFor="fullName">{t('career.fullName')}*</label>
                                            <div className="position-relative">
                                                <input
                                                    type="text"
                                                    name="fullName"
                                                    className={`form-control px-3 ${formErrors.fullName ? 'error' : ''}`}
                                                    placeholder={t('career.placeholders.fullName')}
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
                                            <label className="labelinput">{t('career.mobileNumber')}*</label>
                                            <PhoneInput
                                                country={i18n.language === 'ar' ? 'sa' : 'us'}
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
                                            <label className="labelinput" htmlFor="email">{t('career.email')}*</label>
                                            <div className="position-relative">
                                                <input
                                                    type="email"
                                                    name="email"
                                                    className={`form-control px-3 ${formErrors.email ? 'error' : ''}`}
                                                    placeholder={t('career.placeholders.email')}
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
                                            <label className="labelinput" htmlFor="nationality">{t('career.nationality')}*</label>
                                            <div className="position-relative">
                                                <select
                                                    name="nationality"
                                                    className={`form-select px-3 ${formErrors.nationality ? 'error' : ''}`}
                                                    value={formData.nationality}
                                                    onChange={handleInputChange}
                                                >
                                                    <option value="">{t('career.selectNationality')}</option>
                                                    <option value="afghan">{t('nationalities.afghan')}</option>
                                                    <option value="albanian">{t('nationalities.albanian')}</option>
                                                    <option value="algerian">{t('nationalities.algerian')}</option>
                                                    <option value="american">{t('nationalities.american')}</option>
                                                    <option value="argentinian">{t('nationalities.argentinian')}</option>
                                                    <option value="australian">{t('nationalities.australian')}</option>
                                                    <option value="austrian">{t('nationalities.austrian')}</option>
                                                    <option value="bangladeshi">{t('nationalities.bangladeshi')}</option>
                                                    <option value="belgian">{t('nationalities.belgian')}</option>
                                                    <option value="brazilian">{t('nationalities.brazilian')}</option>
                                                    <option value="british">{t('nationalities.british')}</option>
                                                    <option value="canadian">{t('nationalities.canadian')}</option>
                                                    <option value="chinese">{t('nationalities.chinese')}</option>
                                                    <option value="egyptian">{t('nationalities.egyptian')}</option>
                                                    <option value="french">{t('nationalities.french')}</option>
                                                    <option value="german">{t('nationalities.german')}</option>
                                                    <option value="greek">{t('nationalities.greek')}</option>
                                                    <option value="indian">{t('nationalities.indian')}</option>
                                                    <option value="indonesian">{t('nationalities.indonesian')}</option>
                                                    <option value="iranian">{t('nationalities.iranian')}</option>
                                                    <option value="iraqi">{t('nationalities.iraqi')}</option>
                                                    <option value="irish">{t('nationalities.irish')}</option>
                                                    <option value="italian">{t('nationalities.italian')}</option>
                                                    <option value="japanese">{t('nationalities.japanese')}</option>
                                                    <option value="jordanian">{t('nationalities.jordanian')}</option>
                                                    <option value="kenyan">{t('nationalities.kenyan')}</option>
                                                    <option value="kuwaiti">{t('nationalities.kuwaiti')}</option>
                                                    <option value="lebanese">{t('nationalities.lebanese')}</option>
                                                    <option value="malaysian">{t('nationalities.malaysian')}</option>
                                                    <option value="mexican">{t('nationalities.mexican')}</option>
                                                    <option value="moroccan">{t('nationalities.moroccan')}</option>
                                                    <option value="nepali">{t('nationalities.nepali')}</option>
                                                    <option value="newzealander">{t('nationalities.newzealander')}</option>
                                                    <option value="nigerian">{t('nationalities.nigerian')}</option>
                                                    <option value="pakistani">{t('nationalities.pakistani')}</option>
                                                    <option value="palestinian">{t('nationalities.palestinian')}</option>
                                                    <option value="philippine">{t('nationalities.philippine')}</option>
                                                    <option value="polish">{t('nationalities.polish')}</option>
                                                    <option value="portuguese">{t('nationalities.portuguese')}</option>
                                                    <option value="qatari">{t('nationalities.qatari')}</option>
                                                    <option value="romanian">{t('nationalities.romanian')}</option>
                                                    <option value="russian">{t('nationalities.russian')}</option>
                                                    <option value="saudi">{t('nationalities.saudi')}</option>
                                                    <option value="singaporean">{t('nationalities.singaporean')}</option>
                                                    <option value="southafrican">{t('nationalities.southafrican')}</option>
                                                    <option value="southkorean">{t('nationalities.southkorean')}</option>
                                                    <option value="spanish">{t('nationalities.spanish')}</option>
                                                    <option value="srilankan">{t('nationalities.srilankan')}</option>
                                                    <option value="sudanese">{t('nationalities.sudanese')}</option>
                                                    <option value="syrian">{t('nationalities.syrian')}</option>
                                                    <option value="thai">{t('nationalities.thai')}</option>
                                                    <option value="turkish">{t('nationalities.turkish')}</option>
                                                    <option value="ukrainian">{t('nationalities.ukrainian')}</option>
                                                    <option value="emirati">{t('nationalities.emirati')}</option>
                                                    <option value="vietnamese">{t('nationalities.vietnamese')}</option>
                                                    <option value="yemeni">{t('nationalities.yemeni')}</option>
                                                </select>
                                                {formErrors.nationality && (
                                                    <div className="form-error">{formErrors.nationality}</div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Address */}
                                        <div className="col-md-12 form-group mb-4">
                                            <label className="labelinput" htmlFor="address">{t('career.address')}*</label>
                                            <div className="position-relative">
                                                <textarea
                                                    name="address"
                                                    className={`form-control px-3 ${formErrors.address ? 'error' : ''}`}
                                                    placeholder={t('career.placeholders.address')}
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
                                            <label className="labelinput">{t('career.uploadResume')}*</label>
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
                                                        <span>{t('career.uploadYourResume')}</span>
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
                                                        title={t('career.removeFile')}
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
                                                        {t('career.cancel')}
                                                    </button>
                                                </div>
                                                <div className="col-md-3">
                                                    <button
                                                        type="submit"
                                                        className="authbtns2"
                                                        disabled={isSubmitting}
                                                    >
                                                        {isSubmitting ? t('career.submitting') : t('career.submit')}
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