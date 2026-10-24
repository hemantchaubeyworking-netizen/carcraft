from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import VehicleViewSet, VehicleImageViewSet, VehicleColorViewSet

router = DefaultRouter()
router.register(r'images', VehicleImageViewSet, basename='vehicle-image')
router.register(r'colors', VehicleColorViewSet, basename='vehicle-color')
router.register(r'', VehicleViewSet, basename='vehicle')

urlpatterns = [
    path('', include(router.urls)),
]
