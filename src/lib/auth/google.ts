import type { OAuthProfile } from "./types";

// Real Google Sign-In via Google Identity Services (GIS).
// Pure client-side OAuth token flow — needs only a public Client ID (no secret),
// which is the correct pattern for a SPA. Configure VITE_GOOGLE_CLIENT_ID in
// .env.local. When absent, the app uses the simulated Google login instead.

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
const GIS_SRC = "https://accounts.google.com/gsi/client";

export function isGoogleConfigured(): boolean {
  return typeof CLIENT_ID === "string" && CLIENT_ID.length > 0;
}

let scriptPromise: Promise<void> | null = null;

function loadGis(): Promise<void> {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    if ((window as any).google?.accounts?.oauth2) return resolve();
    const s = document.createElement("script");
    s.src = GIS_SRC;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("No se pudo cargar Google Identity Services."));
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/**
 * Opens Google's account picker, then resolves with the verified profile.
 * Uses the OAuth token flow + userinfo endpoint.
 */
export async function signInWithGoogleGIS(): Promise<OAuthProfile> {
  if (!isGoogleConfigured()) throw new Error("Google no está configurado.");
  await loadGis();
  const google = (window as any).google;

  return new Promise<OAuthProfile>((resolve, reject) => {
    const client = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: "openid email profile",
      callback: async (resp: any) => {
        if (resp.error) {
          reject(new Error(resp.error));
          return;
        }
        try {
          const info = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${resp.access_token}` },
          }).then((r) => r.json());
          resolve({
            email: info.email,
            name: info.name || info.email,
            sub: info.sub,
            picture: info.picture,
          });
        } catch {
          reject(new Error("No se pudo obtener tu perfil de Google."));
        }
      },
    });
    client.requestAccessToken();
  });
}
