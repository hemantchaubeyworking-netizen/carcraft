from django.contrib import admin
from .models import Order


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'order_number',
        'customer',
        'vehicle',
        'part',
        'amount',
        'status',
        'payment_status',
        'razorpay_order_id',
        'created_at',
    )
    list_filter = ('status', 'payment_status', 'order_type', 'created_at')
    search_fields = (
        'order_number',
        'customer__name',
        'customer__email',
        'vehicle__brand',
        'vehicle__model',
        'razorpay_order_id',
    )
    ordering = ('-created_at',)
