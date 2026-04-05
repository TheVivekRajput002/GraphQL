
import express from "express"
import { ApolloServer } from "@apollo/server"
import { expressMiddleware } from "@apollo/server/express4"
import cors from "cors"
import axios from "axios"

async function startServer() {
    const app = express();
    const server = new ApolloServer({
        typeDefs: `
        type User{
            id: ID!
            name: String!
            username: String!
            email: String!
            phone: String!
            website: String!
        }
        type Todo{
            id: ID! 
            title: String!
            completed: Boolean
        }

        type Query{
            getTodos: [Todo]
            getAllUsers: [User]
            getUser(id: ID!): User
        }
        `,
        resolvers: {
            Query: {
                getTodos: async () => (await axios.get("https://jsonplaceholder.typicode.com/todos")).data,
                getAllUsers: async () => (await axios.get("https://jsonplaceholder.typicode.com/users")).data,
                getUser: async (parent, {id}) => (await axios.get(`https://jsonplaceholder.typicode.com/users/${id}`)).data
            }
        },
    });

    await server.start()

    app.use(cors())
    app.use(express.json())

    app.use(
        "/graphql",
        (req, _res, next) => {
            req.body ??= {};
            next();
        },
        expressMiddleware(server, {
            context: async ({ req }) => ({ req })
        })
    )

    app.listen(8000, () => {
        console.log("server started")
    })
}

startServer();
