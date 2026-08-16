const express = require("express")
const router = express.Router()
const bcrypt = require("bcryptjs")
const prisma = require("../db")

// Small helper so we don't ever accidentally send the password back out
function toPublicUser(user) {
    const { password, ...publicUser } = user
    return publicUser
}

// CREATE
router.post("/", async (req, res) => {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "name, email and password are all required"
        })
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10)

        const user = await prisma.user.create({
            data: { name, email, password: hashedPassword }
        })

        res.status(201).json({
            success: true,
            data: toPublicUser(user)
        })
    } catch (err) {
        // Prisma unique constraint violation -> duplicate email
        if (err.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "A user with that email already exists"
            })
        }
        console.error(err)
        res.status(500).json({ success: false, message: "Something went wrong" })
    }
})

// READ ALL
router.get("/", async (req, res) => {
    try {
        const users = await prisma.user.findMany()
        res.json({
            success: true,
            count: users.length,
            data: users.map(toPublicUser)
        })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: "Something went wrong" })
    }
})

// READ ONE
router.get("/:id", async (req, res) => {
    const id = Number(req.params.id)
    if (Number.isNaN(id)) {
        return res.status(400).json({ success: false, message: "id must be a number" })
    }

    try {
        const user = await prisma.user.findUnique({ where: { id } })
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" })
        }
        res.json({ success: true, data: toPublicUser(user) })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: "Something went wrong" })
    }
})

// UPDATE
router.put("/:id", async (req, res) => {
    const id = Number(req.params.id)
    if (Number.isNaN(id)) {
        return res.status(400).json({ success: false, message: "id must be a number" })
    }

    const { name, email, password } = req.body

    try {
        const user = await prisma.user.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(email && { email }),
                ...(password && { password: await bcrypt.hash(password, 10) })
            }
        })
        res.json({ success: true, data: toPublicUser(user) })
    } catch (err) {
        if (err.code === "P2025") {
            return res.status(404).json({ success: false, message: "User not found" })
        }
        if (err.code === "P2002") {
            return res.status(409).json({ success: false, message: "That email is already taken" })
        }
        console.error(err)
        res.status(500).json({ success: false, message: "Something went wrong" })
    }
})

// DELETE
router.delete("/:id", async (req, res) => {
    const id = Number(req.params.id)
    if (Number.isNaN(id)) {
        return res.status(400).json({ success: false, message: "id must be a number" })
    }

    try {
        await prisma.user.delete({ where: { id } })
        res.json({ success: true, message: "User deleted" })
    } catch (err) {
        if (err.code === "P2025") {
            return res.status(404).json({ success: false, message: "User not found" })
        }
        console.error(err)
        res.status(500).json({ success: false, message: "Something went wrong" })
    }
})

module.exports = router
