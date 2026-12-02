const fs = require('fs');
let content = fs.readFileSync('src/components/AuthModal.tsx', 'utf8');

// Replace name
content = content.replace(/AuthModal/g, 'AuthCard');

// Remove isOpen and onClose props from interface and destructuring
content = content.replace(/isOpen: boolean;\n/g, '');
content = content.replace(/onClose: \(\) => void;\n/g, '');
content = content.replace(/isOpen,\n/g, '');
content = content.replace(/onClose,\n/g, '');

// The onAuthSuccess is not strictly needed since we use AppProvider and router.push
content = content.replace(/onAuthSuccess: \(.*?\) => void;\n/g, '');
content = content.replace(/onAuthSuccess,\n/g, '');
content = content.replace(/onAuthSuccess\(dbProfile\);/g, "router.push('/dashboard');");

// Add useRouter
content = content.replace("import React, { useState } from 'react';", "import React, { useState } from 'react';\nimport { useRouter } from 'next/navigation';");
content = content.replace("initialMode = 'signin'\n}) => {", "initialMode = 'signin'\n}) => {\n  const router = useRouter();");

// Remove AnimatePresence and the fixed wrapper
content = content.replace(/<AnimatePresence>.*?<div className="fixed.*?">/s, '<div className="w-full max-w-md">');
content = content.replace(/<\/AnimatePresence>/g, '</div>');

// Remove the close button
content = content.replace(/<button\s+onClick=\{onClose\}.*?<\/button>/s, '');

// Also change setMode links to be actual Next.js router links or router.push
content = content.replace(/setMode\('signup'\)/g, "router.push('/register')");
content = content.replace(/setMode\('signin'\)/g, "router.push('/login')");
content = content.replace(/setMode\('forgot_password'\)/g, "router.push('/forgot-password')");

fs.writeFileSync('src/components/AuthCard.tsx', content);
