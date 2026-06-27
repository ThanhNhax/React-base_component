import { cloneElement, isValidElement, lazy, memo, useMemo } from "react";
import { useSelector } from "react-redux";
import { PageProvider } from "@/context/PageContext";
import NoTemplate from "@/pages/no-template";

// Auto-discover tất cả index.jsx trong pages/
const pageModules = import.meta.glob("./pages/**/index.jsx");
const routeOverrides = import.meta.glob("./pages/**/route.js", { eager: true });

// Build override map: { "./pages/system/edUserMgt/index.jsx": "/system/employee" }
const overrideMap = Object.entries(routeOverrides).reduce((acc, [filePath, mod]) => {
    if (mod.path) {
        acc[filePath.replace("route.js", "index.jsx")] = mod.path;
    }
    return acc;
}, {});

// Build route map — normalize về lowercase để tránh case mismatch
const autoRoutes = Object.entries(pageModules).reduce((acc, [filePath, importer]) => {
    const routePath = overrideMap[filePath] ?? filePath
        .replace("./pages", "")
        .replace("/index.jsx", "");
    acc[routePath.toLowerCase()] = lazy(importer);
    return acc;
}, {});

// Resolve component — lookup bằng lowercase để không phân biệt hoa thường
// "/system/userMgt" → lookup "/system/usermgt" → lazy(pages/system/userMgt/index.jsx)
export function resolveComponent(menuPath) {
    return autoRoutes[menuPath?.toLowerCase()] ?? null;
}

function withNavigationWatcher(Component, route) {
    const WrappedComponent = memo((props) => {
        const element = isValidElement(Component)
            ? cloneElement(Component, { ...props, menuCd: route.menuCd, routePath: route.path })
            : (() => { const Comp = Component; return <Comp {...props} menuCd={route.menuCd} routePath={route.path} />; })();

        return (
            <PageProvider menuCd={route.menuCd} menuName={route.MenuName}>
                {element}
            </PageProvider>
        );
    });
    WrappedComponent.displayName = `withNavigationWatcher(${route.path})`;
    return <WrappedComponent />;
}

// Build flat route list — chỉ lấy node có MenuPath (node lá có thể navigate)
function buildRoutes(menuTree) {
    const routes = [];

    function traverse(nodes) {
        nodes.forEach((node) => {
            if (node.MenuPath) {
                const Component = resolveComponent(node.MenuPath) ?? NoTemplate;
                const route = {
                    path: node.MenuPath,
                    menuCd: node.MenuCode,
                    MenuCode: node.MenuCode,
                    MenuName: node.MenuName,
                };
                routes.push({
                    ...route,
                    element: withNavigationWatcher(<Component />, route),
                });
            }
            if (node.items?.length > 0) {
                traverse(node.items);
            }
        });
    }

    traverse(menuTree);

    // Bổ sung cứng route cho Demo page để không phụ thuộc vào access_menu
    const demoPath = "/demo/users";
    const DemoComponent = resolveComponent(demoPath) ?? NoTemplate;
    const demoRoute = {
        path: demoPath,
        menuCd: "demo-users",
        MenuCode: "demo-users",
        MenuName: "Demo TanStack Table",
    };
    routes.push({
        ...demoRoute,
        element: withNavigationWatcher(<DemoComponent />, demoRoute),
    });

    return routes;
}

// Hook: trả về routes đã resolve component theo access_menu
export function useFilteredRoutes() {
    const { access_menu } = useSelector((state) => state.auth);
    return useMemo(() => buildRoutes(access_menu), [access_menu]);
}
