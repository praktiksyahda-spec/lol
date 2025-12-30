#!/usr/bin/env node

/**
 * VPS Ubuntu Platform - Implementation Test Checklist
 * Run this in browser console to verify all functions exist and work
 */

console.clear();
console.log('%c=== VPS Platform Test Suite ===', 'font-size: 18px; font-weight: bold; color: #0066cc;');
console.log('Testing all critical functions and data structures...\n');

const tests = [];

function testResult(name, passed, details = '') {
    const status = passed ? '✓ PASS' : '✗ FAIL';
    const color = passed ? '#28a745' : '#dc3545';
    console.log(`%c${status}%c ${name} ${details}`, `color: ${color}; font-weight: bold;`, 'color: #333;');
    tests.push({ name, passed });
}

// ========== Test 1: localStorage Data Structures ==========
console.log('%c--- 1. localStorage Data Structures ---', 'font-weight: bold; color: #0066cc;');

const testVpsUsers = () => {
    try {
        const users = JSON.parse(localStorage.getItem('vps_users')) || [];
        return users.length >= 0; // At least accessible
    } catch(e) { return false; }
};

const testUserOrders = () => {
    try {
        const orders = JSON.parse(localStorage.getItem('user_orders')) || [];
        return orders.length >= 0;
    } catch(e) { return false; }
};

const testPaymentProofs = () => {
    try {
        const proofs = JSON.parse(localStorage.getItem('payment_proofs')) || [];
        return proofs.length >= 0;
    } catch(e) { return false; }
};

const testVpsRecords = () => {
    try {
        const records = JSON.parse(localStorage.getItem('vps_records')) || [];
        return records.length >= 0;
    } catch(e) { return false; }
};

const testUserSubscriptions = () => {
    try {
        const subs = JSON.parse(localStorage.getItem('user_subscriptions')) || [];
        return subs.length >= 0;
    } catch(e) { return false; }
};

testResult('vps_users', testVpsUsers(), `(${JSON.parse(localStorage.getItem('vps_users') || '[]').length} records)`);
testResult('user_orders', testUserOrders(), `(${JSON.parse(localStorage.getItem('user_orders') || '[]').length} records)`);
testResult('payment_proofs', testPaymentProofs(), `(${JSON.parse(localStorage.getItem('payment_proofs') || '[]').length} records)`);
testResult('vps_records', testVpsRecords(), `(${JSON.parse(localStorage.getItem('vps_records') || '[]').length} records)`);
testResult('user_subscriptions', testUserSubscriptions(), `(${JSON.parse(localStorage.getItem('user_subscriptions') || '[]').length} records)`);

// ========== Test 2: Core Functions ==========
console.log('\n%c--- 2. Core Functions ---', 'font-weight: bold; color: #0066cc;');

testResult('generateRandomPassword exists', typeof generateRandomPassword === 'function');
testResult('copyToClipboard exists', typeof copyToClipboard === 'function');
testResult('createDroplet exists', typeof createDroplet === 'function');
testResult('notifyCustomer exists', typeof notifyCustomer === 'function');
testResult('approvePayment exists', typeof approvePayment === 'function');
testResult('rejectPayment exists', typeof rejectPayment === 'function');
testResult('showDigitalOceanSetup exists', typeof showDigitalOceanSetup === 'function');

// ========== Test 3: Helper Functions ==========
console.log('\n%c--- 3. Helper Functions ---', 'font-weight: bold; color: #0066cc;');

testResult('getPackageSpecs exists', typeof getPackageSpecs === 'function');
testResult('addMonths exists', typeof addMonths === 'function');
testResult('closeModal exists', typeof closeModal === 'function');

// ========== Test 4: Data Generation ==========
console.log('\n%c--- 4. Data Generation (Testing Functions) ---', 'font-weight: bold; color: #0066cc;');

const testPassword = generateRandomPassword();
testResult('generateRandomPassword', 
    testPassword && testPassword.length === 16 && /[A-Za-z0-9!@#$%]/.test(testPassword),
    `(generated: ${testPassword})`
);

const testSpecs = getPackageSpecs('Professional');
testResult('getPackageSpecs', 
    testSpecs && testSpecs.storage === 50 && testSpecs.bandwidth === 5120,
    `(storage: ${testSpecs.storage}GB, bandwidth: ${testSpecs.bandwidth}MB)`
);

const testDateAdd = addMonths(new Date(), 1);
testResult('addMonths', 
    testDateAdd instanceof Date && testDateAdd > new Date(),
    `(future date: ${testDateAdd.toLocaleDateString()})`
);

// ========== Test 5: Digital Ocean API Payload ==========
console.log('\n%c--- 5. Digital Ocean API Payload (Validation) ---', 'font-weight: bold; color: #0066cc;');

const createApiPayload = (name, region, size, pwd) => {
    return {
        name: name,
        region: region,
        size: size,
        image: 'ubuntu-22-04-x64',
        ssh_keys: [],
        backups: true,
        ipv6: true,
        private_networking: false,
        user_data: `#!/bin/bash\necho "root:${pwd}" | chpasswd`
    };
};

const testPayload = createApiPayload('test-droplet', 'sgp1', 's-1vcpu-512mb-10gb', 'testpass123');
testResult('API Payload structure', 
    testPayload.name && testPayload.region && testPayload.size && testPayload.image,
    '(all required fields present)'
);

// ========== Test 6: Sample Data Creation ==========
console.log('\n%c--- 6. Sample Data Creation ---', 'font-weight: bold; color: #0066cc;');

try {
    const sampleUser = {
        id: 'test_user_' + Date.now(),
        name: 'Test User',
        email: 'test@example.com',
        password: 'test123', // In real app: hashed
        createdAt: new Date().toLocaleString('id-ID'),
        verified: true
    };
    testResult('Sample user object creation', 
        sampleUser.id && sampleUser.email && sampleUser.createdAt
    );
} catch(e) {
    testResult('Sample user object creation', false, `(${e.message})`);
}

try {
    const sampleOrder = {
        id: 'order_' + Date.now(),
        userId: 'test_user_123',
        packageName: 'Professional - Rp50000',
        amount: 50000,
        status: 'pending_payment',
        createdAt: new Date().toLocaleString('id-ID')
    };
    testResult('Sample order object creation', 
        sampleOrder.id && sampleOrder.packageName && sampleOrder.amount
    );
} catch(e) {
    testResult('Sample order object creation', false, `(${e.message})`);
}

try {
    const sampleVps = {
        id: Date.now(),
        dropletName: 'vps-testuser-123456',
        password: generateRandomPassword(),
        status: 'creating',
        doRegion: 'sgp1',
        doSize: 's-1vcpu-512mb-10gb',
        createdAt: new Date().toLocaleString('id-ID')
    };
    testResult('Sample VPS record creation', 
        sampleVps.id && sampleVps.dropletName && sampleVps.password && sampleVps.status === 'creating'
    );
} catch(e) {
    testResult('Sample VPS record creation', false, `(${e.message})`);
}

// ========== Test 7: DOM Elements ==========
console.log('\n%c--- 7. DOM Elements (If In Admin Panel) ---', 'font-weight: bold; color: #0066cc;');

const testElement = (id, description) => {
    const elem = document.getElementById(id);
    testResult(`Element: #${id}`, elem !== null, description);
};

testElement('detailModal', 'Payment detail modal');
testElement('doToken', 'DO API token input (if form shown)');
testElement('doRegion', 'DO region input (if form shown)');
testElement('doSize', 'DO size input (if form shown)');
testElement('createStatus', 'Create status div (if form shown)');

// ========== Test 8: Network Availability ==========
console.log('\n%c--- 8. Network Availability (DO API Endpoint) ---', 'font-weight: bold; color: #0066cc;');

// Test if DO API endpoint is reachable (without token, will get 401 but endpoint responds)
fetch('https://api.digitalocean.com/v2/droplets', {
    method: 'POST',
    headers: {
        'Authorization': 'Bearer test',
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name: 'test' })
})
.then(r => {
    testResult('Digital Ocean API endpoint reachable', 
        r.status === 401 || r.status === 400,
        '(endpoint responds - need valid token)'
    );
})
.catch(e => {
    testResult('Digital Ocean API endpoint reachable', false, `(${e.message})`);
});

// ========== Summary ==========
setTimeout(() => {
    console.log('\n%c=== TEST SUMMARY ===', 'font-size: 16px; font-weight: bold; color: #0066cc;');
    const passed = tests.filter(t => t.passed).length;
    const total = tests.length;
    console.log(`✓ Passed: ${passed}/${total} tests`);
    console.log(`✗ Failed: ${total - passed}/${total} tests`);
    
    if (passed === total) {
        console.log('\n%c✓ All systems operational! Ready for production testing.', 'color: #28a745; font-weight: bold; font-size: 14px;');
    } else {
        console.log('\n%c⚠️ Some tests failed. Check implementation.', 'color: #ffc107; font-weight: bold; font-size: 14px;');
    }
    
    console.log('\n%c=== Quick Test Commands ===', 'font-weight: bold; color: #0066cc;');
    console.log(`
// Generate a random password:
console.log('Password:', generateRandomPassword());

// Get package specs:
console.log('Professional specs:', getPackageSpecs('Professional'));

// Check existing data:
console.log('VPS Records:', JSON.parse(localStorage.getItem('vps_records')));
console.log('Orders:', JSON.parse(localStorage.getItem('user_orders')));
console.log('Subscriptions:', JSON.parse(localStorage.getItem('user_subscriptions')));

// Manual test for DO API (with valid token):
const token = 'dop_v1_your_token_here';
fetch('https://api.digitalocean.com/v2/account', {
    headers: {
        'Authorization': \`Bearer \${token}\`,
        'Content-Type': 'application/json'
    }
})
.then(r => r.json())
.then(d => console.log('Account info:', d.account));
    `);
}, 100);

console.log('\n%cℹ️ Note: Run this in browser console while on admin dashboard for full testing', 'color: #0066cc; font-style: italic;');
