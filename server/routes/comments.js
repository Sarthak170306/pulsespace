const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const auth = require('../middleware/auth');

// 1. Add a comment to a post (optionally nested)
router.post('/:postId', auth, async (req, res) => {
  const { postId } = req.params;
  const { content, parentCommentId } = req.body;

  if (!content) {
    return res.status(400).json({ error: 'Comment content is required.' });
  }

  try {
    // Check if post exists
    const checkPost = await db.query('SELECT id FROM posts WHERE id = $1', [postId]);
    if (checkPost.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    // If parent comment is provided, check if it exists
    if (parentCommentId) {
      const checkParent = await db.query('SELECT id FROM comments WHERE id = $1', [parentCommentId]);
      if (checkParent.rows.length === 0) {
        return res.status(400).json({ error: 'Parent comment does not exist.' });
      }
    }

    const insertResult = await db.query(
      `INSERT INTO comments (content, post_id, author_id, parent_comment_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [content, postId, req.user.id, parentCommentId || null]
    );

    const newComment = insertResult.rows[0];

    // Fetch author username for immediate frontend display
    const commentWithAuthor = await db.query(
      `SELECT c.*, u.username as author_name
       FROM comments c
       LEFT JOIN users u ON c.author_id = u.id
       WHERE c.id = $1`,
      [newComment.id]
    );

    res.status(201).json(commentWithAuthor.rows[0]);
  } catch (err) {
    console.error('Create Comment Error:', err);
    res.status(500).json({ error: 'Internal server error adding comment.' });
  }
});

// 2. Get comments for a post
router.get('/:postId', async (req, res) => {
  const { postId } = req.params;

  try {
    // Fetch all comments for the post along with the author username
    const result = await db.query(
      `SELECT c.*, u.username as author_name
       FROM comments c
       LEFT JOIN users u ON c.author_id = u.id
       WHERE c.post_id = $1
       ORDER BY c.created_at ASC`,
      [postId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Get Comments Error:', err);
    res.status(500).json({ error: 'Internal server error fetching comments.' });
  }
});

module.exports = router;
