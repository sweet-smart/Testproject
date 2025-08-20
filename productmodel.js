const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: {type: String, required: true},
  price: {type: String, require: true},
  image: {type: String, default: ""},
  quantity:{ type: String, default: 0 },
  instock: {type: Boolean, default: false}
})

const Product = new mongoose.model("Product", productSchema)

module.exports = Product
