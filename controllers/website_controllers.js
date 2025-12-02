const jwt = require('jsonwebtoken');

const {
  userModel,
} = require('../models/user_models.js');

const {
	privacyPolicyModel,
	termsConditionModel,
	contactUsModel,
	aboutUsModel,
} = require('../models/admin_models.js');
;

const { OAuth2Client } = require("google-auth-library");
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);


const nodemailer = require("nodemailer");
const bcrypt= require('bcrypt');


const SECURITY_KEY = process.env.SECURITY_KEY; 

const User_SignUp = async (req, res) => {

  try {
	 const { email, password } = req.body;
    // Check missing fields
    if (!email || !password) {
      return res.status(400).json({
        result: 'false',
        msg: "Email and password are required"
      });
    }

    // Check if email already exists
    const userExist = await userModel.findOne({ email });

    if (userExist) {
      return res.status(400).json({
        result: 'false',
        msg: "This email already exists. Please go to Login page"
      });
    }

    // Hash password
    const hashPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new userModel({
      email,
      password: hashPassword
    });

    const savedUser = await newUser.save();

    // Generate JWT Token
    const token = jwt.sign(
      { userId: savedUser._id, email: savedUser.email }, 
      SECURITY_KEY, 
      { expiresIn: '730d' }
    );

    // Success Response
    return res.status(200).json({
      result: 'true',
      msg: "User registered successfully",
      token: token,
      data: savedUser
    });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      result: 'false',
      msg: error.message
    });
  }
};




//create user login api
const User_Login = async (req, res) => {

  try {
	  const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        result: 'false',
        msg: "Email and password are required"
      });
    }

    // Check if user exists
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(400).json({
        result: 'false',
        msg: "User not found. Please register first."
      });
    }

    // Compare hashed passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        result: 'false',
        msg: "Incorrect password"
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      SECURITY_KEY,
      { expiresIn: '730d' }
    );

    // Success Response
    return res.status(200).json({
      result: 'true',
      msg: "Login successful",
      token: token,
      data: user
    });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      result: 'false',
      msg: error.message
    });
  }
};


//create user profile api
const getUser_Profile = async(req,res)=>{
	try{
		// Get user ID from token
    const userId = req.user.userId;
	// Fetch user
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({
        result: 'false',
        msg: "User not found",
		
      });
    }

	res.status(200).json({
      result: 'true',
      msg: "User data got successfully",
	  data:user
    });



	}catch(err){
		res.status(500).json({
			result:false,
			message:err.message
		})
	}
	
	};




const Update_Password = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    // Validate fields
    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        result: 'false',
        msg: "oldPassword and newPassword are required"
      });
    }

    // Get user ID from token
    const userId = req.user.userId;

    // Fetch user
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({
        result: 'false',
        msg: "User not found"
      });
    }

    // Check old password
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        result: 'false',
        msg: "Old password is incorrect"
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedPassword;
    await user.save();

    return res.status(200).json({
      result: 'true',
      msg: "Password updated successfully"
    });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      result: 'false',
      msg: error.message
    });
  }
};


// UPDATE USER PROFILE
const Update_User = async (req, res) => {
  try {
    const userId = req.user.userId; // coming from token middleware

    const {name,gender,address } = req.body;

    // Find user by ID
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({
        result: "false",
        msg: "User not found"
      });
    }

    // Update fields
    if (name) user.name = name;
    if (gender) user.phone = gender;
    if (address) user.address = address;
	if (req.file) user.user_image = req.file.filename;

    const updatedUser = await user.save();

    return res.status(200).json({
      result: "true",
      msg: "Profile updated successfully",
      data: updatedUser
    });

  } catch (error) {
    return res.status(500).json({
      result: "false",
      msg: error.message
    });
  }
};



// ==================== Request Forgot Password ====================
const Forgot_Password = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        result: "false",
        msg: "Email is required"
      });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({
        result: "false",
        msg: "User not found"
      });
    }

    // Generate JWT token (valid for 15 min)
    const token = jwt.sign(
      { userId: user._id },
      SECURITY_KEY,
      { expiresIn: "15m" }
    );

    // Send Email with token (reset link)
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Password Reset Request",
      html: `<p>Click here to reset your password: <a href="${resetLink}">${resetLink}</a></p>`
    };

    await transporter.sendMail(mailOptions);

    return res.status(200).json({
      result: "true",
      msg: "Password reset link sent to email",
      tokenSent: true // optional, for testing
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      result: "false",
      msg: error.message
    });
  }
};


const Reset_Password = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        result: "false",
        msg: "Token and new password are required"
      });
    }

    // Verify token
    const decoded = jwt.verify(token, SECURITY_KEY);

    const user = await userModel.findById(decoded.userId);
    if (!user) {
      return res.status(404).json({
        result: "false",
        msg: "User not found"
      });
    }

    // Hash new password
    const hashPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashPassword;
    await user.save();

    return res.status(200).json({
      result: "true",
      msg: "Password reset successfully"
    });

  } catch (error) {
    console.log(error.message);
    return res.status(401).json({
      result: "false",
      msg: "Invalid or expired token"
    });
  }
};


//create privacy policy api 
const Privacy_Policy = async(req,res)=>{
	try{
		const result = await privacyPolicyModel.findOne({})
		if(!result || result.length == 0){
			res.status(400).json({
				result:'false',
				msg:'record not found'
			})
	    }else{
	    	res.status(200).json({ 
	    		result:'true',
	    		msg:'privacy policy data get successfully..',
                data:result
	    	}) 
	    } 
	}catch(error){
		console.log(error.message)
		res.status(500).json({
			result:'false',
			msg:'Internal Server Error'
		})
	}
}



//create terms condition api
const Terms_Condition = async(req,res)=>{
	try{
		const result = await termsConditionModel.findOne({})
		if(!result || result.length == 0){
			res.status(400).json({
				result:'false',
                msg:'record not found'
			})
		}else{ 
			res.status(200).json({ 
				result:'true',
				msg:'terms  condition data get successfully..',
				data:result
			})
		}
	}catch(error){
		console.log(error.message);
		res.status(500).json({
			result:'false',
			msg:'Internal Server Error'
		})
	}
}


//create about us api
const About_Us = async(req,res)=>{
	try{
		const result = await aboutUsModel.findOne({})
		if(!result || result.length == 0){
			res.status(400).json({
				result:'false',
				msg:'record not found'
			})
		}else{
			res.status(200).json({
				result:'true',
				msg:'about us data get  successfully',
				data:result
			})
		}
	}catch(error){
		console.log(error.message)
		res.status(500).json({
			result:'false',
            msg:'Internal Server Error'
		})
	}
}

//create about us api
const contactUs = async(req,res)=>{
	try{
		const result = await contactUsModel.findOne({})
		if(!result || result.length == 0){
			res.status(400).json({
				result:'false',
				msg:'record not found'
			})
		}else{
			res.status(200).json({
				result:'true',
				msg:'Contact us data get  successfully',
				data:result
			})
		}
	}catch(error){
		console.log(error.message)
		res.status(500).json({
			result:'false',
            msg:'Internal Server Error'
		})
	}
}


// GOOGLE LOGIN API
const googleLogin = async (req, res) => {
  try {
    const { token } = req.body; // Google ID Token from frontend

    if (!token) {
      return res.status(400).json({
        result: "false",
        msg: "Google token missing"
      });
    }

    // VERIFY GOOGLE TOKEN
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    const { email, name, picture } = payload;

    // CHECK IF USER EXISTS
    let user = await userModel.findOne({ email });

    if (!user) {
      user = await userModel.create({
        name,
        email,
        user_image: picture,
        userType: "google"
      });
    }

    // CREATE JWT TOKEN
    const jwtToken = jwt.sign(
      { userId: user._id, email },
      process.env.SECURITY_KEY,
      { expiresIn: "730d" }
    );

    res.status(200).json({
      result: "true",
      msg: "Login successful",
      token: jwtToken,
      user
    });

  } catch (error) {
    res.status(500).json({
      result: "false",
      msg: "Google Login Failed",
      error: error.message
    });
  }
};




module.exports = {
	User_SignUp,
	User_Login,
    getUser_Profile,
	Update_Password,
    Update_User,
	Forgot_Password,
    Reset_Password,
    Privacy_Policy,
    Terms_Condition,
    About_Us,
	contactUs,
	googleLogin,
}

