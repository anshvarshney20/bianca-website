import React from "react";
import { Link } from "react-router-dom";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { t } from "i18next";

const BannerCategory = ({ category = [], loading }) => {
  return (
    <div className="bannercategory padding">
      <div className="container">
        <div className="row">
          {loading
            ? // Skeleton UI (show 6 placeholders)
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="col-lg-4 col-md-6 mb-4">
                  <div className="bannercategorybox text-center">
                    <Skeleton height={180} width={`100%`} borderRadius={8} />
                    <div className="categoryname mt-2">
                      <Skeleton width={100} height={20} />
                    </div>
                  </div>
                </div>
              ))
            : // Render categories dynamically
              category?.map((cat) => (
                <div key={cat._id} className="col-lg-4 col-md-6 mb-4">
                  <Link
                    to={`/Category/${cat.name_en}`}
                    className="bannercategorybox text-center"
                  >
                    <img
                      src={cat.image}
                      alt={cat.name_en}
                      className="img-fluid"
                      style={{ borderRadius: "8px", objectFit: "cover" }}
                    />
                    <div className="categoryname mt-2">{cat.name_en}</div>
                  </Link>
                </div>
              ))}
        </div>
      </div>
    </div>
  );
};

export default BannerCategory;
