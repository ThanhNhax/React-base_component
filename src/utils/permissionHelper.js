import { isCheckArrayNotEmpty } from "@/utils/common";

/**
 * Get button permission mapping for a specific menu
 * @param {Object} currentUser - Current user object from auth state
 * @param {string} menuCd - Menu code
 * @returns {Object} Permission mapping for buttons
 */
export const getBtnPermissionMapping = (currentUser, menuCd) => {
    return currentUser?.func_permission?.[menuCd] || {};
};

/**
 * Check if a button/action has permission
 * @param {Object} permissionMapping - Permission mapping object
 * @param {Object} btn - Button object with action property
 * @returns {boolean} True if action has permission
 */
export const checkButtonPermission = (permissionMapping = {}, btn) => {
    return permissionMapping[btn.action?.trim().toUpperCase()];
};

/**
 * Filter buttons based on user permissions
 * @param {Array} buttons - Array of button objects
 * @param {Object} currentUser - Current user object from auth state
 * @param {string} menuCd - Menu code
 * @returns {Array} Filtered buttons array with permissions applied
 */
export const filterButtonsByPermission = (buttons, currentUser, menuCd) => {
    const permissionMapping = getBtnPermissionMapping(currentUser, menuCd);

    return buttons.reduce((acc, btn) => {
        const permission = checkButtonPermission(permissionMapping, btn);
        if (permission) {
            acc.push(btn);
        } else {
            if (isCheckArrayNotEmpty(btn.items)) {
                const filteredSubButtons = btn.items.reduce((subAcc, subBtn) => {
                    const subPermission = checkButtonPermission(permissionMapping, subBtn);
                    if (subPermission) {
                        subAcc.push(subBtn);
                    }
                    return subAcc;
                }, []);

                if (isCheckArrayNotEmpty(filteredSubButtons)) {
                    acc.push({
                        ...btn,
                        items: filteredSubButtons,
                    });
                }
            }
        }
        return acc;
    }, []);
};

/**
 * Check if a specific action is allowed for current user
 * @param {Object} currentUser - Current user object from auth state
 * @param {string} menuCd - Menu code
 * @param {string} action - Action to check
 * @returns {boolean} True if action is allowed
 */
export const hasPermission = (currentUser, menuCd, action) => {
    const permissionMapping = getBtnPermissionMapping(currentUser, menuCd);
    return !!permissionMapping[action?.trim().toUpperCase()];
};
