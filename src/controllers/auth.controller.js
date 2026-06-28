const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
require('dotenv').config();

/**
 * POST /api/auth/register
 * Registra un nuevo usuario y retorna un JWT.
 */
exports.register = async (req, res) => {
    try {
        const { nombre, email, password, role } = req.body;

        if (!nombre || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Nombre, email y password son requeridos',
                data: null
            });
        }

        // Verificar si el email ya existe
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'El email ya está registrado',
                data: null
            });
        }

        // Hash de la contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // Solo se permite role = ADMIN si se envía explícitamente (para demo)
        // En producción, esto debería estar restringido
        const userRole = role === 'ADMIN' ? 'ADMIN' : 'CUSTOMER';

        const user = await User.create({
            nombre,
            email,
            password: hashedPassword,
            role: userRole
        });

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, nombre: user.nombre },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            success: true,
            message: 'Usuario registrado correctamente',
            data: {
                token,
                user: {
                    id: user.id,
                    nombre: user.nombre,
                    email: user.email,
                    role: user.role
                }
            }
        });
    } catch (error) {
        console.error('Error al registrar usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al registrar usuario',
            data: null
        });
    }
};

/**
 * POST /api/auth/login
 * Autentica al usuario y retorna un JWT.
 */
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email y password son requeridos',
                data: null
            });
        }

        // Buscar usuario
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas',
                data: null
            });
        }

        // Verificar contraseña
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas',
                data: null
            });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, nombre: user.nombre },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            message: 'Login exitoso',
            data: {
                token,
                user: {
                    id: user.id,
                    nombre: user.nombre,
                    email: user.email,
                    role: user.role
                }
            }
        });
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        res.status(500).json({
            success: false,
            message: 'Error al iniciar sesión',
            data: null
        });
    }
};
