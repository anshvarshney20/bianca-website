import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { getProfile, userLogin } from '../../app/serviceSlices/commonSlice';
import Swal from 'sweetalert2';

const Login = ({ navigateTo }) => {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginMethod, setLoginMethod] = useState("email"); // 'phone' or 'email'
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Conditional validation schema
  const schema = yup.object().shape({
    phone: yup.string().when('loginMethod', {
      is: 'phone',
      then: (schema) => schema
        .required('Phone number is required')
        .matches(/^\d{8,15}$/, 'Phone number must be between 8-15 digits'),
      otherwise: (schema) => schema.notRequired()
    }),
    email: yup.string().when('loginMethod', {
      is: 'email',
      then: (schema) => schema
        .required('Email is required')
        .email('Please enter a valid email address'),
      otherwise: (schema) => schema.notRequired()
    }),
    password: yup.string()
      .required('Password is required')
      .min(8, 'Password must be at least 8 characters'),
    countryCode: yup.string().when('loginMethod', {
      is: 'phone',
      then: (schema) => schema.required('Country code is required'),
      otherwise: (schema) => schema.notRequired()
    }),
    rememberMe: yup.boolean(),
    loginMethod: yup.string() // Add loginMethod to schema to avoid validation issues
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    resetField,
    setError,
    clearErrors
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      phone: "",
      email: "",
      password: "",
      rememberMe: false,
      countryCode: "+966", // Default value with +
      loginMethod: "email" // Track login method in form state
    },
  });

  // Watch countryCode value
  const countryCodeValue = watch("countryCode");
  const currentLoginMethod = watch("loginMethod");

  // Effect to ensure country code always has +
  useEffect(() => {
    if (countryCodeValue && !countryCodeValue.startsWith('+')) {
      setValue('countryCode', `+${countryCodeValue.replace(/\++/g, '')}`);
    }
  }, [countryCodeValue, setValue]);

  // Effect to sync login method with state
  useEffect(() => {
    setValue('loginMethod', loginMethod);
  }, [loginMethod, setValue]);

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

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Prepare the payload according to the API specification
      let payload;
      
      if (data.loginMethod === "phone") {
        payload = {
          phoneNumber: data.phone,
          password: data.password,
          countryCode: data.countryCode.replace('+', ''), // Remove + for API
          deviceOS: "web",
          fcmToken: "",
          deviceId: "",
          userType: "User",
          language: "English",
        };
      } else {
        payload = {
          email: data.email,
          password: data.password,
          deviceOS: "web",
          fcmToken: "",
          deviceId: "",
          userType: "User",
          language: "English",
        };
      }

      const resultAction = await dispatch(userLogin({ data: payload }));

      if (userLogin.fulfilled.match(resultAction)) {
        const res = resultAction.payload;

        localStorage.setItem(
          "bianca_web_token",
          res.results?.token || ""
        );
        localStorage.setItem("bianca_web_language", "English");

        toast.success("Login successful");
        dispatch(getProfile());
        navigate("/");
      } else {
        throw new Error(resultAction.payload?.message || "Login failed");
      }
    } catch (error) {
      showToast(
        "error",
        error.response?.message || error.message || "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleLoginMethod = () => {
    const newMethod = loginMethod === "phone" ? "email" : "phone";
    setLoginMethod(newMethod);
    
    // Clear validation errors
    clearErrors();
    
    // Reset the other field when switching methods
    if (newMethod === "phone") {
      resetField("email");
    } else {
      resetField("phone");
      resetField("countryCode");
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
                  <img src="/assets/img/loginbanner.png" alt="Login banner" />
                </div>
                <div className="loginform">
                  <h2>Login</h2>
                  <form className="authform row" onSubmit={handleSubmit(onSubmit)}>
                    {/* Conditional rendering based on login method */}
                    {loginMethod === "phone" ? (
                      <div className="col-md-12 form-group mb-3">
                        <label className="labelinput">Mobile Number*</label>
                        <div className="row">
                          <div className="col-auto pe-0">
                            <div className="countrycode">
                              <Controller
                                name="countryCode"
                                control={control}
                                render={({ field }) => (
                                  <select
                                    {...field}
                                    className="form-select"
                                    id="country_code"
                                  >
                                    <option value="+91">+91 </option>
                                    <option value="+966">+966 </option>
                                    <option value="+971">+971 </option>
                                    <option value="+1">+1 </option>
                                    <option value="+44">+44</option>
                                    <option value="+61">+61 </option>
                                    <option value="+81">+81 </option>
                                    <option value="+49">+49 </option>
                                    <option value="+33">+33 </option>
                                    <option value="+39">+39</option>
                                  </select>
                                )}
                              />
                            </div>
                          </div>
                          <div className="col">
                            <div className="position-relative">
                              <Controller
                                name="phone"
                                control={control}
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    type="tel"
                                    className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                                    placeholder="Enter your phone number"
                                  />
                                )}
                              />
                              <img className="inputicon" src="/assets/img/phone.png" alt="Phone" />
                              {errors.phone && (
                                <div className="invalid-feedback d-block">
                                  {errors.phone.message}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="col-md-12 form-group mb-4">
                        <label className="labelinput">Email Address*</label>
                        <div className="position-relative">
                          <Controller
                            name="email"
                            control={control}
                            render={({ field }) => (
                              <input
                                {...field}
                                type="email"
                                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                placeholder="Enter your email"
                                autoComplete="off"
                              />
                            )}
                          />
                          <img
                            className="inputicon"
                            src="/assets/img/email.png"
                            style={{ top: '13px' }}
                            alt="email"
                          />
                          {errors.email && (
                            <div className="invalid-feedback d-block">
                              {errors.email.message}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Password Field */}
                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput">Password*</label>
                      <div className="position-relative">
                        <Controller
                          name="password"
                          control={control}
                          render={({ field }) => (
                            <input
                              {...field}
                              type={showPassword ? "text" : "password"}
                              className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                              placeholder="Enter your password"
                            />
                          )}
                        />
                        <img className="inputicon" src="/assets/img/lock.png" alt="Lock" />
                        <button
                          type="button"
                          className="eyebtn"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          <img src={`/assets/img/${showPassword ? 'eye-slash.svg' : 'eye.png'}`} alt="Toggle visibility" />
                        </button>
                        {errors.password && (
                          <div className="invalid-feedback d-block">
                            {errors.password.message}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="col-md-12 form-group mb-4 d-flex align-items-center justify-content-between">
                      <div className="customcheckbox">
                        <button
                          type="button"
                          onClick={toggleLoginMethod}
                          className="forgotpassword btn-link p-0 border-0 bg-transparent"
                          style={{textDecoration: 'underline'}}
                        >
                          Continue With {loginMethod === "phone" ? "Email" : "Phone"} ?
                        </button>
                      </div>
                    </div>

                    {/* Remember Me & Forgot Password */}
                    <div className="col-md-12 form-group mb-3">
                      <div className="row">
                        <div className="col-md-6">
                          <div className="customcheckbox mb-md-0 mb-3">
                            <Controller
                              name="rememberMe"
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
                                  Remember me
                                </label>
                              )}
                            />
                          </div>
                        </div>
                        <div className="col-md-6 text-md-end">
                          <a className="forgotpassword" href="#" onClick={(e) => {
                            e.preventDefault();
                            navigateTo("ForgotPassword");
                          }}>
                            Forgot password?
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="col-md-12 form-group mb-3">
                      <button
                        type="submit"
                        className="authbtns2 w-100"
                        disabled={loading}
                      >
                        {loading ? 'LOGGING IN...' : 'LOGIN'}
                      </button>
                    </div>

                    {/* Social Login Separator */}
                    <div className="col-md-12 form-group mb-3">
                      <div className="loginwith"><span>Or Login with</span></div>
                    </div>

                    {/* Social Login Buttons */}
                    <div className="col-md-12 form-group mb-3">
                      <div className="row">
                        <div className="col-6">
                          <a className="otherbtns" href="#">
                            <img src="/assets/img/google.png" alt="Google" /> Google
                          </a>
                        </div>
                        <div className="col-6">
                          <a className="otherbtns" href="#">
                            <img src="/assets/img/apple.png" alt="Apple" /> Apple
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Signup Redirect */}
                    <div className="col-md-12 form-group mb-3 text-center">
                      <div className="donthave">
                        Don't have an account?{' '}
                        <a href="#" onClick={(e) => {
                          e.preventDefault();
                          navigateTo("Signup");
                        }}>
                          Register Now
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

export default Login;