import express from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { User, WorkoutProgress, BodyMeasurement, FavoriteWorkout, Workout, Exercise } from '../models/index.js';
import { Op } from 'sequelize';

const router = express.Router();

router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/profile', authenticate, async (req, res) => {
  try {
    const { firstName, lastName, weight, height, chest, waist, hips, goal } = req.body;
    
    await User.update({
      firstName,
      lastName,
      weight,
      height,
      chest,
      waist,
      hips,
      goal
    }, {
      where: { id: req.user.id }
    });

    const updatedUser = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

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
    res.status(500).json({ message: error.message });
  }
});

router.post('/measurements', authenticate, async (req, res) => {
  try {
    const measurement = await BodyMeasurement.create({
      userId: req.user.id,
      ...req.body
    });
    res.status(201).json(measurement);
  } catch (error) {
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
      return res.status(404).json({ message: 'Тренировка не найдена' });
    }
    
    const existing = await FavoriteWorkout.findOne({
      where: {
        userId: req.user.id,
        workoutId: workoutId
      }
    });
    
    if (existing) {
      return res.status(400).json({ message: 'Уже добавлен в избранное' });
    }
    
    await FavoriteWorkout.create({
      userId: req.user.id,
      workoutId: workoutId
    });
    
    res.status(201).json({ message: 'Добавлено в избранное' });
  } catch (error) {
    console.error('Ошибка при добавлении в избранное:', error);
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
