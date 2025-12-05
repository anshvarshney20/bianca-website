import { Route, Routes } from "react-router-dom";
import { Suspense, lazy, useEffect, useState } from "react";
import "./App.css";
import Loader from "./Components/Common/Loader";
import ScrollToTop from "./ScrollToTop";
import OfflinePage from "./Components/Common/OfflinePage"; // Import the new offline component
import ChatBot from "react-chatbotify";
import i18n from "./i18n";
import { I18nextProvider } from "react-i18next";
// Lazy import
const Homepage = lazy(() => import("./Components/Pages/Homepage/Homepage"));
const MyWishlist = lazy(() => import("./Components/Pages/Profile/MyWishlist"));
const MyProfile = lazy(() => import("./Components/Pages/Profile/MyProfile"));
const MyCoupons = lazy(() => import("./Components/Pages/Profile/MyCoupons"));
const Cart = lazy(() => import("./Components/Pages/Cart/Cart"));
const Authentication = lazy(() =>
  import("./Components/Common/Authentication/Authentications")
);
const MyOrders = lazy(() => import("./Components/Pages/Profile/MyOrders"));
const NotFound = lazy(() => import("./Components/Common/NotFound"));
const ContentManagement = lazy(() =>
  import("./Components/Common/ContentManagement")
);

const ProductDetails = lazy(() =>
  import("./Components/Pages/Products/ProductDetails")
);
const SavedAddress = lazy(() => import("./Components/Pages/Profile/SavedAddress"));
const SeeAll = lazy(() => import("./Components/Common/SeeAllProduct"));
const MyLoyaltyPoints = lazy(() => import("./Components/Pages/Profile/MyLoyaltyPoints"));
const Setting = lazy(() => import("./Components/Pages/Profile/Setting"));
const Career = lazy(() => import("./Components/Pages/Profile/Career"));
const OrderDetails = lazy(() => import("./Components/Pages/Profile/OrderDetails"));
const HelpAndSupport = lazy(() => import("./Components/Pages/Profile/HelpAndSupport"));
const CareerDetails = lazy(() => import("./Components/Pages/Profile/CarreerDetails"));
const OrderConfirm = lazy(() => import('./Components/Pages/Cart/OrderConfirm'))
const OrderFailed = lazy(() => import('./Components/Pages/Cart/OrderFailed'))
const TryOnModel = lazy(() => import('./Components/Pages/Model/TryOn'))
function App() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const updateOnlineStatus = () => {
      const online = navigator.onLine;
      setIsOnline(online);
    };

    updateOnlineStatus();

    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);

    return () => {
      window.removeEventListener("online", updateOnlineStatus);
      window.removeEventListener("offline", updateOnlineStatus);
    };
  }, []);
  useEffect(() => {
    const savedLang = localStorage.getItem('i18nextLng') || 'en';
    document.documentElement.lang = savedLang;
    document.documentElement.dir = savedLang === 'ar' ? 'rtl' : 'ltr';

    if (savedLang === 'ar') {
      document.body.classList.add('rtl');
    }
  }, []);
  return (
    <I18nextProvider i18n={i18n}>
      <Suspense fallback={<Loader />}>
        {isOnline ? (
          <>
            <Routes>
              <Route path="*" element={<NotFound />} />
              <Route path="/" element={<Homepage />} />
              <Route path="/Authentication" element={<Authentication />} />
              <Route path="/Product/All/:name" element={<SeeAll />} />

              <Route path="/Product" element={<SeeAll />} />
              <Route path="/Product/:id" element={<ProductDetails />} />
              <Route path="/Content/:name" element={<ContentManagement />} />
              <Route path="/MyWishlists" element={<MyWishlist />} />
              <Route path="/MyCoupons" element={<MyCoupons />} />
              <Route path="/MyProfile" element={<MyProfile />} />
              <Route path="/Cart" element={<Cart />} />
              <Route path="/Settings" element={<Setting />} />
              <Route path="/HelpSupport" element={<HelpAndSupport />} />
              <Route path="/Career" element={<Career />} />
              <Route path="/OrderDetails/:productId/:orderId" element={<OrderDetails />} />
              <Route path="/Career/:id" element={<CareerDetails />} />
              <Route path="/MyLoyaltyPoints" element={<MyLoyaltyPoints />} />
              <Route path="/Category/:id" element={<SeeAll />} />
              <Route path="/MyOrders" element={<MyOrders />} />
              <Route path="/SavedAddress" element={<SavedAddress />} />
              <Route path="/Payment/Success" element={<OrderConfirm />} />
              <Route path="/Payment/Failed" element={<OrderFailed />} />
              <Route path="/Product/TryOn/:id" element={<TryOnModel />} />
              <Route path="/Designer/:id" element={<SeeAll />} />
            </Routes>
            <ScrollToTop />
          </>
        ) : (
          <OfflinePage />
        )}
      </Suspense>
    </I18nextProvider>
  );
}

export default App;