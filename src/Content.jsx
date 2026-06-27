import {useLocation} from "react-router-dom";
import appInfo from "./app-info";
import { ShadcnLayout } from "./layouts";
import {useEffect} from "react";
import {useDispatch, useSelector} from "react-redux";
import ToastStack from "components/notify/toastStack";
import {addAndSelectTab, selectTab} from "store/slice/tabsSlice";
import {useFilteredRoutes} from "./app-routes";

export default function Content() {
    const dispatch = useDispatch();
    const routes = useFilteredRoutes();
    const {tabs, selectedTab} = useSelector((state) => state.tabs);
    const isLoading = useSelector((state) => state.loading.isLoading);
    const location = useLocation();

    useEffect(() => {
        const route = routes.find(
            (r) => r.path?.toLowerCase() === location.pathname?.toLowerCase()
        );
        if (!route) return;

        const existing = tabs.find((t) => t.path === route.path);
        if (!existing) {
            dispatch(addAndSelectTab({ newTab: route }));
        } else if (selectedTab !== route.path) {
            dispatch(selectTab(route.path));
        }
    }, [location.pathname, routes]);

    return (
        <>
            <ShadcnLayout title={appInfo.title}>
                <ToastStack />
            </ShadcnLayout>
        </>
    );
}

