const express = require("express");
const router = express.Router();
const User = require("../models/usersModel");
const bcrypt = require("bcrypt");

router.get("/login",(req,res)=>{
  res.render('./AdminLogin/adminlogin');
})


router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const admin = await User.findOne({ email: email });

    if (!admin) {
      return res.render("./AdminLogin/adminlogin", {meassage: "Admin not found."});
    }

    if (admin.isAdmin !== true) {
      return res.render("./AdminLogin/adminlogin", {meassage: "You are not admin!"});
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.render("./AdminLogin/adminlogin", {meassage: "Incorrect password."});
    }

    res.redirect("/admin/appointmentmanagement");

  } catch (err) {
    console.error(err);
    res.render("./AdminLogin/adminlogin", {
      meassage: "Something went wrong",
    });
  }
});







router.get("/appointmentmanagement", function (req, res) {
  res.render("./AppointmentManagement/appo_management");
});

router.get("/doctormanagement", function (req, res) {
  res.render("./DoctorManagement/doc_management");
});

router.get("/doctorviewpage", function (req, res) {
  res.render("./DoctorManagement/doctorviewpage");
});

router.get("/doctoraddpage", function (req, res) {
  res.render("./DoctorManagement/doctoraddpage");
});

router.get("/doctorupdate", function (req, res) {
  res.render("./DoctorManagement/doctorupdate");
});

router.get("/usermanagement", function (req, res) {
  res.render("./UserManagement/usermanagement");
});

router.get("/userprofile", function (req, res) {
  res.render("./UserProfile/userprofile");
});

router.get("/monthlyreports", function (req, res) {
  res.render("./MonthlyReport/monthlyreports");
});

module.exports = router;
