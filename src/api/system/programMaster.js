import APIClient from "api/APIClient";
import axiosInstance from "../axiosConfig";
import { FunctionCode, MenuCd as MenuCdInstance } from "@/utils/constant";
export default class ProgramClient extends APIClient {
    async getProgramBygrid(filter) {
        const res = await super.post("/System/Language/GetLanguagesForGrid", {
            ...filter,
            page: filter?.skip / filter?.take + 1,
            perPage: filter?.take,
            sortings: [],
        });
        return res;
    }

    async getProgramByMenuCd(menuProgram, MenuCd) {
        const res = await super.getData({
            functionCode: FunctionCode.GETPROGRAMMASTERDETAILQUERY,
            Data: MenuCd,
            MenuCd: menuProgram
        });
        return res;
    }

    async getFunctionKeys() {
        const res = await axiosInstance.get("/System/ProgramMaster/GetFunctionAllKey");
        return res?.data?.Data ?? res?.data ?? [];
    }

    async getUserLevels() {
        const res = await axiosInstance.get("/System/SystemUser/GetSystemUserLevels");
        return res?.data?.Data ?? res?.data ?? [];
    }

    async getUserTypes() {
        const res = await axiosInstance.get("/System/SystemUser/GetSystemUserTypes");
        return res?.data?.Data ?? res?.data ?? [];
    }

    async getAllSysModule() {
        const res = await axiosInstance.get("/System/ProgramMaster/GetAllSysModule");
        return res?.data?.Data ?? res?.data ?? [];
    }

    async createOrUpdateProgramMaster(data) {

        const res = await super.update({
            Data: data,
            functionCode: FunctionCode.RequestAddOrUpdate,
            MenuCd: MenuCdInstance.ProgramMaster

        });
        return res;
    }
}
