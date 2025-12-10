const pool = require('../config/database');

// Get all matches
const getAllMatches = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        m.*,
        t1.name as team1_name,
        t2.name as team2_name
      FROM matches m
      LEFT JOIN teams t1 ON m.team1_id = t1.id
      LEFT JOIN teams t2 ON m.team2_id = t2.id
      ORDER BY m.date DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error getting matches:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get single match
const getMatchById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT 
        m.*,
        t1.name as team1_name,
        t2.name as team2_name
      FROM matches m
      LEFT JOIN teams t1 ON m.team1_id = t1.id
      LEFT JOIN teams t2 ON m.team2_id = t2.id
      WHERE m.id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Match not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error getting match:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create match
const createMatch = async (req, res) => {
  try {
    const { date, team1_id, team2_id, score } = req.body;
    
    if (!date || !team1_id || !team2_id) {
      return res.status(400).json({ error: 'Date, team1_id, and team2_id are required' });
    }
    
    const result = await pool.query(
      'INSERT INTO matches (date, team1_id, team2_id, score) VALUES ($1, $2, $3, $4) RETURNING *',
      [date, team1_id, team2_id, score]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating match:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update match
const updateMatch = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, team1_id, team2_id, score } = req.body;
    
    const result = await pool.query(
      'UPDATE matches SET date = $1, team1_id = $2, team2_id = $3, score = $4 WHERE id = $5 RETURNING *',
      [date, team1_id, team2_id, score, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Match not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating match:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete match
const deleteMatch = async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM matches WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Match not found' });
    }
    
    res.json({ message: 'Match deleted successfully', match: result.rows[0] });
  } catch (error) {
    console.error('Error deleting match:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllMatches,
  getMatchById,
  createMatch,
  updateMatch,
  deleteMatch
};