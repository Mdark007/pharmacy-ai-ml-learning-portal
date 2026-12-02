const fs = require('fs');
let content = fs.readFileSync('src/app/dashboard/page.tsx', 'utf8');

content = content.replace(/from '\.\.\//g, "from '../../");
content = content.replace("from '../../../providers/AppProvider'", "from '../../providers/AppProvider'");

fs.writeFileSync('src/app/dashboard/page.tsx', content);
