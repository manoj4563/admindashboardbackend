const mongoose = require('mongoose');

const url = 'mongodb://localhost:27017/Analyzer'; 

async function connectDB() {
  try {
    await mongoose.connect(url, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB via Mongoose');
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
}

module.exports = connectDB;