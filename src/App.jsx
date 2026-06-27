import React, { useEffect, useRef, useState } from "react";
import { BrowserRouter as Router, useNavigate, } from "react-router-dom";
// import "./dx-styles.scss";
// import "./themes/generated/variables.css";

import { useScreenSizeClass } from "utils/media-query";
import Content from "./Content";
import UnauthenticatedContent from "./UnauthenticatedContent";

// Helper function to convert hex to rgba
const hexToRgba = (hex, alpha) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

import { InitProvider } from "@/IndexedDB/InitProvider";
import useAppVersion from "@/hooks/useAppVersion";
import { APITokenManager } from "api/TokenManager";
import { SystemClient } from "api/system";
import { LoadPanelProvider } from "components/Loading/context/LoadPanelContext";
// import { loadMessages, locale } from "devextreme/localization";
import en from "i18n/resources/loadMessages/en.json";
import kr from "i18n/resources/loadMessages/kr.json";
import vi from "i18n/resources/loadMessages/vi.json";

import "react-grid-layout/css/styles.css";
import { useTranslation } from "react-i18next";
import { Provider, useDispatch, useSelector } from "react-redux";
import { setAuthUser, setUserFavMenus, setUserMenus, updateConfirmPass, } from "store/slice/authSlice";
import { applyTheme } from "store/slice/themeSlice";
import initStore from "./store/store";
import { setAppDispatch } from "./utils/dispatchHolder";


function App() {
    const dispatch = useDispatch();
    const i18nextLng = localStorage.getItem("i18nextLng");
    const navigate = useNavigate();
    const [isAuthen, setIsAuthen] = useState(false);
    //Thonst [isAuthen, setIsAuthen] = useState(false); eme Setting
    const { theme, themeUI, fontUI, themeMode, customColor } = useSelector((state) => state.theme);
    useAppVersion();
    useEffect(() => {
        document.documentElement.style.setProperty("--webkit-user-select", "none");
        document.documentElement.style.setProperty("--webkit-appearance", "none");
        dispatch(applyTheme());
    }, [dispatch]);




    useEffect(() => {
        if (!fontUI) return;
        const body = document.querySelector("body");
        const oldClasses = [
            "fontUI-Pretendard",
            "fontUI-Poppins",
            "fontUI-Roboto",
            "fontUI-NanumGothic",
            "fontUI-NotoSans",
            "fontUI-Suit",
        ];
        body.classList.remove(...oldClasses);
        body.classList.add(`fontUI-${fontUI}`);

        // return () => {
        //     body.classList.remove(`fontUI-${fontUI}`);
        // };
    }, [fontUI]);

    useEffect(() => {
        const body = document.querySelector("body");
        const colorThemeClasses = [
            "themeUI-red",
            "themeUI-bluedark",
            "themeUI-bluelight",
            "themeUI-green",
            "themeUI-yellow",
            "themeUI-purple",
            "themeUI-brown"
        ];

        if (themeMode === "custom" && customColor) {
            // Remove all preset theme classes
            colorThemeClasses.forEach(cls => body.classList.remove(cls));

            // Apply custom color and generate related colors
            document.documentElement.style.setProperty("--color-main", customColor);
            document.documentElement.style.setProperty("--color-menuTitle", customColor);
            document.documentElement.style.setProperty("--color-selected", hexToRgba(customColor, 0.15));
            // Generate lighter versions for secondary colors
            document.documentElement.style.setProperty("--color-btn", hexToRgba(customColor, 0.06)); // 6% opacity
            document.documentElement.style.setProperty("--color-secondary", hexToRgba(customColor, 0.06)); // 6% opacity
            document.documentElement.style.setProperty("--color-btn-hover", hexToRgba(customColor, 0.4)); // 40% opacity
            document.documentElement.style.setProperty("--color-dxGrid", "#eaeaea"); // Keep neutral
        } else if (themeUI) {
            // Apply custom CSS class for color themes
            colorThemeClasses.forEach(cls => body.classList.remove(cls));
            body.classList.add(`themeUI-${themeUI}`);
            body.style.backgroundColor = "";
            body.style.color = "";
        }
    }, [themeUI, themeMode, customColor]);

    //Language Setting

    useEffect(() => {
        if (!i18nextLng) return;

    }, [i18nextLng]);

    //Auth Setting
    const { user } = useSelector((state) => state.auth);
    useEffect(() => {
        let isMounted = true;
        APITokenManager.ensureTokenReady(localStorage.getItem("token"), () =>
            SystemClient.Auth.refreshToken()
        ).then((isReady) => {
            if (!isMounted) return;

            if (isReady) {
                const user = JSON.parse(localStorage.getItem("user") ?? null);
                const access_menu = JSON.parse(
                    localStorage.getItem("access_menu") ?? "[]"
                );
                const mymenus = JSON.parse(localStorage.getItem("Mymenus") ?? "[]");
                const isPwConfirmed =
                    localStorage.getItem("confirmPassword") === "true";
                if (user) {
                    dispatch(setUserFavMenus(mymenus));

                    dispatch(setAuthUser(user));
                    dispatch(setUserMenus(access_menu));
                    dispatch(updateConfirmPass(isPwConfirmed));
                }
            }
            setIsAuthen(true);
        });
        return () => {
            isMounted = false;
        };
    }, [dispatch]);
    useEffect(() => {
        if (isAuthen && !user) {
            navigate("/login");
        }
    }, [isAuthen, user]);

    // return <Authenticated isAuthenticated={!!user || !!localStorage.getItem("token")} />
    return <Authenticated isAuthenticated={!!user} />;
}

const chatBtnStyle = `
@keyframes chat-float {
    0%, 100% { transform: translateY(0px) rotateX(0deg) rotateY(0deg); }
    50% { transform: translateY(-6px) rotateX(8deg) rotateY(8deg); }
}
@keyframes chat-pulse-ring {
    0% { transform: scale(1); opacity: 0.6; }
    100% { transform: scale(1.8); opacity: 0; }
}
.chat-btn-3d {
    position: fixed;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 60%, #1e3a8a 100%);
    border: none;
    cursor: pointer;
    z-index: 99999;
    display: flex;
    align-items: center;
    justify-content: center;
    transform-style: preserve-3d;
    animation: chat-float 3s ease-in-out infinite;
    transition: transform 0.1s, box-shadow 0.1s;
    perspective: 300px;
}
.chat-btn-3d:hover {
    animation: none;
    transform: translateY(-3px) rotateX(10deg) rotateY(-10deg) scale(1.08);

}
.chat-btn-3d:active {
    animation: none;
    transform: translateY(2px) scale(0.96);
    box-shadow:
        0 2px 0 #1e3a8a,
        0 4px 8px rgba(29,78,216,0.4),
        inset 0 1px 0 rgba(255,255,255,0.2);
}
.chat-btn-3d::before {
    content: '';
    position: absolute;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    border: 2px solid rgba(59,130,246,0.6);
    animation: chat-pulse-ring 1.8s ease-out infinite;
}
.chat-popup-3d {
    position: fixed;
    z-index: 99999;
    border-radius: 16px;
    overflow: hidden;
    background: #fff;
    box-shadow:
        0 20px 60px rgba(0,0,0,0.2),
        0 0 0 1px rgba(0,0,0,0.06);
    transform-origin: bottom right;
    animation: chat-popup-in 0.25s cubic-bezier(0.34,1.56,0.64,1) forwards;
    display: flex;
    flex-direction: column;
    transition: width 0.22s cubic-bezier(0.34,1.2,0.64,1), height 0.22s cubic-bezier(0.34,1.2,0.64,1);
}
.chat-popup-3d.normal   { width: 380px; height: 520px; }
.chat-popup-3d.expanded { width: 680px; height: 760px; }
.chat-popup-bar {
    flex-shrink: 0;
    height: 34px;
    background: linear-gradient(90deg, #1d4ed8, #3b82f6);
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding: 0 8px;
    gap: 4px;
}
.chat-popup-bar button {
    width: 26px;
    height: 26px;
    border-radius: 6px;
    border: none;
    background: rgba(255,255,255,0.15);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s;
}
.chat-popup-bar button:hover { background: rgba(255,255,255,0.32); }
@keyframes chat-popup-in {
    from { transform: scale(0.7) rotateX(10deg); opacity: 0; }
    to   { transform: scale(1) rotateX(0deg); opacity: 1; }
}
`;

const CHAT_BTN_SIZE = 52;
const CHAT_POPUP_GAP = 8;

const ChatWidget = () => {
    const [open, setOpen] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [pos, setPos] = useState({
        x: window.innerWidth - CHAT_BTN_SIZE - 24,
        y: window.innerHeight - CHAT_BTN_SIZE - 24,
    });
    const [dragging, setDragging] = useState(false);
    const hasMoved = useRef(false);
    const token = localStorage.getItem("token") ?? "";
    const src = `${window.CONFIG?.CHAT_WIDGET_URL}/?token=${encodeURIComponent(token)}`;

    const onMouseDown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        hasMoved.current = false;
        const startMouse = { x: e.clientX, y: e.clientY };
        const startPos = { ...pos };
        setDragging(true);

        const onMove = (ev) => {
            const dx = ev.clientX - startMouse.x;
            const dy = ev.clientY - startMouse.y;
            if (Math.hypot(dx, dy) > 5) hasMoved.current = true;
            setPos({
                x: Math.max(0, Math.min(window.innerWidth - CHAT_BTN_SIZE, startPos.x + dx)),
                y: Math.max(0, Math.min(window.innerHeight - CHAT_BTN_SIZE, startPos.y + dy)),
            });
        };
        const onUp = () => {
            setDragging(false);
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
        };
        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);
    };

    const onClick = () => {
        if (!hasMoved.current) setOpen((v) => !v);
    };

    const popupW = expanded ? 680 : 380;
    const popupH = expanded ? 760 : 520;
    let popupLeft = pos.x + CHAT_BTN_SIZE - popupW;
    let popupTop = pos.y - popupH - CHAT_POPUP_GAP;
    if (popupTop < 8) popupTop = pos.y + CHAT_BTN_SIZE + CHAT_POPUP_GAP;
    popupLeft = Math.max(8, Math.min(window.innerWidth - popupW - 8, popupLeft));
    popupTop = Math.max(8, Math.min(window.innerHeight - popupH - 8, popupTop));

    return (
        <>
            <style>{chatBtnStyle}</style>
            {open && (
                <div
                    className={`chat-popup-3d ${expanded ? "expanded" : "normal"}`}
                    style={{ left: popupLeft, top: popupTop, bottom: "auto", right: "auto" }}
                >
                    <div className="chat-popup-bar">
                        <button onClick={() => setExpanded(v => !v)} title={expanded ? "Thu nhỏ" : "Phóng to"}>
                            {expanded ? (
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
                                    <polyline points="4 14 10 14 10 20" /><polyline points="20 10 14 10 14 4" />
                                    <line x1="10" y1="14" x2="3" y2="21" /><line x1="21" y1="3" x2="14" y2="10" />
                                </svg>
                            ) : (
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
                                    <polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" />
                                    <line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" />
                                </svg>
                            )}
                        </button>
                        <button onClick={() => setOpen(false)} title="Đóng">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
                                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>
                    <iframe
                        src={src}
                        style={{ flex: 1, width: "100%", border: "none" }}
                        title="Chat"
                    />
                </div>
            )}
            <button
                className="chat-btn-3d"
                style={{
                    left: pos.x,
                    top: pos.y,
                    bottom: "auto",
                    right: "auto",
                    cursor: dragging ? "grabbing" : "grab",
                    animation: dragging ? "none" : undefined,
                }}
                onMouseDown={onMouseDown}
                onClick={onClick}
                title="Chat"
            >
                {open ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                ) : (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                )}
            </button>
        </>
    );
};

const Authenticated = React.memo(({ isAuthenticated }) => {
    if (!isAuthenticated) {
        return <UnauthenticatedContent />;
    }
    // 기본 화면 (일반 MES 화면)
    return (
        <>
            <Content />
            {/* <ChatWidget /> */}
        </>
    );
});

import { QueryClientProvider } from "@tanstack/react-query";
import queryClient from "api/queryClient";
import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";


export default function Root() {
    const screenSizeClass = useScreenSizeClass();
    const { i18n } = useTranslation("translation");
    const store = React.useMemo(() => initStore(), []);
    setAppDispatch(store.dispatch);
    return (
        <QueryClientProvider client={queryClient} >
            <Provider store={store}>
                <InitProvider>
                    <LoadPanelProvider>
                        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                            <div className={`app ${screenSizeClass} ${i18n.language} bg-red`}>
                                <App />
                            </div>
                        </Router>
                    </LoadPanelProvider>
                </InitProvider>
            </Provider>
            {/* {import.meta.env.DEV && <ReactQueryDevtools 
                initialIsOpen={false}
                
            />} */}
        </QueryClientProvider>
    );
}
