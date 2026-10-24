from django.contrib import admin
from .models import Service, ServiceBooking


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'price', 'duration', 'is_active', 'created_at')
    list_filter = ('is_active',)
    search_fields = ('name', 'description')
    ordering = ('name',)


@admin.register(ServiceBooking)
class ServiceBookingAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'customer',
        'vehicle',
        'service',
        'booking_date',
        'booking_time',
        'amount',
        'booking_status',
        'payment_status',
        'created_at',
    )
    list_filter = ('booking_status', 'payment_status', 'booking_date')
    search_fields = ('customer__name', 'customer__email', 'vehicle', 'service__name')
    ordering = ('-booking_date', '-booking_time')
