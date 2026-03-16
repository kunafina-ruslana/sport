import express from 'express';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { Review } from '../models/index.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { isApproved: true },
      order: [['createdAt', 'DESC']]
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { fullName, email, comment } = req.body;
    
    const review = await Review.create({
      fullName,
      email,
      comment
    });
    
    res.status(201).json({ message: 'Review submitted for approval' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/pending', authenticate, authorize('admin'), async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { isApproved: false }
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/approve', authenticate, authorize('admin'), async (req, res) => {
  try {
    const review = await Review.findByPk(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    await review.update({ isApproved: true });
    res.json({ message: 'Review approved' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const review = await Review.findByPk(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    await review.destroy();
    res.json({ message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;