const express = require('express');
const router = express.Router();
const {
  getAllMatchStats,
  getStatsByMatch,
  getStatsByPlayer,
  getPlayerAggregatedStats,
  getTopScorers,
  createMatchStats,
  updateMatchStats,
  deleteMatchStats
} = require('../controllers/matchStatsController');

router.get('/', getAllMatchStats);
router.get('/match/:matchId', getStatsByMatch);
router.get('/player/:playerId', getStatsByPlayer);
router.get('/player/:playerId/aggregate', getPlayerAggregatedStats);
router.get('/top-scorers', getTopScorers);
router.post('/', createMatchStats);
router.put('/:id', updateMatchStats);
router.delete('/:id', deleteMatchStats);

module.exports = router;