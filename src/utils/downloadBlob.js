const getFileNameFromContentDisposition = (contentDisposition = "") => {
    if (!contentDisposition) return null;

    // Try UTF-8 encoded filename (RFC 5987): filename*=UTF-8''encoded%20name
    const utf8Match = contentDisposition.match(/filename\*=(?:UTF-8'')?([^;\s]+)/i);
    if (utf8Match?.[1]) {
        try {
            return decodeURIComponent(utf8Match[1]);
        } catch (e) {
            // If decoding fails, return as-is
            return utf8Match[1];
        }
    }

    // Try standard filename with quotes: filename="name with spaces.pdf"
    const quotedMatch = contentDisposition.match(/filename\s*=\s*"([^"]+)"/i);
    if (quotedMatch?.[1]) {
        return quotedMatch[1];
    }

    // Try standard filename without quotes: filename=name.pdf
    const unquotedMatch = contentDisposition.match(/filename\s*=\s*([^;,\s]+)/i);
    if (unquotedMatch?.[1]) {
        return unquotedMatch[1];
    }

    return null;
};

export const openOrDownloadBlob = (response) => {
    const mimeType = response?.headers?.["content-type"] ?? response?.data?.type ?? "";
    const blob = response?.data instanceof Blob
        ? response.data
        : new Blob([response?.data], { type: mimeType });

    if (mimeType.includes("application/pdf")) {
        const objectUrl = URL.createObjectURL(blob);
        window.open(objectUrl, "_blank");
    } else {
        const contentDisposition = response?.headers?.["content-disposition"];
        downloadBlob(blob, "", contentDisposition);
    }


    // if (mimeType.includes("application/pdf")) {
    //     const objectUrl = URL.createObjectURL(blob);
    //     const printWindow = window.open("", "_blank", "width=1280,height=720");
    //     if (!printWindow) return;
    //     printWindow.document.open();
    //     printWindow.document.write(`<html><head><title>Print Preview (application/pdf)</title><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}iframe{width:100%;height:100%;border:0}</style></head><body><iframe src="${objectUrl}"></iframe></body></html>`);
    //     printWindow.document.close();
    //     printWindow.addEventListener("beforeunload", () => URL.revokeObjectURL(objectUrl), { once: true });
    // } else {
    //     const contentDisposition = response?.headers?.["content-disposition"];
    //     downloadBlob(blob, "", contentDisposition);
    // }
};

export const downloadBlob = (blob, filename = "", contentDisposition = null) => {
    console.log("Received download parameters:", { blob, filename, contentDisposition });
    const headerFilename = getFileNameFromContentDisposition(contentDisposition);
    const finalFilename = headerFilename || filename || "file";

    console.log("Download info:", {
        contentDisposition,
        headerFilename,
        providedFilename: filename,
        finalFilename
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = finalFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
};
