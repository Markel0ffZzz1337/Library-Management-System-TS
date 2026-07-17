import express, { response } from "express";
import { createBookSchema } from "@library/contracts"

export const app = express()

type Book = {
    id : number
    title : string
    author : string
    totalCopies : number
    availableCopies : number
}



const books: Book[] = [
  {
    id: 1,
    title: "TypeScript入门",
    author: "张明",
    totalCopies: 5,
    availableCopies: 3,
  },
  {
    id: 2,
    title: "Node.js实战",
    author: "李华",
    totalCopies: 4,
    availableCopies: 4,
  },
]

app.get("/api/v1/books", (_request, response) => {
    response.json({
        item: books,
    })
})

app.use((request, _response, next) => {
    console.log(`${request.method} ${request.path}`)
    next()
})

app.use(express.json())

app.get('/health', (_request, response)=>{
    response.json({
        status: 'ok',
        message: 'Library API is running',
    })
})

app.post("/api/v1/books", (request, response) => {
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

  const book: Book = {
    id: books.length + 1,
    title: body.title,
    author: body.author,
    totalCopies: body.totalCopies,
    availableCopies: body.totalCopies,
  }

  books.push(book)

  return response.status(201).json({
    item: book,
  })
})



app.use((request, response) => {
    response.status(404).json({
        error:{
            code: 'NOT_FOUND',
            message: `REQUEST ${request.method} ${request.path} NOT FOUND`
        },
    })
})
