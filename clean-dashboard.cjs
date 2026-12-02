const fs = require('fs');
let content = fs.readFileSync('src/app/dashboard/page.tsx', 'utf8');

// Rename Component
content = content.replace('export default function App()', 'export default function DashboardPage()');

// Delete landingUI block completely
const landingStart = content.indexOf('const landingUI = (');
const dashboardStart = content.indexOf('const dashboardUI = (');
if (landingStart > -1 && dashboardStart > -1) {
  content = content.substring(0, landingStart) + content.substring(dashboardStart);
}

// Replace const dashboardUI = ( with return (
content = content.replace('const dashboardUI = (', 'return (');
content = content.replace(/return dashboardUI;/g, '');

// Replace react-router-dom usage if any left, but we did that in previous steps.

// Import useApp
content = "import { useApp } from '../../providers/AppProvider';\n" + content;

// Replace local state with useApp destructured state
const stateToRemove = [
  'const [student, setStudent] = useState<StudentProfile | null>(null);',
  'const [firebaseUser, setFirebaseUser] = useState<any>(null);',
  "const [theme, setTheme] = useState<'light' | 'dark'>('dark');",
  "const [activeTab, setActiveTab] = useState('overview');"
];

for (const s of stateToRemove) {
  content = content.replace(s, '');
}

// Insert useApp call right inside DashboardPage
content = content.replace(
  'export default function DashboardPage() {', 
  'export default function DashboardPage() {\n  const { student, setStudent, firebaseUser, theme, setTheme, activeTab, setActiveTab, logout } = useApp();'
);

fs.writeFileSync('src/app/dashboard/page.tsx', content);
