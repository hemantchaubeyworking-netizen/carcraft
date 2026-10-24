from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Part
from .serializers import PartSerializer
from accounts.permissions import IsAdminOrReadOnly


class PartViewSet(viewsets.ModelViewSet):
    """
    CRUD API for spare parts and accessories.
    Public: List and Retrieve
    Admin/Dealer: Create, Update, Delete
    """
    queryset = Part.objects.all()
    serializer_class = PartSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'brand']
    search_fields = ['name', 'brand', 'category', 'description']
    ordering_fields = ['price', 'stock', 'created_at']
    ordering = ['-created_at']
