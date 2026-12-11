const mongoose = require('mongoose');

// The schemas live in /database/mongodb (per the architecture doc). They're factories
// that take mongoose as a parameter, so they use the backend's own copy (and connection).
// Requiring 'mongoose' from inside /database wouldn't find backend/node_modules.
const createLeadModel = require('../../../database/mongodb/schemas/Lead');
const createAdminModel = require('../../../database/mongodb/schemas/Admin');

module.exports = {
  Lead: createLeadModel(mongoose),
  Admin: createAdminModel(mongoose),
  LEAD_SOURCES: createLeadModel.LEAD_SOURCES,
  LEAD_STATUSES: createLeadModel.LEAD_STATUSES,
};