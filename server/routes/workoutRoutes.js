import express from 'express';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { Workout, Exercise, WorkoutExercise, WorkoutProgress } from '../models/index.js';
import { Op } from 'sequelize';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { level, category, search } = req.query;
    const where = {};

    if (level) where.level = level;
    if (category) where.category = category;
    if (search) {
      where.name = { [Op.iLike]: `%${search}%` };
    }

    const workouts = await Workout.findAll({
      where,
      include: [
        { 
          model: Exercise, 
          as: 'exercises',
          through: { 
            attributes: ['sets', 'reps', 'restTime', 'order'] 
          } 
        }
      ]
    });
    res.json(workouts);
  } catch (error) {
    console.error('Error fetching workouts:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const workout = await Workout.findByPk(req.params.id, {
      include: [{ model: Exercise, through: { attributes: ['sets', 'reps', 'restTime', 'order'] } }]
    });
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }
    res.json(workout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', authenticate, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const { exercises, ...workoutData } = req.body;
    
    const workout = await Workout.create({
      ...workoutData,
      createdBy: req.user.id
    });

    if (exercises && exercises.length) {
      const workoutExercises = exercises.map((ex, index) => ({
        workoutId: workout.id,
        exerciseId: ex.exerciseId,
        sets: ex.sets,
        reps: ex.reps,
        restTime: ex.restTime || 30,
        order: index
      }));
      await WorkoutExercise.bulkCreate(workoutExercises);
    }

    const fullWorkout = await Workout.findByPk(workout.id, {
      include: [{ model: Exercise, through: { attributes: ['sets', 'reps', 'restTime', 'order'] } }]
    });

    res.status(201).json(fullWorkout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', authenticate, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const workout = await Workout.findByPk(req.params.id);
    
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    if (req.user.role !== 'admin' && workout.createdBy !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { exercises, ...workoutData } = req.body;
    await workout.update(workoutData);

    if (exercises) {
      await WorkoutExercise.destroy({ where: { workoutId: workout.id } });
      
      const workoutExercises = exercises.map((ex, index) => ({
        workoutId: workout.id,
        exerciseId: ex.exerciseId,
        sets: ex.sets,
        reps: ex.reps,
        restTime: ex.restTime || 30,
        order: index
      }));
      await WorkoutExercise.bulkCreate(workoutExercises);
    }

    const updatedWorkout = await Workout.findByPk(workout.id, {
      include: [{ model: Exercise, through: { attributes: ['sets', 'reps', 'restTime', 'order'] } }]
    });

    res.json(updatedWorkout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', authenticate, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const workout = await Workout.findByPk(req.params.id);
    
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    if (req.user.role !== 'admin' && workout.createdBy !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await WorkoutExercise.destroy({ where: { workoutId: workout.id } });
    await workout.destroy();
    res.json({ message: 'Workout deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/start', authenticate, async (req, res) => {
  try {
    const progress = await WorkoutProgress.create({
      userId: req.user.id,
      workoutId: req.params.id,
      date: new Date()
    });
    res.status(201).json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/complete', authenticate, async (req, res) => {
  try {
    const { duration, caloriesBurned } = req.body;
    
    const progress = await WorkoutProgress.findOne({
      where: {
        userId: req.user.id,
        workoutId: req.params.id,
        date: {
          [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
        }
      }
    });

    if (progress) {
      await progress.update({ duration, caloriesBurned, completed: true });
      res.json(progress);
    } else {
      const newProgress = await WorkoutProgress.create({
        userId: req.user.id,
        workoutId: req.params.id,
        duration,
        caloriesBurned,
        completed: true
      });
      res.json(newProgress);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;