import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Сервер работает 🚀');
});

app.post('/login', (req, res) => {
  const { username } = req.body;
  res.json({ message:` Привет, ${username}!` });
});

app.listen(3000, () => {
  console.log('Сервер запущен: http://localhost:3000');
});