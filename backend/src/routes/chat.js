import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import { authMiddleware } from '../middleware/auth.js';
import { pool } from '../db/init.js';
import { generateAIResponse } from '../services/aiService.js';

export const chatRoutes = Router();

chatRoutes.use(authMiddleware);

chatRoutes.get('/:patientId', param('patientId').isInt(), async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { patientId } = req.params;

    const patientCheck = await pool.query(
      'SELECT id FROM patients WHERE id = $1 AND user_id = $2',
      [patientId, req.user.id]
    );
    if (patientCheck.rows.length === 0) return res.status(404).json({ error: 'Patient not found' });

    const result = await pool.query(
      'SELECT id, role, content, created_at FROM chat_messages WHERE patient_id = $1 ORDER BY created_at ASC',
      [patientId]
    );
    res.json({ messages: result.rows });
  } catch (err) {
    next(err);
  }
});

chatRoutes.post('/', [
  body('patientId').isInt(),
  body('message').trim().notEmpty(),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { patientId, message } = req.body;

    const patientCheck = await pool.query(
      'SELECT id, name, medical_notes FROM patients WHERE id = $1 AND user_id = $2',
      [patientId, req.user.id]
    );
    if (patientCheck.rows.length === 0) return res.status(404).json({ error: 'Patient not found' });

    const patient = patientCheck.rows[0];

    await pool.query(
      'INSERT INTO chat_messages (patient_id, role, content) VALUES ($1, $2, $3)',
      [patientId, 'user', message]
    );

    const aiReply = await generateAIResponse(message, {
      patientName: patient.name,
      medicalNotes: patient.medical_notes,
    });

    const aiResult = await pool.query(
      'INSERT INTO chat_messages (patient_id, role, content) VALUES ($1, $2, $3) RETURNING id, role, content, created_at',
      [patientId, 'assistant', aiReply]
    );

    res.json({ message: aiResult.rows[0] });
  } catch (err) {
    next(err);
  }
});
