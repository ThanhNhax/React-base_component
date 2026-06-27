import {createAsyncThunk, createSlice} from "@reduxjs/toolkit";
import {SystemClient} from "api/system";

import {InitService} from "@/IndexedDB/InitService";
import {closeAll} from "store/slice/tabsSlice";
import {actionType} from "@/utils/constant";

// // Local static menu (always displayed) 
// // 로컬 고정 메뉴 (항상 표시됨)

// AsyncThunk: fetch user info from API
// AsyncThunk: API에서 사용자 정보 가져오기
export const fetchUser = createAsyncThunk("auth/fetchUser", async () => {
    const res = await SystemClient.Account.getMyAccount();
    if (res.status === 200) {
        localStorage.setItem("user", JSON.stringify(res?.data?.Data.UserInfo));
        return res.data.Data; // Return UserInfo + FavoriteMenu / UserInfo + 즐겨찾기 메뉴 반환
    }
});
// Reset state
export const signOutUser = () => (dispatch) => {
    dispatch(signOut()); // chỉ gọi action reducer reset state

    // Clear localStorage
    localStorage.removeItem("user");
    localStorage.removeItem("access_menu");
    localStorage.removeItem("token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("tokenGG");
    localStorage.removeItem("confirmPassword");
    localStorage.removeItem("isTablet");
    localStorage.removeItem("procMain");
    InitService.clearTable("MenuFilter");

    // Gọi action khác
    dispatch(closeAll());
};
const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: null,          // User info / 사용자 정보
        access_menu: [],     // Accessible menu list / 접근 가능한 메뉴 목록
        fav_menu: [],        // Favorite menus / 즐겨찾기 메뉴
        loading: false,      // Loading status / 로딩 상태
        error: null,         // Error state / 에러 상태
        isCheckPass: false,  // Password confirmed flag (Google/MS login) / 비밀번호 확인 여부 (구글/MS 로그인)
    },
    reducers: {
        signOut: (state, action) => {
            // Reset state & clear localStorage when logging out
            // 로그아웃 시 state 초기화 및 localStorage 비우기
            state.user = undefined;
            state.access_menu = [];
            state.fav_menu = [];
            state.loading = false;
            state.error = null;
            state.isCheckPass = false;

            localStorage.removeItem("user");
            localStorage.removeItem("access_menu");
            localStorage.removeItem("token");
            localStorage.removeItem("refresh_token");
            localStorage.removeItem("tokenGG");
            localStorage.removeItem("confirmPassword");

        },
        setLoading: (state, action) => {
            state.loading = action.payload; // Set loading / 로딩 상태 설정
        },
        setAuthUser: (state, action) => {
            state.user = action.payload; // Set user / 사용자 설정
        },
        setUserMenus: (state, action) => {

            state.access_menu = action.payload; // Set accessible menus / 접근 가능한 메뉴 설정
        },
        setUserFavMenus: (state, action) => {
            state.fav_menu = action.payload; // Set favorite menus / 즐겨찾기 메뉴 설정
        },
        setError: (state, action) => {
            state.error = action.payload; // Set error message / 에러 메시지 설정
        },
        updateConfirmPass: (state, action) => {
            state.isCheckPass = action.payload; // Update confirm password flag / 비밀번호 확인 여부 업데이트
        },
        updateAuth: (state, action) => setAuth(state, action), // Call setAuth / setAuth 호출
        updateMenu: (state) => {
            state.access_menu = reBuildMenuTree(); // Rebuild menu by language / 언어에 따라 메뉴 다시 빌드
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchUser.pending, (state) => {
                state.loading = true; // API loading / API 로딩
            })
            .addCase(fetchUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action?.payload?.UserInfo; // Set user / 사용자 설정
                state.fav_menu = action?.payload?.FavoMenu; // Set favorite menus / 즐겨찾기 메뉴 설정
            })
            .addCase(fetchUser.rejected, (state) => {
                state.loading = false;
                state.error = "Failed to fetch user"; // Error message / 사용자 정보 가져오기 실패
            })
    },
});

// Reducer actions export 
//  Reducer 액션 export
export const {
    setLoading,
    setAuthUser,
    setUserMenus,
    setUserFavMenus,
    signOut,
    setError,
    updateAuth,
    updateMenu,
    updateConfirmPass
} = authSlice.actions;

// setAuth: Save user, token, menus to state + localStorage
// setAuth: 사용자, 토큰, 메뉴를 state + localStorage에 저장
const setAuth = (state, action) => {

    if (action.payload.menus) {
        const access_menu = buildMenuTree(
            action.payload.menus, // Only show allowed menus / 표시 허용된 메뉴만 필터링
            true
        );
        state.access_menu = access_menu;
        localStorage.setItem("access_menu", JSON.stringify(access_menu));
    }
    if (action.payload.user) {
        state.user = action.payload.user;
        localStorage.setItem("user", JSON.stringify(action.payload.user));
    }

    // Save tokens
    // 토큰 저장
    localStorage.setItem("token", action.payload.access_token);
    localStorage.setItem("refresh_token", action.payload.refresh_token);
    localStorage.setItem("auth_mode", "local");

    // Google login case
    // 구글 로그인
    if (action.payload.gg_access_token) {
        localStorage.setItem("auth_mode", "google");
        localStorage.setItem("tokenGG", action.payload.gg_access_token);
        localStorage.setItem("confirmPassword", JSON.stringify(true));
        state.isCheckPass = true;
        // Microsoft login case
        //  마이크로소프트 로그인
    } else if (action.payload.ms_access_token) {
        localStorage.setItem("auth_mode", "microsoft");
        localStorage.setItem("ms_access_token", action.payload.ms_access_token);
        localStorage.setItem("ms_refresh_token", action.payload.ms_refresh_token);
        localStorage.setItem("ms_expires_in", action.payload.ms_expires_in);
        localStorage.setItem("confirmPassword", JSON.stringify(true));
        state.isCheckPass = true;
    }

    state.loading = false;
};

export default authSlice.reducer;

// buildMenuTree: build menu tree structure + merge with localMenu
// buildMenuTree: 메뉴 트리 구조 생성 + 로컬 메뉴 병합
export const buildMenuTree = (data, isLocal = true, t) => {
    const map = {};
    const tree = [];

    const sortByDisplayOrder = (a, b) =>
        (a.DisplayOrder ?? 0) - (b.DisplayOrder ?? 0);

    data.forEach((item) => {
        map[item.MenuCode] = {...item, items: []};
    });
    
    data.forEach((item) => {
        if (!item.ParentMenuCode) {
            tree.push(map[item.MenuCode]);
        } else if (map[item.ParentMenuCode]) {
            map[item.ParentMenuCode].items.push(map[item.MenuCode]);
        }
    });

    function prepareValues(node) {
        if (node.items?.length > 0) {
            node.items.sort(sortByDisplayOrder);
            node.items.forEach(prepareValues);
        } else {
            delete node.items;
        }

        node.id = node.MenuCode;
        node.text = node.MenuType;

        if (node.MenuIcon)
            node.icon = node.MenuIcon.replace("content/image/", "/images/");

        if (node.MenuPath)
            node.path = /^\//.test(node.MenuPath)
                ? node.MenuPath
                : `/${node.MenuPath}`;
    }

    tree.sort(sortByDisplayOrder);
    tree.forEach(prepareValues);

    return tree;
};


// reBuildMenuTree: reload menu from localStorage and update text by language
// reBuildMenuTree: localStorage에서 메뉴 다시 불러오고 언어에 따라 텍스트 변경
export const reBuildMenuTree = () => {
    try {
        const menus = JSON.parse(localStorage.getItem("access_menu"));
        const lang = localStorage.getItem("i18nextLng") ?? "en";

        const changeNodeText = (arr) => {
            arr.forEach((x) => {
                if (x.MenuName) {
                    x.text = x.MenuName;
                }
                if (x.items) changeNodeText(x.items);
            });
        };
        changeNodeText(menus);
        return menus;
    } catch (e) {
        console.warn("Redux.auth.reducers.updateMenu: ", e);
    }
};
export const mapMenuPermissions = (flatMenus, FunctionCd="FunctionCd") => {
    const map = {};
    for (const item of flatMenus) {
        const code = item.MenuCode;
        const fn = item[FunctionCd]?.toUpperCase();

        if (!map[code]) {
            map[code] = {
                MenuCode: code,
                path: item.MenuPath,
                ...Object.values(actionType).reduce((acc, key) => {
                    acc[key] = false;
                    return acc;
                }, {}),
            };
        }

        map[code][fn] = true;
    }

    return map;
};
