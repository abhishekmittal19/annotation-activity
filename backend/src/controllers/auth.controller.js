const { UserService } = require("../services/user.service");
const jwt = require("jsonwebtoken");

const service = new UserService();

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (
      typeof email !== "string" ||
      typeof otp !== "string" ||
      !/^\d{6}$/.test(otp)
    ) {
      return res.status(400).json({
        message: "A valid email and 6-digit OTP are required",
      });
    }

    const result = await service.verifyOtp(email, otp);

    return res.status(200).json(result);
  } catch (error) {
    if (
      error.message === "Invalid OTP or email" ||
      error.message === "OTP expired or invalid"
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    console.error("OTP VERIFICATION ERROR:", error);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

const register = async (req, res) => {
  try {
    const user = await service.register(req.body);

    return res.status(201).json({
      message:
        "Registration successful. Please verify your email using the OTP sent to you.",
      email: user.email,
    });
  } catch (error) {
    if (error.message === "Email already exists") {
      return res.status(409).json({
        message: error.message,
      });
    }

    console.error("REGISTER ERROR:", error);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

const login = async (req, res) => {
  try {
    const credentials = req.body;
    console.log(credentials, "<<<<<<<<<<<<<<<<<<<<<68");

    const result = await service.login(credentials);
    console.log(result, "<<<<<<<<<<<<<<<<<<<<<71");

    return res.status(200).json({
      token: result.token,
      user: {
        _id: result.user._id,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    if (error?.message === "Invalid email or password") {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    if (error?.message === "Please verify your email before logging in") {
      return res.status(403).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const issueSocketToken = (req, res) => {
  try {
    const socketToken = jwt.sign(
      {
        id: req.user.id,
        email: req.user.email,
        role: req.user.role,
        tokenUse: "socket",
      },
      process.env.JWT_SECRET,
      { expiresIn: "5m" },
    );

    return res.status(200).json({
      token: socketToken,
    });
  } catch (error) {
    console.error("SOCKET TOKEN ERROR:", error);

    return res.status(500).json({
      message: "Unable to create socket token",
    });
  }
};

module.exports = {
  verifyOtp,
  register,
  login,
  issueSocketToken,
};
