const mongoose = require('mongoose');
const DoctorsList = require('./doctorslistModel');
const User = require('./usersModel');

const appointmentSchema = mongoose.Schema({

    doctorId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "DoctorsList",
        required : true 
    },

    userId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required : true
    },

    doctorname : {
        type : String,
        required :[true,"Doctor name has required"]
    },

    department : {
        type : String,
        required :[true,"Department has required"]
    },

    date : {
        type : String,
        required : true
    },

    time : {
        type : String,
        required : true
    }
});

const AppointmentsList = mongoose.model('AppointmentsList',appointmentSchema);
module.exports = AppointmentsList;