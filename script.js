const express = require('express');
const app = express();
const ejs = require('ejs');
const path = require('path');
const fs = require('fs');

app.set('view engine', 'ejs');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// ✅ HOME ROUTE — show list of created files with title + desc preview
app.get('/', (req, res) => {
  fs.readdir('./files', function (err, files) {
    if (err) {
      console.error(err);
      return res.status(500).send('Error reading files');
    }

    // ✅ Read each file content to show preview and title
    const fileData = files.map(file => {
      const content = fs.readFileSync(`./files/${file}`, 'utf-8');
      return {
        title: path.parse(file).name, // remove .txt
        desc: content.substring(0, 100) + (content.length > 100 ? '...' : ''), // preview
        _id: path.parse(file).name    // use filename as id
      };
    });

    res.render('index', { files: fileData });
  });
});

// ✅ CREATE ROUTE — create new text file from form data
app.post('/create', (req, res) => {
  const fileName = req.body.title.replace(/\s+/g, ""); // sanitize file name
  const filePath = path.join(__dirname, 'files', `${fileName}.txt`);

  fs.writeFile(filePath, req.body.desc, function (err) {
    if (err) {
      console.error(err);
      return res.status(500).send('Error creating file');
    }
    res.redirect('/'); // redirect after file creation
  });
});

// ✅ READ ROUTE — view full content of a specific file
app.get('/files/:filename', (req, res) => {
  const filePath = path.join(__dirname, 'files', req.params.filename);

  fs.readFile(filePath, 'utf-8', (err, data) => {
    if (err) {
      console.error(err);
      return res.status(404).send('File not found');
    }
    res.render('shows', { filename: req.params.filename, filedata: data });
  });
});

// ✅ EDIT PAGE — render edit form
app.get('/edit/:filename', (req, res) => {
  res.render('edit', { filename: req.params.filename });
});

// ✅ UPDATE FILE — rename file
app.post('/edit', function (req, res) {
  const oldPath = path.join(__dirname, 'files', req.body.previous);
  const newPath = path.join(__dirname, 'files', req.body.new);

  fs.rename(oldPath, newPath, function (err) {
    if (err) {
      console.error(err);
      return res.status(500).send('Error renaming file');
    }
    res.redirect('/');
  });
});

// ✅ DELETE FILE ROUTE
app.get('/delete', function (req, res) {
  const filename = req.query.filename; // e.g., /delete?filename=test.txt

  if (!filename) {
    console.log('❌ No filename provided for deletion');
    return res.status(400).send('Filename required');
  }

  const filePath = path.join(__dirname, 'files', filename);

  fs.unlink(filePath, (err) => {
    if (err) {
      console.error('Error deleting file:', err);
      return res.status(500).send('Error deleting file');
    }

    console.log(`✅ Successfully deleted ${filename}`);
    res.redirect('/');
  });
});

// ✅ DEFAULT ERROR HANDLER
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

// ✅ START SERVER
app.listen(3000, () => {
  console.log('🚀 Server is running on port 3000');
});
