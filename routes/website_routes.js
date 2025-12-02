const express = require('express');
const router = express.Router();   // FIXED ✔
const websiteControllers = require('../controllers/website_controllers');
const auth = require('../middleware/website_auth');
const upload = require('../middleware/uploadFile.js');


// POST APIs
router.post('/signup', websiteControllers.User_SignUp);
router.post('/login', websiteControllers.User_Login);
router.get('/getUser_Profile', auth,websiteControllers.getUser_Profile);
router.post('/update_user',auth,upload.single('user_image') ,websiteControllers.Update_User);
router.post('/Update_Password', auth, websiteControllers.Update_Password);
router.post('/Forgot_Password', auth, websiteControllers.Forgot_Password);
router.post('/Reset_Password', websiteControllers.Reset_Password);
router.post('/googleLogin', websiteControllers.googleLogin);

// GET APIs
router.get('/privacy_policy', websiteControllers.Privacy_Policy);
router.get('/terms_condition', websiteControllers.Terms_Condition);
router.get('/about_us', websiteControllers.About_Us);
router.get('/contactUs', websiteControllers.contactUs);


module.exports = router;
