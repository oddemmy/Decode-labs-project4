const { PrismaPg } = require("@prisma/adapter-pg")
const { PrismaClient } = require("@prisma/client")

// Prisma 7 requires an explicit driver adapter.
// This one talks to PostgreSQL using your DATABASE_URL from .env
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

module.exports = prisma
