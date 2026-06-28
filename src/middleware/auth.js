const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Middleware: verifica que el request lleve un Bearer token JWT válido.
 * Agrega req.user con los datos del payload si es válido.
 */
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Acceso denegado: token no proporcionado',
            data: null
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Token inválido o expirado',
            data: null
        });
    }
};

/**
 * Middleware factory: verifica que req.user.role esté entre los roles permitidos.
 * Debe usarse DESPUÉS de verifyToken.
 * @param {string[]} roles - Array de roles permitidos, ej: ['ADMIN']
 */
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado: permisos insuficientes',
                data: null
            });
        }
        next();
    };
};

module.exports = { verifyToken, requireRole };
