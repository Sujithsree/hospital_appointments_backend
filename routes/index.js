var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res) {
  res.render('./AdminLogin/adminlogin',{title:'AdminLogin'});
});

router.get('/appointmentmanagement', function(req, res) {
  res.render('./AppointmentManagement/appo_management');
});

router.get('/doctormanagement', function(req, res) {
  res.render('./DoctorManagement/doc_management');
});

router.get('/doctorviewpage', function(req, res) {
  res.render('./DoctorManagement/doctorviewpage');
});

router.get('/doctoraddpage', function(req, res) {
  res.render('./DoctorManagement/doctoraddpage');
});

router.get('/doctorupdate', function(req, res) {
  res.render('./DoctorManagement/doctorupdate');
});

router.get('/usermanagement', function(req, res) {
  res.render('./UserManagement/usermanagement');
});

router.get('/userprofile', function(req, res) {
  res.render('./UserProfile/userprofile');
});

router.get('/monthlyreports', function(req, res) {
  res.render('./MonthlyReport/monthlyreports');
});






module.exports = router;
