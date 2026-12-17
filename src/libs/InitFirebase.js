// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.REACT_APP_FIREBASE_APIKEY,
  authDomain: import.meta.env.REACT_APP_FIREBASE_DOMAIN,
  databaseURL: import.meta.env.REACT_APP_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.REACT_APP_FIREBASE_SENDER_ID,
  appId: import.meta.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: import.meta.env.REACT_APP_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// App Check: 本物のサイトからのリクエストであることを reCAPTCHA で示すトークンを、Firestore・Storage・
// Cloud Functions の呼び出しに付ける。ほかのサービスより先に初期化する。
// reCAPTCHA のキーは公開サイトのドメインでしか使えないので、本番のビルドでサイトキーがあるときだけ有効にする。
const recaptchaSiteKey = import.meta.env.REACT_APP_RECAPTCHA_SITE_KEY;
export const appCheck = import.meta.env.PROD && recaptchaSiteKey
  ? initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(recaptchaSiteKey),
    isTokenAutoRefreshEnabled: true,
  })
  : null;

export const analytics = getAnalytics(app);
export const firestorage = getStorage(app);
export const firestore = getFirestore(app);