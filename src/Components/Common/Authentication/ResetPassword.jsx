import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { callAdminAPI, callMiddleWare } from "../../httpServices/webHttpServices";
import Swal from "sweetalert2";
import { t } from "i18next";

// ✅ Yup validation schema
const schema = yup.object().shape({
  password: yup
    .string()
    .required("Password is required")
    .min(8, "Minimum 8 characters"),
  confirmPassword: yup
    .string()
    .required("Confirm your password")
    .oneOf([yup.ref("password")], "Passwords must match"),
});

const ResetPassword = ({ navigateTo, phoneNumber }) => {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });
  console.log(phoneNumber);
  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const payload = {
        email: "",
        phoneNumber: phoneNumber?.[1],
        countryCode: phoneNumber?.[0],
        password: data.confirmPassword,
        language: localStorage.getItem("bianca_web_language"),
        userType: "User",
      };

      console.log("Resetting with data:", data);
      // await yourAPI(data);
      const response = await callMiddleWare({
        method: "put",
        endpoint: "auth/updatePassword",
        data: payload,
      });
      if (!response?.error || !response?.data?.error) {
        reset(); // clear form after success
        Swal.fire({
          theme: "dark",
          toast: true,
          icon: "success",
          position: "top-end",
          title: response?.message,
          showConfirmButton: false,
          timerProgressBar: true,
          timer: 3000,
        });
        navigateTo("Login");
      }
    } catch (error) {
      Swal.fire({
        theme: "dark",
        toast: true,
        icon: "error",
        position: "top-end",
        title: error?.message,
        showConfirmButton: false,
        timerProgressBar: true,
        timer: 3000,
      });
      console.error("Error resetting password", error);
    }
    setLoading(false);
  };

  return (
         <div className="authpages padding">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-6 colwidth">
              <div className="authlogin">
                <div className="authlogintop">
                  <img src="/assets/img/loginbanner.png" alt="Login banner" />
                </div>
                <div className="loginform">
                  <h2>Reset Password</h2>

        <form className="authform row" onSubmit={handleSubmit(onSubmit)}>
          {/* Password */}
          <div className="col-md-12 form-group mb-4">
            <label className="labelinput">Password</label>
            <div className="position-relative">
              <input
                type={showPassword ? "text" : "password"}
                className={`form-control ${
                  errors.password ? "is-invalid" : ""
                }`}
                placeholder="At least 8 characters"
                {...register("password")}
              />
              <img className="inputicon" src="assets/img/lock.png" alt="" />
             <button
                          type="button"
                          className="eyebtn"
                          onClick={() => setShowPassword(!showConfirmPassword)}
                        >
                          <img src={`/assets/img/${showConfirmPassword ? 'eye-slash.svg' : 'eye.png'}`} alt="Toggle visibility" />
                        </button>
              {errors.password && (
                <div className="invalid-feedback d-block">
                  {errors.password.message}
                </div>
              )}
            </div>
          </div>

          {/* Confirm Password */}
          <div className="col-md-12 form-group mb-4">
            <label className="labelinput">Confirm Password</label>
            <div className="position-relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                className={`form-control ${
                  errors.confirmPassword ? "is-invalid" : ""
                }`}
                placeholder="Re-enter password"
                {...register("confirmPassword")}
              />
              <img className="inputicon" src="assets/img/lock.png" alt="" />
              <button
                          type="button"
                          className="eyebtn"
                          onClick={() => setShowConfirmPassword(!showPassword)}
                        >
                          <img src={`/assets/img/${showPassword ? 'eye-slash.svg' : 'eye.png'}`} alt="Toggle visibility" />
                        </button>
              {errors.confirmPassword && (
                <div className="invalid-feedback d-block">
                  {errors.confirmPassword.message}
                </div>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="col-md-12 form-group mb-4">
            <button
              type="submit"
                className="authbtns2 w-100"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm"
                    role="status"
                  />
                  Saving...
                </>
              ) : (
                "Save"
              )}
            </button>
          </div>
        </form>
      </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
};

export default ResetPassword;
