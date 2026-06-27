export const VersionService = {
    async getServerVersion() {
        try {
            const res = await fetch(`/config.js?t=${Date.now()}`);
            const text = await res.text();

            const match = text.match(/APP_VER:\s*["'](.+?)["']/);
            if (!match) return null;

            return match[1];
        } catch (err) {
            console.error("Check version error:", err);
            return null;
        }
    }
};