require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');
const { statements } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('../../frontend'));

// Helper function to get client IP
const getClientIP = (req) => {
  return req.headers['x-forwarded-for']?.split(',')[0] ||
         req.connection.remoteAddress ||
         req.socket.remoteAddress;
};

// Routes

// Create new locked link
app.post('/api/links', (req, res) => {
  try {
    const { originalUrl, challengeType, challengeData } = req.body;

    // Validation
    if (!originalUrl || !challengeType || !challengeData) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate URL
    try {
      new URL(originalUrl);
    } catch (e) {
      return res.status(400).json({ error: 'Invalid URL' });
    }

    // Generate unique ID
    const id = nanoid(8);
    const creatorIP = getClientIP(req);

    // Store challenge data as JSON
    const challengeDataJson = JSON.stringify(challengeData);

    statements.createLink.run(id, originalUrl, challengeType, challengeDataJson, creatorIP);

    res.json({
      id,
      shortUrl: `${req.protocol}://${req.get('host')}/l/${id}`,
      unlockUrl: `${req.protocol}://${req.get('host')}/unlock.html?id=${id}`
    });
  } catch (error) {
    console.error('Error creating link:', error);
    res.status(500).json({ error: 'Failed to create link' });
  }
});

// Get link info (for unlock page)
app.get('/api/links/:id', (req, res) => {
  try {
    const { id } = req.params;
    const link = statements.getLink.get(id);

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    // Increment views
    statements.incrementViews.run(id);

    // Return challenge info (without answer)
    res.json({
      id: link.id,
      challengeType: link.challenge_type,
      challengeData: JSON.parse(link.challenge_data),
      views: link.views + 1
    });
  } catch (error) {
    console.error('Error getting link:', error);
    res.status(500).json({ error: 'Failed to get link' });
  }
});

// Verify challenge answer and unlock
app.post('/api/links/:id/unlock', (req, res) => {
  try {
    const { id } = req.params;
    const { answer, timeSpent } = req.body;

    const link = statements.getLink.get(id);

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    const challengeData = JSON.parse(link.challenge_data);
    let isCorrect = false;

    // Check answer based on challenge type
    switch (link.challenge_type) {
      case 'question':
        isCorrect = answer.toLowerCase().trim() === challengeData.answer.toLowerCase().trim();
        break;
      case 'math':
        isCorrect = parseFloat(answer) === parseFloat(challengeData.answer);
        break;
      case 'choice':
        isCorrect = answer === challengeData.correctOption;
        break;
      case 'riddle':
        isCorrect = answer.toLowerCase().trim() === challengeData.answer.toLowerCase().trim();
        break;
      default:
        return res.status(400).json({ error: 'Unknown challenge type' });
    }

    // Record attempt
    const ipAddress = getClientIP(req);
    statements.recordAttempt.run(id, isCorrect ? 1 : 0, timeSpent || null, ipAddress);

    if (isCorrect) {
      statements.incrementUnlocks.run(id);
      res.json({
        success: true,
        originalUrl: link.original_url
      });
    } else {
      res.json({
        success: false,
        message: 'Incorrect answer, try again!'
      });
    }
  } catch (error) {
    console.error('Error unlocking link:', error);
    res.status(500).json({ error: 'Failed to verify answer' });
  }
});

// Get link statistics
app.get('/api/links/:id/stats', (req, res) => {
  try {
    const { id } = req.params;
    const stats = statements.getLinkStats.get(id);

    if (!stats) {
      return res.status(404).json({ error: 'Link not found' });
    }

    res.json({
      id: stats.id,
      originalUrl: stats.original_url,
      challengeType: stats.challenge_type,
      views: stats.views,
      successfulUnlocks: stats.successful_unlocks,
      totalAttempts: stats.total_attempts,
      avgUnlockTime: stats.avg_unlock_time,
      successRate: stats.total_attempts > 0
        ? (stats.successful_unlocks / stats.total_attempts * 100).toFixed(1)
        : 0,
      createdAt: new Date(stats.created_at * 1000).toISOString()
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({ error: 'Failed to get statistics' });
  }
});

// Get top links leaderboard
app.get('/api/leaderboard', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const topLinks = statements.getTopLinks.all(limit);

    res.json(topLinks.map(link => ({
      id: link.id,
      challengeType: link.challenge_type,
      views: link.views,
      unlocks: link.successful_unlocks,
      createdAt: new Date(link.created_at * 1000).toISOString()
    })));
  } catch (error) {
    console.error('Error getting leaderboard:', error);
    res.status(500).json({ error: 'Failed to get leaderboard' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🔐 LinkLock server running on port ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}`);
});
