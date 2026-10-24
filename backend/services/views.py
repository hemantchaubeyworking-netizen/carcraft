from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.filters import SearchFilter, OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend
from .models import Service, ServiceBooking
from .serializers import ServiceSerializer, ServiceBookingSerializer
from accounts.permissions import IsAdminOrReadOnly, IsAdminOrDealer, IsOwnerOrAdmin


class ServiceViewSet(viewsets.ModelViewSet):
    """
    CRUD API for Services offered.
    Public: List and Retrieve
    Admin/Dealer: Create, Update, Delete
    """
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['is_active']
    search_fields = ['name', 'description']
    ordering_fields = ['price', 'name']
    ordering = ['name']


class ServiceBookingViewSet(viewsets.ModelViewSet):
    """
    API for managing service bookings.
    Customers can book services and view their own bookings.
    Admins can view and manage all bookings.
    """
    serializer_class = ServiceBookingSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['booking_status', 'payment_status', 'service']
    search_fields = ['vehicle', 'customer__name', 'customer__email', 'notes']
    ordering_fields = ['booking_date', 'booking_time', 'created_at']
    ordering = ['-booking_date', '-booking_time']

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return ServiceBooking.objects.none()
        if user.is_admin:
            return ServiceBooking.objects.select_related('customer', 'service').all()
        return ServiceBooking.objects.select_related('customer', 'service').filter(customer=user)

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)
