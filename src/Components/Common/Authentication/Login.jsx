import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useLocation, useNavigate } from "react-router-dom";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import {
  getCart,
  getProfile,
  setUserAuthentication,
  sociaLogin,
  userLogin,
  wishCart,
  wishListCart,
} from "../../app/serviceSlices/commonSlice";
import Swal from "sweetalert2";
import { t } from "i18next";
import i18n from "../../../i18n";  
import { auth, googleProvider } from "../../../firebase";

// Import Apple authentication
import { getAuth, signInWithPopup, OAuthProvider } from "firebase/auth";

const Login = ({ navigateTo }) => {
  const [loading, setLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginMethod, setLoginMethod] = useState("email"); // 'phone' or 'email'
  const [userCountry, setUserCountry] = useState("sa"); // Default to Saudi Arabia
  const [detectingCountry, setDetectingCountry] = useState(true);
  const [defaultCountryCode, setDefaultCountryCode] = useState("+966");

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { pathname } = useLocation();

  // Create Apple provider
  const appleProvider = new OAuthProvider('apple.com');

  // Configure Apple provider
  appleProvider.addScope('email');
  appleProvider.addScope('name');

  // Detect user's country based on IP
  useEffect(() => {
    const detectUserCountry = async () => {
      try {
        setDetectingCountry(true);
        const response = await fetch("https://ipapi.co/json/");
        const data = await response.json();

        if (data && data.country_code) {
          const countryCode = data.country_code.toLowerCase();
          setUserCountry(countryCode);

          // Set default country code
          const callingCode = data.country_calling_code || "966";
          const newCountryCode = `+${callingCode}`;
          setDefaultCountryCode(newCountryCode);
        }
      } catch (error) {
        console.error("Error detecting country:", error);
        // Fallback to Saudi Arabia
        setUserCountry("sa");
        setDefaultCountryCode("+966");
      } finally {
        setDetectingCountry(false);
      }
    };

    detectUserCountry();
  }, []);

  const getNavigation = localStorage.getItem("redirect");

  // Phone parsing function to properly extract country code and national number
  const parsePhoneFromFormatted = (formattedPhone) => {
    if (!formattedPhone) return { countryCode: "", nationalNumber: "" };

    // react-phone-input-2 returns the phone number in format like "919876543210"
    const digits = formattedPhone.replace(/\D/g, "");

    // Country code mapping for accurate extraction
    const countryCodeMap = {
      1: 1, // US, Canada
      7: 1, // Russia, Kazakhstan
      20: 2, // Egypt
      27: 2, // South Africa
      30: 2, // Greece
      31: 2, // Netherlands
      32: 2, // Belgium
      33: 2, // France
      34: 2, // Spain
      36: 2, // Hungary
      39: 2, // Italy
      40: 2, // Romania
      41: 2, // Switzerland
      43: 2, // Austria
      44: 2, // UK
      45: 2, // Denmark
      46: 2, // Sweden
      47: 2, // Norway
      48: 2, // Poland
      49: 2, // Germany
      51: 2, // Peru
      52: 2, // Mexico
      53: 2, // Cuba
      54: 2, // Argentina
      55: 2, // Brazil
      56: 2, // Chile
      57: 2, // Colombia
      58: 2, // Venezuela
      60: 2, // Malaysia
      61: 2, // Australia
      62: 2, // Indonesia
      63: 2, // Philippines
      64: 2, // New Zealand
      65: 2, // Singapore
      66: 2, // Thailand
      81: 2, // Japan
      82: 2, // South Korea
      84: 2, // Vietnam
      86: 2, // China
      90: 2, // Turkey
      91: 2, // India
      92: 2, // Pakistan
      93: 2, // Afghanistan
      94: 2, // Sri Lanka
      95: 2, // Myanmar
      98: 2, // Iran
      212: 3, // Morocco
      213: 3, // Algeria
      216: 3, // Tunisia
      218: 3, // Libya
      220: 3, // Gambia
      221: 3, // Senegal
      222: 3, // Mauritania
      223: 3, // Mali
      224: 3, // Guinea
      225: 3, // Ivory Coast
      226: 3, // Burkina Faso
      227: 3, // Niger
      228: 3, // Togo
      229: 3, // Benin
      230: 3, // Mauritius
      231: 3, // Liberia
      232: 3, // Sierra Leone
      233: 3, // Ghana
      234: 3, // Nigeria
      235: 3, // Chad
      236: 3, // Central African Republic
      237: 3, // Cameroon
      238: 3, // Cape Verde
      239: 3, // Sao Tome and Principe
      240: 3, // Equatorial Guinea
      241: 3, // Gabon
      242: 3, // Republic of the Congo
      243: 3, // Democratic Republic of the Congo
      244: 3, // Angola
      245: 3, // Guinea-Bissau
      246: 3, // British Indian Ocean Territory
      247: 3, // Ascension Island
      248: 3, // Seychelles
      249: 3, // Sudan
      250: 3, // Rwanda
      251: 3, // Ethiopia
      252: 3, // Somalia
      253: 3, // Djibouti
      254: 3, // Kenya
      255: 3, // Tanzania
      256: 3, // Uganda
      257: 3, // Burundi
      258: 3, // Mozambique
      260: 3, // Zambia
      261: 3, // Madagascar
      262: 3, // Reunion
      263: 3, // Zimbabwe
      264: 3, // Namibia
      265: 3, // Malawi
      266: 3, // Lesotho
      267: 3, // Botswana
      268: 3, // Swaziland
      269: 3, // Comoros
      290: 3, // Saint Helena
      291: 3, // Eritrea
      297: 3, // Aruba
      298: 3, // Faroe Islands
      299: 3, // Greenland
      350: 3, // Gibraltar
      351: 3, // Portugal
      352: 3, // Luxembourg
      353: 3, // Ireland
      354: 3, // Iceland
      355: 3, // Albania
      356: 3, // Malta
      357: 3, // Cyprus
      358: 3, // Finland
      359: 3, // Bulgaria
      370: 3, // Lithuania
      371: 3, // Latvia
      372: 3, // Estonia
      373: 3, // Moldova
      374: 3, // Armenia
      375: 3, // Belarus
      376: 3, // Andorra
      377: 3, // Monaco
      378: 3, // San Marino
      380: 3, // Ukraine
      381: 3, // Serbia
      382: 3, // Montenegro
      383: 3, // Kosovo
      385: 3, // Croatia
      386: 3, // Slovenia
      387: 3, // Bosnia and Herzegovina
      389: 3, // Macedonia
      420: 3, // Czech Republic
      421: 3, // Slovakia
      423: 3, // Liechtenstein
      500: 3, // Falkland Islands
      501: 3, // Belize
      502: 3, // Guatemala
      503: 3, // El Salvador
      504: 3, // Honduras
      505: 3, // Nicaragua
      506: 3, // Costa Rica
      507: 3, // Panama
      508: 3, // Saint Pierre and Miquelon
      509: 3, // Haiti
      590: 3, // Guadeloupe
      591: 3, // Bolivia
      592: 3, // Guyana
      593: 3, // Ecuador
      594: 3, // French Guiana
      595: 3, // Paraguay
      596: 3, // Martinique
      597: 3, // Suriname
      598: 3, // Uruguay
      599: 3, // Netherlands Antilles
      670: 3, // East Timor
      672: 3, // Australian External Territories
      673: 3, // Brunei
      674: 3, // Nauru
      675: 3, // Papua New Guinea
      676: 3, // Tonga
      677: 3, // Solomon Islands
      678: 3, // Vanuatu
      679: 3, // Fiji
      680: 3, // Palau
      681: 3, // Wallis and Futuna
      682: 3, // Cook Islands
      683: 3, // Niue
      684: 3, // American Samoa
      685: 3, // Samoa
      686: 3, // Kiribati
      687: 3, // New Caledonia
      688: 3, // Tuvalu
      689: 3, // French Polynesia
      690: 3, // Tokelau
      691: 3, // Micronesia
      692: 3, // Marshall Islands
      850: 3, // North Korea
      852: 3, // Hong Kong
      853: 3, // Macau
      855: 3, // Cambodia
      856: 3, // Laos
      880: 3, // Bangladesh
      886: 3, // Taiwan
      960: 3, // Maldives
      961: 3, // Lebanon
      962: 3, // Jordan
      963: 3, // Syria
      964: 3, // Iraq
      965: 3, // Kuwait
      966: 3, // Saudi Arabia
      967: 3, // Yemen
      968: 3, // Oman
      970: 3, // Palestine
      971: 3, // United Arab Emirates
      972: 3, // Israel
      973: 3, // Bahrain
      974: 3, // Qatar
      975: 3, // Bhutan
      976: 3, // Mongolia
      977: 3, // Nepal
      992: 3, // Tajikistan
      993: 3, // Turkmenistan
      994: 3, // Azerbaijan
      995: 3, // Georgia
      996: 3, // Kyrgyzstan
      998: 3, // Uzbekistan
    };

    // Try to find the correct country code length
    for (let length = 1; length <= 4; length++) {
      const potentialCountryCode = digits.substring(0, length);
      if (countryCodeMap[potentialCountryCode] === length) {
        const nationalNumber = digits.substring(length);
        return {
          countryCode: `+${potentialCountryCode}`,
          nationalNumber: nationalNumber,
        };
      }
    }

    // Fallback for unknown country codes - try common lengths
    for (let length of [3, 2, 1]) {
      const potentialCountryCode = digits.substring(0, length);
      const potentialNationalNumber = digits.substring(length);

      if (
        potentialNationalNumber.length >= 7 &&
        potentialNationalNumber.length <= 15
      ) {
        return {
          countryCode: `+${potentialCountryCode}`,
          nationalNumber: potentialNationalNumber,
        };
      }
    }

    // Last resort fallback
    return {
      countryCode: `+${digits.substring(0, 2)}`,
      nationalNumber: digits.substring(2),
    };
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Conditional validation schema
  const schema = yup.object().shape({
    phone: yup.string().when("loginMethod", {
      is: "phone",
      then: (schema) =>
        schema
          .required("Phone number is required")
          .min(10, "Phone number is too short")
          .max(15, "Phone number is too long"),
      otherwise: (schema) => schema.notRequired(),
    }),
    email: yup.string().when("loginMethod", {
      is: "email",
      then: (schema) =>
        schema
          .required("Email is required")
          .email("Please enter a valid email address"),
      otherwise: (schema) => schema.notRequired(),
    }),
    password: yup
      .string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters"),
    rememberMe: yup.boolean(),
    loginMethod: yup.string(), // Add loginMethod to schema to avoid validation issues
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
    clearErrors,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      phone: "",
      email: "",
      password: "",
      rememberMe: false,
      loginMethod: "email", // Track login method in form state
    },
  });

  // Watch values
  const currentLoginMethod = watch("loginMethod");

  // Effect to sync login method with state
  useEffect(() => {
    setValue("loginMethod", loginMethod);
  }, [loginMethod, setValue]);

  // Update phone input with detected country code
  useEffect(() => {
    if (!detectingCountry && loginMethod === "phone") {
      const currentPhone = watch("phone");
      if (
        !currentPhone ||
        currentPhone === defaultCountryCode.replace("+", "")
      ) {
        setValue("phone", defaultCountryCode);
      }
    }
  }, [detectingCountry, defaultCountryCode, loginMethod, setValue, watch]);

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

  const validatePhoneNumber = (phone) => {
    // More robust phone validation - check if it's at least 7 digits after country code
    if (!phone || phone.length < 7) return false;

    // Remove country code and check if remaining digits are valid
    const phoneDigits = phone.replace(/^\d{1,4}/, ""); // Remove country code (1-4 digits)
    return phoneDigits.length >= 7 && phoneDigits.length <= 15;
  };

  const handleGoogleLogin = async () => {
    setLoading(true);

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Google data (use "" if missing)
      const fullName = user.displayName || "";
      const email = user.email || "";
      const socialId = user.uid || "";
      const photoURL = user.photoURL || "";

      // Create final payload EXACTLY as backend expects
      const payload = {
        fullName: fullName,
        email: email,
        dob: "",                         // Google does not provide DOB
        userType: "User",                // Static
        language: "English",             // Static
        deviceId: "",                    // Web = ""
        deviceOS: "web",                 // Static
        fcmToken: "",                    // Web = ""
        buildNumber: "",
        OSVersion: "",
        deviceName: "",
        socialId: socialId,
        googleSignup: true,              // Because this is Google login
        appleSignup: false,              // Not Apple login
        appleId: "",
        location: "",
        country: "",
        profilePic: photoURL || ""
      };

      // Call your social login API
      const resultAction = await dispatch(sociaLogin({ data: payload }));

      if (sociaLogin.fulfilled.match(resultAction)) {
        const res = resultAction.payload;

        localStorage.setItem("bianca_web_token", res.results?.token || "");
        localStorage.setItem("bianca_web_language", "English");
        localStorage.setItem("i18nextLng", "en");

        // Set language to English after successful login
        await i18n.changeLanguage("en");

        dispatch(getProfile());
        dispatch(getCart());
        dispatch(wishListCart());
        dispatch(setUserAuthentication(true));

        // Redirect logic
        if (getNavigation === "wishlist") navigate("/MyWishlists");
        else if (getNavigation === "cartProfile") navigate("/Cart");
        else navigate("/");
      } else {
        console.log(resultAction);
        showToast("error", "Google login failed");
      }
    } catch (error) {
      console.log(error);
      showToast("error", error.message || "Google login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleAppleLogin = async () => {
    setAppleLoading(true);
    
    try {
      // Sign in with Apple
      const result = await signInWithPopup(auth, appleProvider);
      const user = result.user;
      
      // Extract user information from Apple
      const fullName = user.displayName || "";
      const email = user.email || "";
      const socialId = user.uid || "";
      const photoURL = user.photoURL || "";

      // Apple might not provide email in some cases due to privacy
      // You might need to handle this case differently
      if (!email) {
        showToast("warning", "Apple didn't provide an email address. Please try another login method.");
        return;
      }

      // Create payload for Apple login - similar to Google but with appleSignup: true
      const payload = {
        fullName: fullName,
        email: email,
        dob: "",
        userType: "User",
        language: "English",
        deviceId: "",
        deviceOS: "web",
        fcmToken: "",
        buildNumber: "",
        OSVersion: "",
        deviceName: "",
        socialId: socialId,
        googleSignup: false,              // Not Google login
        appleSignup: true,                // This is Apple login
        appleId: socialId,                // Use socialId as appleId
        location: "",
        country: "",
        profilePic: photoURL || ""
      };

      // Call your social login API
      const resultAction = await dispatch(sociaLogin({ data: payload }));

      if (sociaLogin.fulfilled.match(resultAction)) {
        const res = resultAction.payload;

        localStorage.setItem("bianca_web_token", res.results?.token || "");
        localStorage.setItem("bianca_web_language", "English");
        localStorage.setItem("i18nextLng", "en");

        // Set language to English after successful login
        await i18n.changeLanguage("en");

        dispatch(getProfile());
        dispatch(getCart());
        dispatch(wishListCart());
        dispatch(setUserAuthentication(true));

        // Redirect logic
        if (getNavigation === "wishlist") navigate("/MyWishlists");
        else if (getNavigation === "cartProfile") navigate("/Cart");
        else navigate("/");
        
        showToast("success", "Apple login successful!");
      } else {
        console.log(resultAction);
        showToast("error", "Apple login failed");
      }
    } catch (error) {
      console.error("Apple login error:", error);
      
      // Handle specific Apple login errors
      if (error.code === 'auth/popup-closed-by-user') {
        showToast("info", "Apple login was cancelled");
      } else if (error.code === 'auth/unauthorized-domain') {
        showToast("error", "This domain is not authorized for Apple login");
      } else {
        showToast("error", error.message || "Apple login failed");
      }
    } finally {
      setAppleLoading(false);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Prepare the payload according to the API specification
      let payload;

      if (data.loginMethod === "phone") {
        if (!validatePhoneNumber(data.phone)) {
          throw new Error("Please enter a valid phone number");
        }

        const parsedNumber = parsePhoneFromFormatted(data.phone);

        payload = {
          phoneNumber: parsedNumber.nationalNumber,
          password: data.password,
          countryCode: parsedNumber.countryCode,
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

        localStorage.setItem("bianca_web_token", res.results?.token || "");
        localStorage.setItem("bianca_web_language", "English");
        localStorage.setItem("i18nextLng", "en");

        // Set language to English after successful login
        await i18n.changeLanguage("en");

        // toast.success("Login successful");
        dispatch(getProfile());
        dispatch(getCart());
        dispatch(wishListCart());
        if (getNavigation == "wishlist") {
          navigate("/MyWishlists");
        }else if(getNavigation=="cartProfile"){
          navigate('/Cart')
        }else{
          navigate('/')
        }
      } else {
        console.log(resultAction);
        throw new Error(resultAction.payload || "Login failed");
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

  const toggleLoginMethod = (method) => {
    setLoginMethod(method);

    // Clear validation errors
    clearErrors();

    // Reset the other field when switching methods
    if (method === "phone") {
      resetField("email");
      // Set default phone value with detected country code
      if (!detectingCountry) {
        setValue("phone", defaultCountryCode);
      }
    } else {
      resetField("phone");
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

                  {/* Login Method Tabs */}
                  <div className="login-tabs mb-4">
                    <div className="nav nav-tabs" role="tablist">
                      <button
                        className={`nav-link ${
                          loginMethod === "email" ? "active" : ""
                        }`}
                        onClick={() => toggleLoginMethod("email")}
                        type="button"
                        role="tab"
                      >
                        <img
                          src="/assets/img/email.png"
                          alt="Email"
                          className="tab-icon"
                        />
                        Email
                      </button>
                      <button
                        className={`nav-link ${
                          loginMethod === "phone" ? "active" : ""
                        }`}
                        onClick={() => toggleLoginMethod("phone")}
                        type="button"
                        role="tab"
                      >
                        <img
                          src="/assets/img/phone.png"
                          alt="Phone"
                          className="tab-icon"
                        />
                        Phone
                      </button>
                    </div>
                  </div>

                  <form
                    className="authform row"
                    onSubmit={handleSubmit(onSubmit)}
                  >
                    {/* Conditional rendering based on login method */}
                    {loginMethod === "phone" ? (
                      <div className="col-md-12 form-group mb-4">
                        <label className="labelinput">Mobile Number*</label>
                        <div className="position-relative">
                          <Controller
                            name="phone"
                            control={control}
                            rules={{
                              required: "Phone number is required",
                              validate: {
                                validPhone: (value) =>
                                  validatePhoneNumber(value) ||
                                  "Please enter a valid phone number",
                              },
                            }}
                            render={({ field: { onChange, value } }) => (
                              <PhoneInput
                                country={userCountry}
                                value={value}
                                onChange={onChange}
                                inputProps={{
                                  name: "phone",
                                  required: true,
                                  autoFocus: false,
                                  placeholder: "Enter phone number",
                                }}
                                containerStyle={{
                                  width: "100%",
                                }}
                                inputStyle={{
                                  width: "100%",
                                  height: "48px",
                                  fontSize: "16px",
                                  paddingLeft: "48px",
                                  border: errors.phone
                                    ? "1px solid #dc3545"
                                    : "1px solid #ced4da",
                                  borderRadius: "4px",
                                }}
                                buttonStyle={{
                                  border: errors.phone
                                    ? "1px solid #dc3545"
                                    : "1px solid #ced4da",
                                  borderRadius: "4px 0 0 4px",
                                  backgroundColor: "#fff",
                                }}
                                dropdownStyle={{
                                  zIndex: 1050,
                                }}
                                countryCodeEditable={false}
                                enableSearch={true}
                                searchPlaceholder="Search countries"
                                preferredCountries={[
                                  "sa",
                                  "ae",
                                  "tr",
                                  "us",
                                  "gb",
                                  "in",
                                ]}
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
                                className={`form-control ${
                                  errors.email ? "is-invalid" : ""
                                }`}
                                placeholder="Enter your email"
                                autoComplete="off"
                              />
                            )}
                          />
                          <img
                            className="inputicon"
                            src="/assets/img/email.png"
                            style={{ top: "13px" }}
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
                              className={`form-control ${
                                errors.password ? "is-invalid" : ""
                              }`}
                              placeholder="Enter your password"
                            />
                          )}
                        />
                        <img
                          className="inputicon"
                          src="/assets/img/lock.png"
                          alt="Lock"
                        />
                        <button
                          type="button"
                          className="eyebtn"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          <img
                            src={`/assets/img/${
                              showPassword ? "eye-slash.svg" : "eye.png"
                            }`}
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
                                    onChange={(e) =>
                                      field.onChange(e.target.checked)
                                    }
                                  />
                                  <span className="checkmark" />
                                  Remember me
                                </label>
                              )}
                            />
                          </div>
                        </div>
                        <div className="col-md-6 text-md-end">
                          <a
                            className="forgotpassword"
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              navigateTo("ForgotPassword");
                            }}
                          >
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
                        disabled={
                          loading ||
                          (loginMethod === "phone" && detectingCountry)
                        }
                      >
                        {loading
                          ? "LOGGING IN..."
                          : loginMethod === "phone" && detectingCountry
                          ? "DETECTING COUNTRY..."
                          : "LOGIN"}
                      </button>
                    </div>

                    {/* Social Login Separator */}
                    <div className="col-md-12 form-group mb-3">
                      <div className="loginwith">
                        <span>Or Login with</span>
                      </div>
                    </div>

                    {/* Social Login Buttons */}
                    <div className="col-md-12 form-group mb-3">
                      <div className="row">
                        <div className="col-6">
                          <a 
                            className="otherbtns" 
                            onClick={handleGoogleLogin}
                            disabled={loading || appleLoading}
                            style={{ cursor: (loading || appleLoading) ? 'not-allowed' : 'pointer', opacity: (loading || appleLoading) ? 0.6 : 1 }}
                          >
                            <img src="/assets/img/google.png" alt="Google" />{" "}
                            Google
                          </a>
                        </div>
                        <div className="col-6">
                          <a 
                            className="otherbtns" 
                            onClick={handleAppleLogin}
                            disabled={loading || appleLoading}
                            style={{ cursor: (loading || appleLoading) ? 'not-allowed' : 'pointer', opacity: (loading || appleLoading) ? 0.6 : 1 }}
                          >
                            <img src="/assets/img/apple.png" alt="Apple" />{" "}
                            {appleLoading ? "Loading..." : "Apple"}
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Signup Redirect */}
                    <div className="col-md-12 form-group mb-3 text-center">
                      <div className="donthave">
                        Don't have an account?{" "}
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            navigateTo("Signup");
                          }}
                        >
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
  );
};

export default Login;