import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from accounts.models import User
from vehicles.models import Vehicle
from parts.models import Part
from services.models import Service, ServiceBooking
from appointments.models import Appointment
from orders.models import Order

client = APIClient()

print("=================================================================")
print("STARTING CARCRAFT BACKEND 18-STEP VERIFICATION SUITE")
print("=================================================================")

test_results = []

def record(step_num, title, passed, details=""):
    status = "PASS" if passed else "FAIL"
    test_results.append((step_num, title, status, details))
    print(f"[{status}] Step {step_num}: {title} | {details}")

# Step 1: System Checks
from django.core.management import call_command
from io import StringIO
out = StringIO()
call_command('check', stdout=out)
check_output = out.getvalue().strip()
record(1, "Django System Check", "no issues" in check_output.lower() or check_output == "", check_output or "0 issues found")

# Step 2: Showmigrations
out2 = StringIO()
call_command('showmigrations', stdout=out2)
unapplied = [line for line in out2.getvalue().splitlines() if '[ ]' in line]
record(2, "Database Migrations", len(unapplied) == 0, f"Unapplied migrations: {len(unapplied)}")

# Step 3: Login Tests (Admin & Customer via username and email)
admin_login_email = client.post('/api/auth/login/', {"email": "admin@carcraft.com", "password": "admin123"}, format='json')
admin_login_user = client.post('/api/auth/login/', {"username": "admin", "password": "admin123"}, format='json')
admin_login_user2 = client.post('/api/auth/login/', {"username": "admin_carcraft", "password": "admin123"}, format='json')

step3_pass = (
    admin_login_email.status_code == 200 and
    admin_login_user.status_code == 200 and
    'access' in admin_login_email.data
)
admin_token = admin_login_email.data.get('access') or admin_login_email.data.get('tokens', {}).get('access')
record(3, "Admin Authentication (Email & Username)", step3_pass, f"Email status: {admin_login_email.status_code}, Username status: {admin_login_user.status_code}")

# Customer login test
cust_login = client.post('/api/auth/login/', {"email": "customer@carcraft.com", "password": "customer123"}, format='json')
cust_token = cust_login.data.get('access') or cust_login.data.get('tokens', {}).get('access')

# Step 4: GET /api/vehicles/ (Public)
resp = client.get('/api/vehicles/')
veh_count = len(resp.data.get('results', resp.data) if isinstance(resp.data, dict) else resp.data)
record(4, "GET /api/vehicles/ (Public)", resp.status_code == 200 and veh_count > 0, f"Status: {resp.status_code}, Vehicles returned: {veh_count}")

# Step 5: GET /api/services/ (Public)
resp = client.get('/api/services/')
srv_count = len(resp.data.get('results', resp.data) if isinstance(resp.data, dict) else resp.data)
record(5, "GET /api/services/ (Public)", resp.status_code == 200 and srv_count > 0, f"Status: {resp.status_code}, Services returned: {srv_count}")

# Step 6: GET /api/parts/ (Public)
resp = client.get('/api/parts/')
parts_count = len(resp.data.get('results', resp.data) if isinstance(resp.data, dict) else resp.data)
record(6, "GET /api/parts/ (Public)", resp.status_code == 200 and parts_count > 0, f"Status: {resp.status_code}, Parts returned: {parts_count}")

# Setup Admin client for dashboard endpoints
admin_client = APIClient()
admin_client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_token}')

# Step 7: GET /api/dashboard/ & GET /api/dashboard/summary/
resp_root = admin_client.get('/api/dashboard/')
resp_summary = admin_client.get('/api/dashboard/summary/')
s7_pass = (resp_root.status_code == 200 and resp_summary.status_code == 200 and 'total_revenue' in resp_summary.data)
record(7, "GET /api/dashboard/ & /api/dashboard/summary/", s7_pass, f"Root: {resp_root.status_code}, Summary: {resp_summary.status_code}, Revenue: INR {resp_summary.data.get('total_revenue', 0):,.2f}")

# Step 8: GET /api/dashboard/analytics/
resp = admin_client.get('/api/dashboard/analytics/')
s8_pass = (resp.status_code == 200 and 'monthly_performance' in resp.data and 'stock_status_donut' in resp.data)
record(8, "GET /api/dashboard/analytics/", s8_pass, f"Status: {resp.status_code}, Monthly items: {len(resp.data.get('monthly_performance', []))}, Brand breakdown: {len(resp.data.get('sales_by_brand', []))}")

# Step 9: GET /api/dashboard/sales/
resp = admin_client.get('/api/dashboard/sales/')
s9_pass = (resp.status_code == 200 and 'total_units_sold' in resp.data)
record(9, "GET /api/dashboard/sales/", s9_pass, f"Status: {resp.status_code}, Units sold: {resp.data.get('total_units_sold', 0)}, Months: {len(resp.data.get('months', []))}")

# Step 10: GET /api/dashboard/revenue/
resp = admin_client.get('/api/dashboard/revenue/')
s10_pass = (resp.status_code == 200 and 'total_revenue' in resp.data)
record(10, "GET /api/dashboard/revenue/", s10_pass, f"Status: {resp.status_code}, Vehicle Rev: INR {resp.data.get('vehicle_revenue', 0):,.2f}, Service Rev: INR {resp.data.get('service_revenue', 0):,.2f}")

# Step 11: GET /api/dashboard/vehicles/
resp = admin_client.get('/api/dashboard/vehicles/')
s11_pass = (resp.status_code == 200 and 'total_vehicles' in resp.data)
record(11, "GET /api/dashboard/vehicles/", s11_pass, f"Status: {resp.status_code}, Total inventory: {resp.data.get('total_vehicles', 0)}, Available: {resp.data.get('available', 0)}")

# Step 12: GET /api/dashboard/customers/
resp = admin_client.get('/api/dashboard/customers/')
s12_pass = (resp.status_code == 200 and 'total_customers' in resp.data)
record(12, "GET /api/dashboard/customers/", s12_pass, f"Status: {resp.status_code}, Total customers: {resp.data.get('total_customers', 0)}, Active: {resp.data.get('active_buyers', 0)}")

# Step 13: GET /api/dashboard/services/
resp = admin_client.get('/api/dashboard/services/')
s13_pass = (resp.status_code == 200 and 'total_bookings' in resp.data)
record(13, "GET /api/dashboard/services/", s13_pass, f"Status: {resp.status_code}, Total bookings: {resp.data.get('total_bookings', 0)}, Completed: {resp.data.get('completed', 0)}")

# Step 14: GET /api/dashboard/appointments/
resp = admin_client.get('/api/dashboard/appointments/')
s14_pass = (resp.status_code == 200 and 'total_appointments' in resp.data)
record(14, "GET /api/dashboard/appointments/", s14_pass, f"Status: {resp.status_code}, Total: {resp.data.get('total_appointments', 0)}, Confirmed: {resp.data.get('confirmed', 0)}")

# Step 15: Orders API (Admin vs Customer)
cust_client = APIClient()
cust_client.credentials(HTTP_AUTHORIZATION=f'Bearer {cust_token}')

admin_orders_resp = admin_client.get('/api/orders/')
cust_orders_resp = cust_client.get('/api/orders/')
admin_order_cnt = len(admin_orders_resp.data.get('results', admin_orders_resp.data) if isinstance(admin_orders_resp.data, dict) else admin_orders_resp.data)
cust_order_cnt = len(cust_orders_resp.data.get('results', cust_orders_resp.data) if isinstance(cust_orders_resp.data, dict) else cust_orders_resp.data)

s15_pass = (admin_orders_resp.status_code == 200 and cust_orders_resp.status_code == 200 and admin_order_cnt >= cust_order_cnt)
record(15, "GET /api/orders/ (Admin sees all, Customer sees own)", s15_pass, f"Admin orders: {admin_order_cnt}, Customer orders: {cust_order_cnt} (no 500 error)")

# Step 16: Appointments API (Admin vs Customer)
admin_appts_resp = admin_client.get('/api/appointments/')
cust_appts_resp = cust_client.get('/api/appointments/')
admin_appt_cnt = len(admin_appts_resp.data.get('results', admin_appts_resp.data) if isinstance(admin_appts_resp.data, dict) else admin_appts_resp.data)
cust_appt_cnt = len(cust_appts_resp.data.get('results', cust_appts_resp.data) if isinstance(cust_appts_resp.data, dict) else cust_appts_resp.data)

s16_pass = (admin_appts_resp.status_code == 200 and cust_appts_resp.status_code == 200 and admin_appt_cnt >= cust_appt_cnt)
record(16, "GET /api/appointments/ (Admin sees all, Customer sees own)", s16_pass, f"Admin appts: {admin_appt_cnt}, Customer appts: {cust_appt_cnt}")

# Step 17: Unauthenticated requests to protected endpoints return 401
anon_client = APIClient()
dash_401 = anon_client.get('/api/dashboard/summary/').status_code == 401
orders_401 = anon_client.get('/api/orders/').status_code == 401
profile_401 = anon_client.get('/api/auth/profile/').status_code == 401
s17_pass = (dash_401 and orders_401 and profile_401)
record(17, "Unauthenticated Protected Requests return 401", s17_pass, f"Dashboard: {dash_401} (401), Orders: {orders_401} (401), Profile: {profile_401} (401)")

# Step 18: Customer JWT to Dashboard returns 403 Forbidden
cust_dash_root = cust_client.get('/api/dashboard/').status_code == 403
cust_dash_summary = cust_client.get('/api/dashboard/summary/').status_code == 403
cust_dash_analytics = cust_client.get('/api/dashboard/analytics/').status_code == 403
s18_pass = (cust_dash_root and cust_dash_summary and cust_dash_analytics)
record(18, "Customer Role Access to Dashboard returns 403 Forbidden", s18_pass, f"Root 403: {cust_dash_root}, Summary 403: {cust_dash_summary}, Analytics 403: {cust_dash_analytics}")

print("=================================================================")
passed_count = sum(1 for _, _, status, _ in test_results if status == "PASS")
total_count = len(test_results)
print(f"SUMMARY: {passed_count}/{total_count} TESTS PASSED")
print("=================================================================")
