const pool = require('../config/database');

// Get all match stats
const getAllMatchStats = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        ms.*,
        p.name as player_name,
        m.date as match_date
      FROM match_stats ms
      LEFT JOIN players p ON ms.player_id = p.id
      LEFT JOIN matches m ON ms.match_id = m.id
      ORDER BY ms.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error getting match stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get stats by match
const getStatsByMatch = async (req, res) => {
  try {
    const { matchId } = req.params;
    const result = await pool.query(`
      SELECT 
        ms.*,
        p.name as player_name,
        p.position,
        p.number
      FROM match_stats ms
      LEFT JOIN players p ON ms.player_id = p.id
      WHERE ms.match_id = $1
    `, [matchId]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error getting match stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get stats by player
const getStatsByPlayer = async (req, res) => {
  try {
    const { playerId } = req.params;
    const result = await pool.query(`
      SELECT 
        ms.*,
        m.date as match_date,
        t1.name as team1_name,
        t2.name as team2_name,
        m.score
      FROM match_stats ms
      LEFT JOIN matches m ON ms.match_id = m.id
      LEFT JOIN teams t1 ON m.team1_id = t1.id
      LEFT JOIN teams t2 ON m.team2_id = t2.id
      WHERE ms.player_id = $1
      ORDER BY m.date DESC
    `, [playerId]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error getting player stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get player aggregated stats
const getPlayerAggregatedStats = async (req, res) => {
  try {
    const { playerId } = req.params;
    const result = await pool.query(`
      SELECT 
        p.id,
        p.name,
        p.position,
        p.number,
        t.name as team_name,
        COUNT(ms.id) as matches_played,
        COALESCE(SUM(ms.goals), 0) as total_goals,
        COALESCE(SUM(ms.assists), 0) as total_assists,
        COALESCE(SUM(ms.yellow_card), 0) as total_yellow_cards,
        COALESCE(SUM(ms.red_card), 0) as total_red_cards,
        COALESCE(SUM(ms.shots_on_target), 0) as total_shots_on_target,
        COALESCE(SUM(ms.shots_off_target), 0) as total_shots_off_target,
        COALESCE(SUM(ms.fouls), 0) as total_fouls,
        COALESCE(SUM(ms.saves), 0) as total_saves
      FROM players p
      LEFT JOIN teams t ON p.team_id = t.id
      LEFT JOIN match_stats ms ON p.id = ms.player_id
      WHERE p.id = $1
      GROUP BY p.id, p.name, p.position, p.number, t.name
    `, [playerId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Player not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error getting aggregated stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get top scorers
const getTopScorers = async (req, res) => {
  try {
    const limit = req.query.limit || 10;
    const result = await pool.query(`
      SELECT 
        p.id,
        p.name,
        p.position,
        p.number,
        t.name as team_name,
        COUNT(ms.id) as matches_played,
        COALESCE(SUM(ms.goals), 0) as total_goals,
        COALESCE(SUM(ms.assists), 0) as total_assists
      FROM players p
      LEFT JOIN teams t ON p.team_id = t.id
      LEFT JOIN match_stats ms ON p.id = ms.player_id
      GROUP BY p.id, p.name, p.position, p.number, t.name
      ORDER BY total_goals DESC, total_assists DESC
      LIMIT $1
    `, [limit]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error getting top scorers:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create match stats
const createMatchStats = async (req, res) => {
  try {
    const {
      match_id, player_id, goals, assists, shots_off_target,
      shots_on_target, corners, free_kicks, yellow_card,
      red_card, offsides, crosses, saves, fouls
    } = req.body;
    
    if (!match_id || !player_id) {
      return res.status(400).json({ error: 'match_id and player_id are required' });
    }
    
    const result = await pool.query(
      `INSERT INTO match_stats (
        match_id, player_id, goals, assists, shots_off_target,
        shots_on_target, corners, free_kicks, yellow_card,
        red_card, offsides, crosses, saves, fouls
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *`,
      [
        match_id, player_id, goals || 0, assists || 0, shots_off_target || 0,
        shots_on_target || 0, corners || 0, free_kicks || 0, yellow_card || 0,
        red_card || 0, offsides || 0, crosses || 0, saves || 0, fouls || 0
      ]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating match stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update match stats
const updateMatchStats = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      goals, assists, shots_off_target, shots_on_target,
      corners, free_kicks, yellow_card, red_card,
      offsides, crosses, saves, fouls
    } = req.body;
    
    const result = await pool.query(
      `UPDATE match_stats SET 
        goals = $1, assists = $2, shots_off_target = $3,
        shots_on_target = $4, corners = $5, free_kicks = $6,
        yellow_card = $7, red_card = $8, offsides = $9,
        crosses = $10, saves = $11, fouls = $12
      WHERE id = $13 RETURNING *`,
      [
        goals, assists, shots_off_target, shots_on_target,
        corners, free_kicks, yellow_card, red_card,
        offsides, crosses, saves, fouls, id
      ]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Match stats not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating match stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete match stats
const deleteMatchStats = async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM match_stats WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Match stats not found' });
    }
    
    res.json({ message: 'Match stats deleted successfully' });
  } catch (error) {
    console.error('Error deleting match stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllMatchStats,
  getStatsByMatch,
  getStatsByPlayer,
  getPlayerAggregatedStats,
  getTopScorers,
  createMatchStats,
  updateMatchStats,
  deleteMatchStats
};