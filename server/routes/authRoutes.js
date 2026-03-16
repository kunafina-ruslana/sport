import express from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { 
  User, 
  WorkoutProgress, 
  BodyMeasurement, 
  FavoriteWorkout, 
  Workout,
  Exercise
} from '../models/index.js';
import { Op } from 'sequelize';

const router = express.Router();

// Функции валидации
const validateName = (name) => {
  if (!name || name.trim().length < 2) {
    return 'Имя должно содержать минимум 2 символа';
  }
  if (name.length > 50) {
    return 'Имя не должно превышать 50 символов';
  }
  if (!/^[A-Za-zА-Яа-я\s-]+$/.test(name)) {
    return 'Имя может содержать только буквы, пробелы и дефисы';
  }
  return null;
};

const validateWeight = (weight) => {
  if (weight === null || weight === undefined || weight === '') return null;
  
  const numWeight = Number(weight);
  if (isNaN(numWeight)) {
    return 'Вес должен быть числом';
  }
  if (numWeight < 20 || numWeight > 300) {
    return 'Вес должен быть от 20 до 300 кг';
  }
  if (numWeight % 1 !== 0 && numWeight.toString().split('.')[1]?.length > 1) {
    return 'Вес может содержать не более одного знака после запятой';
  }
  return null;
};

const validateHeight = (height) => {
  if (height === null || height === undefined || height === '') return null;
  
  const numHeight = Number(height);
  if (isNaN(numHeight)) {
    return 'Рост должен быть числом';
  }
  if (numHeight < 100 || numHeight > 250) {
    return 'Рост должен быть от 100 до 250 см';
  }
  return null;
};

const validateBodyMeasurement = (value, fieldName, min, max) => {
  if (value === null || value === undefined || value === '') return null;
  
  const numValue = Number(value);
  if (isNaN(numValue)) {
    return `${fieldName} должен быть числом`;
  }
  if (numValue < min || numValue > max) {
    return `${fieldName} должен быть от ${min} до ${max} см`;
  }
  return null;
};

const validateGoal = (goal) => {
  if (!goal || goal.trim() === '') return null;
  if (goal.length > 500) {
    return 'Цель не должна превышать 500 символов';
  }
  return null;
};

router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    res.json(user);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ message: error.message });
  }
});

router.put('/profile', authenticate, async (req, res) => {
  try {
    const { firstName, lastName, weight, height, chest, waist, hips, goal } = req.body;
    
    // Валидация
    const errors = {};
    
    // Валидация имени
    const firstNameError = validateName(firstName);
    if (firstNameError) errors.firstName = firstNameError;
    
    // Валидация фамилии
    const lastNameError = validateName(lastName);
    if (lastNameError) errors.lastName = lastNameError;
    
    // Валидация веса
    const weightError = validateWeight(weight);
    if (weightError) errors.weight = weightError;
    
    // Валидация роста
    const heightError = validateHeight(height);
    if (heightError) errors.height = heightError;
    
    // Валидация груди
    const chestError = validateBodyMeasurement(chest, 'Обхват груди', 50, 200);
    if (chestError) errors.chest = chestError;
    
    // Валидация талии
    const waistError = validateBodyMeasurement(waist, 'Обхват талии', 40, 200);
    if (waistError) errors.waist = waistError;
    
    // Валидация бедер
    const hipsError = validateBodyMeasurement(hips, 'Обхват бедер', 50, 200);
    if (hipsError) errors.hips = hipsError;
    
    // Валидация цели
    const goalError = validateGoal(goal);
    if (goalError) errors.goal = goalError;
    
    // Если есть ошибки, возвращаем их
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ 
        message: 'Ошибка валидации', 
        errors 
      });
    }
    
    // Подготовка данных для обновления
    const updateData = {
      firstName: firstName?.trim(),
      lastName: lastName?.trim(),
      goal: goal?.trim() || null
    };
    
    // Добавляем числовые поля только если они переданы и не пустые
    if (weight !== undefined && weight !== null && weight !== '') {
      updateData.weight = parseFloat(weight);
    }
    
    if (height !== undefined && height !== null && height !== '') {
      updateData.height = parseFloat(height);
    }
    
    if (chest !== undefined && chest !== null && chest !== '') {
      updateData.chest = parseFloat(chest);
    }
    
    if (waist !== undefined && waist !== null && waist !== '') {
      updateData.waist = parseFloat(waist);
    }
    
    if (hips !== undefined && hips !== null && hips !== '') {
      updateData.hips = parseFloat(hips);
    }
    
    await User.update(updateData, {
      where: { id: req.user.id }
    });

    const updatedUser = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    res.json({ 
      message: 'Профиль успешно обновлен',
      user: updatedUser 
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ message: error.message });
  }
});

// Остальные маршруты остаются без изменений...
router.get('/progress', authenticate, async (req, res) => {
  try {
    const workouts = await WorkoutProgress.findAll({
      where: { userId: req.user.id },
      include: [{ model: Workout }]
    });

    const totalWorkouts = workouts.length;
    const totalCalories = workouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);
    const totalMinutes = workouts.reduce((sum, w) => sum + (w.duration || 0), 0);

    const user = await User.findByPk(req.user.id);
    let bmi = null;
    if (user.weight && user.height) {
      bmi = user.weight / Math.pow(user.height / 100, 2);
    }

    res.json({
      totalWorkouts,
      totalCalories,
      totalMinutes,
      bmi: bmi ? bmi.toFixed(1) : null,
      workouts
    });
  } catch (error) {
    console.error('Error fetching progress:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/measurements', authenticate, async (req, res) => {
  try {
    const measurements = await BodyMeasurement.findAll({
      where: { userId: req.user.id },
      order: [['date', 'DESC']]
    });
    res.json(measurements);
  } catch (error) {
    console.error('Error fetching measurements:', error);
    res.status(500).json({ message: error.message });
  }
});

router.post('/measurements', authenticate, async (req, res) => {
  try {
    const measurement = await BodyMeasurement.create({
      userId: req.user.id,
      date: new Date(),
      ...req.body
    });
    res.status(201).json(measurement);
  } catch (error) {
    console.error('Error creating measurement:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/favorites', authenticate, async (req, res) => {
  try {
    const favorites = await FavoriteWorkout.findAll({
      where: { userId: req.user.id },
      include: [{
        model: Workout,
        include: [{
          model: Exercise,
          as: 'exercises',
          through: { attributes: ['sets', 'reps', 'restTime', 'order'] }
        }]
      }]
    });
    
    const workouts = favorites.map(f => f.Workout).filter(w => w !== null);
    res.json(workouts);
  } catch (error) {
    console.error('Error fetching favorites:', error);
    res.status(500).json({ message: error.message });
  }
});

router.post('/favorites/:workoutId', authenticate, async (req, res) => {
  try {
    const workoutId = parseInt(req.params.workoutId);
    
    const workout = await Workout.findByPk(workoutId);
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }
    
    const existing = await FavoriteWorkout.findOne({
      where: {
        userId: req.user.id,
        workoutId: workoutId
      }
    });
    
    if (existing) {
      return res.status(400).json({ message: 'Already in favorites' });
    }
    
    await FavoriteWorkout.create({
      userId: req.user.id,
      workoutId: workoutId
    });
    
    res.status(201).json({ message: 'Added to favorites' });
  } catch (error) {
    console.error('Error adding to favorites:', error);
    res.status(500).json({ message: error.message });
  }
});

router.delete('/favorites/:workoutId', authenticate, async (req, res) => {
  try {
    const workoutId = parseInt(req.params.workoutId);
    
    const deleted = await FavoriteWorkout.destroy({
      where: {
        userId: req.user.id,
        workoutId: workoutId
      }
    });
    
    if (deleted === 0) {
      return res.status(404).json({ message: 'Favorite not found' });
    }
    
    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    console.error('Error removing from favorites:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;