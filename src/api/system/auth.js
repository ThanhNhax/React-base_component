import APIClient from "api/APIClient";


export default class AuthClient extends APIClient{

    async signInClientCredentials(clientId, clientSecret) {
        try {
            const formData = new FormData();
            formData.append("grant_type", "client_credentials");
            formData.append("client_id", clientId);
            formData.append("client_secret", clientSecret);
            return await this.httpClient.post("/connect/token", formData)
        } catch (res) {
            console.error("APIClient authenticate error", res?.statusText)
            return res.response;
        }
    }
    async getGGSignInUrl() {
        try {
            return await this.httpClient.get(`/Email/email-token`)
        } catch (res) {
            console.error("APIClient Error", res?.statusText)
            console.error(`APIClient Error: ${res.response?.data?.ReturnMess}`);
            return {status: 400};
        }
    }
    async signInGG(params) {
        try {
            return  await this.httpClient.get(`/google/auth`, { params });
        } catch (res) {
            console.error("APIClient signInGG Error", res.statusText)
            console.error(`APIClient signInGG Error: ${res.response?.data?.ReturnMess}`);
            return {status: 400};
        }
    }
    async getSignMicrosoftUrl() {
        try {
            return  await this.httpClient.get(`/microsoft/sign-url`);
        } catch (res) {
            console.error("APIClient signInGG Error", res.statusText)
            console.error(`APIClient signInGG Error: ${res.response?.data?.ReturnMess}`);
            return {status: 400};
        }
    }
    async getMicrosoftToken(params) {
        try {
            return  await this.httpClient.get(`/microsoft/sign-token`, { params });
        } catch (res) {
            console.error("APIClient signInGG Error", res.statusText)
            console.error(`APIClient signInGG Error: ${res.response?.data?.ReturnMess}`);
            return {status: 400};
        }
    }
}

