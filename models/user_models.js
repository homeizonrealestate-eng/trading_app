const mongoose = require('mongoose');
const mongooseSchema = new mongoose.Schema({
	
	name:{
		type:String,
		required:false 
	},
 uniqueName :{
  type: String,
  default: function() {
    // Generate a random number between 1000 and 9999
    const randomNumber = Math.floor(1000 + Math.random() * 9000);
    return `user${randomNumber}`;
  }
},

	email:{
		type:String,
		required:false
	},
	password:{
		type:String,
		required:false
	},
	gender:{
		type:String,
		required:false
	},
	address:{
		type:String,
		required:false
	},
	user_image:{
		type:String,
		required:false
	},
	user_status:{
		type:Boolean,
		default:true
	},
	active_status:{
		type:Boolean,
		default:true
	},
	userType:{
		type:String,
		default:"user"
	},
	blance:{
		type:Number,
		default:100000
	},
	lastRefillAt: {
    type: Date,
    default: Date.now
},

},{timestamps:true});


const userModel = mongoose.model('user',mongooseSchema)

module.exports = {
	userModel,
}
