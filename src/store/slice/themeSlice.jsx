// themeSlice.js
import { createSlice } from "@reduxjs/toolkit";
// import { currentTheme, refreshTheme } from "devextreme/viz/themes";

const themeUI = localStorage.getItem("themeUI");
const themeMode = localStorage.getItem("themeMode");
const customThemeColor = localStorage.getItem("customThemeColor");

const defaultTheme = "dx.light";
const defaultThemeUI = themeUI || "bluelight"; // Default to blue light if empty
const defaultThemeMode = themeMode || "preset"; // preset | custom
const defaultCustomColor = customThemeColor || "#08c9ac";
const defaultFontUI = "Suit";
const storageKey = "themeViewer";
const storageKeyThemeUI = "themeUI";
const storageKeyThemeMode = "themeMode";
const storageKeyCustomColor = "customThemeColor";
const storageKeyFontUI = "fontUI";
export const themes = [
  {
    text: "Orange Light",
    value: "dx.material.orange.light",
    ImageSrc: "/icons/Component1.svg",
  },
  {
    text: "Blue Light",
    value: "dx.material.blue.light",
    ImageSrc: "/icons/Component2.svg",
  },
  {
    text: "Purple Light",
    value: "dx.material.purple.light",
    ImageSrc: "/icons/Component3.svg",
  },
  {
    text: "Purple Dark",
    value: "dx.material.purple.dark",
    ImageSrc: "/icons/Component4.svg",
  },
  { text: "Generic Light", value: "dx.light", ImageSrc: "/icons/dxlight.png" },
  {
    text: "Generic Light Compact",
    value: "dx.light.compact",
    ImageSrc: "/icons/dxlight.png",
  },
];

const initialState = {
  theme: window.localStorage[storageKey] || defaultTheme,
  themeUI: window.localStorage[storageKeyThemeUI] || defaultThemeUI,
  themeMode: window.localStorage[storageKeyThemeMode] || defaultThemeMode,
  customColor: window.localStorage[storageKeyCustomColor] || defaultCustomColor,
  fontUI: window.localStorage[storageKeyFontUI] || defaultFontUI,
  toggleMenu: true,
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    setTheme: (state, action) => {
      state.theme = action.payload;
      window.localStorage[storageKey] = action.payload;
    },
    applyTheme: (state) => {
      // DevExtreme theme logic removed
    },
    setThemeUI: (state, action) => {
      state.themeUI = action.payload.color;
      window.localStorage[storageKeyThemeUI] = action.payload.color;
    },
    setThemeMode: (state, action) => {
      state.themeMode = action.payload.mode; // preset | custom
      window.localStorage[storageKeyThemeMode] = action.payload.mode;
    },
    setCustomColor: (state, action) => {
      state.customColor = action.payload.color;
      window.localStorage[storageKeyCustomColor] = action.payload.color;
    },
    setFontUI: (state, action) => {
      state.fontUI = action.payload.font;
      window.localStorage[storageKeyFontUI] = action.payload.font;
    },
    setToggleMenu: (state, action) => {
      state.toggleMenu = action.payload;
    },
  },
});

// Helpers
const applyBaseTheme = (theme) => {
  for (let index in document.styleSheets) {
    let styleSheet = document.styleSheets[index],
      href = styleSheet.href;
    if (href) {
      let themeMarkerPosition = href.indexOf("dx.");
      if (themeMarkerPosition >= 0) {
        let fileNamePart = href.substring(
          themeMarkerPosition,
          href.indexOf(".css")
        );
        if (fileNamePart === theme) {
          for (let i = 0; i < styleSheet.cssRules.length; i++) {
            let cssRule = styleSheet.cssRules.item(i);
            if (cssRule?.selectorText === ".dx-theme-accent-as-text-color") {
              document.documentElement.style.setProperty(
                "--base-accent",
                cssRule.style.color
              );
            }
          }
        }
        styleSheet.disabled = fileNamePart !== theme;
      }
    }
  }
};
const applySwatchVariables = (accent) => {
  // if (accent === 'light') {
  //     document.documentElement.style.setProperty('--base-border-color',"#F3F3F3")
  //     document.documentElement.style.setProperty('--base-bg',"rgba(0, 0, 0, 0.16)")
  //     document.documentElement.style.setProperty('--icon-color',"rgba(0, 0, 0, 0.54)")
  // } else {
  //     document.documentElement.style.setProperty('--base-border-color',"#464650")
  //     document.documentElement.style.setProperty('--base-bg',"rgba(255, 255, 255, 0.10)")
  //     document.documentElement.style.setProperty('--icon-color',"rgba(255, 255, 255, 0.87)")
  // }
};
const applySwatchTheme = (accent, themeMarker) => {
  for (let index in document.styleSheets) {
    let styleSheet = document.styleSheets[index],
      href = styleSheet.href;
    if (href) {
      let themeMarkerPosition = href.indexOf(themeMarker);

      if (themeMarkerPosition >= 0) {
        let startPosition = themeMarkerPosition + themeMarker.length,
          endPosition = href.indexOf(".css"),
          fileNamePart = href.substring(startPosition, endPosition);
        styleSheet.disabled = !(
          accent === fileNamePart.substring(fileNamePart.indexOf(".") + 1)
        );
      }
    }
  }
};

export const { setTheme, applyTheme, setThemeUI, setThemeMode, setCustomColor, setFontUI, setToggleMenu } =
  themeSlice.actions;
export default themeSlice.reducer;
