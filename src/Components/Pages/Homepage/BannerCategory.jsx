import React from "react";
import { Link } from "react-router-dom";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import i18next, { t } from "i18next";

const BannerCategory = ({ category = [], loading }) => {
  const isMobile = window.innerWidth <= 768;
console.log(i18next.language)
  return (
    <div className="bannercategory padding">
      <div className="container">
        <div
          className={
            isMobile ? "d-flex gap-3 pb-2 mobile-scroll" : "row"
          }
          style={
            isMobile
              ? {
                  scrollSnapType: "x mandatory",
                  overflowX: "auto",
                }
              : {}
          }
        >
          {loading
            ? Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className={isMobile ? "flex-shrink-0" : "col-lg-4 col-md-6 mb-4"}
                  style={isMobile ? { width: "70%" } : {}}
                >
                  <div className="bannercategorybox text-center">
                    <Skeleton height={180} width="100%" borderRadius={8} />
                    <div className="categoryname mt-2">
                      <Skeleton width={100} height={20} />
                    </div>
                  </div>
                </div>
              ))
            : category?.map((cat) => (
                <div
                  key={cat._id}
                  className={isMobile ? "flex-shrink-0" : "col-lg-4 col-md-6 mb-4"}
                  style={isMobile ? { width: "70%", scrollSnapAlign: "start" } : {}}
                >
                  <Link
                    to={`/category/${cat._id}`}
                    className="bannercategorybox text-center d-block"
                  >
                    <img
                      src={cat.image}
                      alt={cat.name_en}
                      className="img-fluid"
                      style={{
                        borderRadius: "8px",
                        objectFit: "cover",
                        width: "100%",
                        height: "180px",
                      }}
                    />
                    <div className="categoryname mt-2">{i18next.language == "en" || "en-US" ? cat?.name_en : cat?.name_ar}</div>
                  </Link>
                </div>
              ))}
        </div>
      </div>

      {/* Hide scrollbar only on mobile */}
      <style jsx="true">{`
        @media (max-width: 768px) {
          .mobile-scroll {
            -ms-overflow-style: none; /* IE and Edge */
            scrollbar-width: none; /* Firefox */
          }
          .mobile-scroll::-webkit-scrollbar {
            display: none; /* Chrome, Safari, Opera */
          }
        }
      `}</style>
    </div>
  );
};

export default BannerCategory;
