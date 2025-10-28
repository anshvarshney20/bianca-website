import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import { callMiddleWare } from '../../httpServices/webHttpServices';
import Swal from 'sweetalert2';
import { Link, useLocation } from 'react-router-dom';
import { t } from "i18next";

const Signup = ({ setmail, setphoneNumber, navigateTo, setOtpScreen }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userCountry, setUserCountry] = useState('sa');
  const [detectingCountry, setDetectingCountry] = useState(true);
  const [defaultCountryCode, setDefaultCountryCode] = useState('+966');

  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Validation schema
  const schema = yup.object().shape({
    fullName: yup
      .string()
      .required('Full name is required')
      .min(2, 'Full name must be at least 2 characters')
      .max(50, 'Full name must be less than 50 characters')
      .matches(/^[a-zA-Z\s]+$/, 'Full name can only contain letters and spaces'),
    phone: yup.string().optional(),
    countryCode: yup.string().optional(),
    email: yup
      .string()
      .required('Email is required')
      .email('Please enter a valid email address'),
    password: yup
      .string()
      .required('Password is required')
      .min(8, 'Password must be at least 8 characters')
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
      ),
    confirmPassword: yup
      .string()
      .required('Please confirm your password')
      .oneOf([yup.ref('password'), null], 'Passwords must match'),
    dob: yup
      .date()
      .nullable()
      .transform((value, originalValue) => originalValue === '' ? null : value)
      .max(new Date(Date.now() - 568025136000), 'You must be at least 18 years old'),
    terms: yup
      .boolean()
      .oneOf([true], 'You must accept the terms and conditions')
      .required('You must accept the terms and conditions'),
  });

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: JSON.parse(localStorage.getItem('signupFormData')) || {
      fullName: '',
      phone: '',
      countryCode: '',
      email: '',
      password: '',
      confirmPassword: '',
      dob: '',
      terms: false,
    },
  });

  // Detect user's country - moved after setValue is initialized
  useEffect(() => {
    const detectUserCountry = async () => {
      try {
        setDetectingCountry(true);
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        
        if (data && data.country_code) {
          const countryCode = data.country_code.toLowerCase();
          setUserCountry(countryCode);
          
          // Set default country code
          const callingCode = data.country_calling_code || '966';
          const newCountryCode = `+${callingCode}`;
          setDefaultCountryCode(newCountryCode);
          
          // Update form value only if no existing value
          const savedData = JSON.parse(localStorage.getItem('signupFormData'));
          if (!savedData?.countryCode) {
            setValue('countryCode', newCountryCode);
          }
        }
      } catch (error) {
        console.error('Error detecting country:', error);
        // Fallback to Saudi Arabia
        setUserCountry('sa');
        setDefaultCountryCode('+966');
        
        const savedData = JSON.parse(localStorage.getItem('signupFormData'));
        if (!savedData?.countryCode) {
          setValue('countryCode', '+966');
        }
      } finally {
        setDetectingCountry(false);
      }
    };

    detectUserCountry();
  }, [setValue]); // Add setValue as dependency

  const showToast = (type, message) => {
    Swal.fire({
      toast: true,
      icon: type,
      position: 'top-end',
      title: message,
      showConfirmButton: false,
      timerProgressBar: true,
      timer: 3000,
    });
  };

  // Save form data to localStorage on change
  React.useEffect(() => {
    const subscription = watch((value) => {
      localStorage.setItem('signupFormData', JSON.stringify(value));
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  const clearSavedData = () => {
    localStorage.removeItem('signupFormData');
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const location = {
        latitude: 0,
        longitude: 0,
        address_en: '',
        city_en: '',
        country_en: '',
        address_ar: '',
        city_ar: '',
        country_ar: '',
      };

      // Handle phone number - only include if provided
      let phonePayload = {};
      if (data.phone && data.countryCode) {
        // Remove dial code from full phone if phone is provided
        const phoneNumber = data.phone.replace(data.countryCode.replace('+', ''), '').trim();
        phonePayload = {
          phoneNumber: phoneNumber,
          countryCode: data.countryCode,
        };
      }

      const payload = {
        fullName: data.fullName,
        email: data.email,
        dob: data.dob || null,
        fcmToken: '',
        password: data.password,
        deviceId: '',
        language: 'English',
        appleId: '',
        googleSignup: false,
        appleSignup: false,
        deviceOS: 'web',
        location: JSON.stringify(location),
        ...phonePayload, // Spread phone data only if provided
      };

      const response = await callMiddleWare({
        method: 'post',
        endpoint: 'user/signup',
        data: payload,
      });

      setmail(payload.email);
      
      // Only set phone number if provided
      if (payload.phoneNumber && payload.countryCode) {
        setphoneNumber([payload.countryCode, payload.phoneNumber]);
      }

      if (response && !response.error) {
        setOtpScreen('Signup');
        showToast('success', response?.message || 'Signup successful');
        navigateTo('OTP');
      } else {
        throw new Error(response?.message || 'Signup failed');
      }
    } catch (error) {
      showToast(
        'error',
        error.response?.message || error.message || 'Signup failed'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="authpages padding">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-6 colwidth">
              <div className="authlogin">
                <div className="authlogintop">
                  <img src="assets/img/loginbanner.png" alt="Login banner" />
                </div>
                <div className="loginform">
                  <h2>Create Account</h2>
                  <form className="authform row" onSubmit={handleSubmit(onSubmit)}>
                    
                    {/* Full Name */}
                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput">Full Name*</label>
                      <Controller
                        name="fullName"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="text"
                            className={`form-control px-3 ${
                              errors.fullName ? 'is-invalid' : ''
                            }`}
                            placeholder="Enter name"
                          />
                        )}
                      />
                      {errors.fullName && (
                        <div className="invalid-feedback d-block">
                          {errors.fullName.message}
                        </div>
                      )}
                    </div>

                    {/* Phone - Optional */}
                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput">Mobile Number (Optional)</label>
                      <Controller
                        name="phone"
                        control={control}
                        render={({ field: { onChange, value } }) => (
                          <PhoneInput
                            country={userCountry}
                            value={value}
                            onChange={(val, country) => {
                              onChange(val);
                              setValue('countryCode', '+' + country.dialCode);
                            }}
                            inputProps={{
                              name: 'phone',
                              autoFocus: false,
                              placeholder: 'Enter phone number (optional)',
                            }}
                            containerStyle={{ width: '100%' }}
                            inputStyle={{
                              width: '100%',
                              height: '48px',
                              fontSize: '16px',
                              paddingLeft: '48px',
                              border: errors.phone
                                ? '1px solid #dc3545'
                                : '1px solid #ced4da',
                              borderRadius: '4px',
                            }}
                            buttonStyle={{
                              border: errors.phone
                                ? '1px solid #dc3545'
                                : '1px solid #ced4da',
                              borderRadius: '4px 0 0 4px',
                              backgroundColor: '#fff',
                            }}
                            dropdownStyle={{ zIndex: 1050 }}
                            countryCodeEditable={false}
                            enableSearch
                            searchPlaceholder="Search countries"
                            preferredCountries={['sa', 'ae', 'in', 'us', 'gb']}
                            disabled={detectingCountry}
                          />
                        )}
                      />
                      {detectingCountry && (
                        <div className="text-muted small mt-1">
                          Detecting your country...
                        </div>
                      )}
                      {errors.phone && (
                        <div className="invalid-feedback d-block">
                          {errors.phone.message}
                        </div>
                      )}
                    </div>

                    {/* Password */}
                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput">Password*</label>
                      <div className="position-relative">
                        <Controller
                          name="password"
                          control={control}
                          render={({ field }) => (
                            <input
                              {...field}
                              type={showPassword ? 'text' : 'password'}
                              className={`form-control ${
                                errors.password ? 'is-invalid' : ''
                              }`}
                              placeholder="Enter here"
                            />
                          )}
                        />
                        <img className="inputicon" src="assets/img/lock.png" alt="Lock" />
                        <button
                          type="button"
                          className="eyebtn"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          <img
                            src={`assets/img/${showPassword ? 'eye-slash.svg' : 'eye.png'}`}
                            alt="Toggle visibility"
                          />
                        </button>
                        {errors.password && (
                          <div className="invalid-feedback d-block">
                            {errors.password.message}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput">Confirm Password*</label>
                      <div className="position-relative">
                        <Controller
                          name="confirmPassword"
                          control={control}
                          render={({ field }) => (
                            <input
                              {...field}
                              type={showConfirmPassword ? 'text' : 'password'}
                              className={`form-control ${
                                errors.confirmPassword ? 'is-invalid' : ''
                              }`}
                              placeholder="Confirm password"
                            />
                          )}
                        />
                        <img className="inputicon" src="assets/img/lock.png" alt="Lock" />
                        <button
                          type="button"
                          className="eyebtn"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          <img
                            src={`assets/img/${showConfirmPassword ? 'eye-slash.svg' : 'eye.png'}`}
                            alt="Toggle visibility"
                          />
                        </button>
                        {errors.confirmPassword && (
                          <div className="invalid-feedback d-block">
                            {errors.confirmPassword.message}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Email */}
                    <div className="col-md-6 form-group mb-3">
                      <label className="labelinput">Email Id*</label>
                      <div className="position-relative">
                        <Controller
                          name="email"
                          control={control}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                              placeholder="Email Id"
                            />
                          )}
                        />
                        <img
                          className="inputicon"
                          src="/assets/img/mail.png"
                          style={{ top: '13px' }}
                          alt="Mail"
                        />
                        {errors.email && (
                          <div className="invalid-feedback d-block">
                            {errors.email.message}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* DOB */}
                    <div className="col-md-6 form-group mb-3">
                      <label className="labelinput">Date of Birth (Optional)</label>
                      <Controller
                        name="dob"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="date"
                            className={`form-control pe-5 ps-3 ${
                              errors.dob ? 'is-invalid' : ''
                            }`}
                            max={new Date().toISOString().split('T')[0]}
                          />
                        )}
                      />
                      {errors.dob && (
                        <div className="invalid-feedback d-block">{errors.dob.message}</div>
                      )}
                    </div>

                    {/* Terms */}
                    <div className="col-md-12 form-group mb-4">
                      <div className="customcheckbox mb-md-0">
                        <Controller
                          name="terms"
                          control={control}
                          render={({ field }) => (
                            <label className="custom-checkbox">
                              <input
                                {...field}
                                type="checkbox"
                                checked={field.value}
                                onChange={(e) => field.onChange(e.target.checked)}
                              />
                              <span className="checkmark" />
                              I Agree to the{' '}
                              <Link to={`/Content/TermsAndConditions`}>Terms</Link> &{' '}
                              <Link to={`/Content/PrivacyPolicy`}>Privacy Policy</Link>
                            </label>
                          )}
                        />
                        {errors.terms && (
                          <div className="invalid-feedback d-block">{errors.terms.message}</div>
                        )}
                      </div>
                    </div>

                    {/* Submit */}
                    <div className="col-md-12 form-group mb-3">
                      <button
                        type="submit"
                        className="authbtns2 w-100"
                        disabled={loading || detectingCountry}
                      >
                        {loading ? 'LOADING...' : detectingCountry ? 'DETECTING COUNTRY...' : 'CONTINUE'}
                      </button>
                    </div>

                    {/* Login Redirect */}
                    <div className="col-md-12 form-group mb-3 text-center">
                      <div className="donthave">
                        Already have an account?{' '}
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            navigateTo('Login');
                            clearSavedData();
                          }}
                        >
                          Login Now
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
    </>
  );
};

export default Signup;