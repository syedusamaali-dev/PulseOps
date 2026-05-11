import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Incident from './Incident.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pulseops')
  .then(async () => {
    console.log('Connected to MongoDB');
    // Seed database if empty
    const count = await Incident.countDocuments();
    if (count === 0) {
      console.log('Seeding sample incidents...');
      await Incident.insertMany([
        { title: 'High latency in API Gateway', severity: 'Critical', system: 'API', status: 'Active', timestamp: new Date(Date.now() - 1000 * 60 * 30), analysis: 'The API Gateway is currently experiencing high load due to a sudden spike in incoming requests from a new deployment.', remediation: 'Scale up the API Gateway instances and investigate the source of the traffic spike.' },
        { title: 'Database connection timeouts', severity: 'Critical', system: 'DB', status: 'Resolved', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), analysis: 'Connection pool exhausted due to unclosed connections in the user service.', remediation: 'Update the user service to properly close database connections after use.' },
        { title: 'Authentication failures in EU region', severity: 'Med', system: 'Auth', status: 'Active', timestamp: new Date(Date.now() - 1000 * 60 * 15) },
        { title: 'Frontend dashboard CSS failing to load on Safari', severity: 'Low', system: 'Frontend', status: 'Active', timestamp: new Date(Date.now() - 1000 * 60 * 5) }
      ]);
      console.log('Sample incidents seeded successfully.');
    }
  })
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.get('/api/incidents', async (req, res) => {
  try {
    const incidents = await Incident.find().sort({ timestamp: -1 });
    res.json(incidents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/incidents', async (req, res) => {
  try {
    const newIncident = new Incident(req.body);
    await newIncident.save();
    res.status(201).json(newIncident);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.patch('/api/incidents/:id', async (req, res) => {
  try {
    const incident = await Incident.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(incident);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/incidents/:id/analyze', async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ error: 'Incident not found' });

    const prompt = `Analyze this incident: Title: "${incident.title}", System: ${incident.system}, Severity: ${incident.severity}. Provide a 2-sentence root-cause analysis and an immediate remediation step. Format as JSON: {"analysis": "...", "remediation": "..."}`;
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY not configured in .env' });

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message);

    const aiText = data.candidates[0].content.parts[0].text;
    const { analysis, remediation } = JSON.parse(aiText);

    incident.analysis = analysis;
    incident.remediation = remediation;
    await incident.save();

    res.json(incident);
  } catch (error) {
    console.error('AI Analysis Error:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
