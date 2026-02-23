import { Router } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { authMiddleware } from '../middleware/auth.js';
import { pool } from '../db/init.js';

export const patientRoutes = Router();

patientRoutes.use(authMiddleware);

patientRoutes.get('/', [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
], async (req, res, next) => {
  try {
    const page = req.query.page || 1;
    const limit = req.query.limit || 10;
    const offset = (page - 1) * limit;

    const countResult = await pool.query(
      'SELECT COUNT(*) FROM patients WHERE user_id = $1',
      [req.user.id]
    );
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await pool.query(
      `SELECT id, name, email, phone, dob, medical_notes, created_at, updated_at
       FROM patients WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset]
    );

    res.json({
      patients: result.rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

patientRoutes.get('/:id', param('id').isInt(), async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const result = await pool.query(
      'SELECT id, name, email, phone, dob, medical_notes, created_at, updated_at FROM patients WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Patient not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

patientRoutes.post('/', [
  body('name').trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('phone').optional().trim(),
  body('dob').optional().isISO8601().toDate(),
  body('medical_notes').optional().trim(),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, phone, dob, medical_notes } = req.body;
    const result = await pool.query(
      `INSERT INTO patients (user_id, name, email, phone, dob, medical_notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, email, phone, dob, medical_notes, created_at, updated_at`,
      [req.user.id, name, email, phone || null, dob || null, medical_notes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

patientRoutes.put('/:id', [
  param('id').isInt(),
  body('name').optional().trim().notEmpty(),
  body('email').optional().isEmail().normalizeEmail(),
  body('phone').optional().trim(),
  body('dob').optional().isISO8601().toDate(),
  body('medical_notes').optional().trim(),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, phone, dob, medical_notes } = req.body;
    const updates = [];
    const values = [];
    let i = 1;

    if (name !== undefined) { updates.push(`name = $${i++}`); values.push(name); }
    if (email !== undefined) { updates.push(`email = $${i++}`); values.push(email); }
    if (phone !== undefined) { updates.push(`phone = $${i++}`); values.push(phone); }
    if (dob !== undefined) { updates.push(`dob = $${i++}`); values.push(dob); }
    if (medical_notes !== undefined) { updates.push(`medical_notes = $${i++}`); values.push(medical_notes); }

    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(req.params.id, req.user.id);
    const idParam = i;
    const userIdParam = i + 1;

    const result = await pool.query(
      `UPDATE patients SET ${updates.join(', ')}
       WHERE id = $${idParam} AND user_id = $${userIdParam}
       RETURNING id, name, email, phone, dob, medical_notes, created_at, updated_at`,
      values
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Patient not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

patientRoutes.delete('/:id', param('id').isInt(), async (req, res, next) => {
  try {
    const result = await pool.query(
      'DELETE FROM patients WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Patient not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});
