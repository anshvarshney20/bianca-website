import React from "react";
import {BounceLoader} from 'react-spinners'
import { t } from "i18next";
const Loader = () => {
  return (
    <div className="d-flex justify-content-center align-items-center vh-100">
<BounceLoader />

    </div>
  );
};

export default Loader;
