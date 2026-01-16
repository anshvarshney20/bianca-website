import React, { useCallback, useEffect, useState } from "react";
import CartHeader from "../../Common/HomeComponents/CartHeader";
import Footer from "../../Common/HomeComponents/Footer";
import { useDispatch, useSelector } from "react-redux";
import { getAddress, setScreenState } from "../../app/serviceSlices/commonSlice";
import toast from "react-hot-toast";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import Coupons from "./Coupons";
import { useForm, Controller } from "react-hook-form";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import { t } from "i18next";

const Address = ({ setCoupleApplicable }) => {
  const dispatch = useDispatch();
  const [crud, setCrud] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [userCountry, setUserCountry] = useState('tr');
  const [detectingCountry, setDetectingCountry] = useState(true);
  const [defaultCountryCode, setDefaultCountryCode] = useState('+90');

  const { address, isLoading, isUserLoggedIn } = useSelector((state) => ({
    address: state?.commonSlice?.address,
    isLoading: state?.commonSlice?.isLoading,
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn
  }));

  useEffect(() => {
    const detectUserCountry = async () => {
      try {
        setDetectingCountry(true);
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        
        if (data && data.country_code) {
          const countryCode = data.country_code.toLowerCase();
          setUserCountry(countryCode);
          
          const callingCode = data.country_calling_code || '90';
          const newCountryCode = `+${callingCode}`;
          setDefaultCountryCode(newCountryCode);
        }
      } catch (error) {
        console.error(t("Error detecting country:"), error);
        setUserCountry('tr');
        setDefaultCountryCode('+90');
      } finally {
        setDetectingCountry(false);
      }
    };

    detectUserCountry();
  }, []);

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      _id: null,
      fullName: "",
      phone: "",
      address: "",
      email: "",
      city: "",
      zipCode: "",
      addressType: "Home",
      latitude: null,
      longitude: null,
      countryCode: defaultCountryCode,
    },
  });

  useEffect(() => {
    if (!detectingCountry) {
      setValue('countryCode', defaultCountryCode);
      const currentPhone = watch('phone');
      if (!currentPhone) {
        setValue('phone', defaultCountryCode);
      }
    }
  }, [detectingCountry, defaultCountryCode, setValue, watch]);

  const watchedAddressType = watch("addressType");

  useEffect(() => {
    dispatch(getAddress());
  }, [dispatch]);

  useEffect(() => {
    if (address?.addresses?.length > 0) {
      const defaultAddress = address.addresses.find((addr) => addr.isDefault);
      setSelectedAddress(defaultAddress || address.addresses[0]);
    }
  }, [address]);

  const onSubmit = useCallback(
    async (data) => {
      try {
        const countryCode = data.countryCode || defaultCountryCode;
        const phoneNumber = data.phone.replace(countryCode.replace('+', ''), '').trim();
        
        if (!phoneNumber || phoneNumber.length < 5) {
          throw new Error(t("Please enter a valid phone number"));
        }

        const addressData = {
          name: data.fullName.trim(),
          email: data.email,
          phoneNumber: phoneNumber,
          countryCode: countryCode,
          address: data.address.trim(),
          city: data.city.trim(),
          zipCode: data.zipCode.trim(),
          type: data.addressType,
          latitude: data.latitude,
          longitude: data.longitude,
          isDefault: false,
          ...(crud && { addressId: data._id })
        };

        const response = await callMiddleWare({
          method: crud ? "put" : "post",
          endpoint: crud ? "user/editAddress" : "user/addAddress",
          data: addressData,
        });

        if (response?.error) {
          throw new Error(
            response.error.message ||
            response.error ||
            ("Failed to save address")
          );
        }

        toast.success(t("Address saved successfully"));
        reset({
          fullName: "",
          phone: defaultCountryCode,
          address: "",
          city: "",
          email: "",
          zipCode: "",
          addressType: "Home",
          latitude: null,
          longitude: null,
          countryCode: defaultCountryCode,
        });
        dispatch(getAddress());
        setCrud(false);

        const modal = document.getElementById('addaddress');
        const bootstrapModal = window.bootstrap?.Modal?.getInstance(modal);
        bootstrapModal?.hide();
      } catch (error) {
        console.error(t("Save address error:"), error);
        toast.error(error?.message || t("Failed to save address"));
      }
    },
    [crud, reset, dispatch, defaultCountryCode]
  );

  const removeAddress = async (id) => {
    try {
      const response = await callMiddleWare({
        method: "delete",
        endpoint: "user/deleteAddress",
        id,
      });
      if (!response?.error) {
        dispatch(getAddress());
        toast.success(response?.message || t("Address deleted"));
        
        if (selectedAddress?._id === id) {
          const remainingAddresses = address?.addresses?.filter(addr => addr._id !== id);
          if (remainingAddresses?.length > 0) {
            setSelectedAddress(remainingAddresses[0]);
          } else {
            setSelectedAddress(null);
          }
        }
      }
    } catch (error) {
      toast.error(t("Failed to delete address"));
    }
  };

  const makeDefaultAddress = async (id) => {
    try {
      const response = await callMiddleWare({
        method: "get",
        endpoint: "user/setDefaultAddress",
        id
      });

      if (!response?.error) {
        toast.success(t("Default address set successfully!"));
        dispatch(getAddress());
        
        const updatedAddress = address?.addresses?.find(addr => addr._id === id);
        if (updatedAddress) {
          setSelectedAddress(updatedAddress);
        }
        dispatch(setScreenState("Payment"));
      } else {
        throw new Error(response?.error?.message || t("Failed to set default address"));
      }
    } catch (error) {
      console.error(t("Set default address error:"), error);
      toast.error(error?.message || t("Failed to set default address"));
    }
  };

  const handleAddressSelect = (item) => {
    setSelectedAddress(item);
  };

  const handleEditAddress = (item) => {
    setCrud(true);
    const fullPhone = `${item.countryCode}${item.phoneNumber}`;
    
    setValue("_id", item._id);
    setValue("fullName", item.name || "");
    setValue("phone", fullPhone || defaultCountryCode);
    setValue("countryCode", item.countryCode || defaultCountryCode);
    setValue("address", item.address || "");
    setValue("city", item.city || "");
    setValue("zipCode", item.zipCode || "");
    setValue("addressType", item.type || "Home");
    setValue("latitude", item.latitude || null);
    setValue("longitude", item.longitude || null);
    setValue("email", item.email || "");
  };

  const handleAddNewAddress = () => {
    setCrud(false);
    reset({
      fullName: "",
      phone: defaultCountryCode,
      countryCode: defaultCountryCode,
      address: "",
      city: "",
      email: "",
      zipCode: "",
      addressType: "Home",
      latitude: null,
      longitude: null,
    });
  };

  return (
    <>
      <div className="cartpage py-md-5 py-4">
        <div className="cart-container">
          <div className="row">
            <div className="col-lg-7">
              <div className="samedesignborder mb-3" dir="ltr">
                <div className="loginform p-0">
                  <h2>{t("Select Delivery Address")}</h2>

                  {isLoading ? (
                    [...Array(2)].map((_, index) => (
                      <div
                        className="form-group col-md-6 mb-4"
                        key={index}
                      >
                        <div className="skeleton-loader p-4 w-100 h-100 border rounded bg-light"></div>
                      </div>
                    ))
                  ) : (
                    address?.addresses?.map((item) => (
                      <div
                        className={`deliveryaddressbox mb-3 ${selectedAddress?._id === item._id ? "active" : ""
                          }`}
                        key={item._id}
                      >
                        <div className="radiobtns mb-2">
                          <input
                            type="radio"
                            id={item._id}
                            name="address"
                            className="d-none"
                            checked={selectedAddress?._id === item._id}
                            onChange={() => handleAddressSelect(item)}
                          />
                          <label htmlFor={item._id}>{item.type}</label>
                        </div>
                        <div className="deliveryaddressinner mb-3">
                          <div className="addreesttext">
                            <strong>{item.name}</strong><br />
                            {item.address}, {item.city} - {item.zipCode}
                          </div>
                          <div className="addressphone">
                            {t("Phone")}:{" "}
                            <a href={`tel:${item.countryCode}${item.phoneNumber}`}>
                              {item.countryCode} {item.phoneNumber}
                            </a>
                          </div>
                          {item.email && (
                            <div className="addressemail">
                              {t("Email")}: {item.email}
                            </div>
                          )}
                          {item.isDefault && (
                            <div className="default-badge text-success small mt-1">
                              ✓ {t("Default Address")}
                            </div>
                          )}
                        </div>
                        <div className="deliveractions">
                          <a
                            href="#"
                            data-bs-toggle="modal"
                            data-bs-target="#addaddress"
                            onClick={(e) => {
                              e.preventDefault();
                              handleEditAddress(item);
                            }}
                          >
                            {t("Edit")}
                          </a>
                          <a
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              removeAddress(item._id);
                            }}
                          >
                            {t("Delete")}
                          </a>
                        </div>
                      </div>
                    ))
                  )}

                  {!isLoading && (!address?.addresses || address.addresses.length === 0) && (
                    <div className="text-center py-4">
                      <p>{t("No addresses found. Please add a new address.")}</p>
                    </div>
                  )}

                  <a
                    className="addnewaddresss"
                    data-bs-toggle="modal"
                    data-bs-target="#addaddress"
                    href="#"
                    onClick={handleAddNewAddress}
                  >
                    <img className="me-2" src="assets/img/add.png" alt="" /> {t("Add New Address")}
                  </a>
                </div>
              </div>
            </div>

            <Coupons 
              selectedAddress={selectedAddress} 
              makeDefaultAddress={makeDefaultAddress} 
            />
          </div>
        </div>
      </div>

      <div
        className="modal fade addtocartmodal needhelpmodal"
        id="addaddress"
        tabIndex={-1}
        aria-labelledby="exampleModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body position-relative">
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              />
              <div className="row">
                <div className="col-md-12 mb-4">
                  <div className="modalhead text-center">
                    <h2>{crud ? t("Edit Address") : t("Add New Address")}</h2>
                    <p>
                      {t("Submit your address details to complete your order quickly and easily.")}
                    </p>
                  </div>
                </div>

                <div className="col-md-12 mb-3">
                  <form className="authform row mx-0" onSubmit={handleSubmit(onSubmit)} dir="ltr">
                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput">{t("Full Name*")}</label>
                      <div className="position-relative">
                        <Controller
                          name="fullName"
                          control={control}
                          rules={{
                            required: t("Full name is required"),
                            minLength: { value: 2, message: t("Name must be at least 2 characters") }
                          }}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              className={`form-control px-3 ${errors.fullName ? 'is-invalid' : ''}`}
                              placeholder={t("Enter your full name")}
                            />
                          )}
                        />
                        {errors.fullName && (
                          <div className="invalid-feedback">
                            {errors.fullName.message}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput">{t("Email*")}</label>
                      <div className="position-relative">
                        <Controller
                          name="email"
                          control={control}
                          rules={{
                            required: t("Email is required"),
                            pattern: {
                              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                              message: t("Please enter a valid email address")
                            }
                          }}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="email"
                              className={`form-control px-3 ${errors.email ? 'is-invalid' : ''}`}
                              placeholder={t("Enter your email")}
                            />
                          )}
                        />
                        {errors.email && (
                          <div className="invalid-feedback">
                            {errors.email.message}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput">{t("Phone Number*")}</label>
                      <div className="position-relative">
                        <Controller
                          name="phone"
                          control={control}
                          rules={{
                            required: t("Phone number is required"),
                          }}
                          render={({ field: { onChange, value } }) => (
                            <PhoneInput
                              country={userCountry}
                              value={value}
                              onChange={(phone, country) => {
                                onChange(phone);
                                setValue('countryCode', '+' + country.dialCode);
                              }}
                              inputStyle={{
                                width: '100%',
                                height: '50px',
                                fontSize: '16px',
                                paddingLeft: '60px',
                                border: errors.phone ? '1px solid #dc3545' : '1px solid #ced4da',
                                borderRadius: '0.375rem'
                              }}
                              buttonStyle={{
                                border: errors.phone ? '1px solid #dc3545' : '1px solid #ced4da',
                                borderRadius: '0.375rem 0 0 0.375rem'
                              }}
                              dropdownStyle={{
                                maxHeight: '150px'
                              }}
                              placeholder={t("Enter phone number")}
                              disabled={detectingCountry}
                              preferredCountries={['tr', 'sa', 'ae', 'us', 'gb']}
                              enableSearch
                              countryCodeEditable={false}
                            />
                          )}
                        />
                        {detectingCountry && (
                          <div className="text-muted small mt-1">
                            {t("Detecting your country...")}
                          </div>
                        )}
                        {errors.phone && (
                          <div className="text-danger small mt-1">
                            {errors.phone.message}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput">{t("Address*")}</label>
                      <div className="position-relative">
                        <Controller
                          name="address"
                          control={control}
                          rules={{
                            required: t("Address is required"),
                            minLength: { value: 10, message: t("Address must be at least 10 characters") }
                          }}
                          render={({ field }) => (
                            <textarea
                              {...field}
                              className={`form-control px-3 ${errors.address ? 'is-invalid' : ''}`}
                              placeholder={t("House no. Building, Street, Area")}
                              rows="3"
                            />
                          )}
                        />
                        {errors.address && (
                          <div className="invalid-feedback">
                            {errors.address.message}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="col-md-6 form-group mb-3">
                      <label className="labelinput">{t("City*")}</label>
                      <div className="position-relative">
                        <Controller
                          name="city"
                          control={control}
                          rules={{
                            required: t("City is required"),
                            minLength: { value: 2, message: t("City must be at least 2 characters") }
                          }}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              className={`form-control px-3 ${errors.city ? 'is-invalid' : ''}`}
                              placeholder={t("Enter city")}
                            />
                          )}
                        />
                        {errors.city && (
                          <div className="invalid-feedback">
                            {errors.city.message}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="col-md-6 form-group mb-3">
                      <label className="labelinput">{t("Zip Code*")}</label>
                      <div className="position-relative">
                        <Controller
                          name="zipCode"
                          control={control}
                          rules={{
                            required: t("Zip code is required"),
                            pattern: {
                              value: /^[0-9]{4,10}$/,
                              message: t("Please enter a valid zip code (4-10 digits)")
                            }
                          }}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              className={`form-control px-3 ${errors.zipCode ? 'is-invalid' : ''}`}
                              placeholder={t("Enter zip code")}
                            />
                          )}
                        />
                        {errors.zipCode && (
                          <div className="invalid-feedback">
                            {errors.zipCode.message}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="col-md-12 form-group mb-4">
                      <label className="labelinput">{t("Address Type*")}</label>
                      <Controller
                        name="addressType"
                        control={control}
                        rules={{ required: t("Please select address type") }}
                        render={({ field }) => (
                          <div className="row">
                            <div className="col-md-4 position-relative mb-2">
                              <div className="radiobtns">
                                <input
                                  {...field}
                                  type="radio"
                                  id="home"
                                  value="Home"
                                  checked={field.value === "Home"}
                                  className="d-none"
                                />
                                <label htmlFor="home">{t("Home")}</label>
                              </div>
                            </div>
                            <div className="col-md-4 position-relative mb-2">
                              <div className="radiobtns">
                                <input
                                  {...field}
                                  type="radio"
                                  id="office"
                                  value="Office"
                                  checked={field.value === "Office"}
                                  className="d-none"
                                />
                                <label htmlFor="office">{t("Office")}</label>
                              </div>
                            </div>
                            <div className="col-md-4 position-relative">
                              <div className="radiobtns">
                                <input
                                  {...field}
                                  type="radio"
                                  id="other"
                                  value="Other"
                                  checked={field.value === "Other"}
                                  className="d-none"
                                />
                                <label htmlFor="other">{t("Other")}</label>
                              </div>
                            </div>
                          </div>
                        )}
                      />
                      {errors.addressType && (
                        <div className="text-danger small mt-1">
                          {errors.addressType.message}
                        </div>
                      )}
                    </div>

                    <div className="col-md-12 mb-0">
                      <div className="row justify-content-end">
                        <div className="col-md-3 mb-md-0 mb-2">
                          <button
                            type="button"
                            className="authbtns1"
                            data-bs-dismiss="modal"
                            onClick={() => reset({
                              fullName: "",
                              phone: defaultCountryCode,
                              address: "",
                              city: "",
                              email: "",
                              zipCode: "",
                              addressType: "Home",
                              latitude: null,
                              longitude: null,
                              countryCode: defaultCountryCode,
                            })}
                          >
                            {t("CANCEL")}
                          </button>
                        </div>
                        <div className="col-md-3">
                          <button
                            type="submit"
                            className="authbtns2"
                            disabled={detectingCountry}
                          >
                            {detectingCountry ? t("DETECTING...") : (crud ? t("UPDATE") : t("SAVE"))}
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
  );
};

export default Address;