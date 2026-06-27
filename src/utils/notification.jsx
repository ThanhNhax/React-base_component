export const showNotification = (message, type = "info") => console.log(`[${type}] ${message}`);
export const showSuccessMsg = (message) => console.log(`[success] ${message}`);
export const showErrorMsg = (message) => console.error(`[error] ${message}`);
export const showWarningMsg = (message) => console.warn(`[warning] ${message}`);
