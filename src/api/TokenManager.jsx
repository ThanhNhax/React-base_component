export const APITokenManager = {
  isRefreshing: false,
  subscribers: [],

  onTokenRefreshed(isSuccess) {
    this.subscribers.forEach((callback) => callback(isSuccess));
    this.subscribers = [];
  },

  addSubscriber(callback) {
    this.subscribers.push(callback);
  },

  async ensureTokenReady(token, fetchNewTokenFn) {
    return true; // MOCKED: always return true for boilerplate
  },

  async executeWithToken(fetchNewTokenFn) {
    return true; // MOCKED: always return true for boilerplate
  }
};
