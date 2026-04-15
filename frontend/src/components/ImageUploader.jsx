import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadIcon } from "./IconLibrary";

const ImageUploader = ({ onFile }) => {
  const handleDrop = useCallback(
    (acceptedFiles) => {
      if (!acceptedFiles.length) return;
      onFile(acceptedFiles[0]);
    },
    [onFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleDrop,
    accept: "image/*",
    multiple: false
  });

  return (
    <div {...getRootProps()} className={`dropzone ${isDragActive ? "active" : ""}`}>
      <input {...getInputProps()} />
      <div className="dropzone-content">
        <UploadIcon className="dropzone-icon" size={48} />
        <p>{isDragActive ? "Drop to upload" : "Drag a screenshot or tap to browse"}</p>
        <small>Files saved to Cloudinary and indexed for history.</small>
      </div>
    </div>
  );
};

export default ImageUploader;
