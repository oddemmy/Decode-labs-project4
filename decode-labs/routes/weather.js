const express = require("express")
const router = express.Router()

// GET /weather/:city
// Fetches current weather from OpenWeatherMap and reformats it into a
// simpler shape before sending it back to our own API's users.
router.get("/:city", async (req, res) => {
    const { city } = req.params
    const apiKey = process.env.WEATHER_API_KEY

    if (!apiKey) {
        console.error("WEATHER_API_KEY is not set in the environment")
        return res.status(500).json({
            success: false,
            message: "Weather service is not configured"
        })
    }

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`

        const response = await fetch(url)
        const data = await response.json()

        // OpenWeatherMap returns a 200 status even on some errors, so we
        // check its own "cod" field too.
        if (!response.ok || Number(data.cod) !== 200) {
            const message = data.message || "Could not fetch weather for that location"
            return res.status(response.status === 404 ? 404 : 502).json({
                success: false,
                message
            })
        }

        // Reformat the (fairly verbose) external payload into a clean
        // shape our own users actually want.
        const reformatted = {
            city: data.name,
            country: data.sys?.country,
            temperature_c: data.main?.temp,
            feels_like_c: data.main?.feels_like,
            condition: data.weather?.[0]?.description,
            humidity_percent: data.main?.humidity,
            wind_speed_mps: data.wind?.speed
        }

        res.json({
            success: true,
            data: reformatted
        })
    } catch (err) {
        console.error(err)
        res.status(502).json({
            success: false,
            message: "Failed to reach the weather service"
        })
    }
})

module.exports = router
