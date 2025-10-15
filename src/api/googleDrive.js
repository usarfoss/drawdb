// Lightweight Google Drive integration: auth, upload/download JSON

const GAPI_SRC = "https://apis.google.com/js/api.js";

let gapiLoaded = false;
let oauthToken = null;

const GOOGLE_CONFIG = {
  apiKey: import.meta.env.VITE_GOOGLE_API_KEY,
  clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID,
  scope:
    "https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.readonly",
  discoveryDocs: ["https://www.googleapis.com/discovery/v1/apis/drive/v3/rest"],
};

export async function ensureGapiLoaded() {
  if (gapiLoaded) return window.gapi;
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GAPI_SRC;
    script.async = true;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
  await new Promise((resolve) => window.gapi.load("client:auth2", resolve));
  await window.gapi.client.init({
    apiKey: GOOGLE_CONFIG.apiKey,
    clientId: GOOGLE_CONFIG.clientId,
    discoveryDocs: GOOGLE_CONFIG.discoveryDocs,
    scope: GOOGLE_CONFIG.scope,
  });
  gapiLoaded = true;
  return window.gapi;
}

export async function signInIfNeeded() {
  await ensureGapiLoaded();
  const auth = window.gapi.auth2.getAuthInstance();
  if (!auth.isSignedIn.get()) {
    await auth.signIn();
  }
  const currentUser = auth.currentUser.get();
  oauthToken = currentUser.getAuthResponse().access_token;
  return oauthToken;
}

export async function uploadJsonToDrive({ name, json }) {
  await signInIfNeeded();
  const boundary = "-------314159265358979323846";
  const delimiter = "\r\n--" + boundary + "\r\n";
  const closeDelim = "\r\n--" + boundary + "--";

  const metadata = { name, mimeType: "application/json" };
  const multipartRequestBody =
    delimiter +
    "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
    JSON.stringify(metadata) +
    "\r\n" +
    delimiter +
    "Content-Type: application/json\r\n\r\n" +
    JSON.stringify(json) +
    closeDelim;

  const response = await window.gapi.client.request({
    path: "/upload/drive/v3/files",
    method: "POST",
    params: { uploadType: "multipart" },
    headers: {
      "Content-Type": "multipart/related; boundary=" + boundary,
    },
    body: multipartRequestBody,
  });
  return response.result;
}

export async function downloadFileContent(fileId) {
  await signInIfNeeded();
  const resp = await window.gapi.client.drive.files.get({ fileId, alt: "media" });
  return resp.body;
}


