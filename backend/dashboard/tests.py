from decimal import Decimal
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from accounts.models import User
from vehicles.models import Vehicle
from orders.models import Order


class DashboardAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(
            email='admin@carcrafttest.com',
            password='Password@123',
            name='Test Admin'
        )
        self.customer = User.objects.create_user(
            email='normalcust@carcrafttest.com',
            password='Password@123',
            name='Normal Customer'
        )
        self.vehicle = Vehicle.objects.create(
            brand='Toyota',
            model='Innova Crysta',
            variant='ZX',
            year=2026,
            price=Decimal('2800000.00'),
            fuel_type='Diesel',
            transmission='Automatic',
            body_type='MUV',
            stock_status='SOLD'
        )
        Order.objects.create(
            customer=self.customer,
            vehicle=self.vehicle,
            amount=self.vehicle.price,
            status='Confirmed',
            payment_status='Paid'
        )

    def test_customer_cannot_access_dashboard(self):
        self.client.force_authenticate(user=self.customer)
        res = self.client.get('/api/dashboard/summary/')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_access_dashboard_summary_and_sales(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/dashboard/summary/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['cars_sold'], 1)
        self.assertEqual(res.data['total_sales'], 1)
        self.assertEqual(res.data['total_revenue'], 2800000.0)

        sales_res = self.client.get('/api/dashboard/sales/')
        self.assertEqual(sales_res.status_code, status.HTTP_200_OK)
        self.assertIn('months', sales_res.data)
        self.assertIn('sales_by_brand', sales_res.data)
