import React from "react";

const mergeClasses = (...classes) => classes.filter(Boolean).join(" ");

const createIcon = (children, options = {}) => {
  const { viewBox = "0 0 24 24", strokeWidth = 1.6, fill = "none" } = options;
  return ({ className, size = 20, ...rest }) => (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      className={mergeClasses("icon-svg", className)}
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
};

const actionIconMap = {
  autoCrop: createIcon(
    <>
      <path d="M6 8V4h4" />
      <path d="M18 8V4h-4" />
      <path d="M6 16v4h4" />
      <path d="M18 16v4h-4" />
      <path d="M8 8h8v8H8z" />
    </>
  ),
  smartFilter: createIcon(
    <>
      <path d="M5 6h14" />
      <path d="M7 11h10" />
      <path d="M9 16h6" />
      <path d="M12 3v6" />
    </>
  ),
  annotate: createIcon(
    <>
      <path d="m7 17 6-6 4 4-6 6H7z" />
      <path d="M14 7 17 10" />
    </>
  ),
  resize: createIcon(
    <>
      <path d="M4 9V4h5" />
      <path d="M20 9V4h-5" />
      <path d="M4 15v5h5" />
      <path d="M20 15v5h-5" />
    </>
  ),
  background: createIcon(
    <>
      <rect x="5" y="7" width="14" height="10" rx="3" />
      <path d="M9 11h6" />
      <path d="M9 15h6" />
    </>
  ),
  pen: createIcon(
    <>
      <path d="m7 17 6-6 4 4-6 6H7z" />
      <path d="M14 7 17 10" />
    </>
  ),
  eraser: createIcon(
    <>
      <path d="M7 17 5 19 2 16 8 10 11 13z" />
      <path d="M9 15 14 10 16 12 11 17" />
    </>
  ),
  circle: createIcon(
    <>
      <circle cx="12" cy="12" r="7" />
    </>
  ),
  line: createIcon(
    <>
      <path d="M5 12h14" />
    </>
  ),
  arrow: createIcon(
    <>
      <path d="M6 12h10" />
      <path d="M14 8 18 12 14 16" />
    </>
  ),
  crop: createIcon(
    <>
      <path d="M6 7V4h4" />
      <path d="M18 7V4h-4" />
      <path d="M6 17v3h4" />
      <path d="M18 17v3h-4" />
    </>
  ),
  "rotate-left": createIcon(
    <>
      <path d="M8 5v4h4" />
      <path d="M7 9A7 7 0 0 1 19 12" />
    </>
  ),
  "rotate-right": createIcon(
    <>
      <path d="M16 5v4h-4" />
      <path d="M17 9A7 7 0 0 0 5 12" />
    </>
  ),
  "flip-horizontal": createIcon(
    <>
      <path d="M6 5h12" />
      <path d="M6 19h12" />
      <path d="M11 5 7 9 11 13" />
      <path d="M13 5 17 9 13 13" />
    </>
  ),
  "flip-vertical": createIcon(
    <>
      <path d="M5 6v12" />
      <path d="M19 6v12" />
      <path d="M5 11 9 7 13 11" />
      <path d="M5 13 9 17 13 13" />
    </>
  ),
  undo: createIcon(
    <>
      <path d="M9 10H5l4-4" />
      <path d="M19 14a7 7 0 0 0-7-7" />
    </>
  ),
  redo: createIcon(
    <>
      <path d="M15 10h4l-4-4" />
      <path d="M5 14a7 7 0 0 1 7-7" />
    </>
  ),
  rectangle: createIcon(
    <>
      <rect x="5" y="5" width="14" height="14" rx="2" />
    </>
  ),
  text: createIcon(
    <>
      <path d="M6 5h12" />
      <path d="M12 5v14" />
      <path d="M8 19h8" />
    </>
  ),
  download: createIcon(
    <>
      <path d="M12 4v10" />
      <path d="M16 12l-4 4-4-4" />
      <path d="M4 18h16" />
    </>
  ),
  sun: createIcon(
    <>
      <circle cx="12" cy="12" r="5" />
      <path d="M12 1v2" />
      <path d="M12 21v2" />
      <path d="M4.22 4.22l1.42 1.42" />
      <path d="M18.36 18.36l1.42 1.42" />
      <path d="M1 12h2" />
      <path d="M21 12h2" />
      <path d="M4.22 19.78l1.42-1.42" />
      <path d="M18.36 5.64l1.42-1.42" />
    </>
  ),
  moon: createIcon(
    <>
      <path d="M21 12.79A9 9 0 0 1 11.21 3 7 7 0 1 0 21 12.79z" />
    </>
  )
};

const brand = createIcon(
  <>
    <path d="M8 14c-4-1.5-2-7 2-7a4 4 0 0 1 4 4h3a4 4 0 0 1 0 8H8" />
    <path d="M4 18h6" />
  </>
);

const editor = createIcon(
  <>
    <path d="m7 17 6-6 4 4-6 6H7z" />
    <path d="M14 7 17 10" />
  </>
);

const history = createIcon(
  <>
    <path d="M12 4v5l3-3" />
    <path d="M6 12a6 6 0 1 1 6 6" />
  </>
);

const upload = createIcon(
  <>
    <path d="M6 18h12" />
    <path d="m8 10 4-4 4 4" />
    <path d="M12 6v10" />
  </>
);

const user = createIcon(
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M6 20c0-3 4-5 6-5s6 2 6 5" />
  </>
);

const logout = createIcon(
  <>
    <path d="M15 8 19 12 15 16" />
    <path d="M12 12h9" />
    <path d="M9 6h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9" />
  </>
);

const loader = createIcon(
  <>
    <path d="M12 2a10 10 0 1 0 10 10" />
    <path d="M12 6v4" />
  </>
);

export const ActionIcon = ({ name, ...props }) => {
  const Icon = actionIconMap[name];
  return Icon ? <Icon {...props} /> : null;
};

export const BrandIcon = ({ ...props }) => brand(props);
export const EditorIcon = ({ ...props }) => editor(props);
export const HistoryIcon = ({ ...props }) => history(props);
export const UploadIcon = ({ ...props }) => upload(props);
export const UserIcon = ({ ...props }) => user(props);
export const LogoutIcon = ({ ...props }) => logout(props);
export const LoaderIcon = ({ ...props }) => loader(props);