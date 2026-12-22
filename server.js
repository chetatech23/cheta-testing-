  
 require('dotenv').config();
 
 
 
 const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);


const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();

app.use(cors());
app.use(express.json());

 mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB atlas');
  })
  .catch((err) => {
    console.log('MongoDB connection error:', err);
  });
  
  const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

const User = mongoose.model('User', userSchema);

app.post('/signup', async (req, res) => {
  const email = req.body.email ? req.body.email.trim().toLowerCase() : '';
  const password = req.body.password || '';
  
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  if (!email || !password) {
    res.status(400).json({ info: 'Email and password are required' });
  }
      else if (!email.includes('@') || !email.includes('.') || email.includes(' ')) {
    res.status(400).json({ info: 'Please enter a valid email address' });
  } else if (password.length < 8) {
    res.status(400).json({ info: 'Password must be at least 8 characters' });
  } else if (!hasUpper || !hasLower || !hasNumber || !hasSymbol) {
    res.status(400).json({
      info: 'Password must include uppercase, lowercase, a number, and a symbol',
    });
  }
   else {
    const existingUser = await User.findOne({ email: email });

    if (existingUser) {
      res.status(409).json({ info: 'Email is already registered' });
    } else {
      const newUser = new User({
        email: email,
        password: password,
      });

      await newUser.save();

      console.log('Saved in DB:', email);
      res.status(201).json({ info: 'Welcome To Cheta Assist' });
    }
  }
});
  
 app.post('/login', async (req, res) => {
  const email = req.body.email ? req.body.email.trim().toLowerCase() : '';
  const password = req.body.password || '';

  if (!email || !password) {
    res.status(400).json({ info: 'Email and password are required' });
  } else if (!email.includes('@') || !email.includes('.') || email.includes(' ')) {
    res.status(400).json({ info: 'Please enter a valid email address' });
  } else {
    const foundUser = await User.findOne({ email: email });

    if (!foundUser) {
      res.status(404).json({ info: 'No account found with that email' });
    } else if (foundUser.password !== password) {
      res.status(401).json({ info: 'Incorrect password' });
    } else {
      res.status(200).json({
        info: 'Login successful',
        email: foundUser.email,
      });
    }
  }
});  



   app.delete('/delete-account', async (req, res) => {
  const email = req.body.email ? req.body.email.trim().toLowerCase() : '';

  if (!email) {
    res.status(400).json({ info: 'Email is required' });
  } else {
    const deleted = await User.deleteOne({ email: email });

    if (deleted.deletedCount === 0) {
      res.status(404).json({ info: 'Account not found' });
    } else {
      console.log('Deleted from DB:', email);
      res.status(200).json({ info: 'Account deleted' });
    }
  }
});




const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
