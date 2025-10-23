import React, { useEffect, useState } from 'react'
import Header from './HomeComponents/Header'
import Footer from './HomeComponents/Footer'
import ProfileSidebar from './HomeComponents/ProfileSidebar'
import { useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'
import { callMiddleWare } from '../httpServices/webHttpServices'
import { t } from "i18next";

const ContentManagement = () => {
  const { isUserLoggedIn } = useSelector((state) => ({
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
  }));

  const [content, setContent] = useState(null);
  const { name } = useParams();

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
                    <h1 >{name === "TermsAndConditions"
              ? "Terms & Conditions"
              : name === "PrivacyPolicy"
              ? "Privacy Policy"
              : name === "AboutUs"
              ? "About Us"
              : ""  }</h1>

                    {/* Render HTML safely */}
                    <div
                      dangerouslySetInnerHTML={{
                        __html: content?.contents_en || "",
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
