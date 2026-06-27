import { useTranslation } from "react-i18next";
import { useCallback, useEffect, useMemo, useRef } from "react";
import React from "react";

// Global map: translatedText → { key, ns, serialKey }
const textKeyMap = new Map();

// Global map: "ScreenId|LangCode|ObjectKey" → SerialKey
// Populated by loadSerialKeyCache() called from InitProvider
const serialKeyCache = new Map();

export function loadSerialKeyCache(languageData) {
    if (!Array.isArray(languageData)) return;
    languageData.forEach((item) => {
        const cacheKey = `${item.ScreenId}|${item.LangCode}|${item.ObjectKey}`;
        serialKeyCache.set(cacheKey, item.SerialKey);
    });
}

export function getSerialKey(screenId, langCode, objectKey) {
    return serialKeyCache.get(`${screenId}|${langCode}|${objectKey}`) ?? null;
}

/**
 * Cập nhật SerialKey mới vào cache
 * Dùng khi tạo mới translation, server trả về SerialKey mới
 * @param {string} screenId
 * @param {string} langCode
 * @param {string} objectKey
 * @param {number} serialKey
 */
export function updateSerialKeyCache(screenId, langCode, objectKey, serialKey) {
    const cacheKey = `${screenId}|${langCode}|${objectKey}`;
    serialKeyCache.set(cacheKey, serialKey);
}

export function getTranslationMeta(text, langcode = null) {
    // If langcode provided, try composite key lookup first
    if (langcode) {
        const mapKey = `${text}|${langcode}`;
        const directMeta = textKeyMap.get(mapKey);
        if (directMeta) return directMeta;
    }

    // Search for matching translated text (fallback)
    for (const [, meta] of textKeyMap.entries()) {
        if (meta.translated === text) {
            return meta;
        }
    }
    return null;
}
const defaultOption = { returnObjects: true };
export function useT(ns, optionsProps = defaultOption) {
    const { t: translate, i18n, ready } = useTranslation(ns, optionsProps);
    const rootRef = useRef(null);
    const primaryNs = Array.isArray(ns) ? ns[0] : (ns ?? "");

    const t = useCallback((key, options = {}) => {
        // Support { langcode, ...otherOptions } to override namespace
        // Extract namespace from key if format is "NAMESPACE:key"
        let langcode = options?.langcode;
        if (!langcode && typeof key === 'string' && key.includes(':')) {
            langcode = key.split(':')[0];
        }
        langcode = langcode || primaryNs;

        const otherOptions = options?.langcode ? { ...options, langcode: undefined } : options;
        const translated = translate(key, otherOptions);
        if (translated && key) {
            const mapKey = `${String(translated)}|${langcode}`;
            textKeyMap.set(mapKey, { key: String(key), ns: langcode, translated: String(translated) });
            // console.log("Set textKeyMap")
        }
        else {
            // console.log("Not Set textKeyMap")

        }
        return translated || key;
    }, [translate, primaryNs]);

    useEffect(() => {
        if (!primaryNs || !rootRef.current) return;
        const el = rootRef.current;

        el.setAttribute("data-langcode", primaryNs);
        return () => {
            if (el.getAttribute("data-langcode") === primaryNs) {
                el.removeAttribute("data-langcode");
            }
        };
    }, [primaryNs]);

    // Helper function for attributes (hint, title, placeholder, aria-label)
    const tAttr = useCallback((key, ...args) => {
        const translated = t(key, ...args);
        return translated;
    }, [t]);

    // Helper function to return element with namespace & langCode attributes
    const tElement = useCallback((key, options = {}) => {
        const translated = t(key, options);
        const [namespace, langKey] =
            typeof key === "string" && key.includes(":")
                ? key.split(":")
                : [primaryNs, key];


        return (
            <span
                data-i18n-ns={namespace}
                data-i18n-key={langKey}
                data-i18n-fullkey={key}
                data-i18n-lang={i18n.language}
            >
                {translated}
            </span>
        )
    }, [t, primaryNs, i18n.language]);

    return useMemo(() => ({
        t,
        tAttr,
        tElement,
        i18n,
        ready,
        rootRef
    }), [t, tAttr, tElement, i18n, ready, rootRef]);
}
