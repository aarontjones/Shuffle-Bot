var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
const app = document.getElementById("app");
if (!app)
    throw new Error("App Container not found");
// Main website container
const container = document.createElement("div");
container.className = "container";
// Connector Container
const connContainer = document.createElement("div");
connContainer.className = "connector-container";
// Connection Button
const connectButton = document.createElement("button");
connectButton.innerText = "Connect to Spotify";
connectButton.className = "connect-button";
// Icon
const spotifyIcon = document.createElement("img");
spotifyIcon.src = "./assets/icons/spotify_icon.svg";
spotifyIcon.className = "spotify-icon";
// Building Spotify Auth URL
const CLIENT_ID = "e9779621b3674e25b9e49e5ba5deb0b1"; // NEEDS TO BE SECRET IN DEVELOPMENT
const REDIRECT_URI = "http://127.0.0.1:5500/callback.html";
const SCOPES = [
    "user-read-private",
    "user-read-email"
];
// Generating Random String (Security reasons)
function genRandomString(length) {
    const possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let text = "";
    for (let i = 0; i < length; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}
const STATE = genRandomString(16);
// Getting Spotfiy authentication
function getSpotifyAuthURL() {
    const params = new URLSearchParams({
        client_id: CLIENT_ID,
        response_type: "code",
        redirect_uri: REDIRECT_URI,
        scope: SCOPES.join(" "),
        state: STATE,
        show_dialog: "true"
    });
    return `https://accounts.spotify.com/authorize?${params.toString()}`;
}
// Popup authentication
function openAuthPopup() {
    const width = 480;
    const height = 640;
    const left = Math.round(window.screenX + (window.outerWidth - width) / 2);
    const top = Math.round(window.screenY + (window.outerHeight - height) / 2);
    const popup = window.open(getSpotifyAuthURL(), "SpotifyAuth", `width=${width},height=${height},left=${left},top=${top},resizable=no,scrollbars=yes,status=no,toolbar=no,menubar=no`);
    if (!popup) {
        alert("Popup was blocked. Please allow popups for this site.");
    }
}
connectButton.addEventListener("click", openAuthPopup);
// Rendering authenticated Profile View
function renderProfile(profile) {
    container.innerHTML = "";
    const profileCard = document.createElement("div");
    profileCard.className = "profile-card";
    if (profile.images && profile.images.length > 0) {
        const avatar = document.createElement("img");
        avatar.src = profile.images[0].url;
        avatar.className = "profile-avatar";
        avatar.alt = `${profile.display_name}'s Profile Picture`;
        profileCard.appendChild(avatar);
    }
    const name = document.createElement("h2");
    name.className = "profile-name";
    name.innerText = profile.display_name;
    const email = document.createElement("p");
    email.className = "profile-email";
    email.innerText = profile.email;
    const badge = document.createElement("span");
    badge.className = "connected-badge";
    badge.innerText = "Connected to Spotify";
    profileCard.appendChild(name);
    profileCard.appendChild(email);
    profileCard.appendChild(badge);
    container.appendChild(profileCard);
}
// Listen for Auth code from popup
window.addEventListener("message", (event) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // Only accepts messagef rom own origin
    if (event.origin !== window.location.origin)
        return;
    if (((_a = event.data) === null || _a === void 0 ? void 0 : _a.type) === "spotify_auth_code" && event.data.code) {
        const code = event.data.code;
        console.log("Auth Code Received: ", code);
        try {
            const tokenRes = yield fetch("http://localhost:3000/api/spotify/token", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code })
            });
            if (!tokenRes.ok)
                throw new Error("Token Exchange Failed");
            const { access_token } = yield tokenRes.json();
            // Fetch spotify user profile
            const profileRes = yield fetch("https://api.spotify.com/v1/me", {
                headers: { Authorization: `Bearer ${access_token}` }
            });
            if (!profileRes.ok)
                throw new Error("Failed to fetch profile");
            const profile = yield profileRes.json();
            renderProfile(profile);
        }
        catch (err) {
            console.error("Auth flow error:", err);
        }
    }
}));
// Initiailse unathenticated view
connContainer.appendChild(connectButton);
connContainer.appendChild(spotifyIcon);
container.appendChild(connContainer);
app.appendChild(container);
export {};
//# sourceMappingURL=main.js.map