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
const NotFound = lazy(() => import("./Components/Common/NotFound"));
const ContentManagement = lazy(() =>
  import("./Components/Common/ContentManagement")
);
const CategoryLisiting = lazy(() =>
  import("./Components/Pages/Category/CategoryListing")
);
const ProductDetails = lazy(() =>
  import("./Components/Pages/Products/ProductDetails")
);
const SeeAll = lazy(() => import("./Components/Common/SeeAllProduct"));
function App() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="*" element={<NotFound />} />
        <Route path="/" element={<Homepage />} />
        <Route path="/Authentication" element={<Authentication />} />
        <Route path="/Product/:id" element={<ProductDetails />} />
        <Route path="/Content/:name" element={<ContentManagement />} />
        <Route path="/MyWishlists" element={<MyWishlist />} />
        <Route path="/Category/:id" element={<CategoryLisiting />} />
        <Route path="/MyCoupons" element={<MyCoupons />} />
        <Route path="/MyProfile" element={<MyProfile />} />
        <Route path="/Cart" element={<Cart />} />
        <Route path="/SeeAll/:name" element={<SeeAll />} />
      </Routes>
      <ScrollToTop />
    </Suspense>
  );
}

export default App;
