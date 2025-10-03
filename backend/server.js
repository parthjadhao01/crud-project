const express = require('express')
const User = require('./models/user.model')
const generateJWT = require('./utils/generateJWT')
const connectDB = require('./config/db')
const bcrypt = require('bcrypt')
const app = express()
const port = 3000
const projectRouter = require("./routes/project.routes")
const taskRouter = require("./routes/task.router")
const dotenv = require("dotenv")
const cors = require("cors")
const { protect } = require('./middleware/auth')

dotenv.config();
connectDB()

app.use(express.json())
app.use(cors())

app.get('/', (req, res) => {
  res.send('Server is running')
})

app.post("/api/users/register",async (req,res)=>{
  const {username,password} = req.body
  const userExist = await User.findOne({username});
  if (userExist) return res.status(400).json({message : "User already exists"})
  
  const hashedPassword = await bcrypt.hash(password,10);
  const user = await User.create({username,password : hashedPassword})

  res.json({
    _id : user._id,
    username : user.username,
    token : generateJWT(user._id)
  })
})

app.post("/api/users/login",async(req,res)=>{
  const {username,password} = req.body;
  const user = await User.findOne({username});
  if (user && (await bcrypt.compare(password,user.password))) {
    res.json({
      _id : user._id,
      username : user.username,
      token : generateJWT(user._id)
    })
  }else{
    res.status(401).json({message : "Invalid credentials"})
  }
})

app.get("/api/users/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("projectId", "title description _id");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      _id: user._id,
      username: user.username,
      projects: user.projectId,
    });
  } catch (error) {
    console.error("Error fetching user details:", error);
    res.status(500).json({ message: "Server error" });
  }
});


app.use("/api/projects",projectRouter)
app.use("/api/tasks",taskRouter)

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})