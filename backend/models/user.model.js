const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    username : String,
    password : String,
    projectId : [{
        type : mongoose.Schema.Types.ObjectId,
        ref : "Project"
    }]
})

module.exports = mongoose.model("User",userSchema)