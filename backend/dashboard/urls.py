from django.urls import path
from .views import (
    SummaryAnalyticsView,
    SalesAnalyticsView,
    RevenueAnalyticsView,
    VehicleAnalyticsView,
    CustomerAnalyticsView,
    ServiceAnalyticsView,
    AppointmentAnalyticsView,
    DashboardAnalyticsView,
)

urlpatterns = [
    path('', SummaryAnalyticsView.as_view(), name='dashboard-root'),
    path('summary/', SummaryAnalyticsView.as_view(), name='dashboard-summary'),
    path('analytics/', DashboardAnalyticsView.as_view(), name='dashboard-analytics'),
    path('sales/', SalesAnalyticsView.as_view(), name='dashboard-sales'),
    path('revenue/', RevenueAnalyticsView.as_view(), name='dashboard-revenue'),
    path('vehicles/', VehicleAnalyticsView.as_view(), name='dashboard-vehicles'),
    path('customers/', CustomerAnalyticsView.as_view(), name='dashboard-customers'),
    path('services/', ServiceAnalyticsView.as_view(), name='dashboard-services'),
    path('appointments/', AppointmentAnalyticsView.as_view(), name='dashboard-appointments'),
]

