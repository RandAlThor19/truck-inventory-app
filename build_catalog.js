const fs = require('fs');

const content = fs.readFileSync('C:\\Users\\User\\.gemini\\antigravity\\brain\\b3ba69f9-eb58-4853-a11e-672ff463c082\\.system_generated\\steps\\280\\content.md', 'utf8');

const lines = content.split('\n');

const parts = [];

// Start at line 5 (index 4) which is the header, so start data at index 5.
for (let i = 5; i < lines.length; i++) {
    let line = lines[i].trim();
    if (!line) continue;
    
    const cells = [];
    let inQuotes = false;
    let currentCell = '';
    for(let j=0; j<line.length; j++) {
        if (line[j] === '"') {
            if (inQuotes && line[j+1] === '"') {
                currentCell += '"';
                j++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (line[j] === ',' && !inQuotes) {
            cells.push(currentCell);
            currentCell = '';
        } else {
            currentCell += line[j];
        }
    }
    cells.push(currentCell);
    
    if (cells.length >= 2) {
        const itemId = cells[0].trim();
        const itemDesc = cells[1].trim();
        if (itemId && itemDesc && itemId !== 'Item ID') {
            parts.push({ id: itemId, desc: itemDesc });
        }
    }
}

const jsContent = `const masterPartsCatalog = ${JSON.stringify(parts, null, 2)};\n`;
fs.writeFileSync('parts-catalog.js', jsContent);
console.log('Generated parts-catalog.js with ' + parts.length + ' parts.');
