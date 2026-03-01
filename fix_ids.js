const fs = require('fs');
const file = './store/backend/database/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
let count = 1;
data.forEach(p => {
    if (p.id) {
        p.id = 'ed' + String(count).padStart(3, '0');
        count++;
    }
});
fs.writeFileSync(file, JSON.stringify(data, null, 4));
console.log('Fixed IDs!');
