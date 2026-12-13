const express = require('express');

//user-defined values
const name = process.argv[2];
const port = Number(process.argv[3]);

const app = express();
app.use(express.json()); //reads JSON data

//routes
app.get("/slow", (req, res) => {
  setTimeout(() => res.json({service: name, slow: true}), 3000)
});

app.get("/fail", (req, res) => {
  res.status(500).json({service: name, error: "boom"});
});

app.post("/echo", (req, res) => {
  res.json({service: name, body: req.body});
});

app.get("/:id", (req, res) => {
  res.json({service: name, id: req.params.id, at: new Date().toISOString() });
});

app.use((req, res) => {
  res.json({service: name, path: req.path});
});


app.listen(port, () => console.log(`${name} service listening on ${port}`));

//npm run dummy:orders