const config = {
    APP_URL: "http://localhost:3000",
    APP_VER: "1.0.0",
    APP_NAME: "Kugil Boilerplate",
    API_URL: "http://localhost:5000",
    SIGNAL_IR_URL: "http://localhost:5000/hub",
    CLIENT_ID: "client-123"
};

function setGlobalVar(){
    window.CONFIG = config;
    document.title = config.APP_NAME;
}

setGlobalVar();
