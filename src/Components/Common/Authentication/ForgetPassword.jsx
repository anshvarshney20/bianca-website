import React, { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { callMiddleWare } from '../../httpServices/webHttpServices';

const ForgetPassword = ({ navigateTo, setphoneNumber, setmail, setOtpScreen }) => {
  const [loading, setLoading] = useState(false);
  const [loginMethod, setLoginMethod] = useState("phone");
  const { register, handleSubmit, watch, setValue, resetField, formState: { errors } } = useForm({
    defaultValues: { phone: "", email: "", countryCode: "+966" },
  });

  const phoneValue = watch("phone");
  const emailValue = watch("email");
  const countryCodeValue = watch("countryCode");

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

  const toggleLoginMethod = () => {
    setLoginMethod((prev) => (prev === "phone" ? "email" : "phone"));
    if (loginMethod === "phone") {
      resetField("phone");
    } else {
      resetField("email");
    }
  };

  const validatePhoneNumber = (phone) => {
    // Basic international phone validation (adjust based on your requirements)
    const phoneRegex = /^[0-9]{7,15}$/;
    return phoneRegex.test(phone);
  };

  const parsePhoneNumber = (phone, countryCode) => {
    // Remove any non-digit characters
    const cleanedPhone = phone.replace(/\D/g, '');
    
    // Simple parsing - in a real app, you might want to use a library like libphonenumber-js
    return {
      nationalNumber: cleanedPhone,
      countryCallingCode: countryCode.replace(/\D/g, '')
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

          const parsedNumber = parsePhoneNumber(formData.phone, formData.countryCode);

          payload = {
            phoneNumber: parsedNumber.nationalNumber,
            countryCode: `+${parsedNumber.countryCallingCode}`,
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
                  <h2>Forgot Password</h2>
                  <form className="authform row" onSubmit={handleSubmit(onSubmit)}>
                    {loginMethod === "phone" ? (
                      <div className="col-md-12 form-group mb-4">
                        <label className="labelinput" htmlFor="phone">Mobile Number</label>
                        <div className="row">
                          <div className="col-auto pe-0">
                            <div className="countrycode">
                              <select 
                                className="form-select" 
                                {...register("countryCode")}
                              >
                                <option value="+91">+91</option>
                                <option value="+966">+966</option>
                                <option value="+971">+971</option>
                                <option value="+1">+1</option>
                                <option value="+44">+44</option>
                                <option value="+61">+61</option>
                                <option value="+81">+81</option>
                                <option value="+49">+49</option>
                                <option value="+33">+33</option>
                                <option value="+39">+39</option>
                              </select> 
                            </div>
                          </div>
                          <div className="col">
                            <div className="position-relative">
                              <input 
                                type="text" 
                                className={`form-control ${errors.phone ? "is-invalid" : ""}`}
                                placeholder="Enter here" 
                                autoComplete="off"
                                {...register("phone", {
                                  required: "Phone number is required",
                                  validate: {
                                    validPhone: value => validatePhoneNumber(value) || "Please enter a valid phone number"
                                  }
                                })}
                              />
                              <img className="inputicon" src="assets/img/phone.png" alt="Phone" />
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
                        <label className="labelinput">Email Address</label>
                        <div className="position-relative">
                          <input
                            type="email"
                            className={`form-control ${errors.email ? "is-invalid" : ""}`}
                            placeholder="Enter your email"
                            autoComplete="off"
                            {...register("email", {
                              required: "Email is required",
                              pattern: {
                                value: /^\S+@\S+\.\S+$/,
                                message: "Please enter a valid email address"
                              }
                            })}
                          />
                          <img className="inputicon" src="/assets/img/mail.png" style={{top:'13px'}} alt="Lock" />
                        
                          {errors.email && (
                            <div className="invalid-feedback d-block">
                              {errors.email.message}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    <div className="col-md-12 form-group mb-4">
                      <a onClick={toggleLoginMethod} className="forgotpassword" style={{cursor: "pointer"}}>
                        Continue With {loginMethod === "phone" ? "Email" : "Phone"} ?
                      </a>
                    </div>

                    <div className="col-md-12 form-group mb-3">
                      <button 
                        type="submit" 
                        className="authbtns2" 
                        disabled={loading}
                      >
                        {loading ? "SENDING..." : "SEND CODE"}
                      </button>
                    </div>
                    <div className="col-md-12 form-group mb-3 text-center">
                      <div className="donthave">
                        Remember Password?{" "}
                        <a 
                          href="#login" 
                          onClick={(e) => {
                            e.preventDefault();
                            navigateTo("Login");
                          }}
                          style={{cursor: "pointer"}}
                        >
                          Login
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
  )
}

export default ForgetPassword;