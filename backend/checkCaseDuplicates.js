// checkCaseDuplicates.js
import fs from "fs";
import path from "path";

function findDuplicates(dir, seen = {}) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      findDuplicates(fullPath, seen);
    } else {
      const lower = file.toLowerCase();
      if (seen[lower] && seen[lower] !== file) {
        console.log(`⚠️ Case conflict: "${seen[lower]}" vs "${file}"`);
      } else {
        seen[lower] = file;
      }
    }
  }
}

findDuplicates("./");
