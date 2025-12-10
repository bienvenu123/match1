const pool = require('../config/database');

// Get all teams
const getAllTeams = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM teams ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error getting teams:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get single team
const getTeamById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM teams WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Team not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error getting team:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create team
const createTeam = async (req, res) => {
  try {
    const { name, league } = req.body;
    
    if (!name || !league) {
      return res.status(400).json({ error: 'Name and league are required' });
    }
    
    const result = await pool.query(
      'INSERT INTO teams (name, league) VALUES ($1, $2) RETURNING *',
      [name, league]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating team:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update team
const updateTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, league } = req.body;
    
    const result = await pool.query(
      'UPDATE teams SET name = $1, league = $2 WHERE id = $3 RETURNING *',
      [name, league, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Team not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating team:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete team
const deleteTeam = async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM teams WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Team not found' });
    }
    
    res.json({ message: 'Team deleted successfully', team: result.rows[0] });
  } catch (error) {
    console.error('Error deleting team:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllTeams,
  getTeamById,
  createTeam,
  updateTeam,
  deleteTeam
};