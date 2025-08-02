const mongoose = require('mongoose');
const User = require('./usersModel');

const doctorslistSchema = mongoose.Schema({

    doctorname : {
        type : String,
        required :[true,"Doctor's name has required"]
    },

    department : {
        type : String,
        required :[true,"Department has required"]
    },

    experience : {
        type : String,
        required : [true,"Experience has required"]
    },

    speciality : {
        type : String,
        required :[true,"Speciality has required"]
    },

    image: {
        type: String,
        default: "" 
    }

},  {
    timestamps: true
});

const DoctorsList = mongoose.model('DoctorsList',doctorslistSchema);
module.exports = DoctorsList;