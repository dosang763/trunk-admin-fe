import React from "react";

export default function CamearaIcon(): React.ReactElement {
  return (
    <svg
      className="cursor-pointer"
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="1" y="1" width="20" height="20" rx="10" fill="#F5F5F5" />
      <g opacity="0.7">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M9.5 6C9.31061 6 9.13748 6.107 9.05279 6.27639L8.44098 7.5H6.75C6.05964 7.5 5.5 8.05964 5.5 8.75V14.75C5.5 15.4404 6.05964 16 6.75 16H15.25C15.9404 16 16.5 15.4404 16.5 14.75V8.75C16.5 8.05964 15.9404 7.5 15.25 7.5H13.559L12.9472 6.27639C12.8625 6.107 12.6894 6 12.5 6H9.5ZM8.5 11.75C8.5 10.3693 9.61928 9.25 11 9.25C12.3807 9.25 13.5 10.3693 13.5 11.75C13.5 13.1307 12.3807 14.25 11 14.25C9.61928 14.25 8.5 13.1307 8.5 11.75Z"
          fill="black"
          fillOpacity="0.85"
        />
      </g>
      <rect x="1" y="1" width="20" height="20" rx="10" stroke="white" />
    </svg>
  );
}
