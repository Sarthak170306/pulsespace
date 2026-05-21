const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const auth = require('../middleware/auth');

// 1. Create a new post
router.post('/', auth, async (req, res) => {
  const { title, content, postType, communityId } = req.body;

  if (!title || !communityId) {
    return res.status(400).json({ error: 'Title and Community ID are required.' });
  }

  const type = postType || 'text'; // 'text', 'image', 'link'

  try {
    // Verify community exists
    const checkComm = await db.query('SELECT id FROM communities WHERE id = $1', [communityId]);
    if (checkComm.rows.length === 0) {
      return res.status(400).json({ error: 'Selected community does not exist.' });
    }

    const insertResult = await db.query(
      'INSERT INTO posts (title, content, post_type, community_id, author_id, vote_score) VALUES ($1, $2, $3, $4, $5, 0) RETURNING *',
      [title, content, type, communityId, req.user.id]
    );

    res.status(201).json(insertResult.rows[0]);
  } catch (err) {
    console.error('Create Post Error:', err);
    res.status(500).json({ error: 'Internal server error creating post.' });
  }
});

// 2. Get all posts (supports sorting: latest, popular)
router.get('/', async (req, res) => {
  const { sort, communityId } = req.query;
  
  let queryText = `
    SELECT p.*, u.username as author_name, c.name as community_name,
    (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count
    FROM posts p
    LEFT JOIN users u ON p.author_id = u.id
    LEFT JOIN communities c ON p.community_id = c.id
  `;
  
  const queryParams = [];
  
  if (communityId) {
    queryText += ' WHERE p.community_id = $1 ';
    queryParams.push(communityId);
  }
  
  if (sort === 'latest') {
    queryText += ' ORDER BY p.created_at DESC ';
  } else {
    // Default: Sort by popularity
    queryText += ' ORDER BY p.vote_score DESC, p.created_at DESC ';
  }

  try {
    const result = await db.query(queryText, queryParams);
    res.json(result.rows);
  } catch (err) {
    console.error('Get Posts Error:', err);
    res.status(500).json({ error: 'Internal server error fetching posts.' });
  }
});

// 3. Get single post details (with full comment list)
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const postResult = await db.query(
      `SELECT p.*, u.username as author_name, c.name as community_name,
       (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count
       FROM posts p
       LEFT JOIN users u ON p.author_id = u.id
       LEFT JOIN communities c ON p.community_id = c.id
       WHERE p.id = $1`,
      [id]
    );

    if (postResult.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    res.json(postResult.rows[0]);
  } catch (err) {
    console.error('Get Post Details Error:', err);
    res.status(500).json({ error: 'Internal server error fetching post details.' });
  }
});

// 4. Vote on a post (upvote / downvote)
router.post('/:id/vote', auth, async (req, res) => {
  const postId = req.params.id;
  const { voteType } = req.body; // Expects 1 (upvote), -1 (downvote), or 0 (remove vote)
  const userId = req.user.id;

  if (voteType !== 1 && voteType !== -1 && voteType !== 0) {
    return res.status(400).json({ error: 'Invalid vote type. Must be 1, -1, or 0.' });
  }

  try {
    // Verify post exists
    const checkPost = await db.query('SELECT vote_score FROM posts WHERE id = $1', [postId]);
    if (checkPost.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    
    const currentScore = checkPost.rows[0].vote_score || 0;

    // Check if user has already voted on this post
    const checkVote = await db.query(
      'SELECT id, vote_type FROM votes WHERE user_id = $1 AND post_id = $2',
      [userId, postId]
    );

    let newScore = currentScore;

    if (checkVote.rows.length > 0) {
      // User has already voted
      const existingVote = checkVote.rows[0];
      const existingType = existingVote.vote_type;

      if (voteType === 0) {
        // Remove existing vote
        await db.query('DELETE FROM votes WHERE id = $1', [existingVote.id]);
        newScore = currentScore - existingType;
      } else if (voteType !== existingType) {
        // Change vote (e.g. from +1 to -1 or vice versa)
        await db.query('UPDATE votes SET vote_type = $1 WHERE id = $2', [voteType, existingVote.id]);
        newScore = currentScore - existingType + voteType; // subtract old vote, add new vote
      } else {
        // Vote type is the same, no action needed
        return res.json({ voteScore: currentScore });
      }
    } else {
      // New vote
      if (voteType !== 0) {
        await db.query(
          'INSERT INTO votes (user_id, post_id, vote_type) VALUES ($1, $2, $3)',
          [userId, postId, voteType]
        );
        newScore = currentScore + voteType;
      }
    }

    // Update cached vote score in posts table
    await db.query('UPDATE posts SET vote_score = $1 WHERE id = $2', [newScore, postId]);

    res.json({ voteScore: newScore });
  } catch (err) {
    console.error('Vote Post Error:', err);
    res.status(500).json({ error: 'Internal server error processing your vote.' });
  }
});

// 5. Get current user's vote on all posts (useful for showing active vote indicators)
router.get('/my/votes', auth, async (req, res) => {
  try {
    const result = await db.query('SELECT post_id, vote_type FROM votes WHERE user_id = $1', [req.user.id]);
    res.json(result.rows);
  } catch (err) {
    console.error('Get User Votes Error:', err);
    res.status(500).json({ error: 'Internal server error fetching your votes.' });
  }
});

module.exports = router;
