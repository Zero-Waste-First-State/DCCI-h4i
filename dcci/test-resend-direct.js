// Test Resend directly (like their Node.js example)
// Run this with: node test-resend-direct.js

// Node.js 18+ has fetch built-in, no need for node-fetch

async function testResendDirect() {
  const apiKey = 're_R7JLbZ9D_CM3i3eSfqgvqnrfGeWmPtBZb'; // Your API key
  
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'alerts@plasticfreedelaware.org',
        to: 'manuelmena8@gmail.com',
        subject: 'Test from Node.js',
        html: '<p>This is a test email sent directly from Node.js!</p>'
      })
    });

    if (response.ok) {
      const result = await response.json();
      console.log('✅ Email sent successfully!');
      console.log('Email ID:', result.id);
    } else {
      const error = await response.text();
      console.log('❌ Error:', response.status, error);
    }
  } catch (error) {
    console.log('❌ Network error:', error.message);
  }
}

testResendDirect();
