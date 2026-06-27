import {noticeEn} from "./trans/Notice";
import {commonEn} from "./trans/common";
import {MenuMgtEn} from "./trans/MenuMgt";
import {UserEn} from "./trans/User";
import {UserDeptGridEn} from "./trans/UserDeptGrid";
import {notificationEn} from "./trans/Notification";
import {EdUserMgtEn} from "./trans/EdUserMgt";
import {PermissionMgtEn} from "./trans/PermissionMgt";
import {SystemEn} from "./trans/System";
import {AuthEn} from "./trans/Auth";
import {commonCodeEn} from "./trans/CommonCode";
import {systemSettingEn} from "./trans/SystemSetting";
import {notificationSettingEn} from "./trans/NotificationSetting";
import {languageEn} from "./trans/Language";

export const en = {
  auth: AuthEn,
  common: commonEn,

  menu: {
    menuTab1: "Menu",
    menuTab2: "Menu-Favourite",
  },
    login: {
        menuTab1: "Menu",
        menuTab2: "Menu-Favourite",
    },
  userRoleMgt: {
    userRoleMgt: "User Role Management",
    roleCd: "Code",
    roleId: "ID",
    roleLv: "Level",
    roleName: "Name",
    remarks: "Remark",
    useYN: "Use YN",
    chooseUser: "Choose user",
  },
  system: SystemEn,
  userMgt: UserEn,
  permissionMgt: PermissionMgtEn,
  menuMgt: MenuMgtEn,
  edUserMgt: EdUserMgtEn,
  notice: noticeEn,
  userDeptGrid: UserDeptGridEn,
  notification: notificationEn,
  commonCode: commonCodeEn,
  systemSetting: systemSettingEn,
  notificationSetting: notificationSettingEn,
  language: languageEn,
};
