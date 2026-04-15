import React from "react";
import { LoaderIcon } from "./IconLibrary";

const Loader = () => (
  <div className="loader">
    <LoaderIcon className="loader-icon" size={20} />
    <div className="loader-copy">
      <div className="pulse" />
      <span>Processing your capture...</span>
    </div>
  </div>
);

export default Loader;
