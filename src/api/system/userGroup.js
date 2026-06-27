import APIClient from "api/APIClient";

export default class UserGroupClient extends APIClient {
    async getDetail(userGrID) {
        return super.get(`/System/UserGroup/GetUserGroupDetail`, { userGrID });
    }

    async getByGrid(params) {
        return super.post("/System/UserGroup/GetUserGroupsByGrid", {
            ...params,
            page: params?.skip && params?.take ? Math.floor(params.skip / params.take) + 1 : 1,
            perPage: params?.take ?? 20,
        });
    }

    async createOrUpdate(data) {
        return super.post("/System/UserGroup/CreateOrUpdateUserGroup", data);
    }

    async remove(id) {
        return super.post("/System/UserGroup/DeleteUserGroup", { id });
    }

    async getSystemUserTypes() {
        const res = super.get(`/System/SystemUser/GetSystemUserTypes`);
        return res;
    }
    async getSystemUserLevels() {
        return super.get(`/System/SystemUser/getSystemUserLevels`);
    }

}
