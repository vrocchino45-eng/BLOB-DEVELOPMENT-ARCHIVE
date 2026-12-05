import fs from 'node:fs';
const inputPath=process.argv[2], outputPath=process.argv[3];
fs.copyFileSync(inputPath, outputPath);
console.log(`Workbook export ready at ${outputPath}`);
