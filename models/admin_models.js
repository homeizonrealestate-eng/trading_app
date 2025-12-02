const mongoose = require('mongoose');

const privacyPolicySchema = new mongoose.Schema({
	title:{
		type:String,
		required:false
	},
	description:{
		type:String,
		required:false
	},

});

const termsConditionSchema = new mongoose.Schema({
   title:{
		type:String,
		required:false
   },
   description:{
	   type:String,
	   required:false
   },
	
});


const contactUsSchema = new mongoose.Schema({
	name:{
		type:String,
		required:false
	},
	mobile_no:{
		type:String,
		required:false
	},
	whatsup_no:{
		type:String,
		required:false
	},
	email:{
		type:String,
		required:false
	},
	
});

const aboutUsSchema = new mongoose.Schema({
	title:{
		type:String,
		required:false
	},
	description:{
		type:String,
		required:false
	},
	
})






const privacyPolicyModel= mongoose.model('privacy_policy',privacyPolicySchema);
const termsConditionModel =  mongoose.model('terms_condition',termsConditionSchema);
const contactUsModel = mongoose.model('contact_us',contactUsSchema)
const aboutUsModel = mongoose.model('about_us',aboutUsSchema)

module.exports ={
	 privacyPolicyModel,
	 termsConditionModel,
	 contactUsModel,
	 aboutUsModel,
	}
