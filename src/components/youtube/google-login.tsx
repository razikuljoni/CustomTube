'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAppStore } from '@/store/app-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, ExternalLink, CheckCircle2, Loader2 } from 'lucide-react';

declare global {
  interface Window {
    google: any;
  }
}

const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
const SCOPES = 'https://www.googleapis.com/auth/youtube.readonly';

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4" />
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853" />
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.997 8.997 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335" />
    </svg>
  );
}

export function GoogleLogin() {
  const { googleClientId, setGoogleClientId, googleAccessToken, setGoogleAccessToken, setGoogleUser } = useAppStore();
  const [tempClientId, setTempClientId] = useState(() => googleClientId);
  const [clientIdSaved, setClientIdSaved] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [scriptError, setScriptError] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const tokenClientRef = useRef<any>(null);
  const scriptLoadedRef = useRef(false);

  // Keep ref in sync
  useEffect(() => {
    scriptLoadedRef.current = scriptLoaded;
  }, [scriptLoaded]);

  const handleSaveClientId = () => {
    const trimmed = tempClientId.trim();
    if (trimmed) {
      setGoogleClientId(trimmed);
      setClientIdSaved(true);
      setTimeout(() => setClientIdSaved(false), 3000);
    }
  };

  // Load GIS script when client ID is set and user is not signed in
  useEffect(() => {
    if (!googleClientId || googleAccessToken) return;

    // Check if already available
    if (window.google?.accounts?.oauth2) {
      if (!scriptLoadedRef.current) {
        setTimeout(() => setScriptLoaded(true), 0);
      }
      return;
    }

    const existingScript = document.querySelector(`script[src="${GIS_SCRIPT_URL}"]`);
    if (existingScript) {
      existingScript.addEventListener('load', () => setScriptLoaded(true));
      existingScript.addEventListener('error', () => setScriptError(true));
      return;
    }

    const script = document.createElement('script');
    script.src = GIS_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => setScriptLoaded(true);
    script.onerror = () => setScriptError(true);
    document.head.appendChild(script);
  }, [googleClientId, googleAccessToken]);

  const fetchUserInfo = useCallback(async (accessToken: string) => {
    try {
      const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setGoogleUser({
          name: data.name || '',
          email: data.email || '',
          picture: data.picture || '',
        });
      }
      // If userinfo fails (401, etc.), the token is still set — the API routes
      // will return 401 and the app will handle it gracefully.
    } catch {
      // Network error fetching userinfo — not critical
    }
  }, [setGoogleUser]);

  // Create token client when script is loaded
  useEffect(() => {
    if (!scriptLoaded || !googleClientId || !window.google?.accounts?.oauth2) return;

    tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
      client_id: googleClientId,
      scope: SCOPES,
      callback: (response: any) => {
        setSigningIn(false);
        if (response.error) {
          console.error('Google Sign-In error:', response.error);
          return;
        }
        if (response.access_token) {
          setGoogleAccessToken(response.access_token);
          fetchUserInfo(response.access_token);
        }
      },
    });
  }, [scriptLoaded, googleClientId, setGoogleAccessToken, fetchUserInfo]);

  const handleSignIn = () => {
    if (!tokenClientRef.current) return;
    setSigningIn(true);
    tokenClientRef.current.requestAccessToken();
  };

  const handleRetryScript = () => {
    setScriptError(false);
    setScriptLoaded(false);
    const existing = document.querySelector(`script[src="${GIS_SCRIPT_URL}"]`);
    if (existing) existing.remove();
    const script = document.createElement('script');
    script.src = GIS_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => setScriptLoaded(true);
    script.onerror = () => setScriptError(true);
    document.head.appendChild(script);
  };

  // --- No Client ID: show setup instructions ---
  if (!googleClientId) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="bg-red-100 dark:bg-red-900/30 rounded-full p-4">
                <GoogleLogo />
              </div>
            </div>
            <div>
              <CardTitle className="text-2xl">Welcome to CustomTube</CardTitle>
              <CardDescription className="mt-2 text-base">
                Sign in with your Google account to browse YouTube in your custom UI
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Google OAuth Client ID</label>
              <Input
                value={tempClientId}
                onChange={(e) => setTempClientId(e.target.value)}
                placeholder="xxxxxxxxxxxx.apps.googleusercontent.com"
                onKeyDown={(e) => e.key === 'Enter' && handleSaveClientId()}
              />
            </div>

            <Button onClick={handleSaveClientId} className="w-full" size="lg">
              {clientIdSaved ? (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Saved Successfully!
                </>
              ) : (
                'Save Client ID'
              )}
            </Button>

            <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="text-sm text-amber-800 dark:text-amber-200 space-y-1">
                  <p className="font-medium">How to set up OAuth Client ID:</p>
                  <ol className="list-decimal list-inside space-y-1 text-xs">
                    <li>Go to Google Cloud Console</li>
                    <li>Create a new project or select existing</li>
                    <li>Go to APIs &amp; Services &rarr; Credentials</li>
                    <li>Click &quot;Create Credentials&quot; &rarr; &quot;OAuth client ID&quot;</li>
                    <li>Application type: &quot;Web application&quot;</li>
                    <li>Authorized JavaScript origins: add this app&apos;s URL</li>
                    <li>Copy the Client ID and paste above</li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 space-y-1">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="text-sm text-amber-800 dark:text-amber-200">
                  <p className="font-medium">Also required:</p>
                  <p className="text-xs mt-1">
                    Make sure to enable the <strong>&quot;YouTube Data API v3&quot;</strong> in
                    APIs &amp; Services &rarr; Library.
                  </p>
                </div>
              </div>
            </div>

            <a
              href="https://console.cloud.google.com/apis/credentials/oauthclient"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 text-sm text-primary hover:underline"
            >
              Open Google Cloud Console - OAuth Credentials
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <div className="flex items-center justify-center gap-2 flex-wrap">
              <Badge variant="secondary" className="text-xs">Your Client ID is stored locally</Badge>
              <Badge variant="secondary" className="text-xs">OAuth 2.0 access token never stored on server</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // --- Client ID set but not signed in: show sign-in button ---
  if (!googleAccessToken) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="bg-red-100 dark:bg-red-900/30 rounded-full p-4">
                <GoogleLogo />
              </div>
            </div>
            <div>
              <CardTitle className="text-2xl">Welcome to CustomTube</CardTitle>
              <CardDescription className="mt-2 text-base">
                Sign in with your Google account to browse YouTube in your custom UI
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {scriptError ? (
              <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3 text-sm text-red-800 dark:text-red-200">
                <p className="font-medium">Failed to load Google Sign-In</p>
                <p className="text-xs mt-1">
                  Could not load the Google Identity Services library. Please check your internet connection and try refreshing the page.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={handleRetryScript}
                >
                  Retry loading
                </Button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                disabled={signingIn || !scriptLoaded}
                className="w-full flex items-center justify-center gap-3 h-12 px-6 rounded-md bg-white border border-gray-300 hover:bg-gray-50 active:bg-gray-100 transition-colors shadow-sm text-sm font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {signingIn ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <GoogleLogo />
                )}
                {signingIn ? 'Signing in...' : 'Sign in with Google'}
              </button>
            )}

            <div className="bg-muted rounded-lg p-3 text-xs text-muted-foreground space-y-1">
              <p className="font-medium">Using Client ID: {googleClientId.slice(0, 20)}...</p>
              <p>
                This app requests read-only access to your YouTube data.
              </p>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="w-full text-muted-foreground"
              onClick={() => setGoogleClientId('')}
            >
              Change Client ID
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Should not reach here (signed in shows main app), but fallback
  return null;
}
