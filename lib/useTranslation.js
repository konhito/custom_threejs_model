"use client";

import { useEffect, useState, useCallback, useRef, useSyncExternalStore } from 'react';
import { locales, defaultLocale, resolveLocale } from './localePreference.mjs';

// List of supported locales
export { locales, defaultLocale };

// Get current locale from cookie
export function getCurrentLocale() {
  if (typeof window === 'undefined') return 'en';
  
  const cookie = document.cookie
    .split('; ')
    .find(row => row.startsWith('NEXT_LOCALE='));
  
  const locale = cookie ? cookie.split('=')[1] : 'en';
  
  // Validate the locale
  return resolveLocale(cookie ? locale : null, navigator.languages || [navigator.language]);
}

function withEnglishFallback(english, translated) {
  const messages = { ...english, ...translated };
  for (const [key, value] of Object.entries(translated)) {
    const fallback = english[key];
    if (value && fallback && typeof value === 'object' && typeof fallback === 'object' &&
        !Array.isArray(value) && !Array.isArray(fallback)) {
      messages[key] = withEnglishFallback(fallback, value);
    }
  }
  return messages;
}

// Cache for loaded translations to avoid re-importing
const translationCache = {};

// Load translations for a locale (force reload if needed)
async function loadTranslations(locale, forceReload = false) {
  // Check cache first (unless force reload)
  if (!forceReload && translationCache[locale]) {
    return translationCache[locale];
  }
  
  try {
    // Dynamic import with cache busting for development
    const dictionaryModule = await import(`../messages/${locale}.json`);
    const messages = locale === 'en'
      ? dictionaryModule.default
      : withEnglishFallback(await loadTranslations('en'), dictionaryModule.default);
    translationCache[locale] = messages;
    return messages;
  } catch (error) {
    console.error(`Failed to load translation for ${locale}:`, error);
    // Fallback to English
    if (locale !== 'en') {
      return loadTranslations('en', forceReload);
    }
    return {};
  }
}

const subscribeToHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function useTranslation() {
  const hydrated = useSyncExternalStore(subscribeToHydration, clientSnapshot, serverSnapshot);
  const initialLocale = hydrated ? getCurrentLocale() : defaultLocale;
  const cached = hydrated ? translationCache[initialLocale] : null;
  const [locale, setLocale] = useState(cached ? initialLocale : defaultLocale);
  const [messages, setMessages] = useState(cached || null);
  const [isLoading, setIsLoading] = useState(!cached);
  const initialLoadDone = useRef(false);

  // Load translations when locale changes
  const loadMessagesForLocale = useCallback(async (targetLocale, forceReload = false) => {
    setIsLoading(true);
    const validLocale = locales.includes(targetLocale) ? targetLocale : defaultLocale;
    
    try {
      const loadedMessages = await loadTranslations(validLocale, forceReload);
      setMessages(loadedMessages);
      setLocale(validLocale);
    } catch (error) {
      console.error('Failed to load messages:', error);
      // Fallback to English
      const fallbackMessages = await loadTranslations('en', forceReload);
      setMessages(fallbackMessages);
      setLocale('en');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial load - only run once
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      loadMessagesForLocale(getCurrentLocale());
    }
  }, [loadMessagesForLocale]);
  
  // Separate effect to poll for locale changes
  useEffect(() => {
    if (!initialLoadDone.current) return;
    
    // Check for locale changes periodically (cookies don't have change events)
    const intervalId = setInterval(() => {
      const newLocale = getCurrentLocale();
      if (newLocale !== locale) {
        loadMessagesForLocale(newLocale, true);
      }
    }, 300);
    
    return () => {
      clearInterval(intervalId);
    };
  }, [locale, loadMessagesForLocale]);

  // Translation function
  const t = useCallback((key, params = {}) => {
    if (!messages) return key;
    
    // Handle nested keys like "game.victory"
    const keys = key.split('.');
    let value = messages;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return key; // Return key if translation not found
      }
    }
    
    // Replace placeholders like {name} with actual values
    if (typeof value === 'string') {
      return value.replace(/\{(\w+)\}/g, (match, paramKey) => {
        return params[paramKey] !== undefined ? params[paramKey] : match;
      });
    }
    
    return value;
  }, [messages]);

  return { t, locale, isLoading, messages };
}

// Clear the translation cache (useful when changing languages)
export function clearTranslationCache() {
  Object.keys(translationCache).forEach(key => {
    delete translationCache[key];
  });
}

// Change language function
export function changeLanguage(langCode) {
  if (!locales.includes(langCode)) return;
  // A manual selection must override an old language parameter on a shared link.
  const url = new URL(window.location.href);
  url.searchParams.delete('lang');
  window.history.replaceState(null, '', url);
  // Clear cache to ensure fresh translations
  clearTranslationCache();
  
  // Set manual override cookie (short duration - 2 hours)
  // After this expires, IP-based detection will take over again
  document.cookie = `LOCALE_MANUAL=${langCode};path=/;max-age=${60 * 60 * 2};samesite=lax`;
  document.cookie = `NEXT_LOCALE=${langCode};path=/;max-age=${60 * 60 * 2};samesite=lax`;
  
  // Small delay to ensure cookies are set, then reload
  setTimeout(() => {
    window.location.reload();
  }, 100);
}

// Clear manual language selection to revert to IP-based detection
export function revertToIPDetection() {
  // Clear cache to ensure fresh translations
  clearTranslationCache();
  
  // Remove manual override cookie
  document.cookie = `LOCALE_MANUAL=;path=/;max-age=0;samesite=lax`;
  document.cookie = `NEXT_LOCALE=;path=/;max-age=0;samesite=lax`;
  
  // Small delay to ensure cookies are cleared, then reload
  setTimeout(() => {
    window.location.reload();
  }, 100);
}
