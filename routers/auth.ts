import express, { type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import UserModel from '../models/User';

const router = express.Router();

// Аутентификация пользователя
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, password } = req.body ?? {};

    if (
      typeof name !== 'string' || !name.trim() ||
      typeof password !== 'string' || !password
    ) {
      res.status(400).json({
        message: 'Необходимо указать имя пользователя и пароль',
      });
      return;
    }

    const user = await UserModel.findOne({
      name: name.trim(),
    }).select('+passwordHash');

    if (!user) {
      res.status(401).json({
        message: 'Неверное имя пользователя или пароль',
      });
      return;
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      res.status(401).json({
        message: 'Неверное имя пользователя или пароль',
      });
      return;
    }

    const jwtSecret = process.env.JWT_SECRET || 'fallback_secret';
    const token = jwt.sign(
      { userId: user._id, name: user.name },
      jwtSecret,
      { expiresIn: '1h' }
    );

    res.json({
      message: 'Аутентификация успешна',
      token: token,
      user: {
        _id: user._id,
        name: user.name,
      },
    });
  } catch (error) {
    console.error('Ошибка аутентификации:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

export default router;
