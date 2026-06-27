import {combineReducers, configureStore} from "@reduxjs/toolkit";
import {createLogger} from "redux-logger";

import authReducer from "store/slice/authSlice";
import themeReducer from "store/slice/themeSlice";
import navigationReducer from "store/slice/navigationSlice";
import systemReducer from "store/slice/systemSlice";
import GridConfigSlice from "store/slice/GridConfigSlice";
import CommonCodeSlide from "store/slice/CommonCodeSlide";
import tabBarSlice from "store/slice/tabsSlice";
import loadingSlice from "store/slice/loadingSlice";
import dialogSlice from "store/slice/dialogSlice";

import {CommonCodeMiddleware} from "store/middleware/CommonCodeMiddleware";
import {SystemMiddleware} from "store/middleware/SystemMiddleware";

const middlewares = [
    SystemMiddleware,
    CommonCodeMiddleware,
];
if (process.env.NODE_ENV === "development") {
    const logger = createLogger({
        collapsed: (getState, action, logEntry) => !logEntry.error,
    });
    middlewares.push(logger);
}

const appReducer = combineReducers({
    auth: authReducer,
    theme: themeReducer,
    navigation: navigationReducer,
    system: systemReducer,
    common_code: CommonCodeSlide,
    tabs: tabBarSlice,
    gridConfig: GridConfigSlice,
    loading: loadingSlice,
    dialog: dialogSlice,
});

const rootReducer = (state, action) => {
    if (action.type === "RESET_STORE") {
        state = undefined;
    }
    return appReducer(state, action);
};

const initStore = () => {
    return configureStore({
        middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware({
                immutableCheck: false,
                serializableCheck: false,
            }).concat(middlewares),
        devTools: process.env.NODE_ENV === "development",
        reducer: rootReducer,
    });
};

export default initStore;
