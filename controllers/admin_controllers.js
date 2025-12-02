const {
	privacyPolicyModel,
	termsConditionModel,
	 contactUsModel,
		 aboutUsModel,
} = require('../models/admin_models.js');

const {
	userModel,
} = require('../models/user_models.js');

const jwt =require('jsonwebtoken');
const bcrypt=require("bcrypt");
const SECURITY_KEY=process.env.SECURITY_KEY;


const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        result: false,
        message: "Email and password are required",
      });
    }

    const data = await userModel.findOne({email, userType: "admin" });

    if (!data) {
      return res.status(400).json({
        result: false,
        message: "Admin not found or invalid credentials",
      });
    }

    const isMatchedPassword = await bcrypt.compare(password, data.password);
    if (!isMatchedPassword) {
      return res.status(400).json({
        result: false,
        message: "Incorrect email or password",
      });
    }

    const token = jwt.sign(
      { userId: data._id, email: data.email, role: data.userType },
      SECURITY_KEY,
      { expiresIn: "2h" }
    );

    return res.status(200).json({
      result: true,
      message: "Admin login successful",
      token,
      data,
    });

  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      result: false,
      msg: error.message,
    });
  }
};



//create user list page
const user_list = async(req,res)=>{
	try{
		const data = await userModel.find({}).sort({'createdAt':-1});
		res.status(200).json({
			result:true,
			message:"User list data got successfully",
			data:data
		})

	}catch(err){
		res.status(500).json({
			result:'false',
			msg:err.message
		})

	}
	
}


// Update user status (toggle active/inactive)
const update_user_status = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const user = await userModel.findById(id);
    if (!user) {
      return res.status(404).json({
        result: false,
        msg: "User not found",
      });
    }

    // Toggle status
    const newStatus = !user.user_status;

    const updatedUser = await userModel.findByIdAndUpdate(
      id,
      { $set: { user_status: newStatus } },
      { new: true }
    );

    return res.status(200).json({
      result: true,
      msg: `User status updated successfully`,
      data: updatedUser,
    });

  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      result: 'false',
      msg: 'Internal Server Error',
    });
  }
};

// Create or Update Contact Us
const createOrUpdate_ContactUs = async (req, res) => {
  try {
    const { mobile_no, email, whatsup_no, name } = req.body;

    // Check if contact record already exists
    const existsData = await contactUsModel.findOne({});

    if (existsData) {
      // UPDATE record
      const updatedData = await contactUsModel.findByIdAndUpdate(
        existsData._id,
        {
          $set: {
             mobile_no,
			  email, 
			  whatsup_no,
			  name 
          }
        },
        { new: true }
      );

      return res.status(200).json({
        result: true,
        msg: "Contact Us updated successfully",
        data: updatedData
      });
    }

    // CREATE new record
    const newContact = await contactUsModel.create({
             mobile_no,
			  email, 
			  whatsup_no,
			  name 
    
    });

    return res.status(201).json({
      result: true,
      msg: "Contact Us created successfully",
      data: newContact
    });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      result: false,
      msg: "Internal Server Error",
      error: error.message
    });
  }
};


//create contact us page
const contact_usList = async (req,res)=>{
	try{
		const data = await contactUsModel.findOne({});
		res.status(200).json({result:true,message:"Data got successfully",data:data})
	}catch(error){
		
		res.status(500).json({
			result:'false',
			msg:error.message
		})
	}
}




//create privacy policy list api
const privacy_policy = async(req,res)=>{
	try{
		const data = await privacyPolicyModel.find({});
			res.status(200).json({result:true,message:"Data got successfully",data:data})
	}catch(err){
		res.status(500).json({
			result:'false',
			msg:err.message
		})

	}
	
}

// Create or Update Privacy Policy
const createOrUpdate_PrivacyPolicy = async (req, res) => {
  try {
    const { title, description } = req.body;

    // Check if Privacy Policy already exists
    const existing = await privacyPolicyModel.findOne({});

    if (existing) {
      // Update existing policy
      const updated = await privacyPolicyModel.findByIdAndUpdate(
        existing._id,
        { $set: { title, description } },
        { new: true }
      );

      return res.status(200).json({
        result: true,
        msg: "Privacy Policy updated successfully",
        data: updated
      });
    }

    // Create new policy
    const newPolicy = await privacyPolicyModel.create({ title, description });

    return res.status(201).json({
      result: true,
      msg: "Privacy Policy created successfully",
      data: newPolicy
    });

  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      result: false,
      msg: "Internal Server Error",
      error: error.message
    });
  }
};


 const getTermsCondition = async (req, res) => {
  try {
    const data = await termsConditionModel.findOne({});
    return res.status(200).json({
      result: true,
      data
    });

  } catch (error) {
    return res.status(500).json({
      result: false,
      msg: "Internal Server Error",
      error: error.message
    });
  }
};

// Create or Update Terms & Conditions
const createOrUpdate_TermsCondition = async (req, res) => {
  try {
    const { title, description } = req.body;

    // Check if Terms & Conditions already exists
    const existing = await termsConditionModel.findOne({});

    if (existing) {
      // Update existing terms
      const updated = await termsConditionModel.findByIdAndUpdate(
        existing._id,
        {
          $set: {
            title,
            description
          }
        },
        { new: true }
      );

      return res.status(200).json({
        result: true,
        msg: "Terms & Conditions updated successfully",
        data: updated
      });
    }

    // Create new Terms & Conditions
    const newTerms = await termsConditionModel.create({
      title,
      description,
    });

    return res.status(201).json({
      result: true,
      msg: "Terms & Conditions created successfully",
      data: newTerms
    });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      result: false,
      msg: "Internal Server Error",
      error: error.message
    });
  }
};


const addUpdateAboutUs = async (req, res) => {
    try {
        const { title, description } = req.body;

        // Check if About Us already exists
        let about = await aboutUsModel.findOne({});

        if (about) {
            // Update existing data
            about.title = title;
            about.description = description;

            await about.save();

            return res.status(200).json({
                result: true,
                msg: "About Us updated successfully",
                data: about
            });
        } else {
            // Create new document
            const newAbout = new aboutUsModel({
                title,
                description
            });

            await newAbout.save();

            return res.status(200).json({
                result: true,
                msg: "About Us created successfully",
                data: newAbout
            });
        }

    } catch (error) {
        console.log(error);
        res.status(500).json({
            result: false,
            msg: "Internal Server Error"
        });
    }
};


// Add About Us
const addAboutUs = async (req, res) => {
    try {
        // Check if already exists (optional)
        const existing = await aboutUsModel.findOne({});
        res.status(200).json({
            result: true,
            msg: "About Us list got successfully",
            data: existing
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            result: false,
            msg: "Internal Server Error"
        });
    }
};





module.exports = {
	adminLogin, 
	user_list,
	update_user_status,
	createOrUpdate_ContactUs,
	contact_usList,                                                                                      
	privacy_policy,
	createOrUpdate_PrivacyPolicy,
	getTermsCondition,
    createOrUpdate_TermsCondition,
	addUpdateAboutUs,
    addAboutUs,
}