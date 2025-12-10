const pool = require('../config/database');

// Get all players
const getAllPlayers = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, t.name as team_name 
      FROM players p 
      LEFT JOIN teams t ON p.team_id = t.id 
      ORDER BY p.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error getting players:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get single player
const getPlayerById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT p.*, t.name as team_name 
      FROM players p 
      LEFT JOIN teams t ON p.team_id = t.id 
      WHERE p.id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Player not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error getting player:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get players by team
const getPlayersByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const result = await pool.query('SELECT * FROM players WHERE team_id = $1', [teamId]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error getting players by team:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create player
const createPlayer = async (req, res) => {
  try {
    const { name, position, team_id, number } = req.body;
    
    if (!name || !position || !team_id) {
      return res.status(400).json({ error: 'Name, position, and team_id are required' });
    }
    
    const result = await pool.query(
      'INSERT INTO players (name, position, team_id, number) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, position, team_id, number]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating player:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update player
const updatePlayer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, position, team_id, number } = req.body;
    
    const result = await pool.query(
      'UPDATE players SET name = $1, position = $2, team_id = $3, number = $4 WHERE id = $5 RETURNING *',
      [name, position, team_id, number, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Player not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating player:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete player
const deletePlayer = async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM players WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Player not found' });
    }
    
    res.json({ message: 'Player deleted successfully', player: result.rows[0] });
  } catch (error) {
    console.error('Error deleting player:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllPlayers,
  getPlayerById,
  getPlayersByTeam,
  createPlayer,
  updatePlayer,
  deletePlayer
};