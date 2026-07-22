import {
  getApp,
  getApps,
  initializeApp,
  type FirebaseApp,
  type FirebaseOptions,
} from "firebase/app";
import {
  ReCaptchaEnterpriseProvider,
  getToken,
  initializeAppCheck,
  type AppCheck,
} from "firebase/app-check";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from "firebase/firestore";
import {
  connectStorageEmulator,
  getStorage,
  type FirebaseStorage,
} from "firebase/storage";

export interface FirebaseClientConfig extends FirebaseOptions {
  appCheckSiteKey?: string;
  useEmulators?: boolean;
  authEmulatorHost?: string;
  firestoreEmulatorHost?: string;
  storageEmulatorHost?: string;
}

export interface FirebaseClientServices {
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
  storage: FirebaseStorage;
  appCheck: AppCheck | null;
}

let services: FirebaseClientServices | null = null;
let emulatorsConnected = false;

function parseHost(
  value: string | undefined,
  fallbackPort: number,
): { host: string; port: number } {
  const [host = "127.0.0.1", port = String(fallbackPort)] = (value ?? "").split(
    ":",
  );
  return { host, port: Number(port) };
}

export function getFirebaseClient(
  config: FirebaseClientConfig,
): FirebaseClientServices {
  if (services) return services;

  const app = getApps().length ? getApp() : initializeApp(config);
  const auth = getAuth(app);
  const firestore = getFirestore(app);
  const storage = getStorage(app);

  if (config.useEmulators && !emulatorsConnected) {
    const authHost = config.authEmulatorHost ?? "127.0.0.1:9099";
    const firestoreHost = parseHost(config.firestoreEmulatorHost, 8080);
    const storageHost = parseHost(config.storageEmulatorHost, 9199);
    connectAuthEmulator(auth, `http://${authHost}`, { disableWarnings: true });
    connectFirestoreEmulator(firestore, firestoreHost.host, firestoreHost.port);
    connectStorageEmulator(storage, storageHost.host, storageHost.port);
    emulatorsConnected = true;
  }

  let appCheck: AppCheck | null = null;
  if (
    typeof window !== "undefined" &&
    config.appCheckSiteKey &&
    !config.useEmulators
  ) {
    appCheck = initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(config.appCheckSiteKey),
      isTokenAutoRefreshEnabled: true,
    });
  }

  services = { app, auth, firestore, storage, appCheck };
  return services;
}

export async function getAppCheckToken(
  config: FirebaseClientConfig,
): Promise<string | null> {
  const client = getFirebaseClient(config);
  if (!client.appCheck) return null;
  return (await getToken(client.appCheck, false)).token;
}
