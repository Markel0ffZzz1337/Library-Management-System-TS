import { prisma } from "../lib/prisma.js"

try {
  const book = await prisma.book.create({
    data: {
      title: "TypeScript入门",
      author: "张明",
      isbn: "9787111000011",
      category: "计算机",
      description: "从基础类型到工程实践的TypeScript入门图书。",
      totalCopies: 5,
      availableCopies: 5,
    },
  })

  console.dir(book, {
    depth: null,
  })
} finally {
  await prisma.$disconnect()
}