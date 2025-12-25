import React, { useEffect, useState } from 'react'
import Header from './HomeComponents/Header'
import Footer from './HomeComponents/Footer'
import ProfileSidebar from './HomeComponents/ProfileSidebar'
import { useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'
import { callMiddleWare } from '../httpServices/webHttpServices'
import i18next, { t } from "i18next";

const ContentManagement = () => {
  const { isUserLoggedIn } = useSelector((state) => ({
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
  }));

  const [content, setContent] = useState(null);
  const { name } = useParams();

  // Get localized content based on current language
  const getLocalizedContent = () => {
    if (!content) return "";
    return i18next.language === "en" 
      ? content.contents_en || ""
      : content.contents_ar || content.contents_en || "";
  };

  // Get page title
  const getPageTitle = () => {
    if (name === "TermsAndConditions") {
      return t("Terms & Conditions");
    } else if (name === "PrivacyPolicy") {
      return t("Privacy Policy");
    } else if (name === "AboutUs") {
      return t("About Us");
    }
    return "";
  };

  const getContent = async () => {
    try {
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "user/getContent",
        data: {
          type:
            name === "TermsAndConditions"
              ? "T&C"
              : name === "PrivacyPolicy"
              ? "Privacy Policy"
              : name === "AboutUs"
              ? "About Us"
              : "",
        },
      });
      console.log(response);
      setContent(response?.results?.content?.[0] || null);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getContent();
  }, [name]);

  return (
    <>
      <Header />
      <div className="myprofilepage py-lg-5 py-md-4 py-4">
        <div className="container">
          <div className="row">
            {isUserLoggedIn ? <ProfileSidebar /> : ''}

            <div
              className={
                isUserLoggedIn
                  ? "col-auto profilerightcol"
                  : "col-auto profilerightcol w-100"
              }
            >
              <div className="profilerightpart">
                <div className="row conatentpages">
                  <div className="col-md-12">
                    <h1>{getPageTitle()}</h1>

                    {/* Render localized HTML safely */}
                    <div
                      dangerouslySetInnerHTML={{
                        __html: getLocalizedContent(),
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default ContentManagement;