from decimal import Decimal
from datetime import date, timedelta
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from accounts.models import User
from .models import Service, ServiceBooking


class ServiceAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='testservice@example.com',
            password='Password@123',
            name='Rohit Sen'
        )
        self.service = Service.objects.create(
            name='Brake Inspection',
            description='Comprehensive pad and disc check',
            price=Decimal('1500.00'),
            duration='1 hour'
        )
        self.client.force_authenticate(user=self.user)

    def test_list_services(self):
        res = self.client.get('/api/services/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_book_service(self):
        payload = {
            'service': self.service.id,
            'vehicle': 'Honda City 2023',
            'booking_date': (date.today() + timedelta(days=2)).isoformat(),
            'booking_time': '11:00 AM',
            'notes': 'Slight squeaking on brakes'
        }
        res = self.client.post('/api/services/book/', payload)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['payment_status'], 'Pending')
