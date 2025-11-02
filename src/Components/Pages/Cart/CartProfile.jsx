import React, { useCallback, useEffect, useState } from "react";
import Header from "../../Common/HomeComponents/Header";
import Footer from "../../Common/HomeComponents/Footer";
import { useDispatch, useSelector } from "react-redux";
import Products from "../Products/Products";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import CartHeader from "../../Common/HomeComponents/CartHeader";
import { getCart, setAppliedCoupon, setScreenState } from "../../app/serviceSlices/commonSlice";
import { Link } from "react-router-dom";
import Coupons from "./Coupons";
import toast from "react-hot-toast";
import { t } from "i18next";

// -------------------- Debounce helper --------------------
function debounce(func, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => func(...args), delay);
  };
}

const CartProfile = ({ setCoupleApplicable, couponApplicable }) => {
  const { cartState, data, isLoading, screenState, isUserLoggedIn } =
    useSelector((state) => ({
      cartState: state?.commonSlice?.cartState,
      data: state?.getProfileCalling?.data,
      isLoading: state?.commonSlice?.isLoading,
      screenState: state?.commonSlice?.screenState,
      isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
    }));
  console.log(isUserLoggedIn)
  const dispatch = useDispatch();

  const cartProducts = Array.isArray(cartState?.carts?.products)
    ? cartState?.carts?.products
    : [];

  const [products, setNewProducts] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [updatingItems, setUpdatingItems] = useState({}); // Track updating state
  const [localQty, setLocalQty] = useState({}); // Track local quantities

  const formatPrice = (n) => (Number(n) ? Number(n).toFixed(2) : "0.00");

  // -------------------- Recommended Products --------------------
  const getRecommended = useCallback(async () => {
    const payload = { page: 1, pageSize: 5 };
    try {
      setLoading(true);
      setError(null);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getRecomendedProducts",
        data: payload,
      });
      setNewProducts(response?.results?.products || []);
    } catch (error) {
      console.error("New arrivals fetch error:", error?.message);
      setError(error?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    dispatch(getCart());
  }, []);

  useEffect(() => {
    getRecommended();
  }, [getRecommended]);

  // -------------------- Remove item from cart --------------------
  const removeCart = async (data) => {
    const payload = {
      productId: data?.productId?._id,
      variantId: data?.variantId?._id,
      quantity: data?.quantity,
    };

    const key = `${data.productId?._id}-${data.variantId?._id}`;
    setUpdatingItems((prev) => ({ ...prev, [key]: true }));

    try {
      const response = await callMiddleWare({
        method: "post",
        endpoint: "products/removeFromCart",
        data: payload,
      });
      if (!response?.error) {
        toast.success(response?.message);
        dispatch(getCart());
        dispatch(setAppliedCoupon(null));

        setScreenState("Cart");
      } else {
        toast.error(response?.message || "Failed to remove item");
      }
    } catch (error) {
      console.log(error?.message);
      toast.error("Failed to remove item");
    } finally {
      setUpdatingItems((prev) => ({ ...prev, [key]: false }));
    }
  };

  // -------------------- Update cart quantity --------------------
  const updateCartQuantity = async (item, newQuantity) => {
    if (newQuantity < 1) return;

    const payload = {
      productId: item?.productId?._id,
      variantId: item?.variantId?._id,
      quantity: parseInt(newQuantity),
    };

    const key = `${item.productId?._id}-${item.variantId?._id}`;
    setUpdatingItems((prev) => ({ ...prev, [key]: true }));

    try {
      const response = await callMiddleWare({
        method: "post",
        endpoint: "products/updateCartQuantity",
        data: payload,
      });

      if (!response?.error) {
        dispatch(getCart());
      } else {
        toast.error(response?.message || "Failed to update quantity");
      }
    } catch (error) {
      console.log("Update cart quantity error:", error?.message);
      toast.error("Failed to update quantity");
    } finally {
      setUpdatingItems((prev) => ({ ...prev, [key]: false }));
    }
  };

  // -------------------- Debounced API call --------------------
  const debouncedUpdateQuantity = useCallback(debounce(updateCartQuantity, 600), []);

  // -------------------- Handle local quantity changes --------------------
  const handleQuantityChange = (item, delta) => {
    const key = `${item.productId?._id}-${item.variantId?._id}`;
    const currentQty = localQty[key] ?? item?.quantity ?? 1;
    const newQty = currentQty + delta;
    if (newQty < 1) return;

    // Update local qty immediately for responsive UI
    setLocalQty((prev) => ({ ...prev, [key]: newQty }));

    // Debounced API call
    debouncedUpdateQuantity(item, newQty);
  };

  // -------------------- Render --------------------
  return (
    <div>
      <div className="cartpage py-md-5 py-4">
        <div className="cart-container">
          <div className="row">
            <div
              className={
                cartState?.carts?.products?.length >= 1
                  ? "col-lg-7 "
                  : "col-lg-12 "
              }
            >
              <div className="samedesignborder mb-3">
                <div className="row">
                  <div className="col-md-12 mb-3">
                    <div className="cartpagehead">{t('Products')}</div>
                  </div>

                  <div className="col-md-12 mb-3">
                    <div className="cart-products-container">
                      {cartProducts.length === 0 ? (
                        <div className="cartproductbox">
                          <div className="row">
                            <div className="col-12">
                              <div className="text-center py-4">
                                {t('Your cart is empty.')}
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        cartProducts.map((item) => {
                          console.log(item)
                          const pid = item?.productId || {};
                          const productId = item?.productId?._id || "";
                          const vid = item?.variantId || {};
                          const img =
                            vid?.images?.[0]?.url ||
                            pid?.images?.[0]?.url ||
                            "assets/img/cartproduct.png";
                          const name = pid?.name_en || pid?.name_ar || "Product";
                          const sku = pid?.productId || pid?._id || "";
                          const totalPrice = Number(vid?.totalPrice ?? pid?.totalPrice ?? 0);
                          const key = `${pid?._id ?? pid?.productId}-${vid?._id ?? Math.random()}`;
                          const isUpdating =
                            updatingItems[`${item.productId?._id}-${item.variantId?._id}`];
                          const qty = localQty[key] ?? item?.quantity ?? 1;

                          return (
                            <div className="cartproductbox mt-3" key={key}>
                              <div className="row">
                                <div className="col-auto mb-md-0 mb-3">
                                  <div className="cartproductimg">
                                    <img src={img} alt={name} />
                                  </div>
                                </div>

                                <div className="col mb-md-0 mb-3">
                                  <div className="cartproductcontent">
                                    <Link
                                      to={`/Product/${productId}`}
                                      className="cartproduct mb-1"
                                    >
                                      {name}
                                    </Link>
                                    <span>{sku}</span>
                                    <div className="pricecart mb-1">
                                      $ {formatPrice(totalPrice)}{" "}
                                      {vid?.price ? (
                                        <del>$ {formatPrice(vid.price)}</del>
                                      ) : null}
                                    </div>
                                    <div className="deliverytime mb-1">
                                      <img src="assets/img/cartvan.png" alt="delivery" />{" "}
                                      18-25 {t('days delivery')}
                                    </div>

                                    <div className="row mt-2">
                                      
                                      <div className="col-md-auto col-6 mt-md-0 mt-2 pe-md-0">
                                        <div className="cartselect">
                                          <div className="quantitybox d-flex align-items-center">
                                            <span
                                              onClick={() => handleQuantityChange(item, -1)}
                                              style={{
                                                cursor: qty > 1 && !isUpdating ? "pointer" : "not-allowed",
                                                opacity: qty > 1 && !isUpdating ? 1 : 0.5,
                                                userSelect: "none",
                                              }}
                                            >
                                              -
                                            </span>

                                            <input
                                              type="text"
                                              className="form-control text-center mx-2"
                                              value={qty}
                                              readOnly
                                              style={{ width: "26px" }}
                                            />

                                            <span
                                              onClick={() => handleQuantityChange(item, 1)}
                                              style={{
                                                cursor: !isUpdating ? "pointer" : "not-allowed",
                                                opacity: !isUpdating ? 1 : 0.5,
                                                userSelect: "none",
                                              }}
                                            >
                                              +
                                            </span>

                                            {/* {isUpdating && (
                                              <div
                                                className="spinner-border spinner-border-sm ms-2"
                                                role="status"
                                              >
                                                <span className="visually-hidden">Loading...</span>
                                              </div>
                                            )} */}
                                          </div>
                                        </div>
                                      </div>
                                      {vid?.combination?.some(
                                        (c) => c.attributeId?.name_en === "Size"
                                      ) && (
                                          <div className="col-md-auto col-6 mt-md-0 mt-2 pe-0">
                                            <div className="cartselect">
                                              <div
                                                className="simpleBox"
                                                aria-label="Default select example"
                                                defaultValue={
                                                  vid?.combination?.find(
                                                    (c) =>
                                                      c.attributeId?.name_en ===
                                                      "Size"
                                                  )?.valueId?.name_en || ""
                                                }
                                                disabled
                                              >
                                                {t('Size')}:{" "}
                                                {
                                                  vid?.combination?.find(
                                                    (c) =>
                                                      c.attributeId?.name_en ===
                                                      "Size"
                                                  )?.valueId?.name_en
                                                }
                                              </div>
                                            </div>
                                          </div>
                                        )}

                                    </div>
                                  </div>
                                </div>

                                <div className="col-md-auto">
                                  <a
                                    className={`trashbtn ${isUpdating ? "disabled" : ""}`}
                                    onClick={() => !isUpdating && removeCart(item)}
                                    style={{
                                      pointerEvents: isUpdating ? "none" : "auto",
                                      opacity: isUpdating ? 0.5 : 1,
                                      cursor: isUpdating ? "not-allowed" : "pointer",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                    }}
                                  >
                                    {isUpdating ? (
                                      <div
                                        className="spinner-border spinner-border-sm"
                                        role="status"
                                      >
                                        <span className="visually-hidden">{t('Loading...')}</span>
                                      </div>
                                    ) : (
                                      <img src="assets/img/carttrash.png" alt="remove" />
                                    )}
                                  </a>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </div>
              {!isUserLoggedIn && (
                <div className="samedesignborder mb-3">
                  <div className="loginbottom d-md-flex justify-content-between align-items-center">
                    <p>
                      {t('Login to see items from your existing bag and wishlist')}
                    </p>
                    <Link to="/Authentication" onClick={()=>localStorage.setItem('redirect','cartProfile')}>{t('LOGIN NOW')}</Link>
                  </div>
                </div>
              )}
            </div>

            {cartState?.carts?.products?.length >= 1 ? <Coupons /> : null}
          </div>
        </div>
      </div>

      {/* <div className="similarproduct py-5">
        <div className="container">
          <div className="row">
            <div className="col-md-12 mb-4">
              <div className="similarproducthead">{t('You may also Like')}</div>
            </div>
            <div className="col-md-12">
              <div className="row">
                <Products
                  products={products}
                  loading={loading}
                  classType={"col-small"}
                />
              </div>
            </div>
          </div>
        </div>
      </div> */}
    </div>
  );
};

export default CartProfile;
