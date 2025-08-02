const express = require('express');
const connectDB = require('./db.js');
const cors = require('cors');
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const multer = require('multer');
const exphbs = require('express-handlebars');

const authRoutes = require('./routes/usercredential');
const mailfetchRoutes=require('./routes/mailfetcher');
const productroutes=require('./routes/productfetcher');
const favorites=require('./routes/favorites')
const app = express();
const port = 3000;



connectDB()
app.engine('handlebars', exphbs.engine());
app.set('view engine', 'handlebars');
app.set('views', './views');

app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads')); 


app.use(
  session({
    key: "userId",
    secret: "unknown",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: true,
      sameSite: 'strict'
    }
  })
);

// Use Routes
app.use('/auth', authRoutes);
app.use('/emaildata',mailfetchRoutes);
app.use('/product',productroutes);
app.use('/favorites',favorites)
// Connect DB and start server


app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: 'Multer error: ' + err.message });
  } else if (err) {
    return res.status(400).json({ error: err.message });
  }
  next();
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
  
});