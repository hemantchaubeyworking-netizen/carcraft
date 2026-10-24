from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from .models import User


class AccountsAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.register_url = reverse('auth-register')
        self.login_url = reverse('auth-login')
        self.profile_url = reverse('auth-profile')

    def test_customer_registration_and_login(self):
        payload = {
            'name': 'Vikram Malhotra',
            'email': 'vikram@example.com',
            'phone': '+91 98765 11223',
            'password': 'SecurePassword@123',
            'password_confirm': 'SecurePassword@123',
            'address': 'Koramangala 4th Block',
            'city': 'Bengaluru'
        }
        res = self.client.post(self.register_url, payload)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn('tokens', res.data)
        self.assertNotIn('password', res.data['user'])

        # Test login
        login_res = self.client.post(self.login_url, {
            'email': 'vikram@example.com',
            'password': 'SecurePassword@123'
        })
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.assertIn('access', login_res.data['tokens'])

        # Test profile with token
        token = login_res.data['tokens']['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        profile_res = self.client.get(self.profile_url)
        self.assertEqual(profile_res.status_code, status.HTTP_200_OK)
        self.assertEqual(profile_res.data['email'], 'vikram@example.com')
        self.assertEqual(profile_res.data['role'], 'CUSTOMER')
