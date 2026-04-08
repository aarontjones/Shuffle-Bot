const express = require("express")
const cors = require("cors")

const app = express()
app.use(express.json())
app.use(cors({ origin: "http://127.0.0.1:5500" }))

const CLIENT_ID = "e9779621b3674e25b9e49e5ba5deb0b1"
const CLIENT_SECRET = "904d57b9423949c98febe5c2349eb476" // Add your Spotify client secret
const REDIRECT_URI = "http://127.0.0.1:5500/callback.html"

app.post("/api/spotify/token", async (req, res) => {
    const { code } = req.body

    if (!code) {
        return res.status(400).json({ error: "Missing code" })
    }

    const credentials = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64")

    try {
        const response = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: {
                "Authorization": `Basic ${credentials}`,
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                grant_type: "authorization_code",
                code,
                redirect_uri: REDIRECT_URI
            })
        })

        if (!response.ok) {
            const error = await response.text()
            console.error("Spotify token error:", error)
            return res.status(response.status).json({ error: "Token exchange failed" })
        }

        const data = await response.json()
        // Only return the access token — don't expose the refresh token to the client
        res.json({ access_token: data.access_token })

    } catch (err) {
        console.error("Server error:", err)
        res.status(500).json({ error: "Internal server error" })
    }
})

const PORT = 3000
app.listen(PORT, () => {
    console.log(`Token server running at http://localhost:${PORT}`)
})