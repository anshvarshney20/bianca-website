import React from "react";
import { Link } from "react-router-dom";
import { t } from "i18next";

const TopDesigner = ({ fashionData, loading }) => {
  return (
    <>
      <div className="topdesigner padding pt-4">
        <div className="container">
          <div className="row">
            <div className="col-md-12 mb-4 text-center">
              <div className="commanhead">{t('Top Designer')}</div>
            </div>
            <div className="col-md-12">
              <div className="row justify-content-center">
                {fashionData?.map((i, index) => {
                  return (
                    <div className="col-lg-auto col-md-3 col-6 mb-lg-0 mb-md-3 mb-3">
                      <Link
                        to={`/Designer/${i?.full_name}`}
                        state={{"desginerData":i}}
                        className="topdesignerlogo"
                      >
                        <img src={i?.logo} alt />
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TopDesigner;
