const mongoose = require('mongoose');

const baseFields = {
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    index: true,
    required: function requiredCompany() {
      return this.constructor.modelName !== 'Company';
    }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  deletedAt: {
    type: Date,
    default: null,
    index: true
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  externalId: {
    type: String,
    trim: true,
    index: true
  }
};

function basePlugin(schema) {
  schema.add(baseFields);
  schema.set('timestamps', true);
  schema.set('toJSON', { virtuals: true });
  schema.set('toObject', { virtuals: true });

  const ensureIndex = (fields, options) => {
    const key = JSON.stringify(fields);
    const exists = schema.indexes().some(([existing]) => JSON.stringify(existing) === key);
    if (!exists) schema.index(fields, options);
  };

  ensureIndex({ companyId: 1 });
  ensureIndex({ createdAt: -1 });
  ensureIndex({ status: 1 });
  ensureIndex({ email: 1 });
  ensureIndex({ phone: 1 });
  ensureIndex({ clientId: 1 });
  ensureIndex({ leadId: 1 });
  ensureIndex({ opportunityId: 1 });
  ensureIndex({ assignedTo: 1 });
  ensureIndex({ dueDate: 1 });
  ensureIndex({ externalId: 1 });
  ensureIndex({ companyId: 1, status: 1 });
  ensureIndex({ companyId: 1, createdAt: -1 });

  schema.pre(/^find/, function filterSoftDeleted(next) {
    if (!this.getOptions().withDeleted) {
      this.where({ deletedAt: null });
    }
    next();
  });

  schema.pre('aggregate', function filterAggregateSoftDeleted(next) {
    const options = this.options || {};
    if (!options.withDeleted) {
      this.pipeline().unshift({ $match: { deletedAt: null } });
    }
    next();
  });

  schema.statics.softDeleteById = function softDeleteById(id, userId) {
    return this.findByIdAndUpdate(
      id,
      { deletedAt: new Date(), isActive: false, updatedBy: userId },
      { new: true, withDeleted: true }
    );
  };

  schema.statics.restoreById = function restoreById(id, userId) {
    return this.findByIdAndUpdate(
      id,
      { deletedAt: null, isActive: true, updatedBy: userId },
      { new: true, withDeleted: true }
    );
  };
}

module.exports = basePlugin;
