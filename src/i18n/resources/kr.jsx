import {commonKr} from "./trans/common";
import {MenuMgtKr} from "./trans/MenuMgt";
import {UserKr} from "./trans/User";
import {UserDeptGridKr} from "./trans/UserDeptGrid";
import {UserGroupMgtKr} from "./trans/UserGroupMgt";
import {notificationKr} from "./trans/Notification";
import {EdUserMgtKr} from "./trans/EdUserMgt";
import {PermissionMgtKr} from "./trans/PermissionMgt";
import {SystemKr} from "./trans/System";
import {AuthKr} from "./trans/Auth";
import {commonCodeKr} from "./trans/CommonCode";
import {systemSettingKr} from "./trans/SystemSetting";
import {notificationSettingKr} from "./trans/NotificationSetting";
import {languageKr} from "./trans/Language";

export const kr = {
  auth: AuthKr,
  common: commonKr,
  menu: {
    menuTab1: "Menu",
    menuTab2: "Menu-Favourite",
  },
  menuMgt: MenuMgtKr,
  UserGroupMgt: UserGroupMgtKr,

  userRoleMgt: {
    userRoleMgt: "사용자 그룹 관리",
    roleCd: "그룹 코드",
    roleId: "ID",
    roleLv: "수준",
    roleName: "그룹 이름",
    remarks: "주목",
    useYN: "YN 사용",
    chooseUser: "사용자를 선택하세요",
  },

  system: SystemKr,
  userMgt: UserKr,
  permissionMgt: PermissionMgtKr,
  edUserMgt: EdUserMgtKr,
  userDeptGrid: UserDeptGridKr,
  notification: notificationKr,
  commonCode: commonCodeKr,
  systemSetting: systemSettingKr,
  notificationSetting: notificationSettingKr,
  language: languageKr,
};
