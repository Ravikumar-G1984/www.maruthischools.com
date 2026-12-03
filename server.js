const express = require('express');
const path = require('path');
const app = express();

// ಮುಖ್ಯ ಫೋಲ್ಡರ್‌ನಲ್ಲಿರುವ HTML, ಚಿತ್ರಗಳು ಮತ್ತು ಇತರ ಫೈಲ್‌ಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು
app.use(express.static(__dirname));

// ಯಾರಾದರೂ ವೆಬ್‌ಸೈಟ್ ತೆರೆದಾಗ index.html ತೋರಿಸಲು
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
