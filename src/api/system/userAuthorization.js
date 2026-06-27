import APIClient from "api/APIClient";

export default class UserAuthorizationClient extends APIClient {
    async getUserGroupsByGrid(payload = {}) {
        return super.post("/System/UserGroup/GetUserGroupsByGrid", payload);
    }

    async getMenuHasPolicy(groupID) {
        return super.get("/System/GroupAuthorization/GetMenuHasPolicy", {
            groupID,
        });
    }

    async createOrUpdateMenuPolicy(payload = {}) {
        return await super.post("/System/GroupAuthorization/CreateOrUpdateMenuPolicy", payload);
    }

    async getDetail(userId) {
        return super.get("/System/UserAuthorization/GetDetail", {
            userId,
        });
    }
}
