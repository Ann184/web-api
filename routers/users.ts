import bcrypt from 'bcryptjs';
import express, { type Request, type Response } from 'express';
import mongoose from 'mongoose';

import UserModel from '../models/User';

const router = express.Router();

// Получение всех пользователей
router.get('/', async (_req: Request, res: Response) => {
  try {
    const users = await UserModel.find();
    res.json(users);
  } catch (error) {
    console.error('Ошибка получения пользователей:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получение одного пользователя по ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ message: 'Некорректный ID пользователя' });
      return;
    }

    const user = await UserModel.findById(id);

    if (!user) {
      res.status(404).json({ message: 'Пользователь не найден' });
      return;
    }

    res.json(user);
  } catch (error) {
    console.error('Ошибка получения пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});


// Создание пользователя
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

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await UserModel.create({
      name: name.trim(),
      passwordHash,
    });

    res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      createdAt: newUser.createdAt,
      updatedAt: newUser.updatedAt,
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      res.status(409).json({
        message: 'Пользователь с таким именем уже существует',
      });
      return;
    }

    console.error('Ошибка создания пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Обновление пользователя
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ message: 'Некорректный ID пользователя' });
      return;
    }

    const name = req.body?.name;

    if (typeof name !== 'string' || !name.trim()) {
      res.status(400).json({
        message: 'Поле name обязательно и должно быть непустой строкой',
      });
      return;
    }

    const user = await UserModel.findByIdAndUpdate(
      id,
      { name: name.trim() },
      { new: true, runValidators: true },
    );

    if (!user) {
      res.status(404).json({ message: 'Пользователь не найден' });
      return;
    }

    res.json(user);
  } catch (error) {
    console.error('Ошибка обновления пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Удаление пользователя
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ message: 'Некорректный ID пользователя' });
      return;
    }

    const user = await UserModel.findByIdAndDelete(id);

    if (!user) {
      res.status(404).json({ message: 'Пользователь не найден' });
      return;
    }

    res.json(user);
  } catch (error) {
    console.error('Ошибка удаления пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

export default router;
