const express = require('express');
require('dotenv').config();
require('./database/database')
const userRouter = require('./routes/userRouter.js')

const PORT = process.env.PORT || 2000;

const app = express();
app.use(express.json())
app.use(userRouter);

app.listen(PORT, ()=>{
    console.log(`Server is running on PORT :${PORT}`);
})