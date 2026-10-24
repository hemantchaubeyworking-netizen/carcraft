from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.filters import SearchFilter, OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend
from .models import Appointment
from .serializers import AppointmentSerializer
from accounts.permissions import IsOwnerOrAdmin


class AppointmentViewSet(viewsets.ModelViewSet):
    """
    API for booking and managing test drives / showroom visits.
    Public/Customer: Can create test drive bookings.
    Customer: Views own appointments.
    Admin/Dealer: Views and manages all appointments.
    """
    serializer_class = AppointmentSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['status', 'vehicle', 'appointment_date']
    search_fields = ['name', 'phone', 'email', 'vehicle__brand', 'vehicle__model']
    ordering_fields = ['appointment_date', 'appointment_time', 'created_at']
    ordering = ['-appointment_date', '-appointment_time']

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsOwnerOrAdmin()]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Appointment.objects.none()
        if user.is_admin:
            return Appointment.objects.select_related('customer', 'vehicle').all()
        return Appointment.objects.select_related('customer', 'vehicle').filter(
            customer=user
        )
