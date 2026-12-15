const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Create payment intent for registration
exports.createPaymentIntent = async (amount, currency = 'USD', metadata = {}) => {
  const paymentIntent = await stripe.paymentIntents.create({
    amount: amount * 100, // amount in cents
    currency,
    payment_method_types: ['card'],
    metadata,
    automatic_payment_methods: { enabled: true },
  });
  return paymentIntent;
};

// Retrieve payment intent
exports.retrievePaymentIntent = async (intentId) => {
  return await stripe.paymentIntents.retrieve(intentId);
};

// Create checkout session (for simple redirect flow)
exports.createCheckoutSession = async (amount, currency, successUrl, cancelUrl, metadata = {}) => {
  const session = await stripe.redirectToCheckout({
    lineItems: [{
      price_data: {
        currency,
        product_data: { name: 'Event Registration' },
        unit_amount: amount * 100,
      },
      quantity: 1,
    }],
    success_url: successUrl,
    cancel_url: cancelUrl,
    customer_email: metadata.email,
    metadata,
  });
  return session;
};

// Webhook handler for payment events
exports.handleWebhook = async (rawBody, sig, webhookSecret) => {
  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
  } catch (err) {
    console.log(`Webhook signature verification failed.`, err.message);
    return { error: true };
  }

  // Handle successful payment
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    // Update registration status
    await updateRegistrationStatus(paymentIntent.metadata.registrationId, true);
    // Generate receipt
    await generateReceipt(paymentIntent);
    // Send confirmation email
    await sendConfirmationEmail(paymentIntent);
  }

  return { received: true };
};

async function updateRegistrationStatus(registrationId, paid) {
  await fetch(`http://localhost:3001/api/registrations/${registrationId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paid })
  });
}

async function generateReceipt(paymentIntent) {
  // In a real app, generate PDF receipt with branding
  console.log('Receipt generated for', paymentIntent.id);
}

async function sendConfirmationEmail(paymentIntent) {
  // Send confirmation email with receipt and certificate
  console.log('Confirmation email sent for', paymentIntent.id);
}

module.exports = {
  createPaymentIntent,
  retrievePaymentIntent,
  createCheckoutSession,
  handleWebhook,
};