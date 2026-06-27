export const SystemClient = {
    Auth: {
        refreshToken: async () => true,
    },
    Account: {
        getMyAccount: async () => ({ status: 200, data: { Data: { UserInfo: { username: "admin" }, FavoMenu: [] } } })
    }
};