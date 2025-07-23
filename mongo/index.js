const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const cors = require('cors');
const path = require('path');

const Image = require('./models/Image');
const Video = require('./models/Video');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // Serve static files from the current directory

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'main.html'));
});

mongoose.connect('mongodb://127.0.0.1:27017/mediaDB', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('MongoDB connected'));

// Multer setup for file upload
const storage = multer.memoryStorage();
const upload = multer({ storage });

// --- MySQL & Auth Setup ---
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'your_jwt_secret'; // Change this to a strong secret in production

// MySQL connection pool
const db = mysql.createPool({
  host: 'localhost',
  user: 'root', // change if needed
  password: 'Ansu.0114', // change if needed
  database: 'rtedadb', // make sure this DB exists
});

// Signup route
app.post('/api/signup', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  try {
    const [rows] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
    if (rows.length > 0) return res.status(409).json({ error: 'Username already exists' });
    const hash = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hash]);
    res.json({ message: 'Signup successful' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Signup failed' });
  }
});

// Login route
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ message: 'Login successful', token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});


  

// 📤 Upload image
app.post('/api/upload-image', upload.single('media'), async (req, res) => {
  try {
    const img = new Image({
      image: {
        data: req.file.buffer,
        contentType: req.file.mimetype
      }
    });
    await img.save();
    res.send('Image uploaded successfully!');
  } catch (err) {
    res.status(500).send('Error uploading image');
  }
});

// 📤 Upload video
app.post('/api/upload-video', upload.single('media'), async (req, res) => {
  try {
    const vid = new Video({
      video: {
        data: req.file.buffer,
        contentType: req.file.mimetype
      }
    });
    await vid.save();
    res.send('Video uploaded successfully!');
  } catch (err) {
    res.status(500).send('Error uploading video');
  }
});


app.get('/api/image/:id', async (req, res) => {
  const img = await Image.findById(req.params.id);
  if (!img) return res.status(404).send('Image not found');
  res.set('Content-Type', img.image.contentType);
  res.send(img.image.data);
});


app.get('/api/video/:id', async (req, res) => {
  const vid = await Video.findById(req.params.id);
  if (!vid) return res.status(404).send('Video not found');
  res.set('Content-Type', vid.video.contentType);
  res.send(vid.video.data);
});



app.get('/api/images', async (req, res) => {
  const images = await Image.find({}, { image: 0 }).sort({ uploadedAt: -1 });
  res.json(images);
});



app.get('/api/videos', async (req, res) => {
  const videos = await Video.find({}, { video: 0 }).sort({ uploadedAt: -1 });
  res.json(videos);
});




app.listen(5000, () => console.log('Server running on http://localhost:5000'));
