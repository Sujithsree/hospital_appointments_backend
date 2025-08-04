const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const User = require("../models/usersModel");
const DoctorsList = require("../models/doctorslistModel");
const AppointmentsList = require("../models/appointmentsModel");
const jwt = require("jsonwebtoken");
const { Types } = require("mongoose");
const multer = require('multer');

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage: storage });



// Signup API

router.post("/signupapi", (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    return res
      .status(400)
      .json({ message: "Password and Confirm Password do not match" });
  }

  const user = new User({ name, email, password });
  const validationError = user.validateSync();

  if (validationError) {
    return res.status(400).json({ error: validationError.errors });
  }

  User.findOne({ email })
    .then((existingUser) => {
      if (existingUser) {
        res.status(400).json({ message: "Email already taken" });
        return;
      }

      return bcrypt.hash(password, 10);
    })

    .then((hashedPassword) => {
      if (!hashedPassword) return;

      const newUser = new User({ name, email, password: hashedPassword });
      return newUser.save();
    })

    .then((saveUser) => {
      if (!saveUser) return;

      res.status(201).json({ message: "Account created successfully" });
    })

    .catch((error) => {
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    });
});

// Login API

router.post("/loginapi", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(
      req.body.password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.status(200).json({ token, message: "Login has successfully!..." });
  } catch (error) {
    console.log("Login Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Token Verification

const tokenVerify = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: "Unauthorized - Missing Token" });
    }

    const token = authHeader.split(" ")[1];

    const decoded = await jwt.verify(token, process.env.JWT_SECRET);

    req.userId = decoded.userId;
    next();
  } catch (err) {
    console.error("Token verification has failed!...", err.message);

    return res.status(401).json({ message: "Unauthorized - Invalid token" });
  }
};

// Doctor List Read  //

router.get("/homepageapi", tokenVerify, async (req, res) => {
  try {
    const data = await DoctorsList.find();

    const verifyData = data.map((doctor) => ({
      doc_id: doctor._id,
      doc_name: doctor.doctorname,
      doc_depa: doctor.department,
      doc_exp: doctor.experience,
      doc_spci: doctor.speciality,
      doc_img: doctor.image,
    }));

    return res
      .status(200)
      .json({
        message: "Homepage view has successfully",
        homepage_doctorlists: verifyData,
      });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
});



// For search in Homepage 

router.get('/search', tokenVerify, async (req, res) => {
  const query = req.query.query;
  try {
    const data = await DoctorsList.find({
      department: { $regex: query, $options: "i" },
    });

    const results = data.map((doc) => ({
      doc_id: doc._id,
      doc_name: doc.doctorname,
      doc_depa: doc.department,
      doc_exp: doc.experience,
      doc_spci: doc.speciality,
      doc_img: doc.image, // Ensure 'image' field exists in MongoDB document
    }));

    res.status(200).json(results);
  } catch (err) {
    console.error("Search API error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});



// For category
router.get('/category', tokenVerify, async (req, res) => {
  const department = req.query.department;

  try {
    let data;
    if (!department || department === "null") {

      data = await DoctorsList.find({});
    } else {
      data = await DoctorsList.find({
        department: { $regex: department, $options: "i" },
      });
    }

    const results = data.map((doc) => ({
      doc_id: doc._id,
      doc_name: doc.doctorname,
      doc_depa: doc.department,
      doc_exp: doc.experience,
      doc_spci: doc.speciality,
      doc_img: doc.image,
    }));

    res.status(200).json(results);
  } catch (err) {
    console.error("Category API error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});





// Get Doctor Profile API

router.get("/doctorprofileapi", tokenVerify, async (req, res) => {
  try {
    const doctorID = req.query.doc_id;

    if (!doctorID) {
      return res.status(400).json({ message: "DoctorID is required.." });
    }

    const doctor = await DoctorsList.findById(doctorID);

    if (!doctor) {
      return res.status(400).json({ message: "Doctor has not found" });
    }

    const doctorProfile = {
      doc_id: doctor._id,
      doc_name: doctor.doctorname,
      doc_depa: doctor.department,
      doc_exp: doctor.experience,
      doc_spci: doctor.speciality,
      doc_img: doctor.image,
    };

    return res
      .status(200)
      .json({
        message: "Doctor profile fetched successfully...",
        body: doctorProfile,
      });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server Error", error: error.message });
  }
});

// Booking page view (GET) API

router.get("/bookingpageapi", tokenVerify, async (req, res) => {
  try {
    const doctor_Id = req.query.doc_id;

    if (!doctor_Id) {
      return res.status(400).json({ message: "Doctor ID has not required.." });
    }

    const bookingView = await DoctorsList.findById(doctor_Id);

    if (!bookingView) {
      return res.status(500).json({ message: "Doctor not found..." });
    }

    const doc_listView = {
      doc_id: bookingView._id,
      doc_name: bookingView.doctorname,
      doc_dep: bookingView.department,
    };

    return res
      .status(200)
      .json({
        message: "Booking page view successfully...",
        body: doc_listView,
      });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server Error", error: error.message });
  }
});

// Booking page submiting (POST) API

router.post("/bookingpageapi", tokenVerify, async (req, res) => {
  try {
    const { date, time } = req.body;
    const doctorId = req.query.doc_id;
    const userId = req.userId;

    if (!doctorId) {
      return res.status(400).json({ message: "Doctor Id is required.." });
    }

    if (!date || !time) {
      return res.status(400).json({ message: "Date and Time are required..." });
    }

    const doctor = await DoctorsList.findById(doctorId);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found...." });
    }

    const newAppoint = new AppointmentsList({
      doctorId,
      userId,
      doctorname: doctor.doctorname,
      department: doctor.department,
      date,
      time,
    });

    await newAppoint.save();

    return res.status(200).json({ message: "Booking has successfully..." });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server Error", error: error.message });
  }
});






// My Appointments View (GET) API

router.get("/myappointmentsapi", tokenVerify, async (req, res) => {
  try {
    const userId = new Types.ObjectId(req.userId);

    console.log(userId);

    if (!userId) {
      return res.status(400).json({ message: "User id not required..." });
    }

    const appointsView = await AppointmentsList.find({ userId });
    console.log(appointsView);

    if (!appointsView) {
      return res
        .status(400)
        .json({ message: "Please booking on the minmum one appoint!..." });
    }

    const datasView = appointsView.map((details) => ({
      _id: details._id,
      doctor: details.doctorname,
      department: details.department,
      date: details.date,
      time: details.time,
    }));

    return res
      .status(200)
      .json({
        message: "My appointments page view has successfully...",
        body: datasView,
      });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server Error", error: error.message });
  }
});

// Appointments Cancel Option API

router.post("/myappointmentsapi", tokenVerify, async (req, res) => {
  try {
    const _id = new Types.ObjectId(req.body._id);

    const deleteAppointment = await AppointmentsList.findOneAndDelete({ _id });

    if (!deleteAppointment) {
      return res
        .status(404)
        .json({ message: "Appointment not found or unauthorized" });
    }

    return res
      .status(200)
      .json({ message: "Appointment cancelled successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server Error", error: error.message });
  }
});

// UserProfile Update (GET) API

router.get("/userprofileapi", tokenVerify, async (req, res) => {
  try {
    const user_id = req.userId;

    if (!user_id) {
      return res.status(400).json({ message: "User_Id not required..." });
    }

    const userDetails = await User.findById(user_id);

    if (!userDetails) {
      return res.status(500).json({ message: "User not found..." });
    }

    const userView = {
      name: userDetails.name,
      email: userDetails.email,
      profilePic: userDetails.profilePic,
      dob : userDetails.dob,
      gender : userDetails.gender,
      address : userDetails.address,
      phone : userDetails.phone, 
    };

    return res
      .status(200)
      .json({
        message: "User Update page has view successfully...",
        body: userView,
      });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server Error", error: error.message });
  }
});

// UserProfile Update (POST) API

router.post("/userprofileapi",tokenVerify,upload.single("profilePic"),
  async (req, res) => {
    try {
      const userId = req.userId;

      const user = await User.findById(userId)

      const { name, email, dob, gender, address, phone } = req.body;
      const image = req.file ? req.file.filename : null;

      if (!userId) {
        return res.status(400).json({ message: "User ID not found..." });
      }

      if (!dob || !gender || !address || !phone) {
        return res
          .status(400)
          .json({ message: "Please provide all required details..." });
      }

      if(req.file){
        user.profilePic = req.file.filename
      }

      await User.findByIdAndUpdate(userId, {
        name,
        email,
        image,
        dob,
        gender,
        address,
        phone,
      });

      await user.save();

      return res.status(200).json({
        message: "UserProfile updated successfully...",
      });
    } catch (error) {
      return res.status(500).json({
        message: "Server Error",
        error: error.message,
      });
    }
  }
);




// Password Update (POST) API

router.post("/newpasswordapi", tokenVerify, async function (req, res) {
  try {
    const userId = req.userId;

    const { oldpassword, newpassword, confirmpassword } = req.body;

    if (!oldpassword || !newpassword || !confirmpassword) {
      return res
        .status(400)
        .json({ message: "All fields has not required..." });
    }

    const userdetail = await User.findById(userId);

    if (!userdetail) {
      return res.status(400).json({ message: "User ID not found..." });
    }

    const isValid = await bcrypt.compare(oldpassword, userdetail.password);

    if (!isValid) {
      return res
        .status(400)
        .json({ message: "Newpassword and ConfirmPassword has not matched..." });
    }

    const hashedPassword = await bcrypt.hash(newpassword, 10);

    console.log(hashedPassword);
    const updatePassword = await User.findByIdAndUpdate(userId, {
      password: hashedPassword,
    });

    return res
      .status(200)
      .json({ message: "Password updated successfully..." });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server Error", error: error.message });
  }
});

module.exports = router;
