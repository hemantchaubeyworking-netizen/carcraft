from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.filters import SearchFilter, OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend
from .models import Order
from .serializers import OrderSerializer
from accounts.permissions import IsOwnerOrAdmin


class OrderViewSet(viewsets.ModelViewSet):
    """
    API for placing and managing orders (vehicles and parts).
    Customers see their own orders.
    Admins see and manage all orders.
    """
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['status', 'payment_status', 'vehicle']
    search_fields = ['customer__name', 'customer__email', 'vehicle__brand', 'vehicle__model']
    ordering_fields = ['created_at', 'amount']
    ordering = ['-created_at']

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Order.objects.none()
        if user.is_admin:
            return Order.objects.select_related('customer', 'vehicle', 'part').all()
        return Order.objects.select_related('customer', 'vehicle', 'part').filter(customer=user)

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)
