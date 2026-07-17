import express from "express";
import { createBookSchema,
        updateBookSchema,
        } from "@library/contracts"
import {type Prisma } from "./generated/prisma/client.js"
import { prisma } from "./lib/prisma.js"
import { error } from "node:console";

export const app = express()

const parseBookId = (
    value: string | undefined,
):number | null =>{
    const bookId = Number(value)

    if(!Number.isInteger(bookId)|| bookId <= 0){
        return null
    }

    return bookId
}


app.use((request, _response, next) => {
    console.log(`${request.method} ${request.path}`)
    next()
})

app.use(express.json())

app.get("/api/v1/books", async (_request, response) => {
    const bookRecords = await prisma.book.findMany({
        orderBy:{
            id:"asc",
        }
    })

    return response.json({
        items: bookRecords,
    })
})

app.get('/health', (_request, response)=>{
    response.json({
        status: 'ok',
        message: 'Library API is running',
    })
})

app.post("/api/v1/books", async (request, response) => {
  const result = createBookSchema.safeParse(request.body)

  if (!result.success) {
    return response.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Request body is invalid",
        details: result.error.issues,
      },
    })
  }

  const body = result.data

  const book = await prisma.book.create({
    data: {
        title: body.title,
        author: body.author,
        isbn: body.isbn,
        category: body.category,
        description: body.description ?? null,
        totalCopies: body.totalCopies,
        availableCopies: body.totalCopies,
    },
  })

  return response.status(201).json({
    item: book,
  })
})



app.get("/api/v1/books/:bookId",async (request, response)=>{
    const bookId = parseBookId(request.params.bookId)

    if (bookId === null) {
    return response.status(400).json({
        error: {
            code : "INVALID_BOOK_ID",
            message: "Book ID must be a positive integer",
        },
    })
}
    const book = await prisma.book.findUnique({
        where: {
            id: bookId,
        }
    })

    if (!book) {
        return response.status(404).json({
            error: {
                code: "BOOK_NOT_FOUND",
                message: `Book with id ${bookId} not found`,
            }
        })
    }

    return response.json({
        item: book,
    })
})

app.patch(
  "/api/v1/books/:bookId",
  async (request, response) => {
    const bookId = parseBookId(request.params.bookId)

    if (bookId === null) {
      return response.status(400).json({
        error: {
          code: "INVALID_BOOK_ID",
          message: "Book ID must be a positive integer",
        },
      })
    }

    const result = updateBookSchema.safeParse(request.body)

    if (!result.success) {
      return response.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Request body is invalid",
          details: result.error.issues,
        },
      })
    }

    const existingBook = await prisma.book.findUnique({
      where: {
        id: bookId,
      },
    })

    if (!existingBook) {
      return response.status(404).json({
        error: {
          code: "BOOK_NOT_FOUND",
          message: `Book ${bookId} was not found`,
        },
      })
    }

    const body = result.data
    const updateData: Prisma.BookUpdateInput = {}

    if (body.title !== undefined) {
      updateData.title = body.title
    }

    if (body.author !== undefined) {
      updateData.author = body.author
    }

    if (body.isbn !== undefined) {
      updateData.isbn = body.isbn
    }

    if (body.category !== undefined) {
      updateData.category = body.category
    }

    if (body.description !== undefined) {
      updateData.description = body.description
    }

    if (body.totalCopies !== undefined) {
      const borrowedCopies =
        existingBook.totalCopies -
        existingBook.availableCopies

      if (body.totalCopies < borrowedCopies) {
        return response.status(409).json({
          error: {
            code: "TOTAL_COPIES_CONFLICT",
            message:
              "Total copies cannot be less than borrowed copies",
          },
        })
      }

      updateData.totalCopies = body.totalCopies
      updateData.availableCopies =
        body.totalCopies - borrowedCopies
    }

    const updatedBook = await prisma.book.update({
      where: {
        id: bookId,
      },
      data: updateData,
    })

    return response.json({
      item: updatedBook,
    })
  },
)

app.delete(
  "/api/v1/books/:bookId",
  async (request, response) => {
    const bookId = parseBookId(request.params.bookId)

    if (bookId === null) {
      return response.status(400).json({
        error: {
          code: "INVALID_BOOK_ID",
          message: "Book ID must be a positive integer",
        },
      })
    }

    const book = await prisma.book.findUnique({
      where: {
        id: bookId,
      },
    })

    if (!book) {
      return response.status(404).json({
        error: {
          code: "BOOK_NOT_FOUND",
          message: `Book ${bookId} was not found`,
        },
      })
    }

    if (book.availableCopies < book.totalCopies) {
      return response.status(409).json({
        error: {
          code: "BOOK_HAS_ACTIVE_LOANS",
          message:
            "A book with borrowed copies cannot be deleted",
        },
      })
    }

    await prisma.book.delete({
      where: {
        id: bookId,
      },
    })

    return response.status(204).send()
  },
)

app.use((request, response) => {
    response.status(404).json({
        error:{
            code: 'NOT_FOUND',
            message: `REQUEST ${request.method} ${request.path} NOT FOUND`
        },
    })
})
