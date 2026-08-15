import app from './src/app.js';

const PORT = 5001;

app.listen(PORT, () => {
   console.log(`TaskFlow API running on http://localhost:${PORT}`);
});
