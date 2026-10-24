from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.filters import SearchFilter, OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend

from .models import Vehicle, VehicleImage, VehicleColor
from .serializers import (
    VehicleSerializer,
    VehicleImageSerializer,
    VehicleImageUploadSerializer,
    VehicleColorSerializer,
)
from .filters import VehicleFilter
from accounts.permissions import IsAdminOrReadOnly, IsAdminOrDealer


class VehicleViewSet(viewsets.ModelViewSet):
    """
    CRUD API for Vehicles.
    Public: List and Retrieve
    Admin/Dealer: Create, Update, Partial Update, Destroy
    """
    queryset = Vehicle.objects.prefetch_related('images', 'colors').all()
    serializer_class = VehicleSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = VehicleFilter
    search_fields = ['brand', 'model', 'variant', 'description']
    ordering_fields = ['price', 'year', 'created_at', 'mileage']
    ordering = ['-created_at']

    @action(detail=True, methods=['post'], permission_classes=[IsAdminOrDealer], url_path='images')
    def upload_image(self, request, pk=None):
        vehicle = self.get_object()
        data = request.data.copy()
        data['vehicle'] = vehicle.id
        serializer = VehicleImageUploadSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        image_obj = serializer.save()
        return Response(VehicleImageSerializer(image_obj).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminOrDealer], url_path='colors')
    def add_color(self, request, pk=None):
        vehicle = self.get_object()
        serializer = VehicleColorSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(vehicle=vehicle)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class VehicleImageViewSet(viewsets.ModelViewSet):
    """
    Manage vehicle images independently if needed.
    """
    queryset = VehicleImage.objects.all()
    serializer_class = VehicleImageUploadSerializer
    permission_classes = [IsAdminOrDealer]


class VehicleColorViewSet(viewsets.ModelViewSet):
    """
    Manage vehicle colors independently if needed.
    """
    queryset = VehicleColor.objects.all()
    serializer_class = VehicleColorSerializer
    permission_classes = [IsAdminOrDealer]
