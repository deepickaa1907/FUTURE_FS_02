const express = require('express');
const mongoose = require('mongoose');
const createLeadModel = require('../../../database/mongodb/schemas/Lead');
const requireAuth = require('../middleware/authMiddleware');

const router = express.Router();
const Lead = createLeadModel(mongoose);

// Public: visitor submits a new lead from Contact Form
router.post('/', async (req, res, next) => {
  try {
    const { name, email, source, message } = req.body;
    const validSource = ['Website', 'Referral', 'Social', 'Other'].includes(source)
      ? source
      : 'Other';

    const lead = await Lead.create({
      name,
      email,
      source: validSource,
      message,
      notes: message ? [{ content: `Initial inquiry: ${message}` }] : [],
    });
    res.status(201).json(lead);
  } catch (err) {
    next(err);
  }
});

// Admin: list all leads (with optional search & status filter)
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const query = {};
    if (status && status !== 'all') query.status = status;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { email: regex }, { source: regex }];
    }
    const leads = await Lead.find(query).sort({ createdAt: -1 });
    res.json(leads);
  } catch (err) {
    next(err);
  }
});

// Admin: update lead status
router.patch('/:id/status', requireAuth, async (req, res, next) => {
  try {
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json(lead);
  } catch (err) {
    next(err);
  }
});

// Admin: add a follow-up note to a lead
router.post('/:id/notes', requireAuth, async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });

    lead.notes.unshift({ content: req.body.content });
    await lead.save();
    res.status(201).json(lead);
  } catch (err) {
    next(err);
  }
});

module.exports = router;