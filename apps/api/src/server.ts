import { app } from "./app.js"

const applicationName : string = "@library/api"
const port : number = 3001

const server = app.listen(port,() => {
    console.log(`${applicationName} is listening on ${port}`)
})