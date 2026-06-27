import { SystemClient } from "api/system";
import {
  buildMenuTree,
  mapMenuPermissions,
  setAuthUser,
  setError,
  setUserFavMenus,
  setUserMenus,
  updateConfirmPass
} from "store/slice/authSlice";
import {
  setDepartmentData,
  setEmployeeData,
  setMenuData,
  setUserData,
} from "store/slice/systemSlice";
import { closeAll } from "store/slice/tabsSlice";
import { FunctionCode, Signature } from "utils/constant";
import { closeDialog } from "../slice/dialogSlice";

export const SystemMiddleware = (store) => (next) => async (action) => {
  try {
    switch (action.type) {
      case "system/user/auth": {
        const {
          username,
          email,
          password,
          isTablet,
          procMain,
          isExternalAuth = false,
        } = action.payload;
        const res = await SystemClient.Auth.authenticate(
          username,
          email,
          password,
        );
        if (res.status === 200) {
          const authInfo = res.data;
          localStorage.setItem("token", authInfo.access_token);
          localStorage.setItem("refresh_token", authInfo.refresh_token);

          // Map new API response fields to internal format
          const normalizedMenus = (authInfo.menus ?? []).map((m) => ({
            MenuCode: m.menuCd?.trim(),
            ParentMenuCode: m.menuGroup?.trim() || null,
            MenuName: m.menuNm,
            MenuIcon: m.menuIcon,
            MenuPath: m.menuUrl,
            DisplayOrder: m.sortOrder,
            MenuType: m.menuType,
            ModuleCode: m.moduleCd,
          }));


          const normalizedPermissions = (authInfo?.permissions ?? []).map((p) => ({
            MenuCode: p.MenuCd?.trim(),
            FunctionCd: p.FunctionCd,
            UseYN: p.UseYN,
            MenuPath: null,
            ButtonName: p.ButtonName?.trim(),
          })).filter((p) => p.UseYN === "Y");

          localStorage.setItem(
            "menu_permission",
            JSON.stringify(mapMenuPermissions(normalizedPermissions)),
          );

          const menuPermission = normalizedMenus.filter((m) => {
            const readPerm = normalizedPermissions.find(
              (p) => p.MenuCode === m.MenuCode && p.FunctionCd?.toLowerCase() === "read"
            );
            return !!readPerm;
          });

          const func_permission = mapMenuPermissions(normalizedPermissions, "ButtonName");
          const menus = buildMenuTree(menuPermission);

          const user = {
            UserId: authInfo.userId,
            UserName: authInfo.userName,
            UserNm: authInfo.UserNm,
            DeptCd: authInfo.deptCd,
            DeptNm: authInfo.deptNm,
            CardCode: authInfo.cardCode,
            CardName: authInfo.cardName,
            IsAdmin: authInfo.isAdmin,
            ItemGroup: authInfo.itemGroup,
            JobTitle: authInfo.jobTitle,
            roles: authInfo.roles,
            rolesName: authInfo.rolesName,
            func_permission: func_permission,
          };

          localStorage.setItem("user", JSON.stringify(user));

          localStorage.setItem("access_menu", JSON.stringify(menus));

          localStorage.setItem(
            "func_permission",
            JSON.stringify(func_permission),
          );

          await store.dispatch(setUserMenus(menus));
          await store.dispatch(setUserFavMenus([]));
          await store.dispatch(setAuthUser(user));
          await store.dispatch(closeDialog());
          return res
        } else {
          await store.dispatch(setError(res.data));
          return res;
        }
        break;
      }
      case "system/user/auth/cfm-pw": {
        localStorage.setItem("confirmPassword", action.payload);
        await store.dispatch(updateConfirmPass(action.payload));
        break;
      }
      case "system/user/auth/me": {
        // const isLoad = store.getState()["auth"].user;
        // if(!isLoad){
        const res = await SystemClient.Account.getData({
          skip: 0,
          take: 0,
          functionCode: "GetUserInfo",
        });
        if (res.status === 200) {
          const { User, Mymenus = [] } = res?.data?.Data;
          localStorage.setItem("Mymenus", JSON.stringify(Mymenus));

          localStorage.setItem("user", JSON.stringify(User));
          await store.dispatch(setAuthUser(User));
          await store.dispatch(setUserFavMenus(Mymenus));

          // await store.dispatch(setUserFavMenus(FavoMenu));
        }
        // }
        break;
      }
      case "system/department/get_all": {
        const forceReload = action.payload?.forceReload ?? false;
        const isLoaded = store.getState()["system"].departmentData?.length > 0;
        if (!isLoaded || forceReload) {
          const res = await SystemClient.Department.getData({
            take: 500,
            functionCode: FunctionCode.GETDATA,
          });
          if (res.status === 200)
            await store.dispatch(setDepartmentData(res.data.Data));
        }
        break;
      }
      case "system/user/get_all": {
        const forceReload = action.payload?.forceReload ?? false;
        const isLoaded = store.getState()["system"].userData?.length > 0;
        if (!isLoaded || forceReload) {
          const res = await SystemClient.Account.getData({
            skip: 0,
            take: 9999,
            type: 1,
            functionCode: FunctionCode.GETDATA,
          });
          if (res.status === 200)
            await store.dispatch(setUserData(res.data.Data));
        }
        break;
      }
      case "system/employee/get_all": {
        const forceReload = action.payload?.forceReload ?? false;
        const isLoaded = store.getState()["system"].employeeData?.length > 0;
        if (!isLoaded || forceReload) {
          const res = await SystemClient.Account.getData({
            take: 5000,
            functionCode: FunctionCode.GETDATA,
          });
          if (res.status === 200)
            store.dispatch(setEmployeeData(res.data.Data));
        }
        break;
      }
      case "system/menu/get_all": {
        const forceReload = action.payload?.forceReload ?? false;
        const isLoaded = store.getState()["system"].menuData?.length > 0;
        if (!isLoaded || forceReload) {
          const res = await SystemClient.Menu.getData({
            take: 500,
            type: 1,
            functionCode: FunctionCode.GETDATA,
            signature: Signature.Menu,
          });
          if (res.status === 200) store.dispatch(setMenuData(res?.data?.Data));
        }
        break;
      }
      case "system/user/auth_refresh": {
        const {
          username,
          email,
          password,
          isTablet,
          procMain,
          isExternalAuth = false,
        } = action.payload;
        const res = await SystemClient.Auth.authenticate(
          username,
          email,
          password,
        );
        if (res.status === 200) {
          const currentUser = store?.getState()?.auth?.user;
          const authInfo = res.data;

          localStorage.setItem("token", authInfo.access_token);
          localStorage.setItem("refresh_token", authInfo.refresh_token);

          if (currentUser?.UserId !== authInfo.userId) {
            // Map new API response fields to internal format
            const normalizedMenus = (authInfo.menus ?? []).map((m) => ({
              MenuCode: m.menuCd?.trim(),
              ParentMenuCode: m.menuGroup?.trim() || null,
              MenuName: m.menuNm,
              MenuIcon: m.menuIcon,
              MenuPath: m.menuUrl,
              DisplayOrder: m.sortOrder,
              MenuType: m.menuType,
              ModuleCode: m.moduleCd,
            }));

            const normalizedPermissions = (authInfo?.permissions ?? []).map((p) => ({
              MenuCode: p.MenuCd?.trim(),
              FunctionCd: p.FunctionCd,
              UseYN: p.UseYN,
              MenuPath: null,
            })).filter((p) => p.UseYN === "Y");

            localStorage.setItem(
              "menu_permission",
              JSON.stringify(mapMenuPermissions(normalizedPermissions)),
            );

            const menuPermission = normalizedMenus.filter((m) => {
              const readPerm = normalizedPermissions.find(
                (p) => p.MenuCode === m.MenuCode && p.FunctionCd?.toLowerCase() === "read"
              );
              return !!readPerm;
            });

            const menus = buildMenuTree(menuPermission);

            const user = {
              UserId: authInfo.userId,
              UserName: authInfo.userName,
              UserNm: authInfo.UserNm,
              DeptCd: authInfo.deptCd,
              DeptNm: authInfo.deptNm,
              CardCode: authInfo.cardCode,
              CardName: authInfo.cardName,
              IsAdmin: authInfo.isAdmin,
              ItemGroup: authInfo.itemGroup,
              JobTitle: authInfo.jobTitle,
            };

            localStorage.setItem("user", JSON.stringify(user));
            localStorage.setItem("access_menu", JSON.stringify(menus));

            await store.dispatch(setUserMenus(menus));
            await store.dispatch(setUserFavMenus([]));
            await store.dispatch(setAuthUser(user));
            await store.dispatch(closeAll());
            await store.dispatch(closeDialog());

            return { status: 200, data: "changeUser" };
          }
          await store.dispatch(closeDialog());
        } else {
          await store.dispatch(setError(res.data));
        }
        break;
      }
      default:
        break;
    }
  } catch (e) {
    console.error(e.message);
  }
  return next(action);
};
