import express from 'express';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { Exercise } from '../models/index.js';
import { Op } from 'sequelize';

const router = express.Router();

// Функция для извлечения ID видео из ссылки Rutube
const extractRutubeVideoId = (url) => {
  if (!url) return null;
  
  // Паттерны для ссылок Rutube
  const patterns = [
    /rutube\.ru\/video\/([a-f0-9]+)/i,
    /rutube\.ru\/play\/embed\/([a-f0-9]+)/i,
    /rutube\.ru\/video\/embed\/([a-f0-9]+)/i
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  
  return null;
};

// Функция для построения URL для встраивания с временными метками
const buildRutubeEmbedUrl = (videoId, startTime, endTime) => {
  let url = `https://rutube.ru/play/embed/${videoId}`;
  const params = [];
  
  if (startTime) {
    params.push(`t=${startTime}`);
  }
  
  if (endTime) {
    params.push(`end=${endTime}`);
  }
  
  if (params.length > 0) {
    url += '?' + params.join('&');
  }
  
  return url;
};

router.get('/', async (req, res) => {
  try {
    const { muscleGroup, difficulty, category, equipment } = req.query;
    const where = {};

    if (muscleGroup) where.muscleGroup = muscleGroup;
    if (difficulty) where.difficulty = difficulty;
    if (category) where.category = category;
    if (equipment) where.equipment = equipment;

    const exercises = await Exercise.findAll({ where });
    
    // Добавляем embedUrl к каждому упражнению
    const exercisesWithEmbed = exercises.map(exercise => {
      const exerciseData = exercise.toJSON();
      if (exercise.rutubeVideoId) {
        exerciseData.embedUrl = buildRutubeEmbedUrl(
          exercise.rutubeVideoId,
          exercise.rutubeStartTime,
          exercise.rutubeEndTime
        );
      }
      return exerciseData;
    });
    
    res.json(exercisesWithEmbed);
  } catch (error) {
    console.error('Error fetching exercises:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const exercise = await Exercise.findByPk(req.params.id);
    if (!exercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }
    
    const exerciseData = exercise.toJSON();
    if (exercise.rutubeVideoId) {
      exerciseData.embedUrl = buildRutubeEmbedUrl(
        exercise.rutubeVideoId,
        exercise.rutubeStartTime,
        exercise.rutubeEndTime
      );
    }
    
    res.json(exerciseData);
  } catch (error) {
    console.error('Error fetching exercise:', error);
    res.status(500).json({ message: error.message });
  }
});

router.post('/', authenticate, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const { rutubeFullUrl, rutubeStartTime, rutubeEndTime, ...otherData } = req.body;
    
    // Извлекаем ID видео из ссылки
    const videoId = extractRutubeVideoId(rutubeFullUrl);
    
    const exerciseData = {
      ...otherData,
      rutubeFullUrl,
      rutubeStartTime: rutubeStartTime || 0,
      rutubeEndTime: rutubeEndTime || null,
      rutubeVideoId: videoId,
      createdBy: req.user.id
    };
    
    const exercise = await Exercise.create(exerciseData);
    
    const result = exercise.toJSON();
    if (result.rutubeVideoId) {
      result.embedUrl = buildRutubeEmbedUrl(
        result.rutubeVideoId,
        result.rutubeStartTime,
        result.rutubeEndTime
      );
    }
    
    res.status(201).json(result);
  } catch (error) {
    console.error('Error creating exercise:', error);
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', authenticate, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const exercise = await Exercise.findByPk(req.params.id);
    
    if (!exercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }

    if (req.user.role !== 'admin' && exercise.createdBy !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { rutubeFullUrl, rutubeStartTime, rutubeEndTime, ...otherData } = req.body;
    
    const updateData = { ...otherData };
    
    if (rutubeFullUrl) {
      updateData.rutubeFullUrl = rutubeFullUrl;
      updateData.rutubeVideoId = extractRutubeVideoId(rutubeFullUrl);
    }
    
    if (rutubeStartTime !== undefined) {
      updateData.rutubeStartTime = rutubeStartTime;
    }
    
    if (rutubeEndTime !== undefined) {
      updateData.rutubeEndTime = rutubeEndTime;
    }

    await exercise.update(updateData);
    
    const updatedExercise = await Exercise.findByPk(req.params.id);
    const result = updatedExercise.toJSON();
    
    if (result.rutubeVideoId) {
      result.embedUrl = buildRutubeEmbedUrl(
        result.rutubeVideoId,
        result.rutubeStartTime,
        result.rutubeEndTime
      );
    }
    
    res.json(result);
  } catch (error) {
    console.error('Error updating exercise:', error);
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', authenticate, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const exercise = await Exercise.findByPk(req.params.id);
    
    if (!exercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }

    if (req.user.role !== 'admin' && exercise.createdBy !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await exercise.destroy();
    res.json({ message: 'Exercise deleted' });
  } catch (error) {
    console.error('Error deleting exercise:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;