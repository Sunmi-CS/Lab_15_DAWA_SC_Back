const Product = require('../models/Product');
const Category = require('../models/Category');

/**
 * GET /api/products
 * Obtiene todos los productos. Soporta filtro: ?categoryId=<id>
 */
exports.getAllProducts = async (req, res) => {
    try {
        const where = {};
        if (req.query.categoryId) {
            where.CategoryId = req.query.categoryId;
        }

        const products = await Product.findAll({
            where,
            include: [{ model: Category, as: 'Category', attributes: ['id', 'nombre'] }],
            order: [['createdAt', 'DESC']]
        });

        res.json({
            success: true,
            message: 'Productos obtenidos correctamente',
            data: products
        });
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener productos',
            data: null
        });
    }
};

/**
 * GET /api/products/:id
 */
exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id, {
            include: [{ model: Category, as: 'Category', attributes: ['id', 'nombre'] }]
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado',
                data: null
            });
        }

        res.json({
            success: true,
            message: 'Producto obtenido correctamente',
            data: product
        });
    } catch (error) {
        console.error('Error al obtener producto:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener producto',
            data: null
        });
    }
};

/**
 * POST /api/products — Solo ADMIN
 */
exports.createProduct = async (req, res) => {
    try {
        const { nombre, precio, descripcion, categoryId, imageUrl } = req.body;

        if (!nombre || !precio) {
            return res.status(400).json({
                success: false,
                message: 'Nombre y precio son requeridos',
                data: null
            });
        }

        if (precio <= 0) {
            return res.status(400).json({
                success: false,
                message: 'El precio debe ser mayor a 0',
                data: null
            });
        }

        const product = await Product.create({
            nombre,
            precio,
            descripcion,
            CategoryId: categoryId || null,
            imageUrl: imageUrl || null
        });

        const productWithCategory = await Product.findByPk(product.id, {
            include: [{ model: Category, as: 'Category', attributes: ['id', 'nombre'] }]
        });

        res.status(201).json({
            success: true,
            message: 'Producto creado correctamente',
            data: productWithCategory
        });
    } catch (error) {
        console.error('Error al crear producto:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear producto',
            data: null
        });
    }
};

/**
 * PUT /api/products/:id — Solo ADMIN
 */
exports.updateProduct = async (req, res) => {
    try {
        const { nombre, precio, descripcion, categoryId, imageUrl } = req.body;
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado',
                data: null
            });
        }

        if (precio !== undefined && precio <= 0) {
            return res.status(400).json({
                success: false,
                message: 'El precio debe ser mayor a 0',
                data: null
            });
        }

        await product.update({
            nombre,
            precio,
            descripcion,
            CategoryId: categoryId !== undefined ? categoryId : product.CategoryId,
            imageUrl: imageUrl !== undefined ? imageUrl : product.imageUrl
        });

        const updatedProduct = await Product.findByPk(product.id, {
            include: [{ model: Category, as: 'Category', attributes: ['id', 'nombre'] }]
        });

        res.json({
            success: true,
            message: 'Producto actualizado correctamente',
            data: updatedProduct
        });
    } catch (error) {
        console.error('Error al actualizar producto:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar producto',
            data: null
        });
    }
};

/**
 * DELETE /api/products/:id — Solo ADMIN
 */
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado',
                data: null
            });
        }

        await product.destroy();

        res.json({
            success: true,
            message: 'Producto eliminado correctamente',
            data: null
        });
    } catch (error) {
        console.error('Error al eliminar producto:', error);
        res.status(500).json({
            success: false,
            message: 'Error al eliminar producto',
            data: null
        });
    }
};