const express = require('express');
const router = express();
const adminControllers = require('../controllers/admin_controllers');
const auth = require('../middleware/admin_auth');
const upload=require("../middleware/uploadFile");
const adminAuth = require('../middleware/website_auth');


router.post('/login',adminControllers.adminLogin);
router.get('/user_list',adminAuth,adminControllers.user_list);
router.get('/privacy_policy',auth.isLogin,adminControllers.privacy_policy);
router.get('/createOrUpdate_PrivacyPolicy',auth.isLogin,adminControllers.createOrUpdate_PrivacyPolicy);
router.get('/contact_usList',auth.isLogin,adminControllers.contact_usList);
router.get('/createOrUpdate_ContactUs',auth.isLogin,adminControllers.createOrUpdate_ContactUs);
router.post('/createOrUpdate_TermsCondition',auth.isLogin,adminControllers.createOrUpdate_TermsCondition);
router.get('/getTermsCondition',auth.isLogin,adminControllers.getTermsCondition);
router.post('/addUpdateAboutUs',adminControllers.addUpdateAboutUs);
router.get('/addAboutUs',auth.isLogin,adminControllers.addAboutUs);



module.exports=router; 