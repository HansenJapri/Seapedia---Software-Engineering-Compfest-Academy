/** Controller katalog publik (boleh diakses tamu, read-only). */
const productService = require('./product.service');
const ApiError = require('../../utils/ApiError');

async function list(req, res, next) {
  try {
    const products = await productService.listProducts();
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
}

async function detail(req, res, next) {
  try {
    const product = await productService.getProductById(req.params.id);
    if (!product) throw ApiError.notFound('Produk tidak ditemukan.');
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, detail };
