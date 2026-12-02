const fs = require('fs');

let dashboard = fs.readFileSync('src/app/dashboard/page.tsx', 'utf8');
const lucideImportMatch = dashboard.match(/import\s+\{([^}]+)\}\s+from\s+'lucide-react';/);

if (lucideImportMatch) {
  const lucideImports = lucideImportMatch[1];
  let page = fs.readFileSync('src/app/page.tsx', 'utf8');
  page = page.replace(/import\s+\{([^}]+)\}\s+from\s+'lucide-react';/, "import {" + lucideImports + "} from 'lucide-react';");
  fs.writeFileSync('src/app/page.tsx', page);
}
