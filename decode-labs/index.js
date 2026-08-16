require("dotenv").config()

const express = require("express")
const app = express()

const userRoutes = require("./routes/users")
const authRoutes = require("./routes/auth")
const weatherRoutes = require("./routes/weather")

app.use(express.json())

const PORT = 3000

// --- Project 1: in-memory tasks (kept as-is) ---
let tasks = [
    {id: 1, title: 'Set up local server', done: true},
    {id: 2, title: 'Define GET route', done: true},
    {id: 3, title: 'Define POST route', done: false}
]

app.get('/', (req, res) => {
    res.send({
        message: "Welcome to the DecodeLabs API",
        status: "online"
    })
})

app.get('/tasks', (req, res) => {
    res.json({
        success: true,
        count: tasks.length,
        data: tasks
    })
})

app.post('/tasks', (req, res) => {
    const {title} = req.body
    if (!title) {
        return res.status(400).json({
            message: "A title field is required",
            status: false
        })
    }
    const newTask = {
        id: tasks.length + 1,
        title: title,
        done: false
    }
    tasks.push(newTask)

    res.status(201).json({
        data: newTask,
        success: true
    })
})

// --- Project 2: persistent User CRUD (Postgres via Prisma) ---
app.use('/users', userRoutes)

// --- Project 3: authentication (JWT) ---
app.use('/auth', authRoutes)

// --- Project 4: third-party API integration (weather) ---
app.use('/weather', weatherRoutes)

app.listen(PORT, () => {
    console.log(`App started listening at port ${PORT}`);
})
