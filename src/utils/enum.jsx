import { getFormatToCommon } from "./constant";

export const GIRD_ENUM = {
  PAGE_SIZE: 20,
  ALLOW_PAGE_SIZE: [20, 50, 100, 200, 500, 'all'],
};

export const GRID_ID_ENUM = {
  PLANT_MASTER: {
    gridId: 'PLANT_0001'
  },
}

export const POPUP_SIZE = {
  XXS: "calc(100vw / 5 )",
  XS: "calc(100vw / 4 )",
  S: "calc(100vw / 2 )",
  M: "calc(100vw * 2 / 3  )",
  L: "calc(100vw * 3 / 4  )",
  F: "calc(100vw - 30px )",
  Default: {
    width: "35vw",
    height: "60vh",
  }
};

// ✅ Lazy evaluate format strings - defer until cache is ready
const getDateFormat = () => getFormatToCommon("Date") ?? "yyyy-MM-dd";
const getTimeFormat = () => "HH:mm:ss";
const getHoursFormat = () => "HH:mm";
const getHoursFormatAP = () => "hh:mm a";
const getDateTimeFormat = () => "yyyy-MM-dd HH:mm:ss";
const getDateTimeFormatMinutes = () => "yyyy-MM-dd HH:mm";
const getSvrDateTimeFormat = () => "yyyy-MM-dd'T'HH:mm:ss";
const getSvrDateTimeFormatMiliSecond = () => "yyyy-MM-dd'T'HH:mm:ss.SSS";

export const DATE_FORMAT = "yyyy-MM-dd"; // Fallback default
export const TIME_FORMAT = "HH:mm:ss";
export const HOURS_FORMAT = "HH:mm";
export const HOURS_FORMAT_AP = "hh:mm a";
export const DATETIME_FORMAT = "yyyy-MM-dd HH:mm:ss";
export const DATETIME_FORMAT_MIMUTES = "yyyy-MM-dd HH:mm";
export const SVR_DATETIME_FORMAT = "yyyy-MM-dd'T'HH:mm:ss";
export const SVR_DATETIME_FORMAT_MILI_SECOND = "yyyy-MM-dd'T'HH:mm:ss.SSS";
