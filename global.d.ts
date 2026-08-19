import type {routing} from './i18n/routing';
import type messages from './messages/ar.json';

/**
 * Arabic is the complete reference catalogue, so `messages/ar.json` defines the
 * shape of `IntlMessages`. Any key used in a component that is missing from it —
 * or any locale file that drifts from it — is a compile error, not a runtime
 * `MISSING_MESSAGE` warning in production.
 */
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}

type IntlMessages = typeof messages;
