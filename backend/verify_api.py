import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from accounts.models import User
from vehicles.models import Vehicle
from services.models import Service

client = APIClient()

print("========================================")
print("RUNNING CARCRAFT BACKEND API TEST SUITE")
print("========================================")

# 1. Test GET /api/vehicles/
resp = client.get('/api/vehicles/')
assert resp.status_code == 200, f"GET /api/vehicles/ failed: {resp.status_code} - {resp.data}"
results = resp.data.get('results', resp.data) if isinstance(resp.data, dict) else resp.data
print(f"[PASS] GET /api/vehicles/ -> Status 200, Count: {len(results)}")
first_vehicle = results[0] if results else None
assert first_vehicle is not None, "No vehicles returned"
assert 'colors' in first_vehicle and 'images' in first_vehicle, "Vehicle missing images or colors"
print(f"       Sample Vehicle: {first_vehicle['brand']} {first_vehicle['model']} - INR{first_vehicle['price']}")

# 2. Test GET /api/services/
resp = client.get('/api/services/')
assert resp.status_code == 200, f"GET /api/services/ failed: {resp.status_code} - {resp.data}"
srv_results = resp.data.get('results', resp.data) if isinstance(resp.data, dict) else resp.data
print(f"[PASS] GET /api/services/ -> Status 200, Count: {len(srv_results)}")
first_service = srv_results[0] if srv_results else None

# 3. Test POST /api/auth/register/
new_customer_email = "test.shopper.2026@carcraft.com"
User.objects.filter(email=new_customer_email).delete()

reg_data = {
    "name": "Arjun Singhania",
    "email": new_customer_email,
    "phone": "+91 98888 77777",
    "password": "Password@123",
    "password_confirm": "Password@123",
    "address": "42 Marine Drive",
    "city": "Mumbai"
}
resp = client.post('/api/auth/register/', reg_data, format='json')
assert resp.status_code == 201, f"POST /api/auth/register/ failed: {resp.status_code} - {resp.data}"
print(f"[PASS] POST /api/auth/register/ -> Status 201, Registered user: {resp.data['user']['email']}")
cust_token = resp.data['tokens']['access']

# 4. Test POST /api/auth/login/
login_data = {
    "email": new_customer_email,
    "password": "Password@123"
}
resp = client.post('/api/auth/login/', login_data, format='json')
assert resp.status_code == 200, f"POST /api/auth/login/ failed: {resp.status_code} - {resp.data}"
print(f"[PASS] POST /api/auth/login/ -> Status 200, Logged in: {resp.data['user']['name']}")

# 5. Test GET /api/auth/profile/
client.credentials(HTTP_AUTHORIZATION=f'Bearer {cust_token}')
resp = client.get('/api/auth/profile/')
assert resp.status_code == 200, f"GET /api/auth/profile/ failed: {resp.status_code} - {resp.data}"
print(f"[PASS] GET /api/auth/profile/ -> Status 200, Profile: {resp.data['email']}, City: {resp.data['city']}")

# 6. Test POST /api/appointments/
appt_data = {
    "vehicle": first_vehicle['id'],
    "name": "Arjun Singhania",
    "phone": "+91 98888 77777",
    "email": new_customer_email,
    "appointment_date": "2026-10-15",
    "appointment_time": "11:00 AM",
    "location": "Showroom",
    "passengers": 2,
    "notes": "Interested in premium sound system upgrade."
}
resp = client.post('/api/appointments/', appt_data, format='json')
assert resp.status_code == 201, f"POST /api/appointments/ failed: {resp.status_code} - {resp.data}"
print(f"[PASS] POST /api/appointments/ -> Status 201, Booking: {resp.data['appointment_id']}")

# 7. Test POST /api/services/book/
srv_data = {
    "service": first_service['id'],
    "vehicle": "Mahindra Thar Roxx 2026",
    "vehicle_number": "MH 01 CC 9999",
    "booking_date": "2026-10-20",
    "booking_time": "02:30 PM",
    "notes": "Full diagnostic check requested."
}
resp = client.post('/api/services/book/', srv_data, format='json')
assert resp.status_code == 201, f"POST /api/services/book/ failed: {resp.status_code} - {resp.data}"
booking_id = resp.data['id']
print(f"[PASS] POST /api/services/book/ -> Status 201, Booking #{booking_id}: {resp.data['booking_id']}")

# 8. Test POST /api/orders/
avail_veh = Vehicle.objects.filter(stock_status__in=['AVAILABLE', 'Available', 'In Stock']).first()
if not avail_veh:
    first_vehicle_obj = Vehicle.objects.first()
    first_vehicle_obj.stock_status = 'In Stock'
    first_vehicle_obj.save()
    avail_veh = first_vehicle_obj

order_data = {
    "vehicle": avail_veh.id,
    "selected_color": "Obsidian Black",
    "delivery_name": "Arjun Singhania",
    "delivery_phone": "+91 98888 77777",
    "delivery_address": "42 Marine Drive",
    "city": "Mumbai",
    "pincode": "400020",
    "notes": "Home delivery preferred."
}
resp = client.post('/api/orders/', order_data, format='json')
assert resp.status_code == 201, f"POST /api/orders/ failed: {resp.status_code} - {resp.data}"
order_id = resp.data['id']
print(f"[PASS] POST /api/orders/ -> Status 201, Order #{order_id}: {resp.data['order_number']}, Amount: INR{resp.data['amount']}")

# 9. Test POST /api/payments/create-order/
pay_order_data = {
    "amount": resp.data['amount'],
    "payment_type": "VEHICLE",
    "order_id": order_id
}
resp = client.post('/api/payments/create-order/', pay_order_data, format='json')
assert resp.status_code == 201, f"POST /api/payments/create-order/ failed: {resp.status_code} - {resp.data}"
razorpay_order_id = resp.data['razorpay_order_id']
print(f"[PASS] POST /api/payments/create-order/ -> Status 201, Razorpay Order ID: {razorpay_order_id}")

# 10. Test POST /api/payments/verify/
verify_data = {
    "razorpay_order_id": razorpay_order_id,
    "razorpay_payment_id": "pay_test_verified_123456",
    "razorpay_signature": "mock_sig_valid_hash_123456"
}
resp = client.post('/api/payments/verify/', verify_data, format='json')
assert resp.status_code == 200, f"POST /api/payments/verify/ failed: {resp.status_code} - {resp.data}"
print(f"[PASS] POST /api/payments/verify/ -> Status 200: {resp.data['message']}")

# 11. Test Admin Dashboard Endpoints
admin_user = User.objects.get(email='admin@carcraft.com')
admin_login = client.post('/api/auth/login/', {"email": "admin@carcraft.com", "password": "admin123"}, format='json')
admin_token = admin_login.data['tokens']['access']
client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_token}')

resp = client.get('/api/dashboard/summary/')
assert resp.status_code == 200, f"GET /api/dashboard/summary/ failed: {resp.status_code} - {resp.data}"
print(f"[PASS] GET /api/dashboard/summary/ -> Status 200, Revenue: INR{resp.data['total_revenue']:,.2f}, Sales: {resp.data['total_sales']}")

resp = client.get('/api/dashboard/sales/')
assert resp.status_code == 200, f"GET /api/dashboard/sales/ failed: {resp.status_code} - {resp.data}"
print(f"[PASS] GET /api/dashboard/sales/ -> Status 200, Total Months tracked: {len(resp.data['months'])}")

print("========================================")
print("ALL 12 CRITICAL API ENDPOINTS TESTED AND PASSED SUCCESSFULLY!")
print("========================================")
