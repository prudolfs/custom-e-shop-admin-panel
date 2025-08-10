const cors = require('cors')
const bodyParser = require('body-parser')
const jwt = require('jsonwebtoken')
const express = require('express')
const mongoose = require('mongoose')
const { ApolloServer, AuthenticationError } = require('apollo-server-express')
const { Category, Product, Order } = require('./models')
const typeDefs = require('./schema')
const resolvers = require('./resolvers')

mongoose.Promise = global.Promise

const app = express()
app.use(cors())
app.use('/assets', express.static('assets'))

app.post(
  '/stripe-webhook',
  bodyParser.raw({ type: 'application/json' }),
  async (req, res) => {
    try {
      const event = JSON.parse(req.body)

      if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object

        const order = await Order.findByIdAndUpdate(
          paymentIntent.metadata.order_id,
          {
            status: 'succeeded',
          },
        )

        const map = order.products.reduce((map, product) => {
          map[product.id] = product
          return map
        }, {})

        const products = await Product.find({
          _id: {
            $in: Object.keys(map).map(id => mongoose.Types.ObjectId(id)),
          },
        })

        await Promise.all(
          products.map(product => {
            const order = map[product.id]

            if (!order.variant) {
              product.quantity = Math.max(0, product.quantity - order.quantity)
            } else {
              product.variants.values = product.variants.values.map(value => {
                if (value.key === order.variant) {
                  return {
                    key: value.key,
                    quantity: Math.max(0, value.quantity - order.quantity),
                  }
                }

                return {
                  key: value.key,
                  quantity: value.quantity,
                }
              })
              product.quantity = product.variants.values.reduce(
                (acc, value) => {
                  acc += value.quantity
                  return acc
                },
                0,
              )
            }

            return product.save()
          }),
        )

        res.json({ received: true })
      } else {
        res.status(400).end()
      }
    } catch (err) {
      res.status(400).send(`Webhook Error: ${err.message}`)
    }
  },
)

async function getUser(req) {
  const token = req.headers.token

  if (token) {
    try {
      return await jwt.verify(token, '1Mt5SvfkR8ctVgDRbg4c')
    } catch (e) {
      throw new AuthenticationError('Your session expired. Sign in again.')
    }
  }
}

const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: async ({ req }) => {
    if (req) {
      const me = await getUser(req)

      return {
        me,
        models: {
          Category,
          Product,
          Order,
        },
      }
    }
  },
})

server.applyMiddleware({ app, cors: false })

app.listen({ port: 3000 }, () => {
  // eslint-disable-next-line
  console.log(`🚀 Server ready at http://localhost:3000${server.graphqlPath}`)

  const url = 'mongodb://localhost:27017/shop'
  mongoose.connect(url, { useNewUrlParser: true })
  mongoose.connection.once('open', () => {
    // eslint-disable-next-line
    console.log(`Connected to mongo at ${url}`)
  })
})
