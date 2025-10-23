import React, { useCallback, useEffect, useState } from 'react';
import Header from '../../Common/HomeComponents/Header';
import ProfileSidebar from '../../Common/HomeComponents/ProfileSidebar';
import { useDispatch, useSelector } from "react-redux";
import { getAddress } from "../../app/serviceSlices/commonSlice";
import toast from "react-hot-toast";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import { useForm, Controller } from "react-hook-form";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import { t } from "i18next";

const SavedAddress = () => {
  const dispatch = useDispatch();
  const [crud, setCrud] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [editingAddress, setEditingAddress] = useState(null);

  const { address, isLoading } = useSelector((state) => ({
    address: state?.commonSlice?.address,
    isLoading: state?.commonSlice?.isLoading,
  }));

  const allowedCountries = [
  
  ];

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: "",
      phone: "",
      address: "",
      city: "",
      zipCode: "",
      addressType: "Home",
      latitude: null,
      longitude: null,
    },
  });

  const watchedAddressType = watch("addressType");

  useEffect(() => {
    dispatch(getAddress());
  }, [dispatch]);

  // Submit new/edit address
  const onSubmit = useCallback(
    async (data) => {
      try {
        const parsedNumber = parsePhoneNumberFromString(`+${data.phone}`);

        if (!parsedNumber || !parsedNumber.isValid()) {
          throw new Error(t("Invalid phone number format."));
        }

        if (!allowedCountries.includes(parsedNumber.country.toLowerCase())) {
          throw new Error(t("Phone number from this country is not allowed."));
        }

        const addressData = {
          name: data.fullName.trim(),
          phoneNumber: parsedNumber.nationalNumber,
          countryCode: `+${parsedNumber.countryCallingCode}`,
          address: data.address.trim(),
          city: data.city.trim(),
          zipCode: data.zipCode.trim(),
          type: data.addressType,
          latitude: data.latitude,
          longitude: data.longitude,
          isDefault: false,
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
              t("Failed to save address")
          );
        }

        toast.success(response?.message || t("Address saved successfully"));
        reset();
        dispatch(getAddress());
        setCrud(false);
        setEditingAddress(null);
        
        // Close modal
        const modalId = crud ? '#editaddress' : '#addaddress';
        const modal = document.querySelector(modalId);
        const bootstrapModal = window.bootstrap?.Modal?.getInstance(modal);
        bootstrapModal?.hide();
      } catch (error) {
        console.error("Save address error:", error);
        toast.error(error?.message || t("Failed to save address"));
      }
    },
    [crud, reset, dispatch, allowedCountries]
  );

  const removeAddress = async (id) => {
    if (window.confirm(t("Are you sure you want to delete this address?"))) {
      try {
        const response = await callMiddleWare({
          method: "delete",
          endpoint: "user/deleteAddress",
          id,
        });
        if (!response?.error) {
          dispatch(getAddress());
          toast.success(response?.message || t("Address deleted successfully"));
        }
      } catch (error) {
        toast.error(t("Failed to delete address"));
      }
    }
  };

  const makeDefaultAddress = async (id) => {
    try {
      const response = await callMiddleWare({
        method: "get",
        endpoint: "user/setDefaultAddress",
        id,
      });

      if (!response?.error) {
        toast.success(t("Default address set successfully!"));
        dispatch(getAddress());
      }
    } catch (error) {
      toast.error(t("Failed to set default address"));
    }
  };

  const handleEditAddress = (item) => {
    setCrud(true);
    setEditingAddress(item);
    setValue("fullName", item.name || "");
    setValue("phone", `${item.countryCode}${item.phoneNumber}` || "");
    setValue("address", item.address || "");
    setValue("city", item.city || "");
    setValue("zipCode", item.zipCode || "");
    setValue("addressType", item.type || "Home");
    setValue("latitude", item.latitude || null);
    setValue("longitude", item.longitude || null);
  };

  const handleAddNewAddress = () => {
    setCrud(false);
    setEditingAddress(null);
    reset({
      fullName: "",
      phone: "",
      address: "",
      city: "",
      zipCode: "",
      addressType: "Home",
      latitude: null,
      longitude: null,
    });
  };

  return (
    <>
      <Header />
      <div className="myprofilepage py-lg-5 py-md-4 py-4">
        <div className="container">
          <div className="row">
            <ProfileSidebar />
            <div className="col-auto profilerightcol">
              <div className="profilerightpart">
                <div className="row mb-4 align-items-center">
                  <div className="col">
                    <div className="profileheadings">
                      <h2>{t("My Saved Address")}</h2>
                      <p>{t("Access and manage all your saved addresses easily in one place for quick and hassle-free use.")}</p>
                    </div>
                  </div>
                  <div className="col-md-auto mt-md-0 mt-2 proflebtns">
                    <a 
                      className="authbtns1" 
                      data-bs-toggle="modal" 
                      data-bs-target="#addaddress" 
                      href="javascript:void(0)"
                      onClick={handleAddNewAddress}
                    >
                      {t("ADD NEW")}
                    </a>
                  </div>
                </div>
                
                <div className="row">
                  {isLoading ? (
                    [...Array(3)].map((_, index) => (
                      <div className="col-md-12 mb-4" key={index}>
                        <div className="skeleton-loader p-4 w-100 h-100 border rounded bg-light" style={{height: '150px'}}></div>
                      </div>
                    ))
                  ) : address?.addresses?.length > 0 ? (
                    address.addresses.map((item) => (
                      <div className="col-md-12 mb-4" key={item._id}>
                        <div className={`deliveryaddressbox ${item.isDefault ? 'active' : ''}`}>
                          <div className="radiobtns mb-2">
                            <input 
                              type="radio" 
                              className="d-none" 
                              id={item._id} 
                              name="address"
                              checked={item.isDefault}
                              onChange={() => makeDefaultAddress(item._id)}
                            />
                            <label htmlFor={item._id}>
                              {item.type} {item.isDefault && <span className="badge bg-success ms-2">{t("Default")}</span>}
                            </label>
                          </div>
                          <div className="deliveryaddressinner mb-3">
                            <div className="addreestext">
                              <strong>{item.name}</strong><br />
                              {item.address}, {item.city} - {item.zipCode}
                            </div>
                            <div className="addressphone">
                              {t("Phone")}: <a href={`tel:${item.countryCode}${item.phoneNumber}`}>
                                {item.countryCode} {item.phoneNumber}
                              </a>
                            </div>
                          </div>
                          <div className="deliveractions">
                            <div className="row">
                              <div className="col-6">
                                <a 
                                  className="d-flex me-0" 
                                  href="javascript:;" 
                                  data-bs-toggle="modal" 
                                  data-bs-target="#editaddress"
                                  onClick={() => handleEditAddress(item)}
                                >
                                  {t("Edit")}
                                </a>
                              </div>
                              <div className="col-6">
                                <a 
                                  className="d-flex me-0" 
                                  href="javascript:;"
                                  onClick={() => removeAddress(item._id)}
                                >
                                  {t("Delete")}
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-md-12">
                      <div className="text-center py-5">
                        {/* <img src="/assets/img/no-address.png" alt="No addresses" className="mb-3" style={{opacity: 0.5, width: '80px'}} /> */}
                        <h5>{t("No Saved Addresses")}</h5>
                        <p className="text-muted">{t("You haven't saved any addresses yet. Add your first address to get started.")}</p>
                        {/* <a 
                          className="authbtns2" 
                          data-bs-toggle="modal" 
                          data-bs-target="#addaddress" 
                          href="javascript:void(0)"
                          onClick={handleAddNewAddress}
                        >
                          {t("Add Your First Address")}
                        </a> */}
                      </div>
                    </div>
                  )}
                </div> 
              </div> 
            </div>
          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      <div className="modal fade addtocartmodal needhelpmodal" id="addaddress" tabIndex={-1} aria-labelledby="addAddressLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body position-relative">
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label={t("Close")} />
              <div className="row">
                <div className="col-md-12 mb-4">
                  <div className="modalhead text-center">
                    <h2>{t("Add New Address")}</h2>
                    <p>{t("Submit your address details to save for future use.")}</p>
                  </div>
                </div>
                <div className="col-md-12 mb-3">
                  <form className="authform row mx-0" onSubmit={handleSubmit(onSubmit)}>
                    {/* Full Name */}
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
                          <div className="invalid-feedback">{errors.fullName.message}</div>
                        )}
                      </div>
                    </div>

                    {/* Phone Number */}
                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput">{t("Phone Number*")}</label>
                      <div className="position-relative">
                        <Controller
                          name="phone"
                          control={control}
                          rules={{ 
                            required: t("Phone number is required"),
                            validate: (value) => {
                              if (!value || value.length < 10) {
                                return t("Please enter a valid phone number");
                              }
                              const parsed = parsePhoneNumberFromString(`+${value}`);
                              if (!parsed || !parsed.isValid()) {
                                return t("Please enter a valid phone number");
                              }
                              if (!allowedCountries.includes(parsed.country.toLowerCase())) {
                                return t("Phone number from this country is not allowed");
                              }
                              return true;
                            }
                          }}
                          render={({ field: { onChange, value } }) => (
                            <PhoneInput
                              country={'tr'}
                              onlyCountries={allowedCountries}
                              value={value}
                              onChange={(phone) => onChange(phone)}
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
                              dropdownStyle={{ maxHeight: '150px' }}
                              placeholder={t("Enter phone number")}
                            />
                          )}
                        />
                        {errors.phone && (
                          <div className="text-danger small mt-1">{errors.phone.message}</div>
                        )}
                      </div>
                    </div>

                    {/* Address */}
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
                          <div className="invalid-feedback">{errors.address.message}</div>
                        )}
                      </div>
                    </div>

                    {/* City and Zip */}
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
                          <div className="invalid-feedback">{errors.city.message}</div>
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
                          <div className="invalid-feedback">{errors.zipCode.message}</div>
                        )}
                      </div>
                    </div>

                    {/* Address Type */}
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
                                  id="home_add"
                                  value="Home"
                                  checked={field.value === "Home"}
                                  className="d-none"
                                />
                                <label htmlFor="home_add">{t("Home")}</label>
                              </div>
                            </div>
                            <div className="col-md-4 position-relative mb-2">
                              <div className="radiobtns">
                                <input
                                  {...field}
                                  type="radio"
                                  id="office_add"
                                  value="Office"
                                  checked={field.value === "Office"}
                                  className="d-none"
                                />
                                <label htmlFor="office_add">{t("Office")}</label>
                              </div>
                            </div>
                            <div className="col-md-4 position-relative">
                              <div className="radiobtns">
                                <input
                                  {...field}
                                  type="radio"
                                  id="other_add"
                                  value="Other"
                                  checked={field.value === "Other"}
                                  className="d-none"
                                />
                                <label htmlFor="other_add">{t("Other")}</label>
                              </div>
                            </div>
                          </div>
                        )}
                      />
                      {errors.addressType && (
                        <div className="text-danger small mt-1">{errors.addressType.message}</div>
                      )}
                    </div>

                    {/* Buttons */}
                    <div className="col-md-12 mb-0">
                      <div className="row justify-content-end">
                        <div className="col-md-3 mb-md-0 mb-2">
                          <button
                            type="button"
                            className="authbtns1"
                            data-bs-dismiss="modal"
                            onClick={() => reset()}
                          >
                            {t("CANCEL")}
                          </button>
                        </div>
                        <div className="col-md-3">
                          <button type="submit" className="authbtns2">
                            {t("SAVE")}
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

      {/* Edit Address Modal */}
      <div className="modal fade addtocartmodal needhelpmodal" id="editaddress" tabIndex={-1} aria-labelledby="editAddressLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body position-relative">
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label={t("Close")} />
              <div className="row">
                <div className="col-md-12 mb-4">
                  <div className="modalhead text-center">
                    <h2>{t("Edit Address")}</h2>
                    <p>{t("Update your address details to keep them current.")}</p>
                  </div>
                </div>
                <div className="col-md-12 mb-3">
                  <form className="authform row mx-0" onSubmit={handleSubmit(onSubmit)}>
                    {/* Same form fields as Add Address Modal */}
                    {/* Full Name */}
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
                          <div className="invalid-feedback">{errors.fullName.message}</div>
                        )}
                      </div>
                    </div>

                    {/* Phone Number */}
                    <div className="col-md-12 form-group mb-3">
                      <label className="labelinput">{t("Phone Number*")}</label>
                      <div className="position-relative">
                        <Controller
                          name="phone"
                          control={control}
                          rules={{ 
                            required: t("Phone number is required"),
                            validate: (value) => {
                              if (!value || value.length < 10) {
                                return t("Please enter a valid phone number");
                              }
                              const parsed = parsePhoneNumberFromString(`+${value}`);
                              if (!parsed || !parsed.isValid()) {
                                return t("Please enter a valid phone number");
                              }
                              if (!allowedCountries.includes(parsed.country.toLowerCase())) {
                                return t("Phone number from this country is not allowed");
                              }
                              return true;
                            }
                          }}
                          render={({ field: { onChange, value } }) => (
                            <PhoneInput
                              country={'tr'}
                              onlyCountries={allowedCountries}
                              value={value}
                              onChange={(phone) => onChange(phone)}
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
                              dropdownStyle={{ maxHeight: '150px' }}
                              placeholder={t("Enter phone number")}
                            />
                          )}
                        />
                        {errors.phone && (
                          <div className="text-danger small mt-1">{errors.phone.message}</div>
                        )}
                      </div>
                    </div>

                    {/* Address */}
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
                          <div className="invalid-feedback">{errors.address.message}</div>
                        )}
                      </div>
                    </div>

                    {/* City and Zip */}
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
                          <div className="invalid-feedback">{errors.city.message}</div>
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
                          <div className="invalid-feedback">{errors.zipCode.message}</div>
                        )}
                      </div>
                    </div>

                    {/* Address Type */}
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
                                  id="home_edit"
                                  value="Home"
                                  checked={field.value === "Home"}
                                  className="d-none"
                                />
                                <label htmlFor="home_edit">{t("Home")}</label>
                              </div>
                            </div>
                            <div className="col-md-4 position-relative mb-2">
                              <div className="radiobtns">
                                <input
                                  {...field}
                                  type="radio"
                                  id="office_edit"
                                  value="Office"
                                  checked={field.value === "Office"}
                                  className="d-none"
                                />
                                <label htmlFor="office_edit">{t("Office")}</label>
                              </div>
                            </div>
                            <div className="col-md-4 position-relative">
                              <div className="radiobtns">
                                <input
                                  {...field}
                                  type="radio"
                                  id="other_edit"
                                  value="Other"
                                  checked={field.value === "Other"}
                                  className="d-none"
                                />
                                <label htmlFor="other_edit">{t("Other")}</label>
                              </div>
                            </div>
                          </div>
                        )}
                      />
                      {errors.addressType && (
                        <div className="text-danger small mt-1">{errors.addressType.message}</div>
                      )}
                    </div>

                    {/* Buttons */}
                    <div className="col-md-12 mb-0">
                      <div className="row justify-content-end">
                        <div className="col-md-3 mb-md-0 mb-2">
                          <button
                            type="button"
                            className="authbtns1"
                            data-bs-dismiss="modal"
                            onClick={() => reset()}
                          >
                            {t("CANCEL")}
                          </button>
                        </div>
                        <div className="col-md-3">
                          <button type="submit" className="authbtns2">
                            {t("UPDATE")}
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

export default SavedAddress;