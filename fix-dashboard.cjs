const fs = require('fs');
let content = fs.readFileSync('src/app/dashboard/page.tsx', 'utf8');

if (!content.includes('"use client"')) {
  content = '"use client";\n' + content;
}

const tabRegex = /const \[activeTab, setActiveTab\] = useState.*?;/g;
content = content.replace(tabRegex, '');

// Since the theme useState spans multiple lines, we can use a simpler replacement
content = content.replace("const [theme, setTheme] = useState<'dark' | 'light'>(() => {\n    return (localStorage.getItem('pharmacy_theme') as 'dark' | 'light') || 'dark';\n  });", '');

fs.writeFileSync('src/app/dashboard/page.tsx', content);
