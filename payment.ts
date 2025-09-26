import express from 'express';
import { body } from 'express-validator';
import { createPaymentIntent } from '../controllers/paymentController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = express.Router();

// @route   POST /api/payment/create-payment-intent
// @desc    Create a payment intent for Stripe
// @access  Private
router.post(
  '/create-payment-intent',
  authenticate,
  validate([
    body('amount')
      .isFloat({ min: 0.01 })
      .withMessage('Amount must be greater than 0'),
  ]),
  createPaymentIntent
);

export { router as paymentRoutes };
