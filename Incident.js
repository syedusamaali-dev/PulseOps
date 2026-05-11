import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  severity: { type: String, enum: ['Low', 'Med', 'Critical'], required: true },
  status: { type: String, enum: ['Active', 'Resolved'], default: 'Active' },
  system: { type: String, enum: ['API', 'Auth', 'DB', 'Frontend'], required: true },
  timestamp: { type: Date, default: Date.now },
  analysis: { type: String, default: '' },
  remediation: { type: String, default: '' }
});

export default mongoose.model('Incident', incidentSchema);
