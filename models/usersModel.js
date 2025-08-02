const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    name : {
        type :String,
        required :[true,"Name is required"]
    },

    email : {
        type :String,
        required :[true,"Email is required"]
    },

    dob : {
        type : String,
       
    },

    gender : {
        type : String,
        
    },

    address : {
        type : String,
        
    },

    phone : {
        type : Number,
        
    },

    password : {
        type : String,
        required :[true,"Password field is required"],
        minlength :[8,"atleast 8 characters required"]
    },

    profilePic: {
        type: String
    },

    isAdmin : {
        type : Boolean,
        required : true,
        default : false
    },    
},
    {
        timestamps : true
});

const User = mongoose.model('User',userSchema);
module.exports = User;    