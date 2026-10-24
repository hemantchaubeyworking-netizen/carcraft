from decimal import Decimal
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from accounts.models import User
from vehicles.models import Vehicle
from orders.models import Order
from .models import Payment


class PaymentAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.customer = User.objects.create_user(
            email='paytester@example.com',
            password='Password@123',
            name='Deepak Joshi'
        )
        self.vehicle = Vehicle.objects.create(
            brand='Tata',
            model='Safari',
            variant='Accomplished',
            year=2026,
            price=Decimal('2600000.00'),
            fuel_type='Diesel',
            transmission='Automatic',
            body_type='SUV',
            stock_status='AVAILABLE'
        )
        self.order = Order.objects.create(
            customer=self.customer,
            vehicle=self.vehicle,
            amount=self.vehicle.price,
            status='Pending',
            payment_status='Pending'
        )
        self.client.force_authenticate(user=self.customer)

    def test_payment_create_and_verify(self):
        # 1. Create payment order
        res = self.client.post('/api/payments/create-order/', {
            'amount': '2600000.00',
            'payment_type': 'VEHICLE',
            'order_id': self.order.id
        })
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn('razorpay_order_id', res.data)
        rzp_order_id = res.data['razorpay_order_id']

        # 2. Verify payment
        verify_res = self.client.post('/api/payments/verify/', {
            'razorpay_order_id': rzp_order_id,
            'razorpay_payment_id': 'pay_mock_success_777',
            'razorpay_signature': 'sig_mock_success_777'
        })
        self.assertEqual(verify_res.status_code, status.HTTP_200_OK)
        
        # Verify database state
        self.order.refresh_from_db()
        self.vehicle.refresh_from_db()
        self.assertEqual(self.order.payment_status, 'PAID')
        self.assertEqual(self.vehicle.stock_status, 'SOLD')
