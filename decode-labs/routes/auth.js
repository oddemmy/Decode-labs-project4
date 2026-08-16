const express = require("express")
const router = express.Router()
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const prisma = require("../db")
const requireAuth = require("../middleware/requireAuth")

// LOGIN — verify credentials, issue a JWT
router.post("/login", async (req, res) => {
    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "email and password are required"
        })
    }

    try {
        const user = await prisma.user.findUnique({ where: { email } })

        // Same generic message whether the email doesn't exist or the
        // password is wrong — don't leak which one it was.
        if (!user) {
            return res.status(401).json({ success: false, message: "Invalid email or password" })
        }

        const passwordMatches = await bcrypt.compare(password, user.password)
        if (!passwordMatches) {
            return res.status(401).json({ success: false, message: "Invalid email or password" })
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        )

        res.json({
            success: true,
            token
        })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: "Something went wrong" })
    }
})

// PROTECTED ROUTE — requires a valid JWT, returns the logged-in user's info
router.get("/me", requireAuth, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({ where: { id: req.user.id } })
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" })
        }
        const { password, ...publicUser } = user
        res.json({ success: true, data: publicUser })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: "Something went wrong" })
    }
})

module.exports = router
