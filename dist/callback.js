const params = new URLSearchParams(window.location.search);
const code = params.get("code");
const state = params.get("state");
const error = params.get("error");
if (error) {
    window.close();
}
else if (code && window.opener && !window.opener.closed) {
    // Post code back to main window
    window.opener.postMessage({ type: "spotify_auth_code", code, state }, window.location.origin);
    // Close popup
    window.close();
}
else {
    // Fallback - no opener available - return to main page w/ code
    window.location.href = `/?code=${code}`;
}
export {};
//# sourceMappingURL=callback.js.map