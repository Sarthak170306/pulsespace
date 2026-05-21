const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const auth = require('../middleware/auth');

// 1. Create a new community (Subreddit)
router.post('/', auth, async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Community name is required.' });
  }

  // Format name (e.g. remove spaces, lowercase)
  const formattedName = name.trim().replace(/\s+/g, '-').toLowerCase();

  try {
    // Check if community exists
    const checkComm = await db.query(
      'SELECT id FROM communities WHERE name = $1',
      [formattedName]
    );

    if (checkComm.rows.length > 0) {
      return res.status(400).json({ error: `Community /r/${formattedName} already exists.` });
    }

    // Insert new community
    const insertResult = await db.query(
      'INSERT INTO communities (name, description, creator_id) VALUES ($1, $2, $3) RETURNING *',
      [formattedName, description, req.user.id]
    );

    res.status(201).json(insertResult.rows[0]);
  } catch (err) {
    console.error('Create Community Error:', err);
    res.status(500).json({ error: 'Internal server error creating community.' });
  }
});

// 2. Get all communities
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT c.*, COUNT(p.id) as post_count FROM communities c LEFT JOIN posts p ON c.id = p.community_id GROUP BY c.id ORDER BY c.name ASC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get Communities Error:', err);
    res.status(500).json({ error: 'Internal server error fetching communities.' });
  }
});

// 3. Get specific community detail and its posts by name
router.get('/r/:name', async (req, res) => {
  const { name } = req.params;
  const formattedName = name.toLowerCase();

  try {
    // Fetch community
    const commResult = await db.query(
      'SELECT c.*, u.username as creator_name FROM communities c LEFT JOIN users u ON c.creator_id = u.id WHERE c.name = $1',
      [formattedName]
    );

    if (commResult.rows.length === 0) {
      return res.status(404).json({ error: 'Community not found.' });
    }

    const community = commResult.rows[0];

    // Fetch posts in this community
    // Include author username, comments count, and voting info
    const postsResult = await db.query(
      `SELECT p.*, u.username as author_name, c.name as community_name,
       (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count
       FROM posts p
       LEFT JOIN users u ON p.author_id = u.id
       LEFT JOIN communities c ON p.community_id = c.id
       WHERE p.community_id = $1
       ORDER BY p.vote_score DESC, p.created_at DESC`,
      [community.id]
    );

    res.json({
      community,
      posts: postsResult.rows
    });
  } catch (err) {
    console.error('Get Community Detail Error:', err);
    res.status(500).json({ error: 'Internal server error fetching community details.' });
  }
});

module.exports = router;
