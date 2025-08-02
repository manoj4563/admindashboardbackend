const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const productdetail=require('../Model/productdetail')


const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Store images in uploads folder
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname)); // Unique filename
  }
});

// File filter for images only
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only images are allowed (jpeg, jpg, png, gif)'));
  }
};

// Multer upload configuration
const upload = multer({
  storage: storage,
 limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit for files
    fieldSize: 10 * 1024 * 1024 // 10MB limit for non-file fields
  }, // 5MB limit
  fileFilter: fileFilter
});

router.post('/insert', upload.single('image'), async (req, res) => {
  try {
    const {
      category,
      type,
      brand,
      productName,
      piece,
      price,
      selectedColor,
      rating
    } = req.body;

    // Validate required fields
    if (!category || !type || !brand || !productName || !piece || !price || !selectedColor || !rating || !req.file) {
      return res.status(400).json({ error: 'All fields are required, including image' });
    }

    // Parse selectedColor if it's sent as a JSON string
    let colors;
    try {
      colors = typeof selectedColor === 'string' ? JSON.parse(selectedColor) : selectedColor;
    } catch (error) {
      return res.status(400).json({ error: 'Invalid selectedColor format' });
    }

    // Create new product document
    const newProduct = new productdetail({
      category,
      type,
      brand,
      productName,
      piece: Number(piece),
      price: Number(price),
      selectedColor: colors,
      rating: Number(rating),
      image: req.file.path,
       // Store the file path
    });

    // Save to MongoDB
    await newProduct.save();
    res.status(200).json('success'); // Match the frontend's expected response
  } catch (error) {
    console.error('Error adding product:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/allproduct',async(req,res)=>{
   try {
    const products = await productdetail.find();
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
})

router.post('/allproduct',async(req,res)=>{
  const {category}=req.body;
  try {
    const products = await productdetail.find({category:category});
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
})


module.exports=router;