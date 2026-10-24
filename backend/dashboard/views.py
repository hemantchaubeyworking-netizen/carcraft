import calendar
from decimal import Decimal
from django.db.models import Sum, Count, Q
from django.db.models.functions import ExtractMonth, ExtractYear
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions

from accounts.models import User
from accounts.permissions import IsAdminOrDealer
from vehicles.models import Vehicle
from orders.models import Order
from services.models import ServiceBooking
from appointments.models import Appointment
from .utils import get_date_range_from_request


class SummaryAnalyticsView(APIView):
    """
    GET /api/dashboard/summary/
    Returns top-level KPIs for dealership management.
    """
    permission_classes = [permissions.IsAuthenticated, IsAdminOrDealer]

    def get(self, request):
        start_dt, end_dt = get_date_range_from_request(request)

        orders_qs = Order.objects.filter(payment_status__iexact='paid')
        services_qs = ServiceBooking.objects.filter(payment_status__iexact='paid')
        all_orders_qs = Order.objects.all()
        appointments_qs = Appointment.objects.all()
        all_services_qs = ServiceBooking.objects.all()

        if start_dt and end_dt:
            orders_qs = orders_qs.filter(created_at__range=(start_dt, end_dt))
            services_qs = services_qs.filter(created_at__range=(start_dt, end_dt))
            all_orders_qs = all_orders_qs.filter(created_at__range=(start_dt, end_dt))
            appointments_qs = appointments_qs.filter(created_at__range=(start_dt, end_dt))
            all_services_qs = all_services_qs.filter(created_at__range=(start_dt, end_dt))

        vehicle_revenue = orders_qs.aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
        service_revenue = services_qs.aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
        total_revenue = vehicle_revenue + service_revenue

        total_sales = orders_qs.count()
        cars_sold = Vehicle.objects.filter(stock_status__in=['SOLD', 'Sold']).count()
        cars_available = Vehicle.objects.filter(stock_status__in=['AVAILABLE', 'Available', 'In Stock']).count()
        pending_orders = all_orders_qs.filter(status__in=['PENDING', 'Pending']).count()
        total_customers = User.objects.filter(role__in=['CUSTOMER', 'customer']).count()
        test_drives = appointments_qs.count()
        service_bookings_count = all_services_qs.count()

        return Response({
            'total_revenue': float(total_revenue),
            'vehicle_revenue': float(vehicle_revenue),
            'service_revenue': float(service_revenue),
            'total_sales': total_sales,
            'cars_sold': cars_sold,
            'cars_available': cars_available,
            'pending_orders': pending_orders,
            'total_customers': total_customers,
            'customers': total_customers,
            'test_drives': test_drives,
            'service_bookings': service_bookings_count,
        })


class SalesAnalyticsView(APIView):
    """
    GET /api/dashboard/sales/
    Returns monthly sales and categorical breakdowns by brand, body type, fuel, etc.
    """
    permission_classes = [permissions.IsAuthenticated, IsAdminOrDealer]

    def get(self, request):
        start_dt, end_dt = get_date_range_from_request(request)

        paid_orders = Order.objects.filter(payment_status__iexact='paid')
        if start_dt and end_dt:
            paid_orders = paid_orders.filter(created_at__range=(start_dt, end_dt))

        # Monthly sales aggregation
        monthly_data = (
            paid_orders
            .annotate(year=ExtractYear('created_at'), month_num=ExtractMonth('created_at'))
            .values('year', 'month_num')
            .annotate(sales=Count('id'), revenue=Sum('amount'))
            .order_by('year', 'month_num')
        )

        months_list = []
        for item in monthly_data:
            month_name = calendar.month_name[item['month_num']]
            months_list.append({
                'month': f"{month_name} {item['year']}",
                'month_name': month_name,
                'year': item['year'],
                'sales': item['sales'],
                'revenue': float(item['revenue'] or 0.0),
            })

        # Sales by Brand
        by_brand = list(
            paid_orders
            .filter(vehicle__isnull=False)
            .values('vehicle__brand')
            .annotate(sales=Count('id'), revenue=Sum('amount'))
            .order_by('-sales')
        )
        sales_by_brand = [
            {'brand': b['vehicle__brand'], 'sales': b['sales'], 'revenue': float(b['revenue'] or 0.0)}
            for b in by_brand
        ]

        # Sales by Body Type / Category
        by_body = list(
            paid_orders
            .filter(vehicle__isnull=False)
            .values('vehicle__body_type')
            .annotate(sales=Count('id'), revenue=Sum('amount'))
            .order_by('-sales')
        )
        sales_by_category = [
            {'category': b['vehicle__body_type'], 'sales': b['sales'], 'revenue': float(b['revenue'] or 0.0)}
            for b in by_body
        ]

        # Sales by Fuel Type
        by_fuel = list(
            paid_orders
            .filter(vehicle__isnull=False)
            .values('vehicle__fuel_type')
            .annotate(sales=Count('id'), revenue=Sum('amount'))
            .order_by('-sales')
        )
        sales_by_fuel = [
            {'fuel_type': b['vehicle__fuel_type'], 'sales': b['sales'], 'revenue': float(b['revenue'] or 0.0)}
            for b in by_fuel
        ]

        # Sales by Transmission
        by_trans = list(
            paid_orders
            .filter(vehicle__isnull=False)
            .values('vehicle__transmission')
            .annotate(sales=Count('id'), revenue=Sum('amount'))
            .order_by('-sales')
        )
        sales_by_transmission = [
            {'transmission': b['vehicle__transmission'], 'sales': b['sales'], 'revenue': float(b['revenue'] or 0.0)}
            for b in by_trans
        ]

        # Order Status Distribution
        order_status_counts = list(
            Order.objects.values('status')
            .annotate(count=Count('id'))
            .order_by('status')
        )

        return Response({
            'total_units_sold': paid_orders.count(),
            'total_sales': paid_orders.count(),
            'months': months_list,
            'sales_by_brand': sales_by_brand,
            'sales_by_category': sales_by_category,
            'sales_by_fuel_type': sales_by_fuel,
            'sales_by_transmission': sales_by_transmission,
            'order_status_distribution': order_status_counts,
        })


class RevenueAnalyticsView(APIView):
    """
    GET /api/dashboard/revenue/
    Breaks down revenue by vehicles, services, and parts.
    """
    permission_classes = [permissions.IsAuthenticated, IsAdminOrDealer]

    def get(self, request):
        start_dt, end_dt = get_date_range_from_request(request)

        paid_orders = Order.objects.filter(payment_status__iexact='paid')
        paid_services = ServiceBooking.objects.filter(payment_status__iexact='paid')

        if start_dt and end_dt:
            paid_orders = paid_orders.filter(created_at__range=(start_dt, end_dt))
            paid_services = paid_services.filter(created_at__range=(start_dt, end_dt))

        vehicle_revenue = (
            paid_orders.filter(vehicle__isnull=False, order_type='vehicle')
            .aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
        )
        parts_revenue = (
            paid_orders.filter(part__isnull=False, order_type='part')
            .aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
        )
        service_revenue = paid_services.aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

        total_revenue = vehicle_revenue + service_revenue + parts_revenue

        return Response({
            'vehicle_revenue': float(vehicle_revenue),
            'service_revenue': float(service_revenue),
            'parts_revenue': float(parts_revenue),
            'total_revenue': float(total_revenue),
        })


class VehicleAnalyticsView(APIView):
    """
    GET /api/dashboard/vehicles/
    Vehicle inventory breakdown.
    """
    permission_classes = [permissions.IsAuthenticated, IsAdminOrDealer]

    def get(self, request):
        status_counts = dict(
            Vehicle.objects.values_list('stock_status')
            .annotate(count=Count('id'))
        )
        by_brand = list(
            Vehicle.objects.values('brand')
            .annotate(count=Count('id'))
            .order_by('-count')
        )
        by_fuel = list(
            Vehicle.objects.values('fuel_type')
            .annotate(count=Count('id'))
            .order_by('-count')
        )
        by_body = list(
            Vehicle.objects.values('body_type')
            .annotate(count=Count('id'))
            .order_by('-count')
        )

        available_count = (
            status_counts.get('AVAILABLE', 0) +
            status_counts.get('Available', 0) +
            status_counts.get('In Stock', 0)
        )
        sold_count = (
            status_counts.get('SOLD', 0) +
            status_counts.get('Sold', 0)
        )
        reserved_count = (
            status_counts.get('RESERVED', 0) +
            status_counts.get('Reserved', 0) +
            status_counts.get('Low Stock', 0)
        )

        return Response({
            'available': available_count,
            'reserved': reserved_count,
            'sold': sold_count,
            'total': Vehicle.objects.count(),
            'total_vehicles': Vehicle.objects.count(),
            'by_brand': by_brand,
            'by_fuel_type': by_fuel,
            'by_body_type': by_body,
        })


class CustomerAnalyticsView(APIView):
    """
    GET /api/dashboard/customers/
    Customer growth and engagement.
    """
    permission_classes = [permissions.IsAuthenticated, IsAdminOrDealer]

    def get(self, request):
        customers = User.objects.filter(role__in=['CUSTOMER', 'customer'])
        total_customers = customers.count()
        
        last_30_days = timezone.now() - timezone.timedelta(days=30)
        recent_customers = customers.filter(date_joined__gte=last_30_days).count()

        return Response({
            'total_customers': total_customers,
            'new_customers_last_30_days': recent_customers,
            'recent_customers': list(
                customers.values('id', 'name', 'email', 'phone', 'city', 'date_joined')
                .order_by('-date_joined')[:10]
            ),
        })


class ServiceAnalyticsView(APIView):
    """
    GET /api/dashboard/services/
    Service bookings metrics.
    """
    permission_classes = [permissions.IsAuthenticated, IsAdminOrDealer]

    def get(self, request):
        total_bookings = ServiceBooking.objects.count()
        by_status = dict(
            ServiceBooking.objects.values_list('booking_status')
            .annotate(count=Count('id'))
        )
        popular_services = list(
            ServiceBooking.objects.values('service__name')
            .annotate(count=Count('id'), revenue=Sum('amount'))
            .order_by('-count')[:5]
        )
        total_service_revenue = (
            ServiceBooking.objects
            .filter(payment_status__iexact='paid')
            .aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
        )

        return Response({
            'total_bookings': total_bookings,
            'pending': by_status.get('Pending', by_status.get('PENDING', 0)),
            'confirmed': by_status.get('Confirmed', by_status.get('CONFIRMED', 0)),
            'completed': by_status.get('Completed', by_status.get('COMPLETED', 0)),
            'cancelled': by_status.get('Cancelled', by_status.get('CANCELLED', 0)),
            'popular_services': popular_services,
            'total_revenue': float(total_service_revenue),
        })


class AppointmentAnalyticsView(APIView):
    """
    GET /api/dashboard/appointments/
    Appointment and test-drive metrics.
    """
    permission_classes = [permissions.IsAuthenticated, IsAdminOrDealer]

    def get(self, request):
        total_appointments = Appointment.objects.count()
        by_status = dict(
            Appointment.objects.values_list('status')
            .annotate(count=Count('id'))
        )
        by_vehicle = list(
            Appointment.objects.values('vehicle__brand', 'vehicle__model')
            .annotate(count=Count('id'))
            .order_by('-count')[:5]
        )
        today = timezone.now().date()
        upcoming = Appointment.objects.filter(
            appointment_date__gte=today,
            status__in=['Pending', 'Confirmed', 'PENDING', 'CONFIRMED']
        ).count()

        return Response({
            'total_appointments': total_appointments,
            'upcoming_appointments': upcoming,
            'pending': by_status.get('Pending', by_status.get('PENDING', 0)),
            'confirmed': by_status.get('Confirmed', by_status.get('CONFIRMED', 0)),
            'completed': by_status.get('Completed', by_status.get('COMPLETED', 0)),
            'cancelled': by_status.get('Cancelled', by_status.get('CANCELLED', 0)),
            'popular_test_drives': by_vehicle,
        })


class DashboardAnalyticsView(APIView):
    """
    GET /api/dashboard/analytics/
    Power BI visualization aggregates: monthly revenue performance, inventory donut,
    brand sales, body type sales, recent orders, and upcoming test drives.
    """
    permission_classes = [permissions.IsAuthenticated, IsAdminOrDealer]

    def get(self, request):
        # 1. Monthly Performance
        months_dict = {}
        for m in range(1, 13):
            m_name = calendar.month_name[m][:3]
            months_dict[m] = {
                'month': f"{m_name} 2026",
                'vehicle_revenue': 0.0,
                'service_revenue': 0.0,
            }

        current_year = timezone.now().year
        orders = Order.objects.filter(payment_status__iexact='paid', created_at__year=current_year)
        for ord_item in orders:
            m = ord_item.created_at.month
            if m in months_dict:
                months_dict[m]['vehicle_revenue'] += float(ord_item.amount or 0)

        services = ServiceBooking.objects.filter(payment_status__iexact='paid', created_at__year=current_year)
        for srv in services:
            m = srv.created_at.month
            if m in months_dict:
                months_dict[m]['service_revenue'] += float(srv.amount or 0)

        max_month = max(timezone.now().month, 6)
        monthly_performance = [months_dict[m] for m in range(1, max_month + 1)]

        # 2. Stock Breakdown (Donut)
        status_map = {
            'In Stock': Vehicle.objects.filter(stock_status__in=['In Stock', 'AVAILABLE', 'Available']).count(),
            'Sold': Vehicle.objects.filter(stock_status__in=['Sold', 'SOLD']).count(),
            'Low Stock': Vehicle.objects.filter(stock_status__in=['Low Stock', 'Reserved', 'RESERVED']).count(),
        }
        stock_breakdown = [{'name': k, 'count': v} for k, v in status_map.items() if v > 0]
        if not stock_breakdown:
            stock_breakdown = [{'name': 'In Stock', 'count': Vehicle.objects.count()}]

        # 3. Sales Volume by Brand
        brand_sales = list(
            Order.objects.filter(payment_status__iexact='paid', vehicle__isnull=False)
            .values('vehicle__brand')
            .annotate(sales=Count('id'), revenue=Sum('amount'))
            .order_by('-sales')[:8]
        )
        sales_by_brand = [
            {'brand': b['vehicle__brand'], 'sales': b['sales'], 'revenue': float(b['revenue'] or 0.0)}
            for b in brand_sales
        ]
        if not sales_by_brand:
            catalogue_brands = list(
                Vehicle.objects.values('brand').annotate(sales=Count('id')).order_by('-sales')[:6]
            )
            sales_by_brand = [{'brand': b['brand'], 'sales': b['sales'], 'revenue': 0.0} for b in catalogue_brands]

        # 4. Sales / Distribution by Body Type (Category)
        body_sales = list(
            Vehicle.objects.values('body_type')
            .annotate(value=Count('id'))
            .order_by('-value')
        )
        sales_by_category = [{'category': b['body_type'], 'value': b['value']} for b in body_sales]

        # 5. Recent Orders (5)
        recent_orders = []
        for o in Order.objects.select_related('customer', 'vehicle', 'part').order_by('-created_at')[:6]:
            item_title = f"{o.vehicle.brand} {o.vehicle.model}" if o.vehicle else (o.part.name if o.part else "Automotive Item")
            recent_orders.append({
                'id': o.id,
                'order_number': o.order_number,
                'item_title': item_title,
                'amount': float(o.amount),
                'payment_status': o.payment_status,
                'order_status': o.status,
                'created_at': o.created_at.isoformat(),
            })

        # 6. Upcoming Test Drives (5)
        upcoming_appointments = []
        for app in Appointment.objects.select_related('vehicle', 'customer').order_by('-created_at')[:6]:
            veh_name = f"{app.vehicle.brand} {app.vehicle.model}" if app.vehicle else "Vehicle"
            upcoming_appointments.append({
                'id': app.id,
                'vehicle_name': veh_name,
                'customer_name': app.name,
                'customer_phone': app.phone,
                'preferred_date': str(app.appointment_date),
                'preferred_time': app.appointment_time,
                'location_type': app.location,
                'status': app.status,
            })

        return Response({
            'monthly_performance': monthly_performance,
            'stock_breakdown': stock_breakdown,
            'stock_status_donut': stock_breakdown,
            'sales_by_brand': sales_by_brand,
            'sales_by_category': sales_by_category,
            'recent_orders': recent_orders,
            'upcoming_appointments': upcoming_appointments,
        })

