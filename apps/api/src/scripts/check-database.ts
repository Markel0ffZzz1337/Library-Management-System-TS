import { prisma } from "../lib/prisma.js"

try {
  const books = await prisma.book.findMany()

  console.dir(books, {
    depth: null,
  })
} finally {
  await prisma.$disconnect()
}