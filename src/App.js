import { Route, Routes } from "react-router-dom";
import { Suspense, lazy } from "react";
import "./App.css";
import Loader from "./Components/Common/Loader";
import ScrollToTop from "./ScrollToTop";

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
function App() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="*" element={<NotFound />} />
        <Route path="/" element={<Homepage />} />
        <Route path="/Authentication" element={<Authentication />} />
        <Route path="/Product/All/:name" element={<SeeAll />} />
        <Route path="/Product/:id" element={<ProductDetails />} />
        <Route path="/Content/:name" element={<ContentManagement />} />
        <Route path="/MyWishlists" element={<MyWishlist />} />
        <Route path="/MyCoupons" element={<MyCoupons />} />
        <Route path="/MyProfile" element={<MyProfile />} />
        <Route path="/Cart" element={<Cart />} />
        <Route path="/Settings" element={<Setting />} />
        <Route path="/Career" element={<Career />} />
        <Route path="/MyLoyaltyPoints" element={<MyLoyaltyPoints />} />
        <Route path="/Category/:name" element={<SeeAll />} />
        <Route path="/MyOrders" element={<MyOrders />} />
        <Route path="/SavedAddress" element={<SavedAddress />} />
                <Route path="/Designer/:name" element={<SeeAll />} />
      </Routes>
      <ScrollToTop />
    </Suspense>
  );
}

export default App;
