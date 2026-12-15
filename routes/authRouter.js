const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../model/user');

//Signup
router.post('/signup', async (req, res, next) => {
    try {
        const { username, email, password } = req.body;
        const user =await User.create({ username, email, password });
        res.status(201).json({ message: 'User created successfully'});
    }
    catch (error) {
        next(error);
    }
});

//Login
router.post('/login', async (req, res, next) => {
    try {
        const {identifier, password } = req.body;
        const user=await User.findOne({
             $or: [{ email: identifier }, { username: identifier }]
             });
             if(!user)|| !(await user.comparePassword(password)){
                return res.status(401).json({ message: 'Invalid credentials' });
                }

                const token=jwt.sign({
                    id:user._id, email:user.email, username:user.username
                ],process.env.JWT_SECRET,{expiresIn:'1h'});
                res.status(200).json({ token });
    }


                })

