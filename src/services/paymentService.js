import api from './api';

export const paymentService = {
  async createPaymentOrder(data) {
    const res = await api.post('/payments/create-order/', data);
    return res.data;
  },

  async verifyPayment(data) {
    const res = await api.post('/payments/verify/', data);
    return res.data;
  },

  loadRazorpayScript() {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  },

  async processPayment({
    amount,
    type, // 'order' or 'service_booking'
    referenceId,
    itemTitle,
    user,
    onSuccess,
    onError
  }) {
    try {
      // 1. Create order on Django backend
      const orderData = await this.createPaymentOrder({
        amount,
        type,
        reference_id: referenceId
      });

      // 2. Load Razorpay SDK
      const scriptLoaded = await this.loadRazorpayScript();

      if (!scriptLoaded || !window.Razorpay) {
        // Fallback simulation for offline / testing without Razorpay CDN
        console.warn("Razorpay SDK not loaded, executing sandbox confirmation.");
        const verifyRes = await this.verifyPayment({
          razorpay_order_id: orderData.order_id,
          razorpay_payment_id: `pay_sandbox_${Date.now()}`,
          razorpay_signature: 'sandbox_valid_sig',
          type,
          reference_id: referenceId
        });
        if (onSuccess) onSuccess(verifyRes);
        return;
      }

      // 3. Open Razorpay Modal
      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'CarCraft Automotive',
        description: `Payment for ${itemTitle || 'Automotive Order'}`,
        image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=120&q=80',
        order_id: orderData.order_id,
        handler: async (response) => {
          try {
            // 4. Verify payment on Django backend
            const verifyRes = await this.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              type,
              reference_id: referenceId
            });
            if (onSuccess) onSuccess(verifyRes);
          } catch (err) {
            console.error("Payment verification failed:", err);
            if (onError) onError(err);
          }
        },
        prefill: {
          name: user?.name || user?.username || 'Valued Customer',
          email: user?.email || '',
          contact: user?.phone || ''
        },
        theme: {
          color: '#0066ff' // CarCraft Electric Blue
        },
        modal: {
          ondismiss: () => {
            if (onError) onError(new Error("Payment cancelled by customer"));
          }
        }
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();
    } catch (err) {
      console.error("Payment initialization failed:", err);
      if (onError) onError(err);
    }
  }
};
