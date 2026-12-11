const { Router } = require('express');
const { login, me } = require('../controllers/authController');
const { validateLogin } = require('../middleware/validate');
const authMiddleware = require('../middleware/authMiddleware');

const router = Router();

router.post('/login', validateLogin, login);
router.get('/me', authMiddleware, me);

module.exports = router;