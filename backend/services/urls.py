from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ServiceViewSet, ServiceBookingViewSet

router = DefaultRouter()
router.register(r'bookings', ServiceBookingViewSet, basename='service-booking')
router.register(r'', ServiceViewSet, basename='service')

urlpatterns = [
    # Support direct /api/services/book/ endpoint as specified in testing requirements
    path('book/', ServiceBookingViewSet.as_view({'post': 'create'}), name='service-book'),
    path('', include(router.urls)),
]
