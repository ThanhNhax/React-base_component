import { execSync } from 'child_process';

const filesToRestore = [
    "src/api/signalRClient.jsx",
    "src/api/system/index.jsx",
    "src/api/system/PopupMaster.js",
    "src/components/auth/LoginForm.jsx",
    "src/components/notify/notificationSetting/components/VolumeDownIcon.jsx",
    "src/components/notify/notificationSetting/components/VolumeUpIcon.jsx",
    "src/components/notify/notificationSetting/index.jsx",
    "src/components/notify/Notify.jsx",
    "src/components/notify/toastStack/index.jsx",
    "src/components/ui/dialog.tsx",
    "src/components/ui/table.tsx",
    "src/hooks/useCommonCodeQuery.jsx",
    "src/hooks/useContextMenu.jsx",
    "src/hooks/useDepartmentQuery.jsx",
    "src/hooks/useExportExcelReport.js",
    "src/hooks/useGridColumnDividerLine.jsx",
    "src/hooks/useItemDetailPopup.jsx",
    "src/hooks/useMenuQuery.jsx",
    "src/hooks/usePageInit.jsx",
    "src/hooks/usePrintExport.js",
    "src/hooks/useResizePanel.js",
    "src/hooks/useUserMutations.jsx",
    "src/i18n/CustomBackend.jsx",
    "src/i18n/index.jsx",
    "src/i18n/resources/trans/ServerMessage.jsx",
    "src/i18n/resources/vi.jsx",
    "src/index.jsx",
    "src/layouts/index.jsx",
    "src/layouts/shadcn-layout/ShadcnLayout.jsx",
    "src/layouts/side-nav-outer-toolbar/side-nav-outer-toolbar.jsx",
    "src/layouts/single-card/single-card.jsx",
    "src/SignalR/ScaleDeviceHubService.jsx",
    "src/utils/columnConfig.jsx",
    "src/utils/dialogConfirm.jsx",
    "src/utils/exportExcelActions.jsx",
    "src/utils/getLocalDateTime.jsx",
    "src/utils/http.jsx",
    "src/utils/itemDetailRenderer.jsx",
    "src/utils/mediaHelper.js",
    "src/utils/patches.jsx",
    "src/utils/pdfFunction.jsx",
    "src/utils/permission.jsx",
    "src/utils/safeCache.jsx"
];

console.log("🔄 Đang khôi phục CHÍNH XÁC 43 file bị xóa nhầm...");

let restoredCount = 0;

for (let file of filesToRestore) {
    try {
        // Chuyển dấu \ thành / cho Git
        const safeFile = file.replace(/\\/g, '/');
        
        // Khôi phục từ HEAD
        execSync(`git checkout HEAD -- "${safeFile}"`, { stdio: 'pipe' });
        console.log(`✅ Khôi phục thành công: ${file}`);
        restoredCount++;
    } catch (err) {
        console.error(`❌ Không thể khôi phục ${file} (có thể file chưa bao giờ được commit vào Git)`);
    }
}

console.log(`\n✨ Đã cố gắng khôi phục! Thành công ${restoredCount}/${filesToRestore.length} file.`);
