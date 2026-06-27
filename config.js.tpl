const config = {
    APP_URL: "$APP_URL",
    APP_VER: "$APP_VER",
    APP_NAME: "$APP_NAME",

    API_URL: "$API_URL",
    SIGNAL_IR_URL: "$SIGNAL_IR_URL"
    CLIENT_ID: "$CLIENT_ID"
};
function setGlobalVar(){
    window.CONFIG = config;
    document.title = config.APP_NAME;
}

setGlobalVar();