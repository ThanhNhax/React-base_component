import { FunctionCode } from "@/utils/constant";
import APIClient from "api/APIClient";

export default class AccountClient extends APIClient {
  /*
   *codes: string array of Account code */
  async getDataViaCodes(codes) {
    return await super.getData({ type: 10, Data: codes });
  }
  async getDataPosition() {
    return await super.getData({ type: 15 });
  }
  async getDataGridByDept(deptCode, loadOptions, columnFilter) {
    let params = {
      functionCode: FunctionCode.GETDATA,
      ...this.calGetDataParams({
        ...loadOptions,
        filter: this.filterColumn(loadOptions, columnFilter),
      }),
    };
    params.filtering.push({
      ColumName: "dept_code",
      TypeFilter: "EQUAL",
      ValueDefault: deptCode,
      DataValue: "text",
    });
    const res = await super.getData(params);
    if (res?.data?.Data.length > 0) {
      res?.data?.Data?.map((x, index) => {
        x.No = (params.skip ?? 0) + index + 1;
        return x;
      });
      return res;
    }

    return [];
  }
  async unBlock(Data) {
    return await super.update({ functionCode: "UnlockUser", Data });
  }
  async changePassword(data) {
    return await super.update({
      functionCode: "ChangePassword",
      Data: data,
    });
  }
  async changePasswordWithRecoveryCode({ newPassword, confirmPassword }) {
    //TODO
    return await super.post("/System/SystemUser/ChangePassword", {
        newPassword,
        confirmPassword,
    });
  }
  async resetPassword(Data) {
    const {UserID, ...rest} = Data
    return await super.post("/System/SystemUser/ResetPasswordSystemUser", {
         UserID
    });
  }
  async changeImage(account, file) {
    return await super.upload({
      type: 2,
      DataString: {
        ...account,
      },
      Files: file ? [file] : [],
    });
  }
  async updateMyFavMenu(menus) {
    return await super.update({ type: 11, Data: menus });
  }
  async updateEmpApprSignImg(EmpCode, FileId) {
    return await super.update({ type: 16, Data: { EmpCode, FileId } });
  }
  async changeEdUseYN(EmpCode) {
    return await super.update({ type: 9, Data: { EmpCode } });
  }
  async getMyAccount(EmpCode) {
    return await super.getData({ type: 14, take: 1 });
  }
}
