from decimal import Decimal
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from .models import Vehicle, VehicleColor


class VehicleAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.vehicle = Vehicle.objects.create(
            brand='Hyundai',
            model='Creta',
            variant='SX',
            year=2026,
            price=Decimal('1850000.00'),
            fuel_type='Petrol',
            transmission='Automatic',
            body_type='SUV',
            stock_status='AVAILABLE',
            is_featured=True
        )
        VehicleColor.objects.create(vehicle=self.vehicle, name='Titan Grey', hex_code='#708090')

    def test_vehicle_list(self):
        res = self.client.get('/api/vehicles/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        results = res.data.get('results', res.data) if isinstance(res.data, dict) else res.data
        self.assertGreaterEqual(len(results), 1)

    def test_vehicle_filter_by_brand(self):
        res = self.client.get('/api/vehicles/?brand=Hyundai')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        results = res.data.get('results', res.data) if isinstance(res.data, dict) else res.data
        self.assertTrue(all(v['brand'].lower() == 'hyundai' for v in results))
