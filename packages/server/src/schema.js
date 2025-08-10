const { gql } = require('apollo-server-express')

module.exports = gql`
  type Token {
    token: String!
  }

  type Category {
    id: ID!
    name: String!
  }

  type Language {
    lang: String
    value: String
  }

  type VariantOption {
    name: String
    values: [String]
  }

  type VariantValue {
    key: String
    quantity: Int
  }

  type Variants {
    options: [VariantOption]
    values: [VariantValue]
  }

  type Product {
    id: ID!
    title: [Language]
    description: [Language]
    brand: String
    price: Int
    discount: Int
    quantity: Int
    images: [String]
    categories: [Category!]!
    variants: Variants
    related: [Product]
  }

  input LanguageInput {
    lang: String
    value: String
  }

  input VariantOptionInput {
    name: String
    values: [String]
  }

  input VariantValueInput {
    key: String
    quantity: Int
  }

  input VariantsInput {
    options: [VariantOptionInput]
    values: [VariantValueInput]
  }

  input ProductInput {
    title: [LanguageInput]
    description: [LanguageInput]
    brand: String
    price: Int
    discount: Int
    quantity: Int
    images: [Upload]
    categories: [String!]!
    variants: VariantsInput
  }

  input ProductUpdateInput {
    title: [LanguageInput]
    description: [LanguageInput]
    brand: String
    price: Int
    discount: Int
    quantity: Int
    images: [Upload]
    resetImages: Boolean
    categories: [String!]!
    variants: VariantsInput
  }

  input ProductsInput {
    skip: Int!
    limit: Int!
    category: String
  }

  input CheckoutProductInput {
    id: ID!
    quantity: Int!
    variant: String
  }

  type Checkout {
    secret: String!
  }

  type CheckoutProductNotFound {
    id: ID!
    variant: String
  }

  type CheckoutNotFound {
    errors: [CheckoutProductNotFound!]!
  }

  union CheckoutResult = Checkout | CheckoutNotFound

  type OrderProduct {
    product: Product
    variant: String
    quantity: Int
  }

  type Order {
    id: ID!
    price: Int
    products: [OrderProduct]
    intent: String
    status: String
    createdAt: String
    updatedAt: String
  }

  type OrdersResult {
    orders: [Order]
    total: Int
  }

  input OrderInput {
    status: String
  }

  type Query {
    signIn(email: String!, password: String!): Token!
    getCategory(id: ID!): Category
    getCategories: [Category]
    getProduct(id: ID!): Product
    getProducts(input: ProductsInput): [Product]
    getProductsByIds(ids: [ID!]!): [Product]
    getProductsByCategories(
      categories: [String!]!
      skip: Int!
      limit: Int!
    ): [Product]
    getOrder(id: ID!): Order
    getOrders(status: String!, skip: Int!, limit: Int!): OrdersResult
    checkout(products: [CheckoutProductInput!]!, email: String!): CheckoutResult
  }

  type Mutation {
    addCategory(name: String): Category
    updateCategory(id: ID!, name: String): Category
    deleteCategory(id: ID!): Category
    addProduct(input: ProductInput): Product
    updateProduct(id: ID!, input: ProductUpdateInput): Product
    deleteProduct(id: ID!): Product
    updateOrder(id: ID!, input: OrderInput!): Order
  }
`
