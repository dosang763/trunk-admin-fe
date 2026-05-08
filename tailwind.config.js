/* eslint-disable quotes */
/* eslint-disable no-undef */
/* eslint-disable @typescript-eslint/no-var-requires */
const plugin = require("tailwindcss/plugin");
const flowbite = require("flowbite-react/tailwind");

module.exports = {
  content: ["./pages/**/*.{js,ts,jsx,tsx}", "./app/**/*.{js,ts,jsx,tsx}", flowbite.content()],
  theme: {
    screens: {
      xs: "360px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1366px",
      "3xl": "1440px",
      "4xl": "1600px",
      "5xl": "1920px",
      phone: "360px",
      "phone-2": "640px",
      tablet: "768px",
      "tablet-2": "1024px",
      desktop: "1280px",
      "desktop-2": "1366px",
      "desktop-3": "1440px",
      "desktop-4": "1600px",
      "desktop-5": "1920px",
    },
    extend: {
      keyframes: {
        toastIn: {
          "0%, 100%": { transform: "translateX(200%)", opacity: 0 },
          "10%, 90%": { transform: "translateX(0)", opacity: 1 },
        },
      },
      fontFamily: {
        primary: [
          "Lato",
          '"Open Sans"',
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          '"Noto Sans"',
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
        input: [
          "Lato",
          '"Open Sans"',
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          '"Noto Sans"',
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      fontSize: {
        "8xl": "6rem",
        "9xl": "7rem",
        "10xl": "8rem",
      },
      gridTemplateColumns: {
        "character-col": "0.6fr 2fr 1.5fr 1.5fr 2fr",
        "rarity-col": "1fr 1fr 1.6fr 1.6fr 1.6fr 1.6fr 1.6fr",
        "badge-col": "0.7fr 1.8fr 2.5fr 3.2fr 2.4fr",
        "items-col": "1fr 3fr 3fr 4fr",
        "character-col-2": "157px 157px 157px 170px 157px 157px 157px 250px 250px",
      },
      colors: {
        primary: "#060616",
        secondary: "#1E212C",
        sidebar: "#2e2e2e",
        footer: "#222222",
        modal: "#222222",
        "modal-backdrop": "#000000",
        icon: "#ffffff",
        "icon-primary": "#ed3133",
        "icon-dark": "#222222",
        "icon-disabled": "#777777",
      },
      spacing: {
        "header-lg": "80px",
        header: "60px",
        branding: "48px",
        "branding-sm": "32px",
        footer: "315px",
        "icon-xs": "12px",
        "icon-sm": "18px",
        icon: "24px",
        "icon-lg": "32px",
        sidebar: "315px",
        modal: "480px",
      },
      inputSize: {
        xs: "10px",
        sm: "16px",
      },
      gridTemplateRows: {
        7: "repeat(7, minmax(0, 1fr))",
        8: "repeat(8, minmax(0, 1fr))",
        9: "repeat(9, minmax(0, 1fr))",
        10: "repeat(10, minmax(0, 1fr))",
        11: "repeat(11, minmax(0, 1fr))",
        12: "repeat(12, minmax(0, 1fr))",
        13: "repeat(13, minmax(0, 1fr))",
        14: "repeat(14, minmax(0, 1fr))",
        15: "repeat(15, minmax(0, 1fr))",
        16: "repeat(16, minmax(0, 1fr))",
        17: "repeat(17, minmax(0, 1fr))",
        18: "repeat(18, minmax(0, 1fr))",
        19: "repeat(19, minmax(0, 1fr))",
        20: "repeat(20, minmax(0, 1fr))",
        21: "repeat(21, minmax(0, 1fr))",
        22: "repeat(22, minmax(0, 1fr))",
        23: "repeat(23, minmax(0, 1fr))",
        24: "repeat(24, minmax(0, 1fr))",
      },
    },
  },
  plugins: [
    plugin(({ addComponents, addUtilities }) => {
      addComponents({
        ".input-border": {
          borderStyle: "solid",
          borderWidth: "2px",
          borderColor: "rgba(23, 23, 23, 0.2)",
          "&:hover": {
            borderColor: "rgba(23, 23, 23, 0.3)",
          },
          "&:focus": {
            borderColor: "rgba(23, 23, 23, 0.5)",
          },
          "&:disabled": {
            borderColor: "rgba(23, 23, 23, 0.2)",
          },
        },
        ".input-error": {
          borderStyle: "solid",
          borderWidth: "2px",
          borderColor: "#E36761",
        },
        ".typed-disable1": {
          color: "rgba(255, 255, 255, 0.3)",
          backgroundColor: "#FFFFFF",
        },
        ".typed-disable2": {
          backgroundColor: "rgba(23, 23, 23, 0.1)",
        },
        ".input-sm": {
          height: "40px",
          borderRadius: "12px",
          padding: "0 12px",
          fontSize: "16px",
        },
        ".input-md": {
          height: "48px",
          borderRadius: "12px",
          padding: "0 16px",
          fontSize: "16px",
        },
        ".input-lg": {
          height: "3rem",
          borderRadius: "0.5rem",
          padding: "0 1rem",
          fontSize: "1.125rem",
        },
        ".btn-sm": {
          height: "40px",
          borderRadius: "8px",
          fontSize: "14px",
          padding: "12px",
        },
        ".btn-md": {
          height: "40px",
          padding: "12px 10px",
          borderRadius: "10px",
          fontSize: "14px",
        },
        ".btn-lg": {
          height: "52px",
          borderRadius: "12px",
          fontSize: "16px",
        },
        ".btn": {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          cursor: "pointer",
          transitionProperty:
            "color, background-color, border-color, text-decoration-color, fill, stroke",
          transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
          transitionDuration: "150ms",
        },
        ".btn-primary": {
          color: "#FFFFFF",
          backgroundColor: "#DC413A",
          "&:hover": {
            backgroundColor: "#E36761",
          },
          "&:active": {
            backgroundColor: "#DC413A",
          },
          "&:disabled": {
            backgroundColor: "#EDA09C",
          },
        },
        ".btn-secondary": {
          color: "#DC413A",
          border: "2px solid #DC413A",
          "&:hover": {
            backgroundColor: "#F8D9D8",
          },
          "&:active": {
            color: "#DC413A",
            border: "2px solid #DC413A",
            backgroundColor: "#FFFFFF",
          },
          "&:disabled": {
            backgroundColor: "#FFFFFF",
            color: "#EDA09C",
            border: "2px solid #EDA09C",
          },
        },
        ".btn-search": {
          color: "#FFFFFF",
          backgroundColor: "#000000",
          "&:hover": {
            backgroundColor: "#000000",
          },
          "&:active": {
            backgroundColor: "#000000",
          },
          "&:disabled": {
            backgroundColor: "#000000",
          },
        },
        ".btn-mono": {
          border: "2px solid rgba(23, 23, 23,0.25)",
          color: "rgba(23, 23, 23,0.3)",
          "&:hover": {
            backgroundColor: "#e8e8e8",
          },
          "&:active": {
            border: "2px solid rgba(23, 23, 23,0.25)",
            color: "rgba(23, 23, 23,0.3)",
            backgroundColor: "#FFFFFF",
          },
          "&:disabled": {
            border: "2px solid rgba(23, 23, 23,0.15)",
            backgroundColor: "#FFFFFF",
          },
        },
        ".btn-third": {
          backgroundColor: "#1870C0",
          color: "#FFFFFF",
          "&:hover": {
            backgroundColor: "#4497EB",
          },
        },
        ".btn-green-primary": {
          color: "#FFFFFF",
          backgroundColor: "#65a30d",
          "&:hover": {
            backgroundColor: "#6bd170",
          },
          "&:active": {
            backgroundColor: "#65a30d",
          },
          "&:disabled": {
            backgroundColor: "#7dba25",
          },
        },
        ".search-border": {
          border: "2px solid #E8E8E8",
          borderRadius: "100px",
          "&+div div svg path": {
            fill: "#E8E8E8",
          },
          "&:hover": {
            borderColor: "#D1D1D1",
          },
          "&:hover+div div svg path": {
            fill: "#D1D1D1",
          },
          "&:focus": {
            borderColor: "#454545",
          },
          "&:focus+div div svg path": {
            fill: "#454545",
          },
          "&.error": {
            borderColor: "#E36761",
          },
          "&.error+div div svg path": {
            fill: "#E36761",
          },
          "&.result": {
            borderColor: "#454545",
          },
          "&.result+div div svg path": {
            fill: "#454545",
          },
          "&.result+div+div div svg": {
            display: "block",
          },
          "&:disabled": {
            borderColor: "#E8E8E8",
          },
          "&:disabled+div div svg path": {
            fill: "#E8E8E8",
          },
        },
        ".border-err": {
          borderColor: "#E36761 !important",
        },
        ".border-success": {
          borderColor: "#27AE60 !important",
        },
        ".border-grid": {
          "&>div": {
            outline: "1px solid rgba(23, 23, 23, 0.1)",
          },
        },
        ".active-route": {
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          backgroundColor: "#DC413A",
          width: "5px",
        },
        ".input-date": {
          "&::-webkit-calendar-picker-indicator": {
            cursor: "pointer",
          },
        },
        ".small-select": {
          borderColor: "rgb(23 23 23 / 0.2)",
          "> div:first-child": {
            fontSize: "14px",
            lineHeight: "20px",
            fontWeight: 400,
            color: "rgb(23 23 23 / 0.5)",
            marginRight: "16px",
          },
          "> div:nth-child(2)": {
            width: "10px",
            opacity: 0.5,
            right: "6px",
          },

          ".options": {
            "> div": {
              padding: "4px 6px",
              color: "rgb(23 23 23 / 0.5)",
            },
          },
        },
        ".triangle": {
          clipPath: "polygon(50% 50%, 0% 100%, 100% 100%)",
        },
        ".table-scroll-body": {
          tr: {
            display: "grid",
            gridTemplateColumns: "50px 50px auto",
            maxHeight: "65px",
            alignItems: "center",
          },
        },
        ".wrap-anywhere": {
          overflowWrap: "anywhere",
        },
      });
      addUtilities({
        ".animate-pause": {
          "animation-play-state": "paused",
        },
        ".scrollbar-none": {
          "scrollbar-width": "none",
          "&::-webkit-scrollbar": {
            display: "none",
          },
        },
        ".scrollbar-thin": {
          "scrollbar-width": "thin",
          "&::-webkit-scrollbar": {
            width: "5px",
            height: "8px",
            background: "rgba(255,255,255,0.02)",
          },
          "&::-webkit-scrollbar-thumb": {
            background: "rgba(0,0,0,0.3)",
          },
        },
      });
    }),
  ],
};
