from django.contrib import admin
from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'customer',
        'amount',
        'payment_type',
        'status',
        'razorpay_order_id',
        'razorpay_payment_id',
        'created_at',
    )
    list_filter = ('status', 'payment_type', 'created_at')
    search_fields = ('customer__name', 'customer__email', 'razorpay_order_id', 'razorpay_payment_id')
    ordering = ('-created_at',)
    readonly_fields = ('created_at', 'updated_at')
