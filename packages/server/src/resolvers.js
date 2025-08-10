require('dotenv').config()
const { unlink, createWriteStream } = require('fs')
const { AuthenticationError } = require('apollo-server-express')
const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')
const stripe = require('stripe')(YOUR_STRIPE_SECRET_KEY)

function createRandomString(length) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  const result = Array.from({ length }).reduce(
    acc => `${acc}${chars[Math.floor(Math.random() * chars.length)]}`,
    '',
  )
  return result
}

function makeImagePromise(stream, path) {
  return new Promise((resolve, reject) => {
    const writeStream = createWriteStream(path)
    writeStream.on('finish', resolve)
    writeStream.on('error', error => {
      unlink(path, () => {
        reject(error)
      })
    })
    stream.on('error', error => writeStream.destroy(error))

    stream.pipe(writeStream)
  })
}

module.exports = {
  Query: {
    getCategory: async (_, { id }, { models: { Category } }) =>
      await Category.findById(id).exec(),
    getCategories: async (_, data, { models: { Category } }) =>
      await Category.find({}).exec(),
    getProduct: async (_, { id }, { models: { Product } }) =>
      await Product.findById(id).exec(),
    getProducts: async (_, { input }, { models: { Product, Category } }) => {
      if (!input) {
        return await Product.find({}).sort({ field: 'asc', _id: -1 }).exec()
      }

      const { skip, limit } = input

      if (!input.category) {
        return await Product.find({})
          .sort({ field: 'asc', _id: -1 })
          .skip(skip)
          .limit(limit)
          .exec()
      }

      const category = await Category.findOne({ name: input.category })
      return await Product.find({ categories: { $in: category._id } })
        .sort({ field: 'asc', _id: -1 })
        .skip(skip)
        .limit(limit)
    },
    getProductsByIds: async (_, { ids }, { models: { Product } }) => {
      return await Product.find({
        _id: {
          $in: ids.map(id => mongoose.Types.ObjectId(id)),
        },
      })
    },
    getProductsByCategories: async (
      _,
      data,
      { models: { Product, Category } },
    ) => {
      const categories = await Category.find({ name: { $in: data.categories } })
      const ids = categories.map(({ _id }) => _id)

      return await Product.find({ categories: { $in: ids } })
        .sort({ field: 'asc', _id: -1 })
        .skip(data.skip)
        .limit(data.limit)
    },
    getOrder: async (_, { id }, { models: { Order }, me }) => {
      if (!me) {
        throw new AuthenticationError('You are not authenticated')
      }

      return await Order.findById(id).exec()
    },
    getOrders: async (
      _,
      { status, skip, limit },
      { models: { Order }, me },
    ) => {
      if (!me) {
        throw new AuthenticationError('You are not authenticated')
      }

      const total = Order.find({ status }).count().exec()
      const orders = Order.find({ status })
        .sort({ field: 'asc', _id: -1 })
        .skip(skip)
        .limit(limit)

      return { orders, total }
    },
    signIn: async (_, { email, password }) => {
      //TODO: move it to to .env
      const users = [
        {
          id: 'tc6YUNXIErjId0qqgq2b',
          email: 'admin@example.com',
          password: '5ZS17GmfiINPT8AnPhvo',
        },
      ]
      const user = users.find(
        user => user.email === email && user.password === password,
      )

      if (!users) {
        throw new AuthenticationError('Invalid credentials')
      }

      //TODO: move it to to .env
      const token = jwt.sign({ id: user.id }, '1Mt5SvfkR9ctVgDRbg4c', {
        expiresIn: '12h',
      })
      return { token }
    },

    checkout: async (
      _,
      { products: input, email },
      { models: { Product, Order } },
    ) => {
      const ids = input.map(({ id }) => id)

      try {
        const products = await Product.find({
          _id: {
            $in: ids.map(id => mongoose.Types.ObjectId(id)),
          },
        })
        const map = products.reduce((acc, product) => {
          acc[product.id] = product
          return acc
        }, {})

        const errors = input.reduce((acc, input) => {
          if (!map[input.id]) {
            acc.push({ id: input.id, variant: input.variant })
            return acc
          }

          const product = map[input.id]

          if (input.variant) {
            const variant = product.variants.values.find(
              variant => variant.key === input.variant,
            )
            if (!variant || variant.quantity < input.quantity) {
              acc.push({ id: input.id, variant: input.variant })
            }
          } else if (product.quantity < input.quantity) {
            acc.push({ id: input.id })
          }

          return acc
        }, [])

        if (errors.length) {
          return {
            __typename: 'CheckoutNotFound',
            errors,
          }
        }

        const amount = input.reduce((acc, input) => {
          const product = map[input.id]
          acc += product.discount
            ? input.quantity *
              (product.price - (product.price / 100) * product.discount)
            : input.quantity * product.price
          return acc
        }, 0)
        const shipping = amount > 19500 ? 0 : 1400
        const now = new Date().toISOString()
        const order = await Order.create({
          price: amount + shipping,
          products: input,
          status: 'incomplete',
          createdAt: now,
          updatedAt: now,
        })

        const intent = await stripe.paymentIntents.create({
          amount: amount + shipping,
          currency: 'chf',
          receipt_email: email,
          metadata: {
            integration_check: 'accept_a_payment',
            order_id: order.id,
          },
        })

        order.intent = intent.id
        order.save()

        return {
          __typename: 'Checkout',
          secret: intent.client_secret,
        }
      } catch (e) {
        return e.message
      }
    },
  },

  Mutation: {
    addCategory: async (_, data, { models: { Category }, me }) => {
      if (!me) {
        throw new AuthenticationError('You are not authenticated')
      }

      try {
        const response = await Category.create(data)
        return response
      } catch (e) {
        return e.message
      }
    },

    updateCategory: async (_, { id, name }, { models: { Category }, me }) => {
      if (!me) {
        throw new AuthenticationError('You are not authenticated')
      }

      try {
        const response = await Category.findByIdAndUpdate(
          id,
          { name },
          { new: true },
        )
        return response
      } catch (e) {
        return e.message
      }
    },

    deleteCategory: async (_, { id }, { models: { Category }, me }) => {
      if (!me) {
        throw new AuthenticationError('You are not authenticated')
      }

      try {
        const response = await Category.findByIdAndDelete(id)
        return response
      } catch (e) {
        return e.message
      }
    },

    addProduct: async (_, { input }, { models: { Product }, me }) => {
      if (!me) {
        throw new AuthenticationError('You are not authenticated')
      }

      const { images, ...data } = input
      const imagePaths = []

      try {
        if (images && images.length) {
          const streams = await Promise.all(images)
          await Promise.all(
            streams.map(({ createReadStream, filename }) => {
              const stream = createReadStream()
              const id = createRandomString(20)
              const path = `${__dirname}/../assets/${id}-${filename}`
              imagePaths.push(`/assets/${id}-${filename}`)
              return makeImagePromise(stream, path)
            }),
          )
        }
        const response = await Product.create({
          ...data,
          ...(imagePaths.length && { images: imagePaths }),
        })
        return response
      } catch (e) {
        return e.message
      }
    },

    updateProduct: async (_, { id, input }, { models: { Product }, me }) => {
      if (!me) {
        throw new AuthenticationError('You are not authenticated')
      }

      try {
        const { images, resetImages, ...data } = input
        const product = await Product.findById(id).exec()
        let imagePaths = product.images || []

        if (images && resetImages) {
          imagePaths = []
          await Promise.all(
            product.images.map(image => {
              return new Promise((resolve, reject) => {
                unlink(`${__dirname}/..${image}`, error => {
                  if (error) {
                    reject(error)
                  }
                  resolve()
                })
              })
            }),
          )
        }

        if (images && images.length) {
          const streams = await Promise.all(images)
          await Promise.all(
            streams.map(({ createReadStream, filename }) => {
              const stream = createReadStream()
              const id = createRandomString(20)
              const path = `${__dirname}/../assets/${id}-${filename}`
              imagePaths.push(`/assets/${id}-${filename}`)
              return makeImagePromise(stream, path)
            }),
          )
        }

        const response = await Product.findByIdAndUpdate(
          id,
          {
            ...data,
            ...(imagePaths.length && { images: imagePaths }),
          },
          {
            new: true,
          },
        )
        return response
      } catch (e) {
        return e.message
      }
    },

    deleteProduct: async (_, { id }, { models: { Product }, me }) => {
      if (!me) {
        throw new AuthenticationError('You are not authenticated')
      }

      try {
        const response = await Product.findByIdAndDelete(id)

        if (response.images && response.images.length) {
          await Promise.all(
            response.images.map(image => {
              return new Promise((resolve, reject) => {
                unlink(`${__dirname}/..${image}`, error => {
                  if (error) {
                    reject(error)
                  }
                  resolve()
                })
              })
            }),
          )
        }

        return response
      } catch (e) {
        return e.message
      }
    },

    updateOrder: async (_, { id, input }, { models: { Order }, me }) => {
      if (!me) {
        throw new AuthenticationError('You are not authenticated')
      }

      try {
        const response = await Order.findByIdAndUpdate(
          id,
          { ...input },
          { new: true },
        )
        return response
      } catch (e) {
        return e.message
      }
    },
  },

  Product: {
    categories: async ({ categories }, data, { models: { Category } }) => {
      try {
        const response = await Category.find({
          _id: {
            $in: categories.map(category => mongoose.Types.ObjectId(category)),
          },
        })
        return response
      } catch (e) {
        return e.message
      }
    },
    related: async ({ categories }, data, { models: { Product } }) => {
      try {
        return await Product.find({ categories: { $in: categories } })
          .sort({ field: 'asc', _id: -1 })
          .skip(0)
          .limit(8)
      } catch (e) {
        return e.message
      }
    },
  },

  Order: {
    products: async (parent, data, { models: { Product } }) => {
      const ids = parent.products.map(({ id }) => id)
      const products = await Product.find({
        _id: {
          $in: ids.map(id => mongoose.Types.ObjectId(id)),
        },
      })
      const map = products.reduce((acc, product) => {
        acc[product.id] = product
        return acc
      }, {})

      const result = parent.products.map(product => ({
        product: map[product.id],
        variant: product.variant,
        quantity: product.quantity,
      }))

      return result
    },
  },
}
