import type { CapacitorConfig } from "@capacitor/cli";


type AppEnv = "dev" | "staging" | "prod";

const env = (process.env.CAP_ENV ?? "prod") as AppEnv;
if (!["dev", "staging", "prod"].includes(env)) {
  throw new Error(`CAP_ENV must be dev, staging or prod, got "${env}".`);
}

const DEV_URL = process.env.CAP_DEV_URL ?? "http://10.0.2.2:3000";

const STAGING_URL = process.env.CAP_STAGING_URL ?? "";

function stagingHost(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`CAP_STAGING_URL must be a full URL, got "${url}".`);
  }
  if (parsed.protocol !== "https:") {
    throw new Error(`CAP_STAGING_URL must be https, got "${url}".`);
  }
  return parsed.host;
}

const STAGING_HOST = STAGING_URL ? stagingHost(STAGING_URL) : "";
if (env === "staging" && !STAGING_HOST) {
  throw new Error(
    "CAP_ENV=staging needs CAP_STAGING_URL, the Amplify branch URL for the main branch.",
  );
}

const SITE: Record<AppEnv, string> = {
  dev: DEV_URL,
  staging: STAGING_URL,
  prod: "https://startlineau.com",
};

const ALLOW_NAVIGATION: Record<AppEnv, string[]> = {
  dev: ["10.0.2.2", "localhost", "*.startlineau.com"],
  staging: STAGING_HOST ? [STAGING_HOST] : [],
  prod: ["startlineau.com", "organiser.startlineau.com"],
};

const BACKGROUND = "#141414";

const config: CapacitorConfig = {
  appId: "com.startlineau.app",
  appName: "Startline",
  webDir: "www",
  backgroundColor: BACKGROUND,
  appendUserAgent: "StartlineApp",
  server: {
    url: SITE[env],
    cleartext: env === "dev",
    allowNavigation: ALLOW_NAVIGATION[env],
    errorPath: "index.html",
  },
  android: {
    backgroundColor: BACKGROUND,
    allowMixedContent: env === "dev",
  },
  ios: {
    backgroundColor: BACKGROUND,
    contentInset: "automatic",
    allowsLinkPreview: false,
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 3000,
      backgroundColor: BACKGROUND,
      showSpinner: false,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: BACKGROUND,
      overlaysWebView: false,
    },
  },
};

export default config;
