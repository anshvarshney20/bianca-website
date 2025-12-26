import React, { useCallback, useState } from 'react'
import { useForm, Controller } from 'react-hook-form';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import Swal from 'sweetalert2';
import { callMiddleWare } from '../../httpServices/webHttpServices';
import { t } from "i18next";

const ForgetPassword = ({ navigateTo, setphoneNumber, setmail, setOtpScreen }) => {
  const [loading, setLoading] = useState(false);
  const [loginMethod, setLoginMethod] = useState("phone");
  
  const { register, handleSubmit, watch, setValue, resetField, control, formState: { errors } } = useForm({
    defaultValues: { phone: "", email: "" },
  });

  const phoneValue = watch("phone");
  const emailValue = watch("email");

  const showToast = (type, message) => {
    Swal.fire({
      toast: true,
      icon: type,
      position: "top-end",
      title: message,
      showConfirmButton: false,
      timerProgressBar: true,
      timer: 3000,
    });
  };

  const toggleLoginMethod = (method) => {
    setLoginMethod(method);
    if (method === "phone") {
      resetField("email");
    } else {
      resetField("phone");
    }
  };

  const validatePhoneNumber = (phone) => {
    // More robust phone validation - check if it's at least 7 digits after country code
    if (!phone || phone.length < 7) return false;
    
    // Remove country code and check if remaining digits are valid
    const phoneDigits = phone.replace(/^\d{1,4}/, ''); // Remove country code (1-4 digits)
    return phoneDigits.length >= 7 && phoneDigits.length <= 15;
  };

  const parsePhoneFromFormatted = (formattedPhone) => {
    if (!formattedPhone) return { countryCode: '', nationalNumber: '' };
    
    // react-phone-input-2 returns the phone number in format like "919876543210"
    const digits = formattedPhone.replace(/\D/g, '');
    
    // Country code mapping for accurate extraction
    const countryCodeMap = {
      '1': 1,    // US, Canada
      '7': 1,    // Russia, Kazakhstan
      '20': 2,   // Egypt
      '27': 2,   // South Africa
      '30': 2,   // Greece
      '31': 2,   // Netherlands
      '32': 2,   // Belgium
      '33': 2,   // France
      '34': 2,   // Spain
      '36': 2,   // Hungary
      '39': 2,   // Italy
      '40': 2,   // Romania
      '41': 2,   // Switzerland
      '43': 2,   // Austria
      '44': 2,   // UK
      '45': 2,   // Denmark
      '46': 2,   // Sweden
      '47': 2,   // Norway
      '48': 2,   // Poland
      '49': 2,   // Germany
      '51': 2,   // Peru
      '52': 2,   // Mexico
      '53': 2,   // Cuba
      '54': 2,   // Argentina
      '55': 2,   // Brazil
      '56': 2,   // Chile
      '57': 2,   // Colombia
      '58': 2,   // Venezuela
      '60': 2,   // Malaysia
      '61': 2,   // Australia
      '62': 2,   // Indonesia
      '63': 2,   // Philippines
      '64': 2,   // New Zealand
      '65': 2,   // Singapore
      '66': 2,   // Thailand
      '81': 2,   // Japan
      '82': 2,   // South Korea
      '84': 2,   // Vietnam
      '86': 2,   // China
      '90': 2,   // Turkey
      '91': 2,   // India
      '92': 2,   // Pakistan
      '93': 2,   // Afghanistan
      '94': 2,   // Sri Lanka
      '95': 2,   // Myanmar
      '98': 2,   // Iran
      '212': 3,  // Morocco
      '213': 3,  // Algeria
      '216': 3,  // Tunisia
      '218': 3,  // Libya
      '220': 3,  // Gambia
      '221': 3,  // Senegal
      '222': 3,  // Mauritania
      '223': 3,  // Mali
      '224': 3,  // Guinea
      '225': 3,  // Ivory Coast
      '226': 3,  // Burkina Faso
      '227': 3,  // Niger
      '228': 3,  // Togo
      '229': 3,  // Benin
      '230': 3,  // Mauritius
      '231': 3,  // Liberia
      '232': 3,  // Sierra Leone
      '233': 3,  // Ghana
      '234': 3,  // Nigeria
      '235': 3,  // Chad
      '236': 3,  // Central African Republic
      '237': 3,  // Cameroon
      '238': 3,  // Cape Verde
      '239': 3,  // Sao Tome and Principe
      '240': 3,  // Equatorial Guinea
      '241': 3,  // Gabon
      '242': 3,  // Republic of the Congo
      '243': 3,  // Democratic Republic of the Congo
      '244': 3,  // Angola
      '245': 3,  // Guinea-Bissau
      '246': 3,  // British Indian Ocean Territory
      '247': 3,  // Ascension Island
      '248': 3,  // Seychelles
      '249': 3,  // Sudan
      '250': 3,  // Rwanda
      '251': 3,  // Ethiopia
      '252': 3,  // Somalia
      '253': 3,  // Djibouti
      '254': 3,  // Kenya
      '255': 3,  // Tanzania
      '256': 3,  // Uganda
      '257': 3,  // Burundi
      '258': 3,  // Mozambique
      '260': 3,  // Zambia
      '261': 3,  // Madagascar
      '262': 3,  // Reunion
      '263': 3,  // Zimbabwe
      '264': 3,  // Namibia
      '265': 3,  // Malawi
      '266': 3,  // Lesotho
      '267': 3,  // Botswana
      '268': 3,  // Swaziland
      '269': 3,  // Comoros
      '290': 3,  // Saint Helena
      '291': 3,  // Eritrea
      '297': 3,  // Aruba
      '298': 3,  // Faroe Islands
      '299': 3,  // Greenland
      '350': 3,  // Gibraltar
      '351': 3,  // Portugal
      '352': 3,  // Luxembourg
      '353': 3,  // Ireland
      '354': 3,  // Iceland
      '355': 3,  // Albania
      '356': 3,  // Malta
      '357': 3,  // Cyprus
      '358': 3,  // Finland
      '359': 3,  // Bulgaria
      '370': 3,  // Lithuania
      '371': 3,  // Latvia
      '372': 3,  // Estonia
      '373': 3,  // Moldova
      '374': 3,  // Armenia
      '375': 3,  // Belarus
      '376': 3,  // Andorra
      '377': 3,  // Monaco
      '378': 3,  // San Marino
      '380': 3,  // Ukraine
      '381': 3,  // Serbia
      '382': 3,  // Montenegro
      '383': 3,  // Kosovo
      '385': 3,  // Croatia
      '386': 3,  // Slovenia
      '387': 3,  // Bosnia and Herzegovina
      '389': 3,  // Macedonia
      '420': 3,  // Czech Republic
      '421': 3,  // Slovakia
      '423': 3,  // Liechtenstein
      '500': 3,  // Falkland Islands
      '501': 3,  // Belize
      '502': 3,  // Guatemala
      '503': 3,  // El Salvador
      '504': 3,  // Honduras
      '505': 3,  // Nicaragua
      '506': 3,  // Costa Rica
      '507': 3,  // Panama
      '508': 3,  // Saint Pierre and Miquelon
      '509': 3,  // Haiti
      '590': 3,  // Guadeloupe
      '591': 3,  // Bolivia
      '592': 3,  // Guyana
      '593': 3,  // Ecuador
      '594': 3,  // French Guiana
      '595': 3,  // Paraguay
      '596': 3,  // Martinique
      '597': 3,  // Suriname
      '598': 3,  // Uruguay
      '599': 3,  // Netherlands Antilles
      '670': 3,  // East Timor
      '672': 3,  // Australian External Territories
      '673': 3,  // Brunei
      '674': 3,  // Nauru
      '675': 3,  // Papua New Guinea
      '676': 3,  // Tonga
      '677': 3,  // Solomon Islands
      '678': 3,  // Vanuatu
      '679': 3,  // Fiji
      '680': 3,  // Palau
      '681': 3,  // Wallis and Futuna
      '682': 3,  // Cook Islands
      '683': 3,  // Niue
      '684': 3,  // American Samoa
      '685': 3,  // Samoa
      '686': 3,  // Kiribati
      '687': 3,  // New Caledonia
      '688': 3,  // Tuvalu
      '689': 3,  // French Polynesia
      '690': 3,  // Tokelau
      '691': 3,  // Micronesia
      '692': 3,  // Marshall Islands
      '850': 3,  // North Korea
      '852': 3,  // Hong Kong
      '853': 3,  // Macau
      '855': 3,  // Cambodia
      '856': 3,  // Laos
      '880': 3,  // Bangladesh
      '886': 3,  // Taiwan
      '960': 3,  // Maldives
      '961': 3,  // Lebanon
      '962': 3,  // Jordan
      '963': 3,  // Syria
      '964': 3,  // Iraq
      '965': 3,  // Kuwait
      '966': 3,  // Saudi Arabia
      '967': 3,  // Yemen
      '968': 3,  // Oman
      '970': 3,  // Palestine
      '971': 3,  // United Arab Emirates
      '972': 3,  // Israel
      '973': 3,  // Bahrain
      '974': 3,  // Qatar
      '975': 3,  // Bhutan
      '976': 3,  // Mongolia
      '977': 3,  // Nepal
      '992': 3,  // Tajikistan
      '993': 3,  // Turkmenistan
      '994': 3,  // Azerbaijan
      '995': 3,  // Georgia
      '996': 3,  // Kyrgyzstan
      '998': 3,  // Uzbekistan
    };
    
    // Try to find the correct country code length
    for (let length = 1; length <= 4; length++) {
      const potentialCountryCode = digits.substring(0, length);
      if (countryCodeMap[potentialCountryCode] === length) {
        const nationalNumber = digits.substring(length);
        return {
          countryCode: `+${potentialCountryCode}`,
          nationalNumber: nationalNumber
        };
      }
    }
    
    // Fallback for unknown country codes - try common lengths
    for (let length of [3, 2, 1]) {
      const potentialCountryCode = digits.substring(0, length);
      const potentialNationalNumber = digits.substring(length);
      
      if (potentialNationalNumber.length >= 7 && potentialNationalNumber.length <= 15) {
        return {
          countryCode: `+${potentialCountryCode}`,
          nationalNumber: potentialNationalNumber
        };
      }
    }
    
    // Last resort fallback
    return {
      countryCode: `+${digits.substring(0, 2)}`,
      nationalNumber: digits.substring(2)
    };
  };

  const onSubmit = useCallback(
    async (formData) => {
      try {
        setLoading(true);
        let payload;

        if (loginMethod === "phone") {
          if (!formData.phone) throw new Error("Phone number is required");
          
          if (!validatePhoneNumber(formData.phone)) {
            throw new Error("Please enter a valid phone number");
          }

          const parsedNumber = parsePhoneFromFormatted(formData.phone);

          payload = {
            phoneNumber: parsedNumber.nationalNumber,
            countryCode: parsedNumber.countryCode,
            language: "English",
            deviceOS: "web",
            userType: "User",
          };

          setphoneNumber([payload.countryCode, payload.phoneNumber]);
        } else {
          if (!formData.email || !/^\S+@\S+\.\S+$/.test(formData.email)) {
            throw new Error("Please enter a valid email address.");
          }

          payload = {
            email: formData.email,
            language: "English",
            deviceOS: "web",
            userType: "User",
          };
          setmail(formData.email);
        }

        const response = await callMiddleWare({
          method: "put",
          endpoint: "auth/forgotPassword",
          data: payload,
        });

        if (response?.error || response?.error) {
          throw new Error(response?.message || response?.message);
        }

        showToast(
          "success",
          response?.message || "Recovery code sent successfully"
        );
        setOtpScreen('ResetPassword')
        navigateTo("OTP");
      } catch (error) {
        showToast(
          "error",
          error.response?.message ||
            error.message ||
            "Failed to send recovery code"
        );
      } finally {
        setLoading(false);
      }
    },
    [loginMethod, navigateTo, setphoneNumber, setmail, setOtpScreen]
  );

  return (
    <>
      <div className="authpages padding">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-6 colwidth">
              <div className="authlogin">
                <div className="authlogintop">
                  <img src="assets/img/loginbanner.png" alt="Login Banner" />
                </div>
                <div className="loginform">
                  <h2>{t('Forgot Password')}</h2>
                  
                  {/* Login Method Tabs */}
                  <div className="login-tabs mb-4">
                    <div className="nav nav-tabs" role="tablist">
                      <button
                        className={`nav-link ${loginMethod === 'phone' ? 'active' : ''}`}
                        onClick={() => toggleLoginMethod('phone')}
                        type="button"
                        role="tab"
                      >
                        <img src="/assets/img/phone.png" alt="Phone" className="tab-icon" />
                        {t('Phone')}
                      </button>
                      <button
                        className={`nav-link ${loginMethod === 'email' ? 'active' : ''}`}
                        onClick={() => toggleLoginMethod('email')}
                        type="button"
                        role="tab"
                      >
                        <img src="/assets/img/email.png" alt="Email" className="tab-icon" />
                        {t('Email')}
                      </button>
                    </div>
                  </div>

                  <form className="authform row" onSubmit={handleSubmit(onSubmit)}>
                    {loginMethod === "phone" ? (
                      <div className="col-md-12 form-group mb-4" dir='ltr'>
                        <label className="labelinput" htmlFor="phone">{t('Mobile Number')}</label>
                        <div className="position-relative">
                          <Controller
                            name="phone"
                            control={control}
                            rules={{
                              required: t("Phone number is required"),
                              validate: {
                                validPhone: value => validatePhoneNumber(value) || "Please enter a valid phone number"
                              }
                            }}
                            render={({ field: { onChange, value } }) => (
                              <PhoneInput
                                country={'sa'} // Default to Saudi Arabia
                                value={value}
                                onChange={onChange}
                                inputProps={{
                                  name: 'phone',
                                  required: true,
                                  autoFocus: false,
                                  placeholder: t('Enter phone number')
                                }}
                                containerStyle={{
                                  width: '100%',
                                }}
                                inputStyle={{
                                  width: '100%',
                                  height: '48px',
                                  fontSize: '16px',
                                  paddingLeft: '48px',
                                  border: errors.phone ? '1px solid #dc3545' : '1px solid #ced4da',
                                  borderRadius: '4px',
                                }}
                                buttonStyle={{
                                  border: errors.phone ? '1px solid #dc3545' : '1px solid #ced4da',
                                  borderRadius: '4px 0 0 4px',
                                  backgroundColor: '#fff',
                                }}
                                dropdownStyle={{
                                  zIndex: 1050,
                                }}
                                countryCodeEditable={false}
                                enableSearch={true}
                                searchPlaceholder="Search countries"
                                preferredCountries={['sa', 'ae', 'in', 'us', 'gb']}
                              />
                            )}
                          />
                          {errors.phone && (
                            <div className="invalid-feedback d-block">
                              {errors.phone.message}
                            </div>
                          )}
                        </div>
                      </div>   
                    ) : (
                      <div className="col-md-12 form-group mb-4">
                        <label className="labelinput">{t('Email Address')}</label>
                        <div className="position-relative">
                          <input
                            type="email"
                            className={`form-control ${errors.email ? "is-invalid" : ""}`}
                            placeholder={t("Enter your email")}
                            autoComplete="off"
                            {...register("email", {
                              required: t("Email is required"),
                              pattern: {
                                value: /^\S+@\S+\.\S+$/,
                                message: t("Please enter a valid email address")
                              }
                            })}
                          />
                          <img className="inputicon" src="/assets/img/mail.png" style={{top:'13px'}} alt="Mail" />
                        
                          {errors.email && (
                            <div className="invalid-feedback d-block">
                              {errors.email.message}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="col-md-12 form-group mb-3">
                      <button 
                        type="submit" 
                        className="authbtns2 w-100" 
                        disabled={loading}
                      >
                        {loading ? t("SENDING...") : t("SEND CODE")}
                      </button>
                    </div>
                    <div className="col-md-12 form-group mb-3 text-center">
                      <div className="donthave">
                        {t('Remember Password?')}{" "}
                        <a 
                          href="#login" 
                          onClick={(e) => {
                            e.preventDefault();
                            navigateTo("Login");
                          }}
                          style={{cursor: "pointer"}}
                        >
                          {t('Login')}
                        </a>
                      </div>
                    </div>
                  </form>
                </div>  
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        
        .login-tabs .nav-tabs {
          display: flex;
          border: none;
          background: #f8f9fa;
          border-radius: 50px;
          padding: 4px;
        }
        .login-tabs .nav-link {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 16px;
          border: none;
          background: transparent;
          color: #6c757d;
          font-weight: 500;
          border-radius: 50px;
          transition: all 0.3s ease;
        }
        .login-tabs .nav-link:hover {
          color: #495057;
          background: rgba(255, 255, 255, 0.7);
        }
        .login-tabs .nav-link.active {
          background: #fff;
          color: #000000ff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .tab-icon {
          width: 18px;
          height: 18px;
          object-fit: contain;
        }
      `}</style>
    </>
  )
}

export default ForgetPassword;