const express = require('express');
const router = express.Router();
const {
  getAllPlayers,
  getPlayerById,
  getPlayersByTeam,
  createPlayer,
  updatePlayer,
  deletePlayer
} = require('../controllers/playerController');

router.get('/', getAllPlayers);
router.get('/:id', getPlayerById);
router.get('/team/:teamId', getPlayersByTeam);
router.post('/', createPlayer);
router.put('/:id', updatePlayer);
router.delete('/:id', deletePlayer);

module.exports = router;