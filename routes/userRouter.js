const express = require('express');
const router = express.Router();

const { registerUser, LoginUser, VerifyEmail, ForgetPassword, ResetPassword, Onboard } = require('../controller/userController.js');

const { authenticate } = require('../middleware/authorization')
const { registerValidation, loginValidation } = require('../validation/userValidation.js');

router.post('/register', registerValidation, registerUser);
router.post('/login', loginValidation, LoginUser);
router.post('/verifyEmail', VerifyEmail);
router.post('/forgetPassword', ForgetPassword);
router.post('/resetPassword', ResetPassword);
router.post('/onboard', authenticate, Onboard);

module.exports = router;