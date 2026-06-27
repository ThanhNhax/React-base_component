import { useCallback, useEffect, useRef } from "react";
// import { alert } from "devextreme/ui/dialog";
import {VersionService} from "utils/versionService";

export default function useAppVersion() {
    const checkShowPopup = useRef(false);

    const checkAppVersion = useCallback(async () => {
        if (checkShowPopup.current) return;

        const serverVersion = await VersionService.getServerVersion();
        const currentVersion = window.CONFIG.APP_VER;

        if (!serverVersion) return;

        if (serverVersion !== currentVersion) {
            checkShowPopup.current = true;

            alert(
                "Hệ thống đã được cập nhật phiên bản mới. Trang sẽ được tải lại.",
                "Thông báo"
            ).done(() => {
                window.location.replace(window.location.pathname + "?v=" + Date.now());
            });
        }
    }, []);

    useEffect(() => {
        checkAppVersion();

        const timer = setInterval(() => {
            checkAppVersion();
        }, 60 * 1000);

        return () => clearInterval(timer);
    }, [checkAppVersion]);
}