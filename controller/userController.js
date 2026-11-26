const userModel = require('../model/user.js');
const bcrypt = require('bcrypt');
const otp_generator = require('otp-generator');
const jwt = require('jsonwebtoken');


exports.registerUser = async (req, res) => {
    try {
        const { firstName, lastName, email, password, phoneNumber, gender, dateOfBirth } = req.body;
        const user = await userModel.findOne({ email: email.toLowerCase()});
           if (user) {
            return res.status(400).json({
                message: `User with email: ${email} already exists`
            })
           }
        const saltedRounds = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, saltedRounds);
 
      const otp = otp_generator.generate(4, { lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false});
      
      const data = {
        firstName,
        lastName,
        email: email.toLowerCase(),
        password: hashedPassword,
        phoneNumber,
        gender,
        dateOfBirth,
        otp
      };

    const newUser = await userModel.create(data);

    const emailContent = {
      email: newUser.email,
      firstName: newUser.firstName,
      otp: newUser.otp
    };

    res.status(201).json({
      message: `User registered successfully`,
      emailContent,
      userId: newUser._id
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });

    }
}



exports.LoginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({
        message: 'User not found'
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    console.log(isPasswordCorrect);

    if (isPasswordCorrect == false) {
      return res.status(400).json({
        message: 'Invalid Password'
      });
    }

    if (user.isVerified == false) {
      return res.status(400).json({
        message: 'User not verified', data: user
      });
    }

    const token = await jwt.sign({ id: user._id, email: email }, process.env.JWT_SECRET, { expiresIn: "30 minutes" });

    res.status(200).json({
      message: 'login successful', data: user, token
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


exports.VerifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await userModel.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.otp != otp) {
      return res.status(400).json({ message: 'Invalid Otp' });
    }

    user.isVerified = true;
    user.status = "Active";
    user.otp = null;

    await user.save();

    return res.status(200).json({ message: 'Account verified successful' });

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
};



exports.ForgetPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await userModel.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const otp = otp_generate(6, { lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false });

    const emailContent = {
      subject: 'Password Reset',
      email,
      name: user.firstName,
      htmlContent: `<html><head></head><body><p>Hello, ${user.firstName}</p><p>We are thrilled to have you onboard</p></body></html>`
    };

    user.otp = otp;
    // await sendEmail(emailContent); // Uncomment when you setup email
    await user.save();

    return res.status(200).json({
      message: 'OTP sent successfully',
      emailContent,
      otp: otp
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
};



exports.ResetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;

    const user = await userModel.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.otp != otp) {
      return res.status(400).json({ message: 'Invalid Otp' });
    }

    if (newPassword != confirmPassword) {
      return res.status(400).json({
        message: "confirm password does not match"
      });
    }

    const saltRounds = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    user.password = hashedPassword;
    user.otp = null;

    await user.save();

    return res.status(200).json({
      message: 'Password reset successful'
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
};



exports.Onboard = async (req, res) => {
  try {
    const { userId, profilePicture, phoneNumber, gender, dateOfBirth } = req.body;

    const user = await userModel.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (profilePicture) {
      user.profilePicture = profilePicture;
    }

    if (phoneNumber) {
      user.phoneNumber = phoneNumber;
    }

    if (gender) {
      user.gender = gender;
    }

    if (dateOfBirth) {
      user.dateOfBirth = dateOfBirth;
    }

    await user.save();

    return res.status(200).json({
      message: 'Onboarding completed successfully', data: user
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
};