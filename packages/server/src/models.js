const mongoose = require('mongoose')
const { Schema } = mongoose

const productSchema = new Schema({
  title: [{ lang: String, value: String }],
  description: [{ lang: String, value: String }],
  brand: String,
  price: Number,
  discount: Number,
  quantity: Number,
  images: [String],
  categories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
  variants: {
    options: [{ name: String, values: [String] }],
    values: [{ key: String, quantity: Number }],
  },
})

const categorySchema = new Schema({
  name: { type: String, unique: true, lowercase: true },
})

const orderSchema = new Schema({
  price: Number,
  products: [
    {
      id: { type: Schema.Types.ObjectId, ref: 'Product' },
      quantity: Number,
      variant: String,
    },
  ],
  intent: String,
  status: String,
  createdAt: String,
  updatedAt: String,
})

const Product = mongoose.model('Product', productSchema)
const Category = mongoose.model('Category', categorySchema)
const Order = mongoose.model('Order', orderSchema)

module.exports = {
  Product,
  Category,
  Order,
}
