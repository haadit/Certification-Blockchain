// Quick verification script to check if routes are loading correctly
const certificatesRouter = require('./routes/certificates');

console.log('\n=== Verifying Certificate Routes ===\n');
console.log('Router loaded:', !!certificatesRouter);
console.log('Router stack length:', certificatesRouter.stack?.length || 0);
console.log('\nRegistered routes:\n');

certificatesRouter.stack.forEach((middleware, index) => {
  if (middleware.route) {
    const methods = Object.keys(middleware.route.methods).map(m => m.toUpperCase()).join(',');
    const path = middleware.route.path;
    console.log(`${index + 1}. ${methods.padEnd(8)} ${path}`);
    
    // Highlight preview route
    if (path === '/preview') {
      console.log('   ✓ PREVIEW ROUTE FOUND!');
    }
  }
});

console.log('\n=== Checking for /preview route ===');
const hasPreview = certificatesRouter.stack.some(m => 
  m.route && m.route.path === '/preview' && m.route.methods.post
);

if (hasPreview) {
  console.log('✓ POST /preview route is registered correctly!');
} else {
  console.log('✗ POST /preview route NOT FOUND!');
  console.log('   This means there\'s an issue loading the route file.');
}

console.log('\n=== Verification complete ===\n');

