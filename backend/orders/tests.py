from decimal import Decimal
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from accounts.models import User
from vehicles.models import Vehicle
from .models import Order


class OrderAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.customer = User.objects.create_user(
            email='ordercustomer@example.com',
            password='Password@123',
            name='Kavita Krishnan'
        )
        self.vehicle = Vehicle.objects.create(
            brand='Kia',
            model='Seltos',
            variant='GTX+',
            year=2026,
            price=Decimal('1950000.00'),
            fuel_type='Petrol',
            transmission='Automatic',
            body_type='SUV',
            stock_status='AVAILABLE'
        )
        self.client.force_authenticate(user=self.customer)

    def test_create_vehicle_order(self):
        payload = {
            'vehicle': self.vehicle.id,
            'selected_color': 'Aurora Black',
            'delivery_address': 'MG Road',
            'city': 'Bengaluru',
            'pincode': '560001'
        }
        res = self.client.post('/api/orders/', payload)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(float(res.data['amount']), 1950000.0)
        self.assertEqual(res.data['status'], 'Pending')
