import { calGetDataParams, filterColumn } from "utils/dxHelper";
import { APITokenManager } from "api/TokenManager";
import { FunctionCode, SORT_DEFAULT } from "utils/constant";
import { handleErrors } from "@/utils/common";

export default class APIClient {

    dfTake = 50
    dfSkip = 0
    dfType = 1

    signature = 0
    baseUrl = ""
    httpClient = null

    constructor(httpClient, signature, baseUrl) {
        this.httpClient = httpClient;

        this.signature = signature;
        this.baseUrl = baseUrl;
    }

    calGetDataParams = calGetDataParams
    filterColumn = filterColumn

    async authenticate(username, email, password) {
        try {
            const params = new URLSearchParams();
            params.append("client_id", "ro.client");
            params.append("grant_type", "password");
            params.append("client_secret", "secret");
            params.append("username", username?.trim());
            params.append("email", email?.trim());
            params.append("password", password?.trim());
            params.append("connectionId", window.CONFIG.SERVER_ID);
            // params.append("connectionId", "default");
            return await this.httpClient.post("/connect/token", params)
        } catch (error) {
            console.error("APIClient authenticate error", error?.statusText || error.message)
            //notify(`APIClient authenticate error: ${res.data?.SLTN ?? "Unknown error"}`, "error", 2500);
            if (error.response) {
                console.error("API error:", error.response.status, error.response.data);
                return error.response;
            }
            // 2️⃣ Có request nhưng không có response ??NETWORK ERROR
            if (error.request) {
                console.error("Network error or server not reachable", error.request);

                return {
                    status: 0,
                    data: {
                        message: "Network error. Please check your internet connection or server."
                    }
                };
            }
            // 3️⃣ Lỗi khác (config, JS error??
            console.error("Unexpected error:", error.message);
            return {
                status: -1,
                data: {
                    message: error.message
                }
            };
        }
    }

    async refreshToken() {
        try {
            const r_token = localStorage.getItem("refresh_token");
            if (!r_token) return { status: 400, statusText: "refresh_token not found" };

            const formData = new URLSearchParams();
            formData.append('grant_type', 'refresh_token');
            formData.append('refresh_token', r_token);
            formData.append('client_id', 'ro.client');
            const res = await this.httpClient.post('/connect/token', formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });

            const data = res.data;
            if (data.access_token) localStorage.setItem("token", data.access_token);
            if (data.refresh_token) localStorage.setItem("refresh_token", data.refresh_token);

            return { status: 200, data };
        } catch (error) {

            if (error.response?.status === 400 || error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("refresh_token");
            }
            return handleErrors({
                ...error?.response,
                status: 401,
                statusText: "nopermission",
                notRefreshToken: true,
            });
        }
    }


    async getData(options = {}, config = {}) {
        // const token = localStorage.getItem("token") ?? localStorage.getItem("e_token");
        // const isReady = await APITokenManager.ensureTokenReady(token, this.refreshToken.bind(this));
        // if (!isReady) return {status: 400, data: {Data: {List: [], TotalRows: 0}}, statusText: "Unauthenticated"};
        const _option = this.cleanEmptyValues({
            signature: this.signature,
            functionCode: options.functionCode ?? FunctionCode.GETDATA,
            skip: options.skip ?? this.dfSkip,
            take: options.take ?? this.dfTake,
            // page: ((options.skip ?? this.dfSkip) / (options.take ?? this.dfTake)) + 1,
            // perPage: options.take ?? this.dfTake,
            sortings: options.sortings ?? SORT_DEFAULT,
            filtering: options.filtering ?? [],
            type: options.type ?? null,
            ReturnType: options.ReturnType ?? "",
            Columns: options.Columns ?? null,
            MenuCd: options.MenuCd ?? "",
            gridID: options.gridID ?? "",
            Data: options.Data ?? {},
            Details: options.Details,
            Detail2s: options.Detail2s,
            Detail3s: options.Detail3s,
        });

        try {
            return await this.httpClient?.post(
                `${this.baseUrl}/GetData`,
                _option,
                config,
            );
        } catch (res) {
            console.error("APIClient Error", res?.statusText)
            return { status: 400, data: { Data: { List: [] } }, statusText: "CATCH", ...res.response };
        }
    }

    async getDataNoCheckPermission(options = {}, config = {}) {
        // const token = localStorage.getItem("token") ?? localStorage.getItem("e_token");
        // const isReady = await APITokenManager.ensureTokenReady(token, this.refreshToken.bind(this));
        // if (!isReady) return {status: 400, data: {Data: {List: [], TotalRows: 0}}, statusText: "Unauthenticated"};
        const _option = this.cleanEmptyValues({
            signature: this.signature,
            functionCode: options.functionCode ?? FunctionCode.GETDATA,
            skip: options.skip ?? this.dfSkip,
            take: options.take ?? this.dfTake,
            page: ((options.skip ?? this.dfSkip) / (options.take ?? this.dfTake)) + 1,
            perPage: options.take ?? this.dfTake,
            sortings: options.sortings ?? SORT_DEFAULT,
            filtering: options.filtering ?? [],
            type: options.type ?? null,
            ReturnType: options.ReturnType ?? "",
            Columns: options.Columns ?? null,
            MenuCd: options.MenuCd ?? "",
            gridID: options.gridID ?? "",
            Data: options.Data ?? {},
            Details: options.Details,
            Detail2s: options.Detail2s,
            Detail3s: options.Detail3s,
        });

        try {
            return await this.httpClient?.post(
                `${this.baseUrl}/GetDataNoCheckPermission`,
                _option,
                config,
            );
        } catch (res) {
            console.error("APIClient Error", res?.statusText)
            return { status: 400, data: { Data: { List: [] } }, statusText: "CATCH", ...res.response };
        }
    }

    cleanEmptyValues(value, excludeKeys = ['filtering', 'sortings']) {
        if (value === null || value === undefined || value === "") return undefined;

        if (Array.isArray(value)) {
            const items = value
                .map((item) => this.cleanEmptyValues(item, excludeKeys))
                .filter((item) => item !== undefined);
            return items.length > 0 ? items : undefined;
        }

        if (typeof value === "object") {
            const entries = Object.entries(value)
                .map(([key, item]) => [
                    key,
                    excludeKeys.includes(key) ? item : this.cleanEmptyValues(item, excludeKeys)
                ])
                .filter(([, item]) => item !== undefined);

            return entries.length > 0 ? Object.fromEntries(entries) : undefined;
        }

        return value;
    }

    async create(options) {
        try {

            const _option = {
                signature: this.signature,
                functionCode: options.functionCode ?? FunctionCode.RequestAddOrUpdate,
                type: options.type ?? this.dfType,
                MenuCd: options.MenuCd ?? "",
            };
            _option.Data = options.Data ?? {};
            if (options.Details) _option.Details = options.Details;
            if (options.Detail2s) _option.Detail2s = options.Detail2s;
            if (options.Detail3s) _option.Detail3s = options.Detail3s;

            return await this.httpClient?.post(`${this.baseUrl}/Update`, _option);
        } catch (res) {
            console.error("APIClient create error", res.message)
            return { status: 400, data: res.response?.data, ...res.response }
        }
    }
    /**
     * Update data.
     * @param {*} options
     * @param {boolean} [options.isNotShowMessageError] Set true to skip error notify on update failure.
     * @returns
     */
    async update(options) {

        try {
            const _option = {
                signature: this.signature,
                functionCode: options.functionCode ?? FunctionCode.RequestUpdate,
                type: options.type ?? null,
                MenuCd: options.MenuCd ?? "",
                Data: options.Data ?? {},
            };
            if (options.Details) _option.Details = options.Details;
            if (options.Detail2s) _option.Detail2s = options.Detail2s;
            if (options.Detail3s) _option.Detail3s = options.Detail3s;

            return await this.httpClient?.post(`${this.baseUrl}/Update`, _option);
        } catch (e) {
            console.error("APIClient update error", e.message)
            return { status: 400, data: e?.response?.data, ...e.response }
        }

    }

    async upload(options) {
        try {
            const formData = new FormData();

            formData.append("Signature", this.signature);
            formData.append("FunctionCode", options.functionCode ?? FunctionCode.RequestUpdate);

            // formData.append("Type", options.type ?? this.dfType);
            if (options.type) {
                formData.append("Type", options.type);
            }

            // Object / Array ??stringify
            formData.append("MenuCd", options.MenuCd);
            // formData.append("DataString", JSON.stringify(options.DataString ?? {}));

            if (options.Details)
                formData.append("Details", JSON.stringify(options.Details));

            if (options.Detail2s)
                formData.append("Detail2s", JSON.stringify(options.Detail2s));

            if (options.Detail3s)
                formData.append("Detail3s", JSON.stringify(options.Detail3s));

            if (options.Data)
                formData.append("Data", JSON.stringify(options.Data));
            if (options.FormData)
                formData.append("FormData", JSON.stringify(options.FormData));
            // Upload file
            if (options.Files && options.Files.length > 0) {
                options.Files.forEach(file => {
                    formData.append("Files", file); // name phải trùng DataRequest.Files
                });
            }

            return await this.httpClient.post(
                `${this.baseUrl}/Upload`,
                formData
            );

        } catch (e) {
            console.error("APIClient upload error", e.message);
            return { status: 400, data: e?.response?.data, ...e.response };
        }
    }


    async delete(options) {
        try {
            const _option = {
                signature: this.signature,
                functionCode: options.functionCode ?? FunctionCode.RequestRemove,
                sortings: options.sortings ?? [],
                filtering: options.filtering ?? [],
                type: options.type,
                MenuCd: options.MenuCd ?? "",
                Data: options.Data ?? {},
            };
            return await this.httpClient?.post(`${this.baseUrl}/Update`, _option);
        } catch (e) {
            console.error("APIClient delete error", e.message)
            return { status: 400, data: e?.response?.data, ...e.response };
        }
    }

    async export(options) {
        try {

            return await this.httpClient?.post(`${this.baseUrl}/ExportExcel`, options, { responseType: "blob" });
        } catch (e) {
            console.error("APIClient delete error", e.message)
            return { status: 400, data: e?.response?.data, ...e.response };
        }
    }
    async exportReport(options) {
        try {

            return await this.httpClient?.post(`${this.baseUrl}/ExportReport`, options, { responseType: "blob" });
        } catch (e) {
            console.error("APIClient delete error", e.message)
            return { status: 400, data: e?.response?.data, ...e.response };
        }
    }
    async get(url, params = {}) {
        try {
            console.log("get", url, params);
            const res = await this.httpClient?.get(url, { params });
            console.log("res", res)

            return res;
        } catch (res) {
            console.error("APIClient get error", res?.statusText);
            return { status: 400, data: {}, statusText: "CATCH", ...res.response };
        }
    }

    async post(url, data, options) {
        try {
            return await this.httpClient?.post(url, data, options);
        } catch (res) {
            console.error("APIClient post error", res.statusText);
            console.log(res)
            return { status: 400, data: { Data: { List: [] } }, statusText: "CATCH", ...res.response };
        }
    }

    onCatch(e) {
        console.error("APIClient catch error", e.message);
        return { status: 400, data: { Data: { List: [] } }, statusText: "CATCH", message: e.message, ...res.response }
    }
}
