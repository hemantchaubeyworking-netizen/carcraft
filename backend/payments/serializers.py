from rest_framework import serializers
from .models import Payment
from orders.models import Order
from services.models import ServiceBooking


class CreatePaymentOrderSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=True)
    payment_type = serializers.ChoiceField(choices=Payment.PAYMENT_TYPE_CHOICES, default='VEHICLE')
    order_id = serializers.IntegerField(required=False, allow_null=True)
    service_booking_id = serializers.IntegerField(required=False, allow_null=True)

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Payment amount must be greater than zero.")
        return value

    def validate(self, attrs):
        request = self.context.get('request')
        user = getattr(request, 'user', None) if request else None

        order_id = attrs.get('order_id') or self.initial_data.get('order_id')
        booking_id = attrs.get('service_booking_id') or self.initial_data.get('service_booking_id')
        ref_id = self.initial_data.get('reference_id')
        req_type = str(self.initial_data.get('type') or attrs.get('payment_type') or '').lower()

        if ref_id and not order_id and not booking_id:
            if 'service' in req_type:
                booking_id = ref_id
                attrs['payment_type'] = 'SERVICE'
            elif 'part' in req_type:
                order_id = ref_id
                attrs['payment_type'] = 'PART'
            else:
                order_id = ref_id
                attrs['payment_type'] = 'VEHICLE'

        if not order_id and not booking_id:
            raise serializers.ValidationError("Either order_id, service_booking_id, or reference_id is required.")

        if order_id:
            try:
                order = Order.objects.get(id=order_id)
                if user and user.is_authenticated and not user.is_admin and order.customer != user:
                    raise serializers.ValidationError({"order_id": "You do not have permission to pay for this order."})
                if order.payment_status == 'PAID':
                    raise serializers.ValidationError({"order_id": "This order is already paid."})
                attrs['order_instance'] = order
            except Order.DoesNotExist:
                raise serializers.ValidationError({"order_id": "Order not found."})

        if booking_id:
            try:
                booking = ServiceBooking.objects.get(id=booking_id)
                if user and user.is_authenticated and not user.is_admin and booking.customer != user:
                    raise serializers.ValidationError({"service_booking_id": "You do not have permission to pay for this booking."})
                if booking.payment_status == 'PAID':
                    raise serializers.ValidationError({"service_booking_id": "This booking is already paid."})
                attrs['booking_instance'] = booking
            except ServiceBooking.DoesNotExist:
                raise serializers.ValidationError({"service_booking_id": "Service booking not found."})

        return attrs


class VerifyPaymentSerializer(serializers.Serializer):
    razorpay_order_id = serializers.CharField(required=True)
    razorpay_payment_id = serializers.CharField(required=True)
    razorpay_signature = serializers.CharField(required=True)


class PaymentSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.name', read_only=True)
    customer_email = serializers.EmailField(source='customer.email', read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id',
            'customer',
            'customer_name',
            'customer_email',
            'amount',
            'payment_type',
            'order',
            'service_booking',
            'razorpay_order_id',
            'razorpay_payment_id',
            'status',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'status', 'created_at', 'updated_at']
