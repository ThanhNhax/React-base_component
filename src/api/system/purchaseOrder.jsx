import APIClient from "@/api/APIClient";

class PurchaseOrderClient extends APIClient {
    constructor(axios, signature, module) {
        super(axios, signature, module);
    }

    async insertData(options) {
        return this.create({
            ...options,
            MenuCd: options.MenuCd || "",
        });
    }

    async updateData(options) {
        return this.update({
            ...options,
            MenuCd: options.MenuCd || "",
        });
    }

    async deleteData(options) {
        return this.delete({
            ...options,
            MenuCd: options.MenuCd || "",
        });
    }
}

export default PurchaseOrderClient;
